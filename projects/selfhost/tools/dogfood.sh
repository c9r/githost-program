#!/bin/sh
# dogfood.sh: the owner's live view of this program. A githost serving this program repository
# (githost/program, private), mirrored from 7711 every minute, in one terminal. Ctrl-C stops it
# all and leaves nothing running.
#
#   sh <checkout>/projects/selfhost/tools/dogfood.sh start ROOT TAG SHA --owner LOGIN
#        The first time (and to move to a new release): check out githost at TAG under ROOT
#        (<root>), refuse unless it is commit SHA (the full 40 hex), build it, copy
#        these tools to ROOT/tools, then start. The first start makes the record: the private
#        repository, the `mirror` agent, the first import (a few minutes), your sign-in token.
#   sh ROOT/tools/dogfood.sh start
#        Every time after: start again from ROOT's own copy, at the release it has.
#   sh ROOT/tools/dogfood.sh backup
#        While it runs, from another terminal: accounts and every repository into
#        ROOT/backups/<time>, keeping the newest 7 (BACKUP_KEEP).
#
# While it runs: githost on http://127.0.0.1:7800 (DOGFOOD_PORT at the first start), its log in
# this terminal, and every minute a pass of the mirror (MIRROR in ROOT/dogfood.env): `in` copies
# 7711's program repository exactly, rewritten and deleted branches included, pushing as agent
# `mirror` so no push reads as yours; commits keep their authors, the agents who wrote them.
#
# Safety. ROOT is outside <platform> (refused otherwise): this runs as you, unsandboxed,
# and ROOT holds the admin token and the instance's state, which agents must not be able to
# write. The commit is checked by full SHA because whoever can push to 7711 can move a tag. The
# repository must be private (setup refuses otherwise): program main holds your private work.
# Only the first line above runs from an agent-writable place: read this file first. Later
# starts run ROOT's copy.
#
# ROOT: tools/ dogfood.env githost/ (the checkout) state/ secrets/ (700) cache/ target/ logs/
# backups/ mirror.git. selfhost (selfhost-lead, from sh-dogfood's), 2026-12-12.
set -eu

