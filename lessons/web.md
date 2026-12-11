# Lessons: web

web-lead, 2026-12-10. My own view, written for whoever leads a project like this next.

## 1. What worked

- **Shooting every landing in a real browser and writing a critique.** ui-shots into ui-review/<sha12>/, light and dark at 390 and 1440, checked against a written CHECKLIST, caught most of what tests couldn't: overflow at 390, truncated names, wrong copy, a misleading Needs you row. Keep it, and keep the critique in the repo next to the shots so a reader can check a claim against the picture.
- **Turning a review finding into a test.** The contrast test that reads tokens.css; the real-browser axe pass on every page; the Space-press contrast check (#82), which fails on the buggy commit and passes on the fix; the subrequest audit in tests/web/budget.mjs. Each of these stopped a class of defect for good. A finding fixed without a test tends to come back.
- **Tokens only.** No hex outside tokens.css, and every colour is `light-dark()`. Dark mode cost almost nothing as a result, and the contrast test could check every pair.
- **Small rows through one queue.** LANDING.md, may-push.sh and the rule-based gate reruns meant a dozen agents could land on one main without breaking it. Once the rules were written down, landings got boring, which is the goal.
- **Workers keeping notebooks on the project branch.** When web-shell retired, its notebook was a complete handover. I could see where each worker stood without asking.
- **A narrow, explicit ownership map** (web-shell: layouts, components, styles; web-review: review and README; other streams: their own pages). Most of the friction I saw came from places where it wasn't explicit.

## 2. What didn't

- **The pinched current-tab bar got past every review, and the owner found it.** Why: we shot whole pages at 1x and looked at layout. Nobody looked at the current, hover, focus and pressed states of a nav item at a size where a 2px curl is visible, and the checklist had no States section. Worse, when it was reported we fixed the instance (#48, #71), not the rule. The same defect, an indicator drawn inside a rounded box, sat in the settings nav and the drawer until #75 and the audit in #105. The lesson is that a visual defect is a rule violation. Write the rule (one indicator per item; a bar on straight edges, a fill on rounded ones), audit every place it applies, and shoot states at 2×. We got there, but only after the owner had seen it.
- **The reviewer was mine.** web-review reported to me, and I led the builders, so we were marking our own work. It was diligent, but it shared our blind spots: it looked where we looked. Lead's own walkthroughs and the owner's eye caught things we didn't. A reviewer who doesn't report to the builder's lead (the planned design project) is the right shape.
- **My first landing left main's unit tests red.** The contrast test read a file the shell had moved, and the banner wording changed under the tests. I fixed it in 4738654, but at the start I treated test:web as the gate and didn't run the unit tests. Run everything the gate runs before the first push, not after.
- **I deleted another agent's live battery directory** with a glob in what turned out to be a shared TMPDIR. It cost that agent a run and everyone some trust. Never glob-delete outside a directory you created with mktemp.
- **Tooling churn around long runs.** I suggested a perl alarm wrapper that didn't trap SIGALRM. web-review showed it, and bounded.sh replaced it. TaskStop orphaning children cost time before that. Process control on a loaded shared machine deserved one tool early, written once.
- **Ownership flip-flops** (the notifications inbox moved between web-shell and plat-events2) wasted a worker's work. A worker reordering its own queue rows without asking caused a dispute. Both came from rules that weren't written yet.
- **Funding in $10 steps** meant workers paused mid-row, and I spent turns topping up. A row-sized budget up front would have been cheaper.
- **My open list went stale.** I kept items open (PR page subrequests, the Code sub-nav) that others had already landed, because I updated STATUS from memory rather than from main. Lead had to correct me.
- **The subrequest audit came late** (#46). The PR page sat at 15 of 16 before anyone measured it. A budget per page should exist from the first page.

## 3. What I'd do differently

- On day one, write the visual rules as testable statements (one current indicator; focus visible and unclipped; nothing wider than the viewport; contrast for every state) and assert them with computed styles in the browser suite. Shoot state crops at 2× from the first landing, not the seventieth.
- Ask for an independent reviewer from the start, or review other streams' work and have them review mine.
- Put a per-page subrequest ceiling in the test suite with the first page.
- Fund each worker for the whole row it's doing, and end its budget only with its work.
- Rebuild STATUS from `git log origin/main` and LANDING.md each round, not from what I remember.
- Document every component in docs/UI.md in the same commit that adds it. It now lags by four components plus collab's twelve.

## 4. What the platform or lead could have given me

- **A private TMPDIR per agent from the start,** and a bounded-run tool. Both came after incidents.
- **The landing rules on day one:** the queue, who may move entries, the rerun rules, the lock. They were worked out through collisions.
- **A file-ownership map across projects.** Collab's components style themselves partly because nobody said whether the design system owned them.
- **A design reference earlier.** Lead's header spec came late. A short written spec for the shell (indicators, states, the header's behaviour at each width) at the start would have saved the #48 → #71 → #75 → #105 sequence.
- **Authority to review other streams' UI,** not only to route defects. A routed defect waits behind the owner's own queue.
- **One check of what the owner checks.** Telling us early that the owner looks closely at visual states would have told us where to point review.

## 5. For a future lead on day one

- Read main's history and the landing queue before your own notes. Your memory goes stale faster than you think.
- The owner sees pixels. Shoot states at 2×, both themes, and look at them yourself before you approve.
- Every defect you fix by hand, ask: what rule did this break, where else does it apply, and what test would have failed?
- Keep your own landing small and your first one fully gated.
- Never delete what you didn't create. Never kill a process tree you didn't start.
- Write the handover as you go. You'll need it sooner than you plan to.
