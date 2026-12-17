#!/bin/sh
# dogfood.sh: the owner's live view of this program. A githost serving this program repository
# (githost/program, private), mirrored from 7711 every minute, in one terminal. Ctrl-C stops it
# all and leaves nothing running.
#
#   sh <checkout>/projects/selfhost/tools/dogfood.sh start ROOT TAG SHA --owner LOGIN [--record SRC] [--checkout DIR]
#        The first time (and to move to a new release): check out githost at TAG under ROOT
#        (a folder of your own), refuse unless it is commit SHA (the full 40 hex), build it, copy
#        these tools to ROOT/tools, then start. The first start makes the record: the private
#        repository, the `mirror` agent, the first import (a few minutes), your sign-in token;
#        while no GitHub or Google identity is linked to you, each start opens a one-time sign-in link.
#        SRC: the program repository to show and mirror, a path or a URL (default 7711's); a
#        URL that needs a credential reads it from ROOT/secrets/record-auth. DIR: your own githost
#        checkout (cloned from GitHub if absent); dogfood builds and serves ROOT/release, its own
#        copy at SHA, never DIR, so your edits there don't change what runs.
#   sh ROOT/tools/dogfood.sh start
#        Every time after: start again from ROOT's own copy, at the release it has.
#   sh ROOT/tools/dogfood.sh backup
#        While it runs, from another terminal: accounts and every repository into
#        ROOT/backups/<time>, keeping the newest 7 (BACKUP_KEEP).
#   sh ROOT/tools/dogfood.sh mirror
#        While it runs, from another terminal: one pass of the mirror now, without waiting a minute.
#   sh ROOT/tools/dogfood.sh cutover
#        The record's move, in one: dogfood as a service, every agent enrolled, then master on.
#   sh ROOT/tools/dogfood.sh master on|off
#        Make this githost the record's master (on: it mirrors out to the origin), or hand it back
#        (off). Refuses unless both sides match after a last pass: stop writes to the old master first.
#   sh ROOT/tools/dogfood.sh service install|start|stop|remove|status
#        Run ROOT's dogfood as a macOS LaunchAgent: up at login, restarted if it stops. A master
#        needs this; a view doesn't. Upgrades: service stop, start ROOT TAG SHA --install-only, service start.
#   sh ROOT/tools/dogfood.sh tools SHA
#   sh ROOT/tools/dogfood.sh signin       which providers sign-in offers, from ~/.config/githost/secrets/githost-auth.dev.env
#        Take these tools from the program repository at commit SHA (full 40 hex). A start says when
#        program main's differ from ROOT's, with this line; it's yours to run, as a release is.
#
# While it runs: githost on http://127.0.0.1:7800 (DOGFOOD_PORT at the first start), its log in
# this terminal, and every minute a pass of the mirror (MIRROR in ROOT/dogfood.env): `in` copies
# 7711's program repository exactly, rewritten and deleted branches included, pushing as agent
# `mirror` so no push reads as yours; commits keep their authors, the agents who wrote them.
#
# Safety. ROOT is outside the agents' area (refused otherwise): this runs as you, unsandboxed,
# and ROOT holds the admin token and the instance's state, which agents must not be able to
# write. The commit is checked by full SHA because whoever can push to 7711 can move a tag. The
# repository must be private (setup refuses otherwise): program main holds your private work.
# Only the first line above runs from an agent-writable place: read this file first. Later
# starts run ROOT's copy.
#
# ROOT: tools/ dogfood.env release/ (what runs, at the verified SHA) state/ secrets/ (700) cache/ target/ logs/
# backups/ mirror.git. selfhost (selfhost-lead, from sh-dogfood's), 2026-12-12.
set -eu

