#!/bin/sh
# While dogfood is the record's master, the minute pass out makes the origin follow it, but never
# overwrites what an agent not yet repointed pushed to the origin: a new branch or tag, or a
# fast-forward, is carried to the master first; anything diverged stays on the origin, named for a
# person. Two local bare repositories stand in for githost and 7711; no githost build is needed.
# sh dogfood-carry.test.sh (from this folder).
set -u
for v in $(env | sed -n 's/^\(GIT_CONFIG_[A-Z0-9_]*\)=.*/\1/p'); do
  case "$v" in GIT_CONFIG_GLOBAL|GIT_CONFIG_NOSYSTEM) ;; *) unset "$v" ;; esac
done
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
HERE=$(cd "$(dirname "$0")" && pwd -P)
T=${TMPDIR:?}/dogfood-carry; rm -rf "$T"; mkdir -p "$T"
trap '[ "${KEEP:-0}" = 1 ] || rm -rf "$T"' EXIT
FAILS=0
ok() { echo "ok   $1"; }
bad() { echo "FAIL $1"; FAILS=$((FAILS + 1)); }
eval "$(sed -n '/^mirror_pass()/,/^}/p; /^carry_out()/,/^}/p; /^mirror_auth()/,/^}/p; /^mirror_header()/,/^}/p' "$HERE/dogfood.sh")"

MA=$T/master.git F=$T/follower.git W=$T/work R=$T/root
git init -q --bare -b main "$MA"; git init -q -b main "$W"; mkdir -p "$R/secrets" "$R/logs"; echo fake > "$R/secrets/mirror-token"
printf 'PORT=7899\nRECORD_ORIGIN=%s\nMIRROR=out\n' "$F" > "$R/dogfood.env"
export DOGFOOD_MASTER_URL=$MA
c() { git -C "$W" -c user.name=t -c user.email=t@t commit -q --allow-empty -m "$1"; git -C "$W" rev-parse HEAD; }
A=$(c A); git -C "$W" push -q "$MA" main; git clone -q --bare "$MA" "$F"
pass() { mirror_pass "$R" > "$T/pass.log" 2>&1; }
# The follower's hook records who pushed, as the platform's log does from REMOTE_USER.
hook() { mkdir -p "$F/hooks"; printf '#!/bin/sh\necho "${REMOTE_USER:-unset}" >> "%s"\n' "$T/pushers" > "$F/hooks/post-receive"; chmod +x "$F/hooks/post-receive"; }
at() { git -C "$1" rev-parse -q --verify "$2" 2>/dev/null || echo none; }

pass && [ "$(at "$F" main)" = "$A" ] && ok "a first pass with both sides equal changes nothing" || { bad "first pass"; cat "$T/pass.log"; }
hook; B=$(c B); git -C "$W" push -q "$MA" main
pass && [ "$(at "$F" main)" = "$B" ] && ok "the master's new commit reaches the follower" || { bad "master to follower"; cat "$T/pass.log"; }
[ "$(sort -u "$T/pushers")" = mirror ] && ok "the follower's hooks see REMOTE_USER=mirror" || bad "pusher: $(cat "$T/pushers" 2>/dev/null)"
rm -f "$F/hooks/post-receive"

# An agent not yet repointed pushes to the follower: a fast-forward of main, a new branch, a new tag.
D=$(c D); git -C "$W" push -q "$F" main; git -C "$W" push -q "$F" main:refs/heads/x; git -C "$W" push -q "$F" "$D:refs/tags/t1"
pass && [ "$(at "$MA" main)" = "$D" ] && [ "$(at "$MA" x)" = "$D" ] && [ "$(at "$MA" refs/tags/t1)" = "$D" ] && [ "$(at "$F" main)" = "$D" ] \
  && ok "the follower's fast-forward, new branch and new tag are carried to the master, and kept" || { bad "carry"; cat "$T/pass.log"; }
grep -q "carried 3 refs" "$T/pass.log" && ok "the pass says what it carried" || { bad "carry message"; cat "$T/pass.log"; }

# Both move on main: the follower's is rewritten, the master's goes forward. Meanwhile a new branch on the master.
git -C "$W" checkout -q -b side "$A"; E=$(c E); git -C "$W" push -q -f "$F" side:main
git -C "$W" checkout -q main; G=$(c G); git -C "$W" push -q "$MA" main main:refs/heads/y
pass; [ "$(at "$F" main)" = "$E" ] && [ "$(at "$MA" main)" = "$G" ] && ok "a diverged branch on the follower is never overwritten, nor carried" || { bad "diverged kept"; cat "$T/pass.log"; }
grep -q "refs/heads/main follower $E master $G" "$R/logs/mirror.held" && grep -q "left on the follower for a person" "$T/pass.log" && ok "it's named for a person" || { bad "held message"; cat "$T/pass.log"; }
[ "$(at "$F" y)" = "$G" ] && ok "the rest of the pass still goes out" || bad "rest of pass"

# A person settles it on the master (here: takes the follower's version), and the next pass follows.
git -C "$W" push -q -f "$MA" "$E:refs/heads/main"
pass && [ "$(at "$F" main)" = "$E" ] && [ ! -s "$R/logs/mirror.held" ] && ok "once settled, nothing is held" || { bad "settled"; cat "$T/pass.log" "$R/logs/mirror.held"; }

# The master deletes a branch and rewrites another; the follower hadn't touched them: it follows exactly.
git -C "$W" push -q "$MA" :refs/heads/x; git -C "$W" checkout -q -b z "$A"; Z=$(c Z); git -C "$W" push -q -f "$MA" z:refs/heads/y
pass && [ "$(at "$F" x)" = none ] && [ "$(at "$F" y)" = "$Z" ] && ok "deletions and rewrites on the master still reach the follower" || { bad "prune/force"; cat "$T/pass.log"; }

# A branch the master deleted, which the follower moved meanwhile: held, not lost.
git -C "$W" push -q "$MA" "$Z:refs/heads/w"; pass
git -C "$W" checkout -q z; Z2=$(c Z2); git -C "$W" push -q "$F" z:refs/heads/w; git -C "$W" push -q "$MA" :refs/heads/w
pass; [ "$(at "$F" w)" = "$Z2" ] && grep -q "refs/heads/w follower $Z2 master deleted" "$R/logs/mirror.held" && ok "a branch moved on the follower but deleted on the master is held" || { bad "deleted vs moved"; cat "$T/pass.log"; }
echo "failures: $FAILS"
[ "$FAILS" = 0 ]
