#!/bin/sh
# How a fix to the dogfood tools reaches someone who only runs ROOT/tools/dogfood.sh: a start says
# when program main's tools differ from ROOT's, and `tools SHA` takes them at that exact commit.
# No githost build is needed: ROOT here is only dogfood.env and tools/, and the program repository a
# local one. sh dogfood-tools.test.sh (from this folder).
set -u
# As the owner's shell has it: no GIT_CONFIG_* entries of its own. (An agent's sandbox sets some,
# which once hid a `tools` that sent git a count with no entry 0.)
for v in $(env | sed -n 's/^\(GIT_CONFIG_[A-Z0-9_]*\)=.*/\1/p'); do
  case "$v" in GIT_CONFIG_GLOBAL|GIT_CONFIG_NOSYSTEM) ;; *) unset "$v" ;; esac
done
HERE=$(cd "$(dirname "$0")" && pwd -P)
T=${TMPDIR:?}/dogfood-tools; rm -rf "$T"; mkdir -p "$T"
trap '[ "${KEEP:-0}" = 1 ] || rm -rf "$T"' EXIT
FAILS=0
ok() { echo "ok   $1"; }
bad() { echo "FAIL $1"; FAILS=$((FAILS + 1)); }
TOOLS="dogfood.sh dogfood-setup.ts dogfood-enroll.ts dogfood-lib.ts dogfood-mint.ts dogfood-join.ts"

# The program repository, with the tools as this checkout has them.
P=$T/program; git init -q -b main "$P"; mkdir -p "$P/projects/selfhost/tools"
for f in $TOOLS; do cp "$HERE/$f" "$P/projects/selfhost/tools/$f"; done
git -C "$P" add -A; git -C "$P" -c user.name=t -c user.email=t@t commit -q -m "tools"
C1=$(git -C "$P" rev-parse HEAD)

# ROOT, as a first start leaves it (minus the release): dogfood.env and the tools.
R=$T/root; mkdir -p "$R/tools" "$R/secrets"
for f in $TOOLS; do cp "$HERE/$f" "$R/tools/$f"; done
printf 'PORT=7899\nCACHE=%s\nRECORD_ORIGIN=%s\nMIRROR=in\n' "$T/cache" "$P" > "$R/dogfood.env"
git init -q --bare "$R/mirror.git"; git -C "$R/mirror.git" fetch -q "$P" '+refs/heads/*:refs/heads/*'
export DOGFOOD_ALLOW_AGENT_ROOT=1

# Same tools: a start says nothing about them (it then stops: this ROOT has no release).
sh "$R/tools/dogfood.sh" start > "$T/s1.log" 2>&1
grep -q "newer dogfood tools" "$T/s1.log" && bad "notice with the same tools" || ok "no notice when ROOT's tools are main's"

# A fix lands on program main; the mirror brings it.
printf '\n# a fix\n' >> "$P/projects/selfhost/tools/dogfood-lib.ts"
git -C "$P" -c user.name=t -c user.email=t@t commit -q -am "dogfood-lib: a fix"
C2=$(git -C "$P" rev-parse HEAD)
git -C "$R/mirror.git" fetch -q "$P" '+refs/heads/*:refs/heads/*'
sh "$R/tools/dogfood.sh" start > "$T/s2.log" 2>&1
grep -q "newer dogfood tools are on program main (.*dogfood-lib: a fix).*dogfood.sh tools $C2" "$T/s2.log" && ok "a start names the fix and the line that takes it" || { bad "notice"; cat "$T/s2.log"; }

