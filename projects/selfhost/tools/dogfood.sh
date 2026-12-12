#!/bin/sh
# dogfood.sh: the program's long-running githost instance ("dogfood"), supervised by launchd.
#
#   sh dogfood.sh install ROOT TAG   once, by the owner, outside any agent sandbox: check out githost
#                                    at TAG under ROOT, make the secrets, write and load the
#                                    LaunchAgent. ROOT is the run's cache/dogfood directory.
#   sh dogfood.sh start|stop|restart|status
#   sh dogfood.sh upgrade TAG        stop, check out TAG, install, start (migrations run on wake)
#   sh dogfood.sh uninstall          unload and remove both LaunchAgents (keeps ROOT and its state)
#   sh dogfood.sh backup             back up every repository and the accounts into
#                                    ROOT/backups/<time>, keeping the newest 7 (BACKUP_KEEP)
#   sh dogfood.sh schedule           (re)write and load the nightly backup LaunchAgent alone
#   sh dogfood.sh run                what launchd runs: serve in the foreground (not by hand)
#
# Layout under ROOT (install copies this script there, so the LaunchAgent never depends on an
# agent's folder):
#   dogfood.sh  githost/ (checkout at the tag)  state/ (GITHOST_STATE_DIR)  secrets/ (mode 700)
#   logs/ (launchd's stdout and stderr)  target/ (the instance's own cargo target)
#   ci-target/ (the gate jobs' shared cargo target)  backups/ (nightly, newest 7, `latest` links
#   the newest)
# Two LaunchAgents: dev.githost.dogfood (serve, kept alive) and dev.githost.dogfood.backup
# (`dogfood.sh backup` at 03:17 every night; launchd runs a missed one when the Mac wakes).
# Port 7800 on loopback (DOGFOOD_PORT overrides at install).
# selfhost (sh-dogfood), 2026-12-11. Plan: projects/selfhost/LANDING-ON-GITHOST.md.
set -eu

LABEL=dev.githost.dogfood
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
BLABEL=$LABEL.backup
BPLIST="$HOME/Library/LaunchAgents/$BLABEL.plist"
SELF_DIR=$(cd "$(dirname "$0")" && pwd)
# The run's cache: ROOT's parent, where the program's cargo home, pnpm store and xdg cache live.
root_of() { if [ -f "$SELF_DIR/dogfood.env" ]; then echo "$SELF_DIR"; else echo "${1:?ROOT}"; fi; }
die() { echo "dogfood: $*" >&2; exit 1; }
domain="gui/$(id -u)"

