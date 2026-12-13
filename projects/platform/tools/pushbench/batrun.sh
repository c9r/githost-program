#!/bin/zsh
# batrun.sh ROUNDS: interleave the battery (unmodified, --serve, large skipped) across bat-A/B/C.
# The agent folder holding bat-*/ and program/, given at run time (no machine paths in git).
B="${BENCH_ROOT:?set BENCH_ROOT to the folder holding bat-*/ and program/}"
OUT=$B/tools/batout; mkdir -p $OUT
for rn in "$@"; do n=${rn[1]}; r=${rn[2]};
  l0=$(sysctl -n vm.loadavg)
  t0=$(date +%s)
  (cd $B/bat-$n && GITHOST_PREBUILT=$B/bat-$n/prebin BATTERY_SKIP_LARGE=1 BATTERY_LOCK=0 BATTERY_KEEP=1 GATE_NO_WAIT=1 \
    $B/program/projects/web/tools/bounded.sh 1500 node tests/battery/run.mjs --serve > $OUT/$n$r.log 2>&1)
  rc=$?
  l1=$(sysctl -n vm.loadavg)
  echo "$n$r rc=$rc $(( $(date +%s)-t0 ))s load0=$l0 load1=$l1 | $(grep -E '220 pushes:' $OUT/$n$r.log) | $(grep -E 'PASS many pushes: 220|FAIL' $OUT/$n$r.log | tr '\n' ' ')"
done
