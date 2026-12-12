#!/bin/sh
# dogfood.sh: the program's long-running githost instance ("dogfood"), supervised by launchd.
#
#   sh dogfood.sh install ROOT TAG SHA [--owner LOGIN]  once, by the owner, in their own terminal: check out githost
#                                    at TAG under ROOT (<root>), refuse unless it is the
#                                    full 40-hex commit SHA, make the secrets and caches, copy the
#                                    tools to ROOT/tools, write and load both LaunchAgents. Rerun to
#                                    refresh ROOT's tools and plists. With --owner, then runs
#                                    dogfood-setup.mjs (the record, you, the mirror) and puts your
#                                    sign-in token on the clipboard.
#   sh dogfood.sh prepare ROOT TAG SHA  install without loading anything into launchd
# Everything else runs from ROOT's copy, ROOT/tools/dogfood.sh:
#   start|stop|restart|status
#   upgrade TAG SHA                  stop, check out TAG, verify SHA, install, start
#   backup                           accounts and every repository into ROOT/backups/<time>,
#                                    keeping the newest 7 (BACKUP_KEEP); launchd runs it nightly
#   schedule                         (re)load the nightly backup's and the mirror's LaunchAgents
#   mirror                           one pass of MIRROR (dogfood.env): `in` (the shadow) brings
#                                    7711's program repository into githost/program; `out` (after
#                                    cutover) sends dogfood's to 7711; `off`. launchd runs it every
#                                    minute. Never forces, never deletes: a diverged branch is
#                                    logged and left for a person
#   uninstall                        unload the LaunchAgents and remove them (keeps ROOT)
#   run                              what launchd runs: serve in the foreground (not by hand)
#
# Why ROOT is outside <platform> (install refuses otherwise): launchd runs ROOT's tools and
# checkout as the owner, unsandboxed, and ROOT holds the admin token and the instance's state.
# Agent sandboxes can read and write the run's folders, and see nothing else of ~ but ~/.rustup and
# ~/.cargo/bin, which they can't write. So nothing the service reads or execs is under
# <platform>: ROOT has its own caches (ROOT/cache), and the commit is checked by SHA because
# whoever can push to 7711 can move a tag. This file is the one thing run from an agent-writable
# place, once, by the owner: read it first.
#
# ROOT: tools/  dogfood.env  githost/ (the checkout)  state/  secrets/ (700)  cache/ (cargo home,
# pnpm store, xdg)  target/ (the instance's build)  ci-target/ (CI jobs' build)  logs/  backups/
# mirror.git (the mirror's bare copy). Dogfood hosts the program's record, githost/program.
# Port 7800 on loopback (DOGFOOD_PORT at first install). selfhost (sh-dogfood), 2026-12-12.
# Plan: projects/selfhost/LANDING-ON-GITHOST.md, sections 6 and 7.
set -eu

