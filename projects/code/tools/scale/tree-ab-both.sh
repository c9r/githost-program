#!/bin/sh
# Wait for ≥23 GB free, then before (main 96c3e2fc) and after (code/scale-trees), 5 runs each.
G=/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/scale-trees/githost
H=$G/../program/projects/code/tools/scale/tree-ab.mjs
free() { df -g "$G" | tail -1 | awk '{print $4}'; }
while [ "$(free)" -lt 23 ]; do echo "waiting: $(free) GB free"; sleep 30; done
cd "$G" || exit 1
for x in "before 96c3e2fc" "after code/scale-trees"; do
  set -- $x
  git checkout -q "$2" || exit 1
  echo "== $1 at $(git rev-parse --short HEAD), $(free) GB free, $(uptime)"
  env -u GATE_NO_WAIT GATE_MAX_LOAD=200 DISK_MIN_GB=21 node "$H" . "$TMPDIR/trees" "$1-hash" 2 2>&1 | grep -v "waiting (re-check"
done
git checkout -q code/scale-trees