write_plist() { # ROOT
  R=$1
  mkdir -p "$HOME/Library/LaunchAgents" "$R/logs"
  cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/sh</string><string>$R/dogfood.sh</string><string>run</string></array>
  <key>WorkingDirectory</key><string>$R/githost</string>
  <key>RunAtLoad</key><true/>
  <!-- Restart whenever it exits, but not more than once a minute (a broken tag mustn't spin). -->
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>60</integer>
  <!-- serve stops its children and cleans up on SIGTERM within ~10 s. -->
  <key>ExitTimeOut</key><integer>30</integer>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>$R/logs/serve.out.log</string>
  <key>StandardErrorPath</key><string>$R/logs/serve.err.log</string>
  <!-- Secrets aren't here: dogfood.sh run reads them from $R/secrets. -->
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>DOGFOOD_ROOT</key><string>$R</string>
  </dict>
</dict>
</plist>
EOF
  plutil -lint "$PLIST" >/dev/null
}

loaded() { launchctl print "$domain/${1:-$LABEL}" >/dev/null 2>&1; }

write_backup_plist() { # ROOT
  R=$1
  mkdir -p "$HOME/Library/LaunchAgents" "$R/logs"
  cat > "$BPLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$BLABEL</string>
  <key>ProgramArguments</key>
  <array><string>/bin/sh</string><string>$R/dogfood.sh</string><string>backup</string></array>
  <key>WorkingDirectory</key><string>$R/githost</string>
  <!-- Nightly; a run missed while the Mac slept happens when it wakes. -->
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>3</integer><key>Minute</key><integer>17</integer></dict>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>$R/logs/backup.log</string>
  <key>StandardErrorPath</key><string>$R/logs/backup.log</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>DOGFOOD_ROOT</key><string>$R</string>
  </dict>
</dict>
</plist>
EOF
  plutil -lint "$BPLIST" >/dev/null
  ! loaded "$BLABEL" || launchctl bootout "$domain/$BLABEL"
  launchctl bootstrap "$domain" "$BPLIST"
}

case "${1:-}" in
install)
  R=${2:?usage: dogfood.sh install ROOT TAG}; TAG=${3:?usage: dogfood.sh install ROOT TAG}
  mkdir -p "$R" && R=$(cd "$R" && pwd)
  CACHE=$(dirname "$R")
  ORIGIN=${DOGFOOD_ORIGIN:-http://127.0.0.1:7711/git/githost.git}
  [ -d "$R/githost/.git" ] || git clone -q "$ORIGIN" "$R/githost"
  git -C "$R/githost" fetch -q --tags origin
  git -C "$R/githost" -c advice.detachedHead=false checkout -q "$TAG"
  mkdir -p "$R/state" "$R/logs" "$R/target" "$R/ci-target" && mkdir -m 700 -p "$R/secrets"
  for s in acceptance-token auth-secret; do
    [ -s "$R/secrets/$s" ] || (umask 077; openssl rand -hex 32 > "$R/secrets/$s")
  done
  cat > "$R/dogfood.env" <<EOF
# Read by dogfood.sh run. Edit, then: sh $R/dogfood.sh restart
PORT=${DOGFOOD_PORT:-7800}
CACHE=$CACHE
EOF
  cp "$0" "$R/dogfood.sh"
  (cd "$R/githost" && CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$R/target" pnpm_config_store_dir="$CACHE/pnpm-store" pnpm install --frozen-lockfile)
  write_plist "$R"
  loaded && launchctl bootout "$domain/$LABEL" || true
  launchctl bootstrap "$domain" "$PLIST"
  write_backup_plist "$R"
  echo "dogfood: installed $TAG; loaded $PLIST and $BPLIST. Logs: $R/logs. Admin token: $R/secrets/acceptance-token"
  echo "dogfood: waiting for ready (the first start builds)..."
  for _ in $(seq 1 120); do grep -q "githost ready" "$R/logs/serve.out.log" 2>/dev/null && { tail -1 "$R/logs/serve.out.log"; exit 0; }; sleep 5; done
  die "not ready after 10 minutes; see $R/logs/serve.err.log"
  ;;
run)
  R=${DOGFOOD_ROOT:?DOGFOOD_ROOT unset: run is what launchd runs}
  . "$R/dogfood.env"
  export PORT
  export GITHOST_STATE_DIR="$R/state"
  export ACCEPTANCE_TOKEN="$(cat "$R/secrets/acceptance-token")"
  # Fixed, so sign-in sessions survive a restart (INTERNAL_SECRET and job-token keys may be fresh).
  export AUTH_SECRET="$(cat "$R/secrets/auth-secret")"
  export CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$R/target"
  export pnpm_config_store_dir="$CACHE/pnpm-store" XDG_CACHE_HOME="$CACHE/xdg"
  # Outside an agent sandbox, macOS sandbox-exec works and the runner isolates every job: writes
  # only in the job's directory, no reads under /Users. The gate needs the toolchains (read) and
  # the shared caches (write) too; the instance's own state stays unreadable to jobs.
  export GITHOST_RUNNER_ALLOW_READ="$HOME/.rustup:$HOME/.cargo/bin"
  export GITHOST_RUNNER_ALLOW_WRITE="$CACHE/cargo:$CACHE/pnpm-store:$CACHE/xdg:$R/ci-target"
  # If sandbox-exec can't apply, the runner refuses every job and says why in the job's log
  # (and at start). It never falls back to running a job as the owner.
  # One job at a time: the machine has one heavy slot, and gates are heavy. A waiting job reports
  # 'queued' every 30 s, so it isn't ended as silent (githost fc1dc3dc or later).
  export GITHOST_RUNNER_JOBS=1
  cd "$R/githost"
  # DOGFOOD_UNISOLATED=1 in dogfood.env: if the job sandbox fights the gate, serve inside an
  # allow-everything sandbox, so the runner can't apply its own (macOS doesn't nest them) and
  # runs jobs unisolated, exactly as in an agent session (and the spike). The owner's explicit
  # choice, and the only path on which jobs run unisolated; each such job's log says so.
  if [ "${DOGFOOD_UNISOLATED:-0}" = 1 ]; then
    export GITHOST_RUNNER_ALLOW_UNISOLATED=1
    exec /usr/bin/sandbox-exec -p '(version 1)(allow default)' node scripts/serve.mjs
  fi
  exec node scripts/serve.mjs
  ;;
start) loaded || launchctl bootstrap "$domain" "$PLIST"; launchctl kickstart "$domain/$LABEL" ;;
stop) ! loaded || launchctl bootout "$domain/$LABEL" ;;
restart) launchctl kickstart -k "$domain/$LABEL" ;;
status)
  R=$(root_of "${2:-}")
  launchctl print "$domain/$LABEL" 2>/dev/null | grep -E "state =|pid =|last exit" || echo "not loaded"
  . "$R/dogfood.env"; curl -fsS "http://127.0.0.1:$PORT/healthz" >/dev/null && echo "healthz: ok on $PORT" || echo "healthz: no answer on $PORT"
  ;;