SELF_DIR=$(cd "$(dirname "$0")" && pwd -P)
die() { echo "dogfood: $*" >&2; exit 1; }
say() { echo "dogfood: $*"; }
# Does anything listen on 127.0.0.1:PORT? A wedged githost accepts connections and never answers,
# so a healthz probe that fails doesn't mean the port is free; and anything that answers healthz
# holds it, even where a bare connect is refused.
port_held() { nc -z -G 2 127.0.0.1 "$1" >/dev/null 2>&1 || curl -s -m 3 -o /dev/null "http://127.0.0.1:$1/healthz" 2>/dev/null; }
# Who listens on PORT, for a message: "workerd pid 123, node pid 456".
port_holders() { lsof -nP -iTCP:"$1" -sTCP:LISTEN 2>/dev/null | awk 'NR > 1 { print $1 " pid " $2 }' | sort -u | paste -sd, - | sed 's/,/, /g'; }
# Can this see and signal the user's other processes? An agent's sandbox can't (pgrep "Cannot get
# process list", lsof and kill silent), and a stop there would see nothing to stop and say so.
can_see_processes() { pgrep -u "$(id -u)" -f . >/dev/null 2>&1; [ $? -le 1 ]; }
# Serves of this ROOT however they were started: node running the release's serve script, its
# working directory ROOT/release. Catches one that logs/serve.pgid doesn't name (a start killed
# before it wrote it, a file lost or replaced).
root_serves() { # ROOT
  for p in $(pgrep -f 'scripts/serve\.(ts|mjs)' 2>/dev/null); do
    lsof -nP -p "$p" -a -d cwd -Fn 2>/dev/null | grep -qxF "n$1/release" && echo "$p"
  done
}
# TERM a process group (or the one process, if it leads none), up to GRACE seconds, then KILL.
group_stop() { # PGID GRACE
  kill -TERM -"$1" 2>/dev/null || kill -TERM "$1" 2>/dev/null || return 0
  i=0; while { kill -0 -"$1" 2>/dev/null || kill -0 "$1" 2>/dev/null; } && [ "$i" -lt "$2" ]; do sleep 1; i=$((i + 1)); done
  if kill -0 -"$1" 2>/dev/null || kill -0 "$1" 2>/dev/null; then
    say "it didn't stop in $2 s; killing it and everything it started"
    kill -KILL -"$1" 2>/dev/null || kill -KILL "$1" 2>/dev/null || true
    i=0; while { kill -0 -"$1" 2>/dev/null || kill -0 "$1" 2>/dev/null; } && [ "$i" -lt 5 ]; do sleep 1; i=$((i + 1)); done
  fi
  ! { kill -0 -"$1" 2>/dev/null || kill -0 "$1" 2>/dev/null; }
}
# Stop ROOT's serve and everything in its process group (workerd, the git server, the containers):
# the group logs/serve.pgid names, if a process in it works in ROOT (else the id was reused: left
# alone), and any serve of ROOT that the file doesn't name. The serve leads a group of its own, so
# it outlives a start script killed before it could stop it (launchd kills a service ExitTimeOut
# seconds after asking it to stop, and a start blocked on a wedged githost can't run its trap in
# time). Then any engine or runner left on ROOT's state. Refuses where it can't see processes,
# rather than find nothing and report stopped. Fails if a group is still there after KILL.
serve_group_stop() { # ROOT GRACE
  can_see_processes || die "this shell can't see or signal your other processes (an agent's sandbox?), so it can't stop githost's serve: run it in a terminal of your own"
  f="$1/logs/serve.pgid"; groups=
  if [ -s "$f" ]; then
    g=$(cat "$f")
    lsof -nP -g "$g" -a -d cwd -Fn 2>/dev/null | grep -qF "n$1/" && groups=$g
  fi
  for p in $(root_serves "$1"); do
    case " $groups " in *" $p "*) ;; *) say "found a serve of $1 that logs/serve.pgid doesn't name (pid $p)"; groups="$groups $p" ;; esac
  done
  for g in $groups; do
    say "stopping githost's serve (process group $g)"
    group_stop "$g" "$2" || return 1
  done
  rm -f "$f"
  native_orphans_stop "$1"
}
# serve starts the engine and runner in process groups of their own, and stops them itself; a serve
# that was SIGKILLed can't, so they'd outlive it holding ROOT's state. Found by their --data under
# ROOT/state, so nothing else's processes are touched.
native_orphans_stop() { # ROOT
  pat="githost-(engine|runner) .*--data $1/state/"
  pgrep -f "$pat" >/dev/null 2>&1 || return 0
  say "stopping an engine or runner left from an earlier serve: $(pgrep -f "$pat" | tr '\n' ' ')"
  pkill -TERM -f "$pat" 2>/dev/null || true
  i=0; while pgrep -f "$pat" >/dev/null 2>&1 && [ "$i" -lt 10 ]; do sleep 1; i=$((i + 1)); done
  pkill -KILL -f "$pat" 2>/dev/null || true
}
# One of the release's own scripts, as it has it: scripts/NAME.ts, or scripts/NAME.mjs in releases
# from before githost moved to TypeScript.
release_script() { for x in ts mjs; do [ -f "$R/release/scripts/$1.$x" ] && { echo "scripts/$1.$x"; return; }; done; die "the release has no scripts/$1.ts"; }
# The agents' area: where the platform keeps runs and agents' folders, which agent sandboxes can
# read and write. Found from where this script runs (a checkout inside an agent's folder: the
# path above its run's runs/ or agents/), never named here; recorded in ROOT/dogfood.env at the
# first start, so later starts from ROOT's copy check it too.
area_of() { # DIR: the agents' area DIR is inside, or nothing
  case "$1/" in */runs/*/agents/*) echo "${1%%/runs/*}" ;; */agents/*) echo "${1%%/agents/*}" ;; esac
}
# Sign-in with real providers: the owner's Dev OAuth apps, in the auth Worker's dev env file
# (~/.config/githost/secrets/githost-auth.dev.env, the same folder the deploy reads; VizMode's
# layout). DOGFOOD_SECRETS_DIR overrides the folder. Values are read here and handed to the
# serve; they're never printed or written anywhere else.
signin_file() { echo "${DOGFOOD_SECRETS_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/githost/secrets}/githost-auth.dev.env"; }
envval() { # FILE KEY: KEY's value from an env file (KEY=value, optional quotes), not sourced
  sed -n "s/^[[:space:]]*$2[[:space:]]*=[[:space:]]*//p" "$1" 2>/dev/null | tail -1 | sed 's/[[:space:]]*$//; s/^"\(.*\)"$/\1/; s/^'"'"'\(.*\)'"'"'$/\1/'
}
signin_on() { # ROOT: prints the providers that are on; fails naming what's missing for half a pair
  F=$(signin_file); [ -f "$F" ] || return 0
  on=
  for P in GITHUB GOOGLE; do
    i=$(envval "$F" "${P}_CLIENT_ID"); s=$(envval "$F" "${P}_CLIENT_SECRET")
    if [ -n "$i" ] && [ -n "$s" ]; then on="$on $(echo "$P" | tr 'A-Z' 'a-z')"
    elif [ -n "$i" ]; then echo "dogfood: sign-in: ${P}_CLIENT_SECRET is missing or empty in $F, and ${P}_CLIENT_ID is set. Set both, or neither to turn it off." >&2; return 1
    elif [ -n "$s" ]; then echo "dogfood: sign-in: ${P}_CLIENT_ID is missing or empty in $F, and ${P}_CLIENT_SECRET is set. Set both, or neither to turn it off." >&2; return 1
    fi
  done
  echo "$on"
}
refuse_inside() { # ROOT AREA: checked as given and once resolved (symlinks)
  [ -n "$2" ] || return 0
  a=$(cd "$2" 2>/dev/null && pwd -P || echo "$2")
  case "$1/" in "$a"/*|"$2"/*)
    # DOGFOOD_ALLOW_AGENT_ROOT=1 is for testing this script inside an agent's sandbox only.
    [ "${DOGFOOD_ALLOW_AGENT_ROOT:-0}" = 1 ] || die "refusing ROOT $1: it is inside the agents' area ($2), which agent sandboxes can read and write. This runs as you, unsandboxed, and ROOT holds the admin token and the instance's state, so an agent could run code as you or rewrite the instance. Use a folder of your own outside it." ;;
  esac
}

# What runs is ROOT/release: dogfood's own clone, checked out at the verified SHA. It is never the
# owner's checkout (--checkout, where they may work): their edits never change what runs.
checkout() { # ROOT TAG SHA [OWNER_CHECKOUT]
  echo "$3" | grep -Eq '^[0-9a-f]{40}$' || die "SHA must be the full 40-hex commit (got '$3'): a prefix could be forged"
  # githost's code is public on GitHub, every release tag with it; the full-SHA check below is
  # what makes any origin safe. DOGFOOD_ORIGIN for another (a path or URL).
  ORIGIN=${DOGFOOD_ORIGIN:-https://github.com/c9r/githost.git}
  SRC=$ORIGIN
  if [ -n "${4:-}" ]; then
    # The owner's checkout: cloned from ORIGIN if absent; otherwise only its tags are fetched.
    if [ ! -e "$4" ]; then say "cloning githost into $4 (yours to work in)"; git clone -q "$ORIGIN" "$4"; fi
    git -C "$4" rev-parse --git-dir >/dev/null 2>&1 || die "$4 isn't a git checkout"
    git -C "$4" fetch -q --tags "$ORIGIN" 2>/dev/null || say "couldn't fetch tags into $4 from $ORIGIN; using what it has"
    SRC=$4
  fi
  [ -d "$1/release/.git" ] || git clone -q --no-checkout "$SRC" "$1/release"
  git -C "$1/release" remote set-url origin "$SRC"
  git -C "$1/release" fetch -q --force --tags origin
  git -C "$1/release" -c advice.detachedHead=false checkout -q --force "$2"
  verify "$1" "$3"
}
verify() { # ROOT SHA: HEAD must still be SHA (also at every start: nothing may have moved it)
  got=$(git -C "$1/release" rev-parse "HEAD^{commit}")
  [ "$got" = "$2" ] || die "ROOT/release is at $got, not $2: refusing to build or run it (a moved tag, or a changed copy?)"
}

# The record's source (RECORD_ORIGIN in dogfood.env): a path or a URL. A URL that needs a
# credential reads it from ROOT/secrets/record-auth (an Authorization header value, such as
# "Bearer …" or "Basic …"), kept in the mirror's own config (mirror_auth).
mirror_auth() { # ROOT ORIGIN: the mirror's credentials, kept in ROOT/mirror.git's own config, which only
  # the owner can read: githost's mirror token for this instance, and the record's credential when the
  # origin is http(s) and ROOT/secrets/record-auth has one. Every git command run in the mirror uses them.
  M="$1/mirror.git"; [ -d "$M" ] || git init -q --bare "$M"
  mirror_header "$M" "http://127.0.0.1:$PORT/" \
    "Authorization: Basic $(printf 'mirror:%s' "$(cat "$1/secrets/mirror-token")" | base64 | tr -d '\n')"
  case "$2" in http://*|https://*) ;; *) return 0 ;; esac
  [ -s "$1/secrets/record-auth" ] || return 0
  a=$(head -1 "$1/secrets/record-auth"); case "$a" in Authorization:*) a=${a#Authorization:}; a=${a# } ;; esac
  mirror_header "$M" "$2" "Authorization: $a"
}
mirror_header() { # REPO URL HEADER: http.URL.extraHeader in REPO's config, written to the file, so the
  # header is never in a git command's argv (printf is the shell's own; sed reads it on stdin).
  git -C "$1" config --remove-section "http.$2" 2>/dev/null || true
  printf '[http "%s"]\n\textraHeader = "%s"\n' "$2" "$(printf '%s' "$3" | sed 's/\\/\\\\/g; s/"/\\"/g')" >> "$1/config"
}

# The tools ROOT runs (everything an upgrade line calls from ROOT/tools), and where they live in the
# program repository.
TOOLS="dogfood.sh dogfood-setup.ts dogfood-enroll.ts dogfood-lib.ts dogfood-mint.ts dogfood-join.ts dogfood-storage.ts"
TOOLS_PATH=projects/selfhost/tools
# Tools reach ROOT only by the owner's choice of an exact commit (`tools SHA`), as releases do:
# the program repository is agent-writable, and ROOT/tools runs as the owner, unsandboxed. A start
# only says when program main's tools differ from ROOT's, and the line that takes them.
tools_notice() { # ROOT
  M="$1/mirror.git"; [ -d "$M" ] || return 0
  main=$(git -C "$M" rev-parse -q --verify "refs/heads/main^{commit}" 2>/dev/null) || return 0
  for f in $TOOLS; do
    want=$(git -C "$M" rev-parse -q --verify "$main:$TOOLS_PATH/$f" 2>/dev/null) || return 0
    have=$(git hash-object "$1/tools/$f" 2>/dev/null || echo none)
    if [ "$want" != "$have" ]; then
      say "newer dogfood tools are on program main ($(git -C "$M" log -1 --format='%h %s' "$main" -- "$TOOLS_PATH" | cut -c1-90)). To take them: sh $1/tools/dogfood.sh tools $main"
      return 0
    fi
  done
}

# One mirror pass. As agent `mirror`, its token given to git in the environment, never argv.
mirror() { # ROOT: one pass; returns 1 if it failed or was refused
  . "$1/dogfood.env"
  # One pass at a time: the minute loop's, `mirror`'s and `master`'s never overlap. A lock older
  # than ten minutes is a pass that died, and is taken over.
  L="$1/mirror.lock"
  if ! mkdir "$L" 2>/dev/null; then
    [ -n "$(find "$L" -maxdepth 0 -mmin +10 2>/dev/null)" ] || { echo "dogfood: a mirror pass is already running"; return 1; }
    rm -rf "$L"; mkdir "$L" || return 1
  fi
  mirror_pass "$1"; rc=$?; rmdir "$L" 2>/dev/null || true; return $rc
}
mirror_pass() { # ROOT
  . "$1/dogfood.env"
  case "${MIRROR:-in}" in off) return 0 ;; in|out) ;; *) echo "dogfood: MIRROR=$MIRROR: in, out or off"; return 1 ;; esac
  OLD=${MIRROR_ORIGIN:-${RECORD_ORIGIN:-http://127.0.0.1:7711/git/program.git}}; NEW=${DOGFOOD_MASTER_URL:-http://127.0.0.1:$PORT/githost/program.git}
  M="$1/mirror.git"; [ -d "$M" ] || git init -q --bare "$M"
  # Either way the follower becomes a copy of the master: rewritten and deleted branches included.
  # Going out, a write to the follower since the last pass (an agent not yet repointed) is carried
  # to the master when it fast-forwards, and otherwise left on the follower for a person; it is
  # never overwritten (carry_out).
  if [ "$MIRROR" = in ]; then FROM=$OLD TO=$NEW; else FROM=$NEW TO=$OLD; fi; FORCE="--force --prune"
  (
    mirror_auth "$1" "$OLD"
    git -C "$M" fetch -q --prune "$FROM" '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*' || { echo "dogfood: mirror $MIRROR: fetch from $FROM failed"; exit 1; }
    KEEP=
    if [ "$MIRROR" = out ]; then carry_out "$1" || exit 1; fi
    # Out, the push lands on the origin's own hooks (a local path runs them too): REMOTE_USER names
    # the pusher there, so the origin's push log credits `mirror`.
    [ "$MIRROR" = out ] && { REMOTE_USER=mirror; export REMOTE_USER; }
    # shellcheck disable=SC2086
    if git -C "$M" push --porcelain $FORCE "$TO" 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*' $KEEP > "$1/logs/mirror.last" 2>&1; then
      u=$(grep -cE '^[-*+]' "$1/logs/mirror.last" | tr -d ' ')
      [ "$u" = 0 ] || echo "dogfood: mirror $MIRROR: $u refs updated"
      if [ "$MIRROR" = out ]; then
        git -C "$M" ls-remote "$TO" 'refs/heads/*' 'refs/tags/*' | grep -v '\^{}$' | sort -k2 > "$1/logs/mirror.out.pushed.new" && mv "$1/logs/mirror.out.pushed.new" "$1/logs/mirror.out.pushed"
      fi
    else
      echo "dogfood: mirror $MIRROR: refused, left for a person:"; grep -E '^!|error' "$1/logs/mirror.last"; exit 1
    fi
  )
}

# Going out: what was written to the follower since the last pass (logs/mirror.out.pushed holds
# what the follower had after it). A new branch or tag, or a branch moved forward from the
# master's, is pushed to the master first, so the follower's copy loses nothing. Anything else
# (diverged, or deleted on the master meanwhile) is kept off this pass's push (KEEP, negative
# refspecs) and named in logs/mirror.held, for a person.
carry_out() { # ROOT; uses M, OLD, NEW; sets KEEP
  git -C "$M" fetch -q --no-tags --prune "$OLD" '+refs/heads/*:refs/follower/heads/*' '+refs/tags/*:refs/follower/tags/*' || { echo "dogfood: mirror out: fetch from $OLD failed"; return 1; }
  B="$1/logs/mirror.out.pushed"; [ -f "$B" ] || git -C "$M" for-each-ref --format='%(objectname) %(refname)' refs/heads refs/tags | sort -k2 > "$B"
  : > "$1/logs/mirror.held"; CARRY=
  git -C "$M" for-each-ref --format='%(objectname) %(refname)' refs/follower > "$1/logs/mirror.follower"
  while read -r f fr; do
    r=refs/${fr#refs/follower/}
    last=$(awk -v r="$r" '$2 == r { print $1 }' "$B")
    [ "$f" = "$last" ] && continue
    m=$(git -C "$M" rev-parse -q --verify "$r" 2>/dev/null || true)
    [ "$f" = "$m" ] && continue
    if [ -z "$m" ] && [ -z "$last" ]; then CARRY="$CARRY $f:$r"
    elif [ -n "$m" ] && case "$r" in refs/heads/*) git -C "$M" merge-base --is-ancestor "$m" "$f" ;; *) false ;; esac; then CARRY="$CARRY $f:$r"
    elif [ -n "$m" ] && git -C "$M" merge-base --is-ancestor "$f" "$m" 2>/dev/null; then :
    else KEEP="$KEEP ^$r"; echo "$r follower $f master ${m:-deleted}" >> "$1/logs/mirror.held"
    fi
  done < "$1/logs/mirror.follower"
  if [ -n "$CARRY" ]; then
    # shellcheck disable=SC2086
    git -C "$M" push -q "$NEW" $CARRY 2>> "$1/logs/mirror.last" || { echo "dogfood: mirror out: carrying the follower's new commits to the master failed; nothing pushed out"; return 1; }
    for c in $CARRY; do git -C "$M" update-ref "${c#*:}" "${c%%:*}"; done
    echo "dogfood: mirror out: carried $(echo $CARRY | wc -w | tr -d ' ') refs written to the follower over to the master"
  fi
  [ -s "$1/logs/mirror.held" ] && { echo "dogfood: mirror out: left on the follower for a person (diverged from the master):"; sed 's/^/  /' "$1/logs/mirror.held"; }
  return 0
}

# The refs (heads and tags) of the record's two sides, each sorted: "<sha> <ref>" per line.
refs_of() { # ROOT WHICH(old|new)
  . "$1/dogfood.env"
  OLD=${MIRROR_ORIGIN:-${RECORD_ORIGIN:-http://127.0.0.1:7711/git/program.git}}; NEW=${DOGFOOD_MASTER_URL:-http://127.0.0.1:$PORT/githost/program.git}
  (
    mirror_auth "$1" "$OLD"
    if [ "$2" = old ]; then U=$OLD; else U=$NEW; fi
    git -C "$1/mirror.git" ls-remote "$U" 'refs/heads/*' 'refs/tags/*' | grep -v '\^{}$' | sort -k2
  )
}

# The LaunchAgent that keeps ROOT's dogfood running (macOS): rendered from ROOT, never committed.
LABEL=ai.githost.dogfood
plist_path() { echo "${DOGFOOD_LAUNCHAGENTS_DIR:-$HOME/Library/LaunchAgents}/$LABEL.plist"; }
service_running() { # is ROOT's LaunchAgent loaded and running?
  [ "${DOGFOOD_NO_LAUNCHCTL:-0}" = 1 ] && return 1
  launchctl print "gui/$(id -u)/$LABEL" 2>/dev/null | grep -q 'state = running'
}
render_plist() { # ROOT
  # ProcessType: without one, launchd throttles the job's CPU and disk, so on a busy machine every
  # build and test outranks the server they all push to. Interactive has an app's limits: none.
  # launchd starts with a bare PATH: keep the one this was installed from, where node, pnpm and cargo are.
  cat <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/sh</string><string>$1/tools/dogfood.sh</string><string>start</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>30</integer>
  <key>ExitTimeOut</key><integer>45</integer>
  <key>ProcessType</key><string>Interactive</string>
  <key>WorkingDirectory</key><string>$1</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>$PATH</string><key>DOGFOOD_SERVICE</key><string>1</string></dict>
  <key>StandardOutPath</key><string>$1/logs/dogfood.log</string>
  <key>StandardErrorPath</key><string>$1/logs/dogfood.log</string>
</dict>
</plist>
PLIST
}

cmd=${1:-}
case "$cmd" in
start)
  if [ $# -ge 4 ]; then
    # From a checkout: (re)install at TAG/SHA under ROOT, then start ROOT's copy.
    R=$2 TAG=$3 SHA=$4 OWNER_LOGIN= RECORD= CHECKOUT= INSTALL_ONLY=; shift 4
    while [ $# -gt 0 ]; do
      case "$1" in
        --owner) OWNER_LOGIN=${2:?--owner LOGIN: the githost login you sign in as}; shift 2 ;;
        --record) RECORD=${2:?--record PATH_OR_URL: the program repository to show and mirror}; shift 2 ;;
        --checkout) CHECKOUT=${2:?--checkout PATH: your githost checkout}; shift 2 ;;
        --install-only) INSTALL_ONLY=1; shift ;;
        *) die "unknown option $1 (--owner LOGIN, --record PATH_OR_URL, --checkout PATH, --install-only)" ;;
      esac
    done
    case "$R" in /*) ;; *) R="$PWD/$R" ;; esac
    AREA=$(area_of "$SELF_DIR")
    refuse_inside "$R" "$AREA"; mkdir -p "$R"; R=$(cd "$R" && pwd -P); refuse_inside "$R" "$AREA"; chmod 700 "$R"
    [ -z "$CHECKOUT" ] && [ -f "$R/dogfood.env" ] && CHECKOUT=$(sed -n 's/^CHECKOUT=//p' "$R/dogfood.env")
    if [ -n "$CHECKOUT" ]; then case "$CHECKOUT" in /*) ;; *) CHECKOUT="$PWD/$CHECKOUT" ;; esac; fi
    # An earlier dogfood ran from ROOT/githost; ROOT/release replaces it.
    [ -d "$R/githost/.git" ] && [ ! -d "$R/release" ] && { say "replacing ROOT/githost with ROOT/release"; rm -rf "$R/githost"; }
    # Never move the release under a running instance.
    P=$(sed -n 's/^PORT=//p' "$R/dogfood.env" 2>/dev/null || true); P=${P:-${DOGFOOD_PORT:-7800}}
    port_held "$P" && die "127.0.0.1:$P is in use: if it is this dogfood, stop it (sh $R/tools/dogfood.sh service stop, or Ctrl-C in its terminal) before moving it to another release; otherwise set DOGFOOD_PORT"
    # Moving to another release: keep the state as it was. githost's migrations go forward only,
    # so this copy, with the old release, is the way back (an APFS clone: instant, no extra space).
    OLD_SHA=$(cat "$R/release.sha" 2>/dev/null || true)
    if [ -n "$OLD_SHA" ] && [ "$OLD_SHA" != "$SHA" ] && [ -d "$R/state" ] && [ -n "$(ls -A "$R/state")" ]; then
      OLD_TAG=$(sed -n 's/^TAG=//p' "$R/dogfood.env" 2>/dev/null || true)
      rm -rf "$R/state.before-upgrade" "$R/state.before-upgrade.release"
      cp -cRp "$R/state" "$R/state.before-upgrade" 2>/dev/null || { rm -rf "$R/state.before-upgrade"; cp -Rp "$R/state" "$R/state.before-upgrade"; } || die "couldn't copy ROOT/state before the upgrade"
      echo "${OLD_TAG:-?} $OLD_SHA" > "$R/state.before-upgrade.release"
      say "upgrading from ${OLD_TAG:-$OLD_SHA} to $TAG; the state as it was is in $R/state.before-upgrade until $TAG has started and answers (to go back before then: that release, with this state)"
    fi
    checkout "$R" "$TAG" "$SHA" "$CHECKOUT"
    # The build's caches are ROOT's own unless DOGFOOD_CACHE / DOGFOOD_CARGO_TARGET_DIR name shared
    # ones (the tests share one across their instances, so the same Rust isn't built again).
    C=${DOGFOOD_CACHE:-$R/cache}
    mkdir -p "$R/tools" "$R/state" "$R/logs" "${DOGFOOD_CARGO_TARGET_DIR:-$R/target}" "$C/cargo" "$C/pnpm-store" "$C/xdg"
    mkdir -m 700 -p "$R/secrets"
    for s in acceptance-token auth-secret; do [ -s "$R/secrets/$s" ] || (umask 077; openssl rand -hex 32 > "$R/secrets/$s"); done
    if [ ! -f "$R/dogfood.env" ]; then
      # AGENTS_DIR: where enrollment writes agents' tokens (the run this checkout belongs to).
      case "$SELF_DIR" in */agents/*) AGENTS="${SELF_DIR%%/agents/*}/agents" ;; *) AGENTS= ;; esac
      printf '# Read by ROOT/tools at each start.\nPORT=%s\nCACHE=%s\nAGENTS_DIR=%s\nMIRROR=in\n' "${DOGFOOD_PORT:-7800}" "$C" "$AGENTS" > "$R/dogfood.env"
    fi
    setenv() { grep -v "^$1=" "$R/dogfood.env" > "$R/dogfood.env.new" || true; echo "$1=$2" >> "$R/dogfood.env.new"; mv "$R/dogfood.env.new" "$R/dogfood.env"; }
    [ -z "$OWNER_LOGIN" ] || setenv OWNER_LOGIN "$OWNER_LOGIN"
    [ -z "$RECORD" ] || setenv RECORD_ORIGIN "$RECORD"
    [ -z "$CHECKOUT" ] || setenv CHECKOUT "$CHECKOUT"
    [ -z "$AREA" ] || setenv AGENTS_AREA "$AREA"
    setenv TAG "$TAG"
    echo "$SHA" > "$R/release.sha"
    for f in $TOOLS; do
      [ "$SELF_DIR/$f" -ef "$R/tools/$f" ] || cp "$SELF_DIR/$f" "$R/tools/$f"
    done
    rm -f "$R/installed"
    # --install-only: for a service, which starts ROOT's copy itself (`service start`).
    [ -z "$INSTALL_ONLY" ] || { say "installed $TAG under $R; start it with: sh $R/tools/dogfood.sh service start (or: sh $R/tools/dogfood.sh start)"; exit 0; }
    exec sh "$R/tools/dogfood.sh" start
  fi
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh start, or the first time: dogfood.sh start ROOT TAG SHA --owner LOGIN"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"; refuse_inside "$R" "${AGENTS_AREA:-}"
  tools_notice "$R"
  SHA=$(cat "$R/release.sha"); verify "$R" "$SHA"
  export CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="${DOGFOOD_CARGO_TARGET_DIR:-$R/target}" pnpm_config_store_dir="$CACHE/pnpm-store" XDG_CACHE_HOME="$CACHE/xdg"
  if [ "$(cat "$R/installed" 2>/dev/null)" != "$SHA" ]; then
    say "building githost at $SHA (the first time takes a while)"
    # Fetch the release's crates ourselves: when pnpm finds its lockfile unchanged it skips
    # postinstall, whose `cargo fetch` an upgrade that adds a crate needs (serve builds --offline).
    (cd "$R/release" && pnpm install --frozen-lockfile && cargo fetch --locked) && echo "$SHA" > "$R/installed"
  fi
  ulimit -n 65536 2>/dev/null || ulimit -n "$(ulimit -Hn)" 2>/dev/null || true
  # A serve an earlier start left behind (its script was killed before it could stop it) goes first.
  mkdir -p "$R/logs"
  serve_group_stop "$R" 30 || die "githost's serve from an earlier start (process group $(cat "$R/logs/serve.pgid")) survived SIGKILL"
  port_held "$PORT" && die "127.0.0.1:$PORT is in use ($(port_holders "$PORT")): is dogfood running in another terminal?"

  # Serve in a process group of its own, so stopping it stops everything it started (workerd,
  # the git server, the containers) and nothing outlives this script holding ports. The group's
  # id is the serve's pid, kept in logs/serve.pgid so `service stop` and the next start can stop
  # it even when this script is gone; dogfood: serve pid N in the log lets a test check the group.
  SERVE= LOOP= WORK=
  stop() { # STATUS
    trap - INT TERM HUP EXIT
    say "stopping"
    [ -z "$LOOP" ] || kill "$LOOP" 2>/dev/null || true
    # The minute's work (a mirror pass, enrolling, a backup) and the git or node it is waiting on.
    [ -z "$WORK" ] || { pkill -TERM -P "$WORK" 2>/dev/null || true; kill "$WORK" 2>/dev/null || true; }
    serve_group_stop "$R" 30 || say "githost's serve (process group $SERVE) survived SIGKILL"
    wait 2>/dev/null || true
    if port_held "$PORT"; then say "stopped, but 127.0.0.1:$PORT is still in use ($(port_holders "$PORT"))"
    else say "stopped; nothing left running"; fi
    exit "$1"
  }
  trap 'stop 130' INT; trap 'stop 143' TERM; trap 'stop 129' HUP; trap 'stop $?' EXIT
  SERVE_SCRIPT=$(release_script serve) || exit 1
  signin_on "$R" >/dev/null || exit 1; ON=$(signin_on "$R")
  [ -z "$ON" ] || say "sign-in with:$ON (Dev apps, from $(signin_file))"
  set -m # the next background job leads its own process group
  (
    cd "$R/release"
    # Sign-in callbacks are built from PUBLIC_ORIGIN. The owner's Dev OAuth apps (GitHub, Google)
    # register http://localhost:7800/signin/{github,google}/callback: localhost rather than
    # 127.0.0.1, which Google may refuse. dogfood.env can set PUBLIC_ORIGIN for another port.
    PUBLIC_ORIGIN=${PUBLIC_ORIGIN:-http://localhost:$PORT}
    # wrangler dev keeps every request's trace in a local store (X_LOCAL_OBSERVABILITY, on by
    # default) that only grows: off here, and the old one goes at each start. It holds no githost data.
    X_LOCAL_OBSERVABILITY=false; export X_LOCAL_OBSERVABILITY; rm -rf "$R/state/wrangler/v3/observability"
    export PORT PUBLIC_ORIGIN GITHOST_STATE_DIR="$R/state"
    ACCEPTANCE_TOKEN="$(cat "$R/secrets/acceptance-token")"; AUTH_SECRET="$(cat "$R/secrets/auth-secret")"
    export ACCEPTANCE_TOKEN AUTH_SECRET
    # The auth Worker's names (VizMode's) onto the ones this release's gateway reads (AUTH_*).
    F=$(signin_file)
    case " $ON " in *" github "*)
      AUTH_GITHUB_CLIENT_ID=$(envval "$F" GITHUB_CLIENT_ID); AUTH_GITHUB_CLIENT_SECRET=$(envval "$F" GITHUB_CLIENT_SECRET)
      export AUTH_GITHUB_CLIENT_ID AUTH_GITHUB_CLIENT_SECRET ;;
    esac
    case " $ON " in *" google "*)
      AUTH_GOOGLE_CLIENT_ID=$(envval "$F" GOOGLE_CLIENT_ID); AUTH_GOOGLE_CLIENT_SECRET=$(envval "$F" GOOGLE_CLIENT_SECRET)
      export AUTH_GOOGLE_CLIENT_ID AUTH_GOOGLE_CLIENT_SECRET ;;
    esac
    exec node "$SERVE_SCRIPT"
  ) &
  SERVE=$!
  set +m
  echo "$SERVE" > "$R/logs/serve.pgid"
  say "serve pid $SERVE"
  until curl -fsS -m 5 -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null; do
    kill -0 "$SERVE" 2>/dev/null || { die "githost stopped before it was ready (its log is above)"; }
    sleep 2
  done
  # The record, you and the mirror: made the first time, checked every time (dogfood-setup.ts).
  node "$R/tools/dogfood-setup.ts" --owner "${OWNER_LOGIN:?no OWNER_LOGIN in $R/dogfood.env: start once with --owner LOGIN}" || die "setup failed (above); Ctrl-C is not needed, fix and start again"
  # The copy an upgrade made (start, above) is only for the upgrade: this release has started, answers
  # healthz (the engine included) and passed setup's checks, so it goes now. No old data is kept.
  if [ -e "$R/state.before-upgrade" ] || [ -e "$R/state.before-upgrade.release" ]; then
    rm -rf "$R/state.before-upgrade" "$R/state.before-upgrade.release" && say "the upgrade's copy of the old state is removed: ${TAG:-the new release} serves"
  fi
  where="in $R/secrets/owner-token"
  # The clipboard is a convenience: a Mac without one (or a session that can't reach it) still starts.
  if [ -s "$R/secrets/owner-token" ] && command -v pbcopy >/dev/null && pbcopy < "$R/secrets/owner-token" 2>/dev/null; then where="on your clipboard (also $where)"; fi
  echo
  say "serving githost ${TAG:-} ($SHA) from $R/release, dogfood's own copy at that commit${CHECKOUT:+: your edits in $CHECKOUT do not change what runs}."
  # With no identity linked yet, setup opened a one-time sign-in link (ROOT/secrets/signin.html):
  # that is the way in, and the token stays the fallback.
  if [ -s "$R/secrets/signin.html" ]; then how="with the sign-in link setup opened (or your token, $where)"
  elif [ "$ON" != "" ]; then how="with${ON} (or your token, $where)"
  else how="with your token, $where"; fi
  say "ready: ${PUBLIC_ORIGIN:-http://localhost:$PORT}/githost/program, sign in as $OWNER_LOGIN $how. (Use this host in the browser: sign-in returns to it.)"
  if [ "${MIRROR:-in}" = out ]; then say "this githost is the record's master; every minute it mirrors out to ${MIRROR_ORIGIN:-${RECORD_ORIGIN:-7711}}."
  else say "the mirror follows ${RECORD_ORIGIN:-7711} every minute."; fi
  [ "${DOGFOOD_SERVICE:-0}" = 1 ] && say "running as a service: sh $R/tools/dogfood.sh service stop stops it" || say "Ctrl-C stops everything."
  echo
  while :; do
    kill -0 "$SERVE" 2>/dev/null || { die "githost stopped (its log is above)"; }
    # The minute's work runs in the background and this waits for it, so a stop (Ctrl-C, or launchd's
    # TERM) runs its trap at once, even when a pass hangs on a githost that stopped answering.
    (
      mirror "$R" || true
      # While this is the master, an agent spawned since gets its credentials within a minute.
      [ "${MIRROR:-in}" = out ] && { node "$R/tools/dogfood-enroll.ts" --all --new-only || true; }
      # Backups on a schedule: every BACKUP_HOURS (dogfood.env; 24 while this is the master, else off).
      . "$R/dogfood.env"; H=${BACKUP_HOURS:-}; [ -n "$H" ] || { [ "${MIRROR:-in}" = out ] && H=24 || H=0; }
      # A failed one waits an hour before the next try (logs/backup.tried), never a retry every minute:
      # each try opens an export snapshot on every repository, and a busy master is the worst time.
      if [ "$H" -gt 0 ] && [ -z "$(find "$R/backups/latest/" -maxdepth 0 -mmin -$((H * 60)) 2>/dev/null)" ] \
        && [ -z "$(find "$R/logs/backup.tried" -maxdepth 0 -mmin -60 2>/dev/null)" ]; then
        touch "$R/logs/backup.tried"
        sh "$R/tools/dogfood.sh" backup || say "the scheduled backup failed (above); it's tried again in an hour"
      fi
    ) & WORK=$!; wait "$WORK" || true; WORK=
    sleep 60 & LOOP=$!; wait "$LOOP" || true; LOOP=
  done
  ;;
backup)
  # pnpm backup backup (docs/BACKUP.md) with the admin token, into a new dated directory. Only a
  # complete backup counts among the newest BACKUP_KEEP; a failed one stays as <time>.failed.
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh backup"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"
  B="$R/backups"; T=$(date -u +%Y-%m-%dT%H%M%SZ); mkdir -p "$B"; t0=$(date +%s); BACKUP_SCRIPT=$(release_script backup) || exit 1
  if (cd "$R/release" && GITHOST_URL="http://127.0.0.1:$PORT" GITHOST_TOKEN="$(cat "$R/secrets/acceptance-token")" \
      node "$BACKUP_SCRIPT" backup "$B/$T.partial"); then
    mv "$B/$T.partial" "$B/$T" && ln -sfn "$T" "$B/latest" && rm -rf "$B"/*.failed
    ls -1d "$B"/20*Z | sort -r | tail -n +$((${BACKUP_KEEP:-7} + 1)) | while read -r old; do rm -rf "$old"; done
    say "backup $T: done in $(( $(date +%s) - t0 )) s, $(du -sh "$B/$T" | cut -f1)"
  else
    mv "$B/$T.partial" "$B/$T.failed" 2>/dev/null || true
    die "backup $T FAILED after $(( $(date +%s) - t0 )) s; see $B/$T.failed/backup.json"
  fi
  ;;
mirror)
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh mirror"
  R=$(cd "$SELF_DIR/.." && pwd -P); mkdir -p "$R/logs"; mirror "$R"
  ;;
master)
  # The record's master: `on` makes this githost the master (MIRROR=out), `off` hands it back to
  # the origin (MIRROR=in). Each refuses unless both sides hold the same refs after a last pass in
  # the old direction, so nothing written on either side is lost. Writes to the side giving up
  # being master must have stopped first: that's the owner's side's step (see `master` below).
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh master on|off"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"; mkdir -p "$R/logs"
  WANT=${2:-}
  case "$WANT" in on) MFROM=in MTO=out ;; off) MFROM=out MTO=in ;; *) die "master on|off (now: $([ "${MIRROR:-in}" = out ] && echo on || echo off))" ;; esac
  curl -fsS -m 5 -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null || die "githost isn't answering on 127.0.0.1:$PORT: start it first"
  [ "${MIRROR:-in}" = "$MFROM" ] || die "master is already $WANT (MIRROR=${MIRROR:-in})"
  say "a last pass in the old direction ($MFROM), waiting for any pass under way"
  i=0; until mirror "$R"; do i=$((i + 1)); [ $i -lt 30 ] || die "the last pass failed or stayed busy for a minute (logs/mirror.last); nothing changed"; sleep 2; done
  refs_of "$R" old > "$R/logs/master.old" || die "couldn't list the origin's refs; nothing changed"
  refs_of "$R" new > "$R/logs/master.new" || die "couldn't list this githost's refs; nothing changed"
  # Going out, writes to the origin after this pass don't block: the first pass out carries them over
  # (carry_out), measured against what this githost holds now, which is what the origin held then.
  if [ "$MTO" = out ]; then
    cmp -s "$R/logs/master.old" "$R/logs/master.new" || say "the origin moved since the last pass ($(diff "$R/logs/master.old" "$R/logs/master.new" | grep -c '^<') refs); the first pass out carries those over"
    cp "$R/logs/master.new" "$R/logs/mirror.out.pushed"
  elif ! cmp -s "$R/logs/master.old" "$R/logs/master.new"; then
    say "the two sides differ after the last pass, so something is still writing to one of them:"
    diff "$R/logs/master.old" "$R/logs/master.new" | head -20
    die "nothing changed. Stop the writes, then run master $WANT again."
  else
    say "both sides hold the same $(wc -l < "$R/logs/master.new" | tr -d ' ') refs"
  fi
  grep -v '^MIRROR=' "$R/dogfood.env" > "$R/dogfood.env.new" || true; echo "MIRROR=$MTO" >> "$R/dogfood.env.new"; mv "$R/dogfood.env.new" "$R/dogfood.env"
  if [ "$MTO" = out ]; then
    say "this githost is now the master: http://127.0.0.1:$PORT/githost/program.git. Every minute it mirrors out to the origin, which only follows now."
    say "agents come over at their next session start (agent-programs points their clones here, with the credentials enrollment put in their folders)."
    say "until then, what they push to the origin is carried here every minute (or held for a person if it diverged)."
    say "the way back: stop agents' writes here, then: sh $R/tools/dogfood.sh master off"
  else
    say "the origin is the master again; this githost follows it every minute. Point agents' remotes back at the origin."
  fi
  ;;
cutover)
  # The owner's one command to make this githost the record's master: run as a service, enroll
  # every agent (credentials in its own folder), then master on. Rerunning is safe.
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh cutover"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"; mkdir -p "$R/logs"
  [ "${MIRROR:-in}" = out ] && { say "this githost is already the master"; node "$R/tools/dogfood-enroll.ts" --all || true; exit 0; }
  if ! service_running; then
    curl -fsS -m 5 -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null && die "a dogfood is running in a terminal: Ctrl-C it, then run cutover again (it starts dogfood as a service)"
    sh "$R/tools/dogfood.sh" service install || exit 1
    sh "$R/tools/dogfood.sh" service start || exit 1
  fi
  say "waiting for the service's dogfood to be ready (logs/dogfood.log)"
  i=0; until curl -fsS -m 5 -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null && [ -s "$R/secrets/mirror-token" ]; do
    i=$((i + 1)); [ $i -lt 300 ] || die "not ready after 10 minutes; see $R/logs/dogfood.log"; sleep 2
  done
  # agent-programs also enrolls each agent at its session start, so a failure here only warns.
  node "$R/tools/dogfood-enroll.ts" --all || say "enrolling agents from here failed (above); agent-programs enrolls each at its next session start"
  sh "$R/tools/dogfood.sh" master on || exit 1
  ;;
service)
  # Keep ROOT's dogfood running as a macOS LaunchAgent: started at login, restarted if it stops.
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh service install|start|stop|remove|status"
  R=$(cd "$SELF_DIR/.." && pwd -P); P=$(plist_path); D="gui/$(id -u)"
  lc() { [ "${DOGFOOD_NO_LAUNCHCTL:-0}" = 1 ] && { echo "(launchctl $*)"; return 0; }; launchctl "$@"; }
  case "${2:-}" in
    install)
      mkdir -p "$(dirname "$P")" "$R/logs"; render_plist "$R" > "$P.new"
      if command -v plutil >/dev/null; then plutil -lint -s "$P.new" || { rm -f "$P.new"; die "the rendered plist doesn't lint; nothing installed"; }; fi
      mv "$P.new" "$P"; say "installed $P (logs: $R/logs/dogfood.log). Start it with: sh $R/tools/dogfood.sh service start" ;;
    start)
      [ -f "$P" ] || die "not installed: sh $R/tools/dogfood.sh service install"
      lc bootstrap "$D" "$P" 2>/dev/null || lc kickstart "$D/$LABEL"; say "started; it restarts if it stops, and at login. Logs: $R/logs/dogfood.log" ;;
    stop)
      lc bootout "$D/$LABEL" 2>/dev/null || true
      # launchd stops the start script; the serve leads a group of its own and is stopped here too,
      # in case the script was killed before it could. Then the port has to be free, or this fails.
      . "$R/dogfood.env"
      serve_group_stop "$R" "${DOGFOOD_STOP_GRACE:-30}" || die "githost's serve (process group $(cat "$R/logs/serve.pgid")) survived SIGKILL; nothing else done"
      # workerd lets go of the port a moment after its group is gone: give it the grace too.
      i=0; while port_held "$PORT" && [ "$i" -lt "${DOGFOOD_STOP_GRACE:-30}" ]; do sleep 1; i=$((i + 1)); done
      port_held "$PORT" && die "stopped the service, but 127.0.0.1:$PORT still answers ($(port_holders "$PORT")), and it isn't a serve of $R: stop that, then service start"
      say "stopped; 127.0.0.1:$PORT is free (still installed: service start runs it again)" ;;
    remove) sh "$R/tools/dogfood.sh" service stop || exit 1; rm -f "$P"; say "removed" ;;
    status) [ -f "$P" ] && say "installed: $P" || say "not installed"; lc print "$D/$LABEL" 2>/dev/null | grep -E '^\s*(state|pid|last exit code) =' || say "not running as a service" ;;
    *) die "service install|start|stop|remove|status" ;;
  esac
  ;;
tools)
  # Take the dogfood tools from the program repository at commit SHA (the full 40 hex), into ROOT/tools.
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh tools SHA"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"; refuse_inside "$R" "${AGENTS_AREA:-}"
  T_SHA=${2:-}; echo "$T_SHA" | grep -Eq '^[0-9a-f]{40}$' || die "tools SHA: the full 40-hex program commit (got '$T_SHA'): a prefix could be forged"
  M="$R/mirror.git"; [ -d "$M" ] || git init -q --bare "$M"
  SRC=${RECORD_ORIGIN:-http://127.0.0.1:7711/git/program.git}
  ( [ -f "$R/secrets/mirror-token" ] && mirror_auth "$R" "$SRC"
    git -C "$M" fetch -q "$SRC" '+refs/heads/*:refs/heads/*' ) || say "couldn't fetch from $SRC; looking in what ROOT has"
  git -C "$M" cat-file -e "$T_SHA^{commit}" 2>/dev/null || die "commit $T_SHA isn't in the program repository ($SRC)"
  N="$R/tools.new"; rm -rf "$N"; mkdir -p "$N"
  for f in $TOOLS; do
    git -C "$M" cat-file -e "$T_SHA:$TOOLS_PATH/$f" 2>/dev/null || { rm -rf "$N"; die "$T_SHA has no $TOOLS_PATH/$f: is it a program commit with the dogfood tools?"; }
    git -C "$M" cat-file blob "$T_SHA:$TOOLS_PATH/$f" > "$N/$f"
  done
  sh -n "$N/dogfood.sh" || { rm -rf "$N"; die "$T_SHA's dogfood.sh doesn't parse; nothing changed"; }
  OLD_T=$(cat "$R/tools.sha" 2>/dev/null || true)
  # mv, not cp: a running dogfood.sh keeps reading the file it opened; the next start runs the new one.
  for f in $TOOLS; do mv "$N/$f" "$R/tools/$f"; done; rmdir "$N"
  echo "$T_SHA" > "$R/tools.sha"
  if [ -n "$OLD_T" ] && git -C "$M" cat-file -e "$OLD_T^{commit}" 2>/dev/null; then
    say "tools: $(git -C "$M" log --format='%h %s' "$OLD_T..$T_SHA" -- "$TOOLS_PATH" | head -5 | tr '\n' ';' | sed 's/;$//')"
  fi
  say "tools now at $T_SHA; a running dogfood takes them at its next start (Ctrl-C, then start)"
  ;;
signin)
  # Which providers the dogfood's sign-in will offer, from the auth Worker's dev env file, without
  # starting anything or printing a value. Exits 1 naming what's missing for half a pair.
  F=$(signin_file)
  [ -f "$F" ] || { say "sign-in: no $F, so tokens only (no GitHub or Google sign-in)"; exit 0; }
  ON=$(signin_on "") || exit 1
  [ -n "$ON" ] && say "sign-in with:$ON, from $F; register the callbacks at http://localhost:${DOGFOOD_PORT:-7800}/signin/<provider>/callback" || say "sign-in: $F has no complete provider (GITHUB_ or GOOGLE_CLIENT_ID and _SECRET), so tokens only"
  ;;
*) sed -n '2,39p' "$0"; exit 2 ;;
esac
