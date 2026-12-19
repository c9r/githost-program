#!/bin/bash
# A change's checks, and the wiki's walk signed in with pictures, on GitHub.
#   bash runs-new.sh <branch>          the checks the change reaches, and the walk
#   ACCESS=1 bash runs-new.sh <branch> also access.ts: only when a change touches who reads or writes a wiki
set -eu
cd "$(dirname "$0")/../../../../githost"   # the githost clone beside this program clone
W=../program/projects/design/wiki
node "$CARGO_HOME/../away.ts" --ref "$1" &
sleep 20   # two away.ts at once race on git fetch
export GIT_INDEX_FILE=$TMPDIR/runs.idx
git read-tree "$1"
git update-index --add --cacheinfo "100644,$(git hash-object -w $W/walk.ts),scripts/wiki-walk.ts"
git update-index --add --cacheinfo "100644,$(git hash-object -w $W/access.ts),scripts/wiki-access.ts"
git branch -f wiki-runs "$(git commit-tree "$(git write-tree)" -p "$1" -m 'wiki walk (never for main)')"
unset GIT_INDEX_FILE
UP='mkdir -p .web-logs /tmp/demo; GITHOST_STATE_DIR=/tmp/state PORT=8791 node scripts/demo-system.ts /tmp/demo > /tmp/demo.log 2>&1 & d=$!; until grep -q "is seeded" /tmp/demo.log || ! kill -0 $d 2>/dev/null; do sleep 1; done; GITHOST=.'
set -- "$UP"' node scripts/wiki-walk.ts http://127.0.0.1:8791 /tmp/demo/seed.json .web-logs/walk || true; kill $d; echo "ending red so the shots upload"; exit 1'
[ "${ACCESS:-}" = 1 ] && set -- "$@" "$UP"' node scripts/wiki-access.ts http://127.0.0.1:8791 /tmp/demo/seed.json; r=$?; kill $d; exit $r'
node "$CARGO_HOME/../away.ts" --keep --ref wiki-runs -- "$@"
wait