upgrade)
  R=$(root_of ""); TAG=${2:?usage: dogfood.sh upgrade TAG}
  . "$R/dogfood.env"
  ! loaded || launchctl bootout "$domain/$LABEL"
  git -C "$R/githost" fetch -q --tags origin
  git -C "$R/githost" -c advice.detachedHead=false checkout -q "$TAG"
  (cd "$R/githost" && CARGO_HOME="$CACHE/cargo" CARGO_TARGET_DIR="$R/target" pnpm_config_store_dir="$CACHE/pnpm-store" pnpm install --frozen-lockfile)
  launchctl bootstrap "$domain" "$PLIST"
  echo "dogfood: $TAG starting; watch $R/logs/serve.out.log for ready"
  ;;
backup)
  # pnpm backup backup (docs/BACKUP.md) with the administrator token: the accounts, then every
  # repository, one bounded request at a time, into a new dated directory. Only a complete backup
  # takes a slot among the newest BACKUP_KEEP; a failed one is kept as <time>.failed for a look
  # (the next success removes it) and the command exits non-zero, which launchd logs.
  R=${DOGFOOD_ROOT:-$(root_of "${2:-}")}
  . "$R/dogfood.env"
  B="$R/backups"; T=$(date -u +%Y-%m-%dT%H%M%SZ); mkdir -p "$B"
  echo "dogfood backup $T: starting"
  t0=$(date +%s)
  if (cd "$R/githost" && GITHOST_URL="http://127.0.0.1:$PORT" GITHOST_TOKEN="$(cat "$R/secrets/acceptance-token")" \
      node scripts/backup.mjs backup "$B/$T.partial"); then
    mv "$B/$T.partial" "$B/$T" && ln -sfn "$T" "$B/latest"
    rm -rf "$B"/*.failed
    # Keep the newest BACKUP_KEEP complete backups (names sort by time).
    ls -1d "$B"/20*Z 2>/dev/null | sort -r | tail -n +$((${BACKUP_KEEP:-7} + 1)) | while read -r old; do rm -rf "$old"; done
    echo "dogfood backup $T: done in $(( $(date +%s) - t0 )) s, $(du -sh "$B/$T" | cut -f1); kept: $(ls -1d "$B"/20*Z | wc -l | tr -d ' ')"
  else
    mv "$B/$T.partial" "$B/$T.failed" 2>/dev/null || true
    echo "dogfood backup $T: FAILED after $(( $(date +%s) - t0 )) s; see $B/$T.failed/backup.json"; exit 1
  fi
  ;;
schedule) R=$(root_of "${2:-}"); write_backup_plist "$R"; echo "dogfood: loaded $BPLIST (nightly at 03:17; log $R/logs/backup.log)" ;;
uninstall) ! loaded || launchctl bootout "$domain/$LABEL"; ! loaded "$BLABEL" || launchctl bootout "$domain/$BLABEL"; rm -f "$PLIST" "$BPLIST"; echo "dogfood: unloaded; $(root_of "${2:-$SELF_DIR}") kept" ;;
*) sed -n '2,24p' "$0"; exit 2 ;;
esac