LABEL=dev.githost.dogfood
AGENTS_PLISTS="$HOME/Library/LaunchAgents"
PLIST="$AGENTS_PLISTS/$LABEL.plist"
BPLIST="$AGENTS_PLISTS/$LABEL.backup.plist"
MPLIST="$AGENTS_PLISTS/$LABEL.mirror.plist"
SELF_DIR=$(cd "$(dirname "$0")" && pwd -P)
die() { echo "dogfood: $*" >&2; exit 1; }
domain="gui/$(id -u)"
loaded() { launchctl print "$domain/$1" >/dev/null 2>&1; }
# Commands other than install and prepare run from ROOT/tools; ROOT is its parent.
root() { [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh (this copy isn't in a ROOT)"; (cd "$SELF_DIR/.." && pwd -P); }

# Check out TAG in ROOT/githost and refuse unless HEAD is SHA, before anything from it runs.
checkout() { # ROOT TAG SHA
  echo "$3" | grep -Eq '^[0-9a-f]{40}$' || die "SHA must be the full 40-hex commit (got '$3'): a prefix could be forged"
  ORIGIN=${DOGFOOD_ORIGIN:-http://127.0.0.1:7711/git/githost.git}
  [ -d "$1/githost/.git" ] || git clone -q --no-checkout "$ORIGIN" "$1/githost"
  git -C "$1/githost" fetch -q --force --tags origin
  git -C "$1/githost" -c advice.detachedHead=false checkout -q --force "$2"
  got=$(git -C "$1/githost" rev-parse "HEAD^{commit}")
  [ "$got" = "$3" ] || die "$2 is $got on $ORIGIN, not $3: refusing to build or run it (a moved tag?)"
}

pnpm_install() { # ROOT
  . "$1/dogfood.env"
  (cd "$1/githost" && CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$1/target" pnpm_config_store_dir="$CACHE/pnpm-store" \
    XDG_CACHE_HOME="$CACHE/xdg" pnpm install --frozen-lockfile)
}

# One LaunchAgent: label, plist, the dogfood.sh command, and extra plist keys.
write_plist() { # ROOT LABEL PLIST COMMAND EXTRA
  mkdir -p "$AGENTS_PLISTS" "$1/logs"
  cat > "$3" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$2</string>
  <key>ProgramArguments</key>
  <array><string>/bin/sh</string><string>$1/tools/dogfood.sh</string><string>$4</string></array>
  <key>WorkingDirectory</key><string>$1/githost</string>
  <key>ProcessType</key><string>Background</string>
  <!-- launchd's default soft limit is 256 files; workerd, wrangler's watcher and the runner need more. -->
  <key>SoftResourceLimits</key><dict><key>NumberOfFiles</key><integer>65536</integer></dict>
  <key>StandardOutPath</key><string>$1/logs/$4.out.log</string>
  <key>StandardErrorPath</key><string>$1/logs/$4.err.log</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
$5
</dict>
</plist>
EOF
  plutil -lint "$3" >/dev/null
}

load() { # LABEL PLIST
  ! loaded "$1" || launchctl bootout "$domain/$1"
  launchctl bootstrap "$domain" "$2"
}

schedule() { # ROOT: the nightly backup; launchd runs a missed one when the Mac wakes.
  write_plist "$1" "$LABEL.backup" "$BPLIST" backup \
    '  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>3</integer><key>Minute</key><integer>17</integer></dict>'
  load "$LABEL.backup" "$BPLIST"
  write_plist "$1" "$LABEL.mirror" "$MPLIST" mirror '  <key>StartInterval</key><integer>60</integer>'
  load "$LABEL.mirror" "$MPLIST"
}

case "${1:-}" in
install|prepare)
  R=${2:?usage: dogfood.sh $1 ROOT TAG SHA [--owner LOGIN]}; TAG=${3:?usage: dogfood.sh $1 ROOT TAG SHA [--owner LOGIN]}; SHA=${4:?usage: dogfood.sh $1 ROOT TAG SHA [--owner LOGIN]}
  OWNER_LOGIN=; [ "${5:-}" = --owner ] && OWNER_LOGIN=${6:?--owner LOGIN: the githost login you sign in as}
  AP=$(cd "$PLATFORM_DIR" 2>/dev/null && pwd -P || echo "$PLATFORM_DIR")
  refuse_inside() { # checked as given and once resolved (symlinks)
    case "$1/" in "$AP"/*|"$PLATFORM_DIR"/*)
      # DOGFOOD_ALLOW_AGENT_ROOT=1 is for testing this script inside an agent's sandbox only.
      [ "${DOGFOOD_ALLOW_AGENT_ROOT:-0}" = 1 ] || die "refusing ROOT $1: it is inside <platform>, which agent sandboxes can read and write. launchd runs ROOT's tools and checkout as you, unsandboxed, and ROOT holds the admin token and the instance's state, so an agent could run code as you or rewrite the instance. Use <root>." ;;
    esac
  }
  case "$R" in /*) ;; *) R="$PWD/$R" ;; esac
  refuse_inside "$R"
  mkdir -p "$R" && R=$(cd "$R" && pwd -P)
  refuse_inside "$R"
  chmod 700 "$R"
  checkout "$R" "$TAG" "$SHA"
  mkdir -p "$R/tools" "$R/state" "$R/logs" "$R/target" "$R/ci-target" "$R/cache/cargo" "$R/cache/pnpm-store" "$R/cache/xdg"
  mkdir -m 700 -p "$R/secrets"
  for s in acceptance-token auth-secret; do
    [ -s "$R/secrets/$s" ] || (umask 077; openssl rand -hex 32 > "$R/secrets/$s")
  done
  # Made once and kept (the setup adds OWNER). AGENTS_DIR: where enrollment writes agents' tokens.
  if [ ! -f "$R/dogfood.env" ]; then
    case "$SELF_DIR" in */agents/*) AGENTS="${SELF_DIR%%/agents/*}/agents" ;; *) AGENTS= ;; esac
    printf '# Read by ROOT/tools. Edit, then: sh %s/tools/dogfood.sh restart\nPORT=%s\nCACHE=%s\nAGENTS_DIR=%s\nMIRROR=in\n' \
      "$R" "${DOGFOOD_PORT:-7800}" "$R/cache" "$AGENTS" > "$R/dogfood.env"
  fi
  for f in dogfood.sh dogfood-setup.mjs dogfood-enroll.mjs dogfood-lib.mjs; do
    [ "$SELF_DIR/$f" -ef "$R/tools/$f" ] || cp "$SELF_DIR/$f" "$R/tools/$f"
  done
  pnpm_install "$R" # fetches the crates and packages into ROOT/cache (the network, once)
  [ "$1" = install ] || { echo "dogfood: prepared $TAG ($SHA) in $R; nothing loaded"; exit 0; }
  write_plist "$R" "$LABEL" "$PLIST" serve \
    '  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>60</integer>
  <key>ExitTimeOut</key><integer>30</integer>'
  load "$LABEL" "$PLIST"
  schedule "$R"
  echo "dogfood: installed $TAG ($SHA) in $R; loaded its LaunchAgents (serve, nightly backup, mirror). Admin token: $R/secrets/acceptance-token"
  echo "dogfood: waiting for ready (the first start builds)..."
  up=; for _ in $(seq 1 120); do grep -q "githost ready" "$R/logs/serve.out.log" 2>/dev/null && { up=1; break; }; sleep 5; done
  [ -n "$up" ] || die "not ready after 10 minutes; see $R/logs/serve.err.log"
  tail -1 "$R/logs/serve.out.log"
  [ -n "$OWNER_LOGIN" ] || exit 0
  # The record, you, and the mirror (dogfood-setup.mjs; safe to run again). Then sign in.
  node "$R/tools/dogfood-setup.mjs" --owner "$OWNER_LOGIN" || die "setup failed; fix and rerun: node $R/tools/dogfood-setup.mjs --owner $OWNER_LOGIN"
  . "$R/dogfood.env"
  if [ -s "$R/secrets/owner-token" ] && command -v pbcopy >/dev/null; then pbcopy < "$R/secrets/owner-token"; how="it's on your clipboard"; else how="it's in $R/secrets/owner-token"; fi
  echo "dogfood: open http://127.0.0.1:$PORT/githost/program and choose Sign in with a token: $how."
  echo "dogfood: the mirror follows 7711 every minute (log $R/logs/mirror.out.log)."
  ;;
serve) # what launchd runs
  R=$(root); . "$R/dogfood.env"
  case "$CACHE" in "$R"/*) ;; *) die "CACHE=$CACHE is outside ROOT: reinstall to give ROOT its own caches" ;; esac
  export PORT GITHOST_STATE_DIR="$R/state"
  export ACCEPTANCE_TOKEN="$(cat "$R/secrets/acceptance-token")"
  # Fixed, so sign-in sessions survive a restart (INTERNAL_SECRET and job-token keys may be fresh).
  export AUTH_SECRET="$(cat "$R/secrets/auth-secret")"
  export CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$R/target"
  export pnpm_config_store_dir="$CACHE/pnpm-store" XDG_CACHE_HOME="$CACHE/xdg"
  # The runner sandboxes every job (macOS sandbox-exec): writes only in the job's directory, no
  # reads under /Users, but for the toolchains (read) and ROOT's caches and the jobs' target
  # (write). ROOT's state and secrets stay unreadable to jobs. If sandbox-exec can't apply, the
  # runner refuses every job and says why; it never runs one unisolated on its own.
  export GITHOST_RUNNER_ALLOW_READ="$HOME/.rustup:$HOME/.cargo/bin"
  export GITHOST_RUNNER_ALLOW_WRITE="$CACHE/cargo:$CACHE/pnpm-store:$CACHE/xdg:$R/ci-target"
  # One job at a time (one heavy slot); a waiting job reports 'queued', so it isn't ended as silent.
  export GITHOST_RUNNER_JOBS=1
  cd "$R/githost"
  # DOGFOOD_UNISOLATED=1 in dogfood.env, the owner's explicit choice and the only path to unisolated
  # jobs: serve inside an allow-everything sandbox, so the runner can't apply its own (macOS
  # doesn't nest them) and runs jobs unisolated, each job's log saying so.
  if [ "${DOGFOOD_UNISOLATED:-0}" = 1 ]; then
    export GITHOST_RUNNER_ALLOW_UNISOLATED=1
    exec /usr/bin/sandbox-exec -p '(version 1)(allow default)' node scripts/serve.mjs
  fi
  exec node scripts/serve.mjs
  ;;
start) R=$(root); loaded "$LABEL" || launchctl bootstrap "$domain" "$PLIST"; launchctl kickstart "$domain/$LABEL" ;;
stop) R=$(root); ! loaded "$LABEL" || launchctl bootout "$domain/$LABEL" ;;
restart) R=$(root); launchctl kickstart -k "$domain/$LABEL" ;;
status)
  R=$(root); . "$R/dogfood.env"
  launchctl print "$domain/$LABEL" 2>/dev/null | grep -E "state =|pid =|last exit" || echo "not loaded"
  echo "githost: $(git -C "$R/githost" describe --tags --always) $(git -C "$R/githost" rev-parse HEAD)"
  curl -fsS "http://127.0.0.1:$PORT/healthz" >/dev/null && echo "healthz: ok on $PORT" || echo "healthz: no answer on $PORT"
  ls -1d "$R"/backups/20*Z 2>/dev/null | tail -1 | sed 's/^/last backup: /'
  ;;
upgrade)
  R=$(root); TAG=${2:?usage: dogfood.sh upgrade TAG SHA}; SHA=${3:?usage: dogfood.sh upgrade TAG SHA}
  ! loaded "$LABEL" || launchctl bootout "$domain/$LABEL"
  checkout "$R" "$TAG" "$SHA"
  pnpm_install "$R"
  launchctl bootstrap "$domain" "$PLIST"
  echo "dogfood: $TAG ($SHA) starting; watch $R/logs/serve.out.log for ready"
  ;;
backup)
  # pnpm backup backup (docs/BACKUP.md) with the admin token, into a new dated directory. Only a
  # complete backup counts among the newest BACKUP_KEEP; a failed one stays as <time>.failed for a
  # look (the next success removes it), and the exit is non-zero, which launchd logs.
  R=$(root); . "$R/dogfood.env"
  B="$R/backups"; T=$(date -u +%Y-%m-%dT%H%M%SZ); mkdir -p "$B"; t0=$(date +%s)
  echo "dogfood backup $T: starting"
  if (cd "$R/githost" && GITHOST_URL="http://127.0.0.1:$PORT" GITHOST_TOKEN="$(cat "$R/secrets/acceptance-token")" \
      node scripts/backup.mjs backup "$B/$T.partial"); then
    mv "$B/$T.partial" "$B/$T" && ln -sfn "$T" "$B/latest" && rm -rf "$B"/*.failed
    ls -1d "$B"/20*Z | sort -r | tail -n +$((${BACKUP_KEEP:-7} + 1)) | while read -r old; do rm -rf "$old"; done
    echo "dogfood backup $T: done in $(( $(date +%s) - t0 )) s, $(du -sh "$B/$T" | cut -f1); kept $(ls -1d "$B"/20*Z | wc -l | tr -d ' ')"
  else
    mv "$B/$T.partial" "$B/$T.failed" 2>/dev/null || true
    die "backup $T FAILED after $(( $(date +%s) - t0 )) s; see $B/$T.failed/backup.json"
  fi
  ;;
schedule) R=$(root); schedule "$R"; echo "dogfood: loaded $BPLIST (nightly at 03:17) and $MPLIST (every minute); logs in $R/logs" ;;
mirror)
  # The program's record between 7711 (the platform's program repository) and githost/program,
  # pushed as agent `mirror` (ROOT/secrets/mirror-token, made by setup), its token given to git in
  # the environment, never argv. `in` copies exactly: new, moved, rewritten and deleted branches
  # and tags all follow 7711. `out` (after cutover) never forces or deletes: a diverged branch is
  # logged and left for a person.
  R=$(root); . "$R/dogfood.env"
  case "${MIRROR:-in}" in off) exit 0 ;; in|out) ;; *) die "MIRROR=$MIRROR: in, out or off" ;; esac
  OLD=${MIRROR_ORIGIN:-http://127.0.0.1:7711/git/program.git}; NEW="http://127.0.0.1:$PORT/githost/program.git"
  [ -s "$R/secrets/mirror-token" ] || die "no secrets/mirror-token: run dogfood-setup.mjs first"
  export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0="http.http://127.0.0.1:$PORT/.extraHeader"
  export GIT_CONFIG_VALUE_0="Authorization: Basic $(printf 'mirror:%s' "$(cat "$R/secrets/mirror-token")" | base64 | tr -d '\n')"
  M="$R/mirror.git"; [ -d "$M" ] || git init -q --bare "$M"
  if [ "$MIRROR" = in ]; then FROM=$OLD TO=$NEW FORCE="--force --prune"; else FROM=$NEW TO=$OLD FORCE=; fi
  git -C "$M" fetch -q --prune "$FROM" '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*' || die "mirror $MIRROR: fetch from $FROM failed"
  # shellcheck disable=SC2086
  if git -C "$M" push --porcelain $FORCE "$TO" 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*' > "$R/logs/mirror.last" 2>&1; then
    n=$(grep -c '^[-*+ ]' "$R/logs/mirror.last" | tr -d ' '); u=$(grep -cE '^[-*+]' "$R/logs/mirror.last" | tr -d ' ')
    [ "$u" = 0 ] || echo "$(date -u +%FT%TZ) mirror $MIRROR: $u of $n refs updated"
    date -u +%FT%TZ > "$R/logs/mirror.ok"
  else
    echo "$(date -u +%FT%TZ) mirror $MIRROR: refused, left for a person:"; grep -E '^!|error' "$R/logs/mirror.last"; exit 1
  fi
  ;;
uninstall)
  R=$(root)
  for l in "$LABEL" "$LABEL.backup" "$LABEL.mirror"; do ! loaded "$l" || launchctl bootout "$domain/$l"; done
  rm -f "$PLIST" "$BPLIST" "$MPLIST"; echo "dogfood: unloaded; $R kept"
  ;;
*) sed -n '2,29p' "$0"; exit 2 ;;
esac
