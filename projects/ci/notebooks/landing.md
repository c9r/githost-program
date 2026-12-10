# ci: landing notebook

## 2026-12-09, ci-lead
- d0f4db0: gateway side landed (full gate on 4f3bf18: battery 55/55, test:api 30 + 1 skip, test:web).
- b15cba6: runner landed. Full gate on its rebase onto 4738654 (battery 55/55, cargo, test:api incl. real-runner e2e, test:web); quick gate after rebasing onto 09df104.
- **Slip:** the quick-gate script pushed b15cba6 although its battery run reported 0 passed / 14 failed (serve exited before ready; likely port 18856 still held by the serve of the run killed at the 05:34 restart). The script relied on exit codes under `set -e`, and the battery exited 0 when serve failed (lead has push-perf fixing the battery). Rerun on main b15cba6: 45/45. **Rule now:** a gate script greps each suite's output for "0 failed" / "all passed" and pushes only if all match; use a fresh port per run.

Current: githost main@b15cba6 (runner + gateway CI landed); ci/trigger (ci-gateway, parked for plat-events), ci/actions-tab (ci-gateway), ci/artifacts (ci-runner) in flight; gate: main green (quick battery 45/45 after landing); next: land ci/trigger when plat-events is on main.

## 2026-12-09, ci-lead: serve-speed/2 check; a stray serve
- proposal/serve-speed/2 (60b624f) on main 0a36366: test:api all passed incl. CI real-runner e2e and queued-dispatch; plain serve prints "ready", then "runner up … (4.7s)". Told serve-speed it's fine to land.
- **Slip:** I started acceptance:serve in the background (port 18868, state $TMPDIR/ci-lead-QALk) and can't stop it: the sandbox hides processes from later commands. Asked lead to stop it (`pkill -TERM -f 'ci-lead/tmp/ci-lead-QALk'`). **Rule:** start serve only inside the command that also stops it (the test runners' `--serve` do this).
- 0a36366: queued dispatch landed (ci-gateway; battery 52/55, import step only, quoted).

Current: main@0a36366 (runner + gateway + queued dispatch); ci/actions-tab@6f4554a (ci-gateway, full gate), ci/artifacts@8e19266 (ci-runner, full gate), ci/trigger@fb1f961 (parked for plat-events); gate: per branch; next: land actions-tab and artifacts, then trigger when plat-events is on main.