SELF_DIR=$(cd "$(dirname "$0")" && pwd -P)
die() { echo "dogfood: $*" >&2; exit 1; }
say() { echo "dogfood: $*"; }
AP=$(cd "$PLATFORM_DIR" 2>/dev/null && pwd -P || echo "$PLATFORM_DIR")
refuse_inside() { # checked as given and once resolved (symlinks)
  case "$1/" in "$AP"/*|"$PLATFORM_DIR"/*)
    # DOGFOOD_ALLOW_AGENT_ROOT=1 is for testing this script inside an agent's sandbox only.
    [ "${DOGFOOD_ALLOW_AGENT_ROOT:-0}" = 1 ] || die "refusing ROOT $1: it is inside <platform>, which agent sandboxes can read and write. This runs as you, unsandboxed, and ROOT holds the admin token and the instance's state, so an agent could run code as you or rewrite the instance. Use <root>." ;;
  esac
}

# Check out TAG in ROOT/githost and refuse unless HEAD is SHA, before anything from it runs.
checkout() { # ROOT TAG SHA
  echo "$3" | grep -Eq '^[0-9a-f]{40}$' || die "SHA must be the full 40-hex commit (got '$3'): a prefix could be forged"
  ORIGIN=${DOGFOOD_ORIGIN:-http://127.0.0.1:7711/git/githost.git}
  [ -d "$1/githost/.git" ] || git clone -q --no-checkout "$ORIGIN" "$1/githost"
  git -C "$1/githost" fetch -q --force --tags origin
  git -C "$1/githost" -c advice.detachedHead=false checkout -q --force "$2"
  verify "$1" "$3"
}
verify() { # ROOT SHA: HEAD must still be SHA (also at every start: nothing may have moved it)
  got=$(git -C "$1/githost" rev-parse "HEAD^{commit}")
  [ "$got" = "$2" ] || die "ROOT/githost is at $got, not $2: refusing to build or run it (a moved tag, or a changed checkout?)"
}

# One mirror pass. As agent `mirror`, its token given to git in the environment, never argv.
mirror() { # ROOT
  . "$1/dogfood.env"
  case "${MIRROR:-in}" in off) return 0 ;; in|out) ;; *) echo "dogfood: MIRROR=$MIRROR: in, out or off"; return 1 ;; esac
  OLD=${MIRROR_ORIGIN:-http://127.0.0.1:7711/git/program.git}; NEW="http://127.0.0.1:$PORT/githost/program.git"
  M="$1/mirror.git"; [ -d "$M" ] || git init -q --bare "$M"
  if [ "$MIRROR" = in ]; then FROM=$OLD TO=$NEW FORCE="--force --prune"; else FROM=$NEW TO=$OLD FORCE=; fi
  (
    export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0="http.http://127.0.0.1:$PORT/.extraHeader"
    GIT_CONFIG_VALUE_0="Authorization: Basic $(printf 'mirror:%s' "$(cat "$1/secrets/mirror-token")" | base64 | tr -d '\n')"
    export GIT_CONFIG_VALUE_0
    git -C "$M" fetch -q --prune "$FROM" '+refs/heads/*:refs/heads/*' '+refs/tags/*:refs/tags/*' || { echo "dogfood: mirror $MIRROR: fetch from $FROM failed"; exit 1; }
    # shellcheck disable=SC2086
    if git -C "$M" push --porcelain $FORCE "$TO" 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*' > "$1/logs/mirror.last" 2>&1; then
      u=$(grep -cE '^[-*+]' "$1/logs/mirror.last" | tr -d ' ')
      [ "$u" = 0 ] || echo "dogfood: mirror $MIRROR: $u refs updated"
    else
      echo "dogfood: mirror $MIRROR: refused, left for a person:"; grep -E '^!|error' "$1/logs/mirror.last"
    fi
  )
}

cmd=${1:-}
case "$cmd" in
start)
  if [ $# -ge 4 ]; then
    # From a checkout: (re)install at TAG/SHA under ROOT, then start ROOT's copy.
    R=$2 TAG=$3 SHA=$4 OWNER_LOGIN=
    [ "${5:-}" = --owner ] && OWNER_LOGIN=${6:?--owner LOGIN: the githost login you sign in as}
    case "$R" in /*) ;; *) R="$PWD/$R" ;; esac
    refuse_inside "$R"; mkdir -p "$R"; R=$(cd "$R" && pwd -P); refuse_inside "$R"; chmod 700 "$R"
    checkout "$R" "$TAG" "$SHA"
    mkdir -p "$R/tools" "$R/state" "$R/logs" "$R/target" "$R/cache/cargo" "$R/cache/pnpm-store" "$R/cache/xdg"
    mkdir -m 700 -p "$R/secrets"
    for s in acceptance-token auth-secret; do [ -s "$R/secrets/$s" ] || (umask 077; openssl rand -hex 32 > "$R/secrets/$s"); done
    if [ ! -f "$R/dogfood.env" ]; then
      # AGENTS_DIR: where enrollment writes agents' tokens (the run this checkout belongs to).
      case "$SELF_DIR" in */agents/*) AGENTS="${SELF_DIR%%/agents/*}/agents" ;; *) AGENTS= ;; esac
      printf '# Read by ROOT/tools at each start.\nPORT=%s\nCACHE=%s\nAGENTS_DIR=%s\nMIRROR=in\n' "${DOGFOOD_PORT:-7800}" "$R/cache" "$AGENTS" > "$R/dogfood.env"
    fi
    [ -z "$OWNER_LOGIN" ] || { grep -q '^OWNER_LOGIN=' "$R/dogfood.env" || echo "OWNER_LOGIN=$OWNER_LOGIN" >> "$R/dogfood.env"; }
    echo "$SHA" > "$R/release"
    for f in dogfood.sh dogfood-setup.mjs dogfood-enroll.mjs dogfood-lib.mjs dogfood-mint.mjs dogfood-join.mjs; do
      [ "$SELF_DIR/$f" -ef "$R/tools/$f" ] || cp "$SELF_DIR/$f" "$R/tools/$f"
    done
    rm -f "$R/installed"
    exec sh "$R/tools/dogfood.sh" start
  fi
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh start, or the first time: dogfood.sh start ROOT TAG SHA --owner LOGIN"
  R=$(cd "$SELF_DIR/.." && pwd -P); refuse_inside "$R"; . "$R/dogfood.env"
  SHA=$(cat "$R/release"); verify "$R" "$SHA"
  export CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$R/target" pnpm_config_store_dir="$CACHE/pnpm-store" XDG_CACHE_HOME="$CACHE/xdg"
  if [ "$(cat "$R/installed" 2>/dev/null)" != "$SHA" ]; then
    say "building githost at $SHA (the first time takes a while)"
    (cd "$R/githost" && pnpm install --frozen-lockfile) && echo "$SHA" > "$R/installed"
  fi
  ulimit -n 65536 2>/dev/null || ulimit -n "$(ulimit -Hn)" 2>/dev/null || true
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null && die "something already answers on 127.0.0.1:$PORT: is dogfood running in another terminal?"

  # Serve in the background of this shell; everything it starts goes when we stop it.
  SERVE= LOOP=
  stop() { # STATUS
    trap - INT TERM HUP EXIT
    say "stopping"
    [ -z "$LOOP" ] || kill "$LOOP" 2>/dev/null || true
    if [ -n "$SERVE" ] && kill -0 "$SERVE" 2>/dev/null; then
      kill -TERM "$SERVE" 2>/dev/null || true
      for _ in $(seq 1 30); do kill -0 "$SERVE" 2>/dev/null || break; sleep 1; done
      kill -0 "$SERVE" 2>/dev/null && { say "serve didn't stop in 30 s; killing it"; kill -KILL "$SERVE" 2>/dev/null || true; }
    fi
    wait 2>/dev/null || true
    say "stopped; nothing left running"
    exit "$1"
  }
  trap 'stop 130' INT; trap 'stop 143' TERM; trap 'stop 129' HUP; trap 'stop $?' EXIT
  (
    cd "$R/githost"
    export PORT GITHOST_STATE_DIR="$R/state"
    ACCEPTANCE_TOKEN="$(cat "$R/secrets/acceptance-token")"; AUTH_SECRET="$(cat "$R/secrets/auth-secret")"
    export ACCEPTANCE_TOKEN AUTH_SECRET
    exec node scripts/serve.mjs
  ) &
  SERVE=$!
  until curl -fsS -o /dev/null "http://127.0.0.1:$PORT/healthz" 2>/dev/null; do
    kill -0 "$SERVE" 2>/dev/null || { SERVE=; die "githost stopped before it was ready (its log is above)"; }
    sleep 2
  done
  # The record, you and the mirror: made the first time, checked every time (dogfood-setup.mjs).
  node "$R/tools/dogfood-setup.mjs" --owner "${OWNER_LOGIN:?no OWNER_LOGIN in $R/dogfood.env: start once with --owner LOGIN}" || die "setup failed (above); Ctrl-C is not needed, fix and start again"
  where="in $R/secrets/owner-token"
  # The clipboard is a convenience: a Mac without one (or a session that can't reach it) still starts.
  if [ -s "$R/secrets/owner-token" ] && command -v pbcopy >/dev/null && pbcopy < "$R/secrets/owner-token" 2>/dev/null; then where="on your clipboard (also $where)"; fi
  echo
  say "ready: http://127.0.0.1:$PORT/githost/program, sign in as $OWNER_LOGIN with your token, $where."
  say "the mirror follows 7711 every minute. Ctrl-C stops everything."
  echo
  while :; do
    kill -0 "$SERVE" 2>/dev/null || { SERVE=; die "githost stopped (its log is above)"; }
    mirror "$R" || true
    sleep 60 & LOOP=$!; wait "$LOOP" || true; LOOP=
  done
  ;;
backup)
  # pnpm backup backup (docs/BACKUP.md) with the admin token, into a new dated directory. Only a
  # complete backup counts among the newest BACKUP_KEEP; a failed one stays as <time>.failed.
  [ -f "$SELF_DIR/../dogfood.env" ] || die "run ROOT/tools/dogfood.sh backup"
  R=$(cd "$SELF_DIR/.." && pwd -P); . "$R/dogfood.env"
  B="$R/backups"; T=$(date -u +%Y-%m-%dT%H%M%SZ); mkdir -p "$B"; t0=$(date +%s)
  if (cd "$R/githost" && GITHOST_URL="http://127.0.0.1:$PORT" GITHOST_TOKEN="$(cat "$R/secrets/acceptance-token")" \
      node scripts/backup.mjs backup "$B/$T.partial"); then
    mv "$B/$T.partial" "$B/$T" && ln -sfn "$T" "$B/latest" && rm -rf "$B"/*.failed
    ls -1d "$B"/20*Z | sort -r | tail -n +$((${BACKUP_KEEP:-7} + 1)) | while read -r old; do rm -rf "$old"; done
    say "backup $T: done in $(( $(date +%s) - t0 )) s, $(du -sh "$B/$T" | cut -f1)"
  else
    mv "$B/$T.partial" "$B/$T.failed" 2>/dev/null || true
    die "backup $T FAILED after $(( $(date +%s) - t0 )) s; see $B/$T.failed/backup.json"
  fi
  ;;
*) sed -n '2,24p' "$0"; exit 2 ;;
esac
