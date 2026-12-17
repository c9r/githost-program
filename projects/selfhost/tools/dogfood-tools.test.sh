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
TOOLS="dogfood.sh dogfood-setup.ts dogfood-enroll.ts dogfood-lib.ts dogfood-mint.ts dogfood-join.ts dogfood-storage.ts"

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

# Setup's first import (dogfood-lib's mirrorAuth and importRecord): the mirror token and the
# record's credential go into ROOT/mirror.git's config, under mirror_auth's keys, and no git child
# sees a credential or a GIT_CONFIG_* entry in its argv or environment. A wrapper on PATH logs each.
S=$T/setup; mkdir -p "$S/root/secrets" "$S/bin"; printf 'Bearer fakerecordcred\n' > "$S/root/secrets/record-auth"
REAL_GIT=$(command -v git); MT=fakemirrortok; MB=$(printf 'mirror:%s' "$MT" | base64 | tr -d '\n')
cat > "$S/bin/git" <<W
#!/bin/sh
{ echo "argv: \$*"; env | grep -E '^GIT_CONFIG_(COUNT|KEY_|VALUE_|PARAMETERS)|fakerecordcred|$MT|$MB' | sed 's/^/env: /'; } >> "$S/git.log"
exec "$REAL_GIT" "\$@"
W
chmod +x "$S/bin/git"; git init -q --bare "$S/target.git"
cat > "$S/run.ts" <<W
import { importRecord, mirrorAuth } from "$HERE/dogfood-lib.ts";
// The record's credential is for an http origin; the import itself reads a local one.
mirrorAuth("$S/root", "http://127.0.0.1:7899", "$MT", "https://record.invalid/p.git");
const m = mirrorAuth("$S/root", "http://127.0.0.1:7899", "$MT", "https://record.invalid/p.git");
console.log(importRecord(m, "$P", "$S/target.git"));
W
( export PATH="$S/bin:$PATH" GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.x GIT_CONFIG_VALUE_0=y; node "$S/run.ts" ) > "$S/run.log" 2>&1 && ok "setup's import runs" || { bad "setup's import"; cat "$S/run.log"; }
[ "$(git -C "$S/target.git" rev-parse main 2>/dev/null)" = "$(git -C "$P" rev-parse main)" ] && ok "the import reaches the instance's repository" || bad "import target"
grep -q '^argv: ' "$S/git.log" && ok "the wrapper saw setup's git commands" || bad "wrapper saw nothing"
grep -E "^env: |fakerecordcred|$MT|$MB" "$S/git.log" && bad "a credential or GIT_CONFIG_* reached a git child" || ok "no credential or GIT_CONFIG_* in any git child's argv or environment"
[ "$(git -C "$S/root/mirror.git" config --get-all http.http://127.0.0.1:7899/.extraHeader)" = "Authorization: Basic $MB" ] && ok "the mirror token is in mirror.git's config, once, under mirror_auth's key" || bad "mirror token config"
[ "$(git -C "$S/root/mirror.git" config --get-all http.https://record.invalid/p.git.extraHeader)" = "Authorization: Bearer fakerecordcred" ] && ok "the record's credential is in mirror.git's config, once" || bad "record credential config"

# dogfood.sh's mirror_auth writes the same keys.
# Run twice, as every mirror pass does, under the same wrapper: still one header each, and no
# credential in a git child's argv or environment.
eval "$(sed -n '/^mirror_auth()/,/^}/p; /^mirror_header()/,/^}/p' "$HERE/dogfood.sh")"
mkdir -p "$S/sh/secrets"; printf '%s\n' "$MT" > "$S/sh/secrets/mirror-token"; cp "$S/root/secrets/record-auth" "$S/sh/secrets/"
: > "$S/git.log"
( export PATH="$S/bin:$PATH"; PORT=7899 mirror_auth "$S/sh" "https://record.invalid/p.git"; PORT=7899 mirror_auth "$S/sh" "https://record.invalid/p.git" )
grep -q '^argv: ' "$S/git.log" && ! grep -E "^env: |fakerecordcred|$MT|$MB" "$S/git.log" && ok "mirror_auth: no credential in any git child's argv or environment" || { bad "mirror_auth leaked a credential to git"; cat "$S/git.log"; }
[ "$(git -C "$S/sh/mirror.git" config --get-all http.http://127.0.0.1:7899/.extraHeader)" = "Authorization: Basic $MB" ] \
  && [ "$(git -C "$S/sh/mirror.git" config --get-all http.https://record.invalid/p.git.extraHeader)" = "Authorization: Bearer fakerecordcred" ] \
  && ok "mirror_auth and setup keep the same keys and values" || bad "mirror_auth keys differ from setup's"
# An agent repoints its own clone (dogfood-repoint.sh) with the credentials enrollment left beside it.
A=$T/agents/w1; mkdir -p "$A/.githost"; git clone -q "$P" "$A/program"
printf '[credential "http://127.0.0.1:7899"]\n\thelper = store --file=%s\n\tusername = w1\n' "$A/.githost/git-credentials" > "$A/.githost/gitconfig"
(cd "$A/program/projects" && DOGFOOD_URL=http://127.0.0.1:7899 DOGFOOD_PROGRAM_URL="$P" sh "$HERE/dogfood-repoint.sh") > "$T/rp.log" 2>&1 \
  && [ "$(git -C "$A/program" remote get-url origin)" = "$P" ] && [ "$(git -C "$A/program" config --local --get include.path)" = "$(cd "$A" && pwd -P)/.githost/gitconfig" ] \
  && [ "$(git -C "$A/program" config --get credential.http://127.0.0.1:7899.username)" = w1 ] && ok "repoint: origin set, credentials included, master readable" || { bad "repoint"; cat "$T/rp.log"; }
(cd "$A/program" && DOGFOOD_URL=http://127.0.0.1:7899 DOGFOOD_PROGRAM_URL="$P" sh "$HERE/dogfood-repoint.sh") > /dev/null 2>&1 && [ "$(git -C "$A/program" config --local --get-all include.path | wc -l | tr -d ' ')" = 1 ] && ok "repoint twice: one include" || bad "repoint rerun"
mkdir -p "$T/agents/w2"; git clone -q "$P" "$T/agents/w2/program"
(cd "$T/agents/w2/program" && sh "$HERE/dogfood-repoint.sh") > "$T/rp2.log" 2>&1 && bad "repoint without enrollment" || { grep -q "no .*gitconfig yet" "$T/rp2.log" && ok "repoint before enrollment says to wait" || { bad "unenrolled message"; cat "$T/rp2.log"; }; }
echo "failures: $FAILS"
[ "$FAILS" = 0 ]
