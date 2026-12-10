# ci: landing notebook

## 2026-12-09, ci-lead
- d0f4db0: gateway side landed (full gate on 4f3bf18: battery 55/55, test:api 30 + 1 skip, test:web).
- b15cba6: runner landed. Full gate on its rebase onto 4738654 (battery 55/55, cargo, test:api incl. real-runner e2e, test:web); quick gate after rebasing onto 09df104.
- **Slip:** the quick-gate script pushed b15cba6 although its battery run reported 0 passed / 14 failed (serve exited before ready; likely port 18856 still held by the serve of the run killed at the 05:34 restart). The script relied on exit codes under `set -e`, and the battery exited 0 when serve failed (lead has push-perf fixing the battery). Rerun on main b15cba6: 45/45. **Rule now:** a gate script greps each suite's output for "0 failed" / "all passed" and pushes only if all match; use a fresh port per run.

Current: githost main@b15cba6 (runner + gateway CI landed); ci/trigger (ci-gateway, parked for plat-events), ci/actions-tab (ci-gateway), ci/artifacts (ci-runner) in flight; gate: main green (quick battery 45/45 after landing); next: land ci/trigger when plat-events is on main.