# Refusals: a short SHA, a commit that isn't there, a commit without the tools, a dogfood.sh that doesn't parse.
sh "$R/tools/dogfood.sh" tools "$(echo "$C2" | cut -c1-12)" > "$T/r1.log" 2>&1 && bad "took a short SHA" || { grep -q "full 40-hex" "$T/r1.log" && ok "refuses a short SHA" || bad "short SHA message"; }
sh "$R/tools/dogfood.sh" tools 0123456789012345678901234567890123456789 > "$T/r2.log" 2>&1 && bad "took a missing commit" || { grep -q "isn't in the program repository" "$T/r2.log" && ok "refuses a commit it can't find" || { bad "missing commit message"; cat "$T/r2.log"; }; }
git -C "$P" rm -q -r projects/selfhost/tools/dogfood-join.ts; git -C "$P" -c user.name=t -c user.email=t@t commit -q -m "drop one"; C3=$(git -C "$P" rev-parse HEAD)
sh "$R/tools/dogfood.sh" tools "$C3" > "$T/r3.log" 2>&1 && bad "took a commit missing a tool" || { grep -q "has no projects/selfhost/tools/dogfood-join.ts" "$T/r3.log" && ok "refuses a commit without every tool" || { bad "missing tool message"; cat "$T/r3.log"; }; }
git -C "$P" checkout -q "$C2" -- projects/selfhost/tools; git -C "$P" -c user.name=t -c user.email=t@t commit -q -m "restore"
printf 'if then fi (\n' >> "$P/projects/selfhost/tools/dogfood.sh"
git -C "$P" -c user.name=t -c user.email=t@t commit -q -am "broken"; C4=$(git -C "$P" rev-parse HEAD)
sh "$R/tools/dogfood.sh" tools "$C4" > "$T/r4.log" 2>&1 && bad "took a dogfood.sh that doesn't parse" || { grep -q "doesn't parse; nothing changed" "$T/r4.log" && ok "refuses a dogfood.sh that doesn't parse" || { bad "parse message"; cat "$T/r4.log"; }; }
git -C "$P" checkout -q "$C2" -- projects/selfhost/tools; git -C "$P" -c user.name=t -c user.email=t@t commit -q -m "unbreak"
cmp -s "$HERE/dogfood.sh" "$R/tools/dogfood.sh" && [ ! -e "$R/tools.new" ] && ok "after the refusals, ROOT's tools are untouched" || bad "refusals changed ROOT/tools"

# Taking the fix.
sh "$R/tools/dogfood.sh" tools "$C2" > "$T/t1.log" 2>&1 && ok "tools $C2: taken" || { bad "tools"; cat "$T/t1.log"; }
tail -1 "$R/tools/dogfood-lib.ts" | grep -q "# a fix" && ok "ROOT has the fix" || bad "fix not in ROOT/tools"
[ "$(cat "$R/tools.sha" 2>/dev/null)" = "$C2" ] && ok "ROOT/tools.sha records the commit" || bad "tools.sha"
sh "$R/tools/dogfood.sh" start > "$T/s3.log" 2>&1
grep -q "newer dogfood tools" "$T/s3.log" && bad "notice after taking main's" || ok "no notice once taken"

# The next fix: taking it names what changed since.
printf '# another\n' >> "$P/projects/selfhost/tools/dogfood-mint.ts"
git -C "$P" -c user.name=t -c user.email=t@t commit -q -am "dogfood-mint: another"; C5=$(git -C "$P" rev-parse HEAD)
sh "$R/tools/dogfood.sh" tools "$C5" > "$T/t2.log" 2>&1
grep -q "couldn't fetch" "$T/t2.log" && { bad "tools fetched nothing from a local-path origin"; cat "$T/t2.log"; } || ok "tools fetches from a local-path origin"
grep -q "tools: .*dogfood-mint: another" "$T/t2.log" && ok "names the commits since the last tools" || { bad "changes line"; cat "$T/t2.log"; }
# A commit only the origin has: tools has to fetch it (no start in between).
printf '# fetched\n' >> "$P/projects/selfhost/tools/dogfood-mint.ts"
git -C "$P" -c user.name=t -c user.email=t@t commit -q -am "dogfood-mint: fetched"; C6=$(git -C "$P" rev-parse HEAD)
sh "$R/tools/dogfood.sh" tools "$C6" > "$T/t3.log" 2>&1 && [ "$(cat "$R/tools.sha")" = "$C6" ] && ok "takes a commit only the local-path origin has" || { bad "tools from origin"; cat "$T/t3.log"; }

# The git headers: the mirror's, then the record's, numbered after any entries already set.
printf 'Bearer fake\n' > "$T/record-auth-root-secrets"; mkdir -p "$T/ra/secrets"; mv "$T/record-auth-root-secrets" "$T/ra/secrets/record-auth"
eval "$(sed -n '/^git_header()/,/^}/p; /^record_auth()/,/^}/p' "$HERE/dogfood.sh")"
H=$( GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.x GIT_CONFIG_VALUE_0=y; export GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0
  git_header "http://127.0.0.1:7899/" "Authorization: Basic m"; record_auth "$T/ra" "https://record.invalid/p.git"
  record_auth "$T/ra" "$P"; echo "$GIT_CONFIG_COUNT"; git config --list | grep -E 'extraheader|core\.x' )
[ "$(echo "$H" | head -1)" = 3 ] && echo "$H" | grep -q '^core.x=y' && echo "$H" | grep -qi '^http.http://127.0.0.1:7899/.extraheader=Authorization: Basic m$' \
  && echo "$H" | grep -qi '^http.https://record.invalid/p.git.extraheader=Authorization: Bearer fake$' && ok "headers append after existing entries; a path origin adds none" || { bad "headers"; echo "$H"; }
echo "failures: $FAILS"
[ "$FAILS" = 0 ]
