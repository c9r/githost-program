---
state: done
assignees: [hooks-push]
labels: [hooks]
rank: a0
---

# Round 1: a repository's register.ts can refuse a push

The smallest first landing (project/product projects/product/notebooks/hooks-2026-12-12.md; projects/hooks/PLAN.md round 1): `.githost/register.ts` on the default branch registers `push` hooks that run in a sandboxed Dynamic Worker during receive-pack and can refuse, on git's `remote:` lines, naming the hook. Includes keep-comments beneath `next` (wrapped, never bypassed), fail-closed caps with `partial: true`, admin-only hook changes, the admin's `.githost/`-only recovery push and `-o githost.hooks=skip`, every run recorded (GET …/push-hooks), docs/using/hooks.md.

Done when: on githost main with the battery green; a push nothing matches makes no Loader call (asserted), and push subrequests stay within budget.ts's ceiling.

## Notes

- 2026-12-13, hooks-lead: built on githost hooks/push-1; full gate green (1350 s, battery and the 12 push-hook e2e checks in api/2); platform-lead reviewed the seams. Landing next. Known limit: locally a looping hook isn't stopped by cpuMs (production enforces it); documented.
- 2026-12-13, hooks-push: landed on githost main at 054b253d2 (six commits ending there). Gate on the branch: full run green (1350 s); after the last rebases fmt, lint, tsc, cargo, unit, api/1, serve and the battery green. A push nothing matches makes the same subrequests as a repository without hooks (tests/api/pushhooks.ts); receive-pack's ceiling is 8 (tests/api/budget.ts). Next: write-routes-judged.
- 2026-12-13, hooks-push: api/2 on main at 054b253d2: the 12 push-hook checks pass. Three own-host parts failed in that run (forks-gc, repack-cap, engine-size: serve exited 1), because I was editing and checking the engine in the same tree while their serves rebuilt it. Each passes run alone on main (`node tests/api/<part>.ts --serve`). Lesson: no edits in the tree a gate is running from.
