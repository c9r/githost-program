#!/bin/bash
# ./run.sh deploy | dev | delete | <route> [body]. The run key, the made-up keys' seed and
# CLOUDFLARE_ACCOUNT_ID (add that line yourself: the account to deploy the probe to) are in $TMPDIR/door-probe.env.
cd "$(dirname "$0")" || exit 1
G=../../../../githost; E=${TMPDIR:?}/door-probe.env; BIN="$(cd $G && pwd)/node_modules/.bin"
# How the program signs in there (sh-cfdeploy, 2026-12-15).
export WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true NODE_USE_ENV_PROXY=1
CLOUDFLARE_ACCOUNT_ID=$(sed -n 's/^CLOUDFLARE_ACCOUNT_ID=//p' "$E" 2>/dev/null)
export CLOUDFLARE_AUTH_PROFILE=githost CLOUDFLARE_ACCOUNT_ID PATH="$BIN:$PATH"
has_account() { [ -n "$CLOUDFLARE_ACCOUNT_ID" ] || { echo "Add CLOUDFLARE_ACCOUNT_ID=<id> to $E" >&2; exit 1; }; }
make_env() {
  mkdir -p build; cp $G/apps/engine/container/trust-intercept.sh ../probe/wire.sh build/
  # The tools, with the stand-in a session would find, and no other change.
  sed 's/^HOST=.*/HOST=${HOST:-www.example.com}; K=${K:-$TOOLS_TOKEN}/; s/CLOUDFLARE_API_TOKEN=$K //' ../probe/tools.sh > build/tools.sh
  chmod +x build/*.sh
  grep -qs '^RUN_KEY=' "$E" || (cd $G && node -e '
    import("./config/keys.ts").then(({ x25519Ring }) => { const r = x25519Ring("k1"); const c = require("node:crypto");
      console.log("RUN_KEY=" + c.randomBytes(16).toString("hex") + "\nSEED=" + c.randomBytes(24).toString("hex") +
        "\nOPENS=" + JSON.stringify(r.ring) + "\nSEALS=" + JSON.stringify(r.public)); })') >> "$E"
  chmod 600 "$E"
}
case "$1" in
  deploy)
    has_account; make_env
    # As secrets, from a file only this user reads, so that no value is in a command or the dashboard.
    node -e '
      const { readFileSync, writeFileSync } = require("node:fs");
      const of = Object.fromEntries(readFileSync(process.argv[1], "utf8").trim().split("\n").filter((l) => !l.startsWith("CLOUDFLARE_")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
      writeFileSync(process.argv[1] + ".json", JSON.stringify(of), { mode: 0o600 });' "$E"
    cf deploy --secrets-file "$E.json" ;;
  dev) make_env; grep -v '^CLOUDFLARE_' "$E" > .dev.vars; chmod 600 .dev.vars; cf dev --port ${DOOR_PORT:-8942} ;;
  delete) has_account; wrangler delete --name probe-keys-door --force; wrangler containers list; wrangler containers images list ;;
  *) R=$1; shift; curl -sS -m 600 -H "x-run-key: $(sed -n 's/^RUN_KEY=//p' "$E")" "${DOOR_PROBE:-https://probe-keys-door.githost.ai}/$R" ${1+--data-binary "$1"} ;;
esac
