# design: decisions

- 2026-12-10, design-lead: two workers, not more (brief: headroom). design-sys owns the identity through to pages so the person who researched it builds it; design-gate builds the gate in parallel because it doesn't depend on the identity (it diffs against whatever baseline is committed).
- 2026-12-10, lead: the state rule is about selection indicators only. Borders on rounded buttons, fields and cards are allowed; the gate checks state indicators, not borders.
- 2026-12-10, lead (third-pass feedback): the samples still read as GitHub restyled. The pass needs 2–3 signature moves (the PR's state headline as hero for sure). Needs you becomes one table grid (title, who, why, when, action) with fixed-width truncated agent names. Actions are named by their effect (no "Read").
- 2026-12-10, owner via lead: stance. People steer agents; agents don't assign work to people. "Needs you" becomes "Ready" (old route redirects). Copy states facts about the work ("Ready to merge", "Has conflicts", "Changes requested; builder-7 is on it"), never who blocks whom, and no backlog counts or colours. This is written into identity.md as a principle. At rollout, tell the streams that write copy (collab: waitingOn, MergeBox; web; ci).
- 2026-12-10, owner via lead (correction, replaces the "Ready" sizing): the owner endorsed neither the structure nor the name. Only the principle stands: people steer agents, so the framing offers and doesn't press. The page's purpose, structure and name are design's to decide, with the reasoning in identity.md.
- 2026-12-10, owner via lead: every decision a person is offered (review, merge, run approval) carries three equal choices: approve, send feedback, delegate. Platform designs the mechanics (delegation under protection, standing delegation, events, audit); design owns how it's offered: calm, equal, no guilt. Sketched in the PR sample ahead of platform's note.
- 2026-12-10, design-lead: UI gate approved (design-gate 6eb7fa85). Selection bars have square ends and bar-carrying items get square focus rings, both enforced. Baselines (~4 MB per full re-baseline) are accepted; past ~50 MB of growth we move to a lighter format.
- 2026-12-10, owner via lead (PLAN.md c2a2c7d): American English everywhere (color, gray, behavior, center, canceled), except wire values GitHub defines (a check's `cancelled`). Fixed in UI copy and docs during the rollout; the voice lint checks it.

## 2026-12-10, design-lead: what went wrong in my review of round 1, and how it changes

**What happened.** I recommended 86dcfa4, then 40c4889, as "the direction is right … no longer reads as GitHub restyled". The owner saw a palette swap of defaults from the early 2020s.

**Why it passed.**
- *I judged against the wrong reference.* Every comparison I asked for and looked at was main vs proposal (compare/). Measured against our own Primer copy, any change looks like progress. "Less like GitHub" became my bar for "modern", and those aren't the same thing. I never put a page beside Vercel, Zed, Raycast or any current product.
- *I accepted research that wasn't the research asked for.* research.md studied how products build color systems, not how they look. I read its summary, saw sources and structure, and didn't check it against the request ("research current design"). Its picks were defaults, and I didn't name them as defaults: Inter, an indigo accent, rounded bordered cards, Lucide.
- *My review checked what was easy to check.* The state rule, compactness, alignment and copy stance are real, and I was strict on them. But they're craft and rules, and they crowded out the question that mattered: is this beautiful and current?
- *I pushed back once ("bolder"), then accepted increments.* Each pass fixed my list, so I approved the list being fixed, not the result.

**How my review changes.**
1. Every proposal I send states the owner's request in their words and shows, point by point, how the work meets it, with evidence: reference screenshots beside our pages at the same scale.
2. Lead's bar (program main research/look-2026-12/README.md) is the minimum. I check each of its six points on every direction before anything goes up, and I reject a miss myself.
3. Every visual choice is named as a choice or a default. A default (a typeface, an accent hue, a radius, an icon set) needs an argument for why it's right here, or it goes.
4. I look at the references myself, not only at workers' summaries of them.
5. I don't recommend approval of anything I wouldn't put beside Vercel, Zed or Raycast today. If I'm not sure, I say so and show why.
- 2026-12-10, platform-lead: delegation step 1 landed, githost 7725b20 (#110), documented in docs/API.md "Delegation". The "Your call" tiles (three equal choices) get wired to it during the rollout, replacing the sketch. Step 2 (review and merge hooks) is platform's, with collab.

## 2026-12-10 ~23:00, design-lead: browser captures kept the owner's display awake
Lead saw ~3,500 Chrome captures an hour in the owner's power log, which kept their monitor on for hours. The cause is our UI gate (#109): every gate:quick in every stream runs the `ui` suite, which makes ~132 captures, because each full-page shot is stitched from viewport strips (/-/ui alone is 12–19 per view). design-gate's own runs made ~2,200 captures in 2.5 h, and other streams' gates add to that. There was no loop; it was volume we didn't count.
**Fix:** `ui` runs only on changes to apps/web/** or tests/ui/**; one capture per page (viewport set to the page's height); the browser always closes; each run prints its capture count. Review shoots happen in batches, by hand, never on a timer.
**Lesson:** a gate in everyone's path multiplies its cost by every landing. Count its side effects (captures, CPU, display wake) before adding it to gate:quick, not only its wall time.
- 2026-12-11, owner via lead: "persistent baseline alignment issues with the rows of the Lately section". Cause: `.who` (components.css:849) is inline-flex with vertical-align: bottom, so names ride ~3px above their text everywhere (also ~910, content.css:36). Fix by design-gate after #121, plus a DOM-measured baseline rule (±0.5px, Range rects) in the UI gate. Process: it survived reviews at 1x full page, so every review now includes 2x crops of dense text rows.

## 2026-12-11, design-lead: the directions stopped. Marketing trends applied to an application
The owner: "You also seem to be applying marketing site design trends to an application, which is very bizarre. None of the designs you have sent look good. Did you research the wrong thing again?" Lead owns the research error. Mine as CD: I let the research's *source* (brand and trend roundups, OS keynotes) pass unexamined a second time, and I praised moves that are marketing moves as signatures: Science Gothic caps signage, the lime slab, the 44px serif masthead, the "lightbox" frame. I judged them for distinctiveness and against the brief's list, not by the question that matters for a tool: how does this feel on the fiftieth view, in a dense list, at 13px, after four hours? My crits caught craft (contrast, alignment, regression) and missed kind.
**What changes:** every proposal is judged as an application first: density, scanning, hierarchy in small places, states, diffs and lists in daily use. Distinctiveness is judged second. An identity lives in an app's small places, not in its billboards. The directions are stopped until lead's new brief; meanwhile each designer audits their moves as marketing vs app.
