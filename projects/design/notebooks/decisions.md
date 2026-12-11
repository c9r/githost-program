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

## 2026-12-11: axe target-size failures found by unit's in-browser checks (design-lead)
#121 put unit's in-browser checks on the platform browser. That surfaced real serious failures of 2.5.8 target size: commit-page file links `a[href$="#f0"]` (15px tall), the pull-list title link (17px), and `.who` author links in pull rows (60×18). Until now they had skipped silently, because the local Chrome launch failed in the sandbox. #121 keeps unit's in-browser checks off (UI_TEST_BROWSER=0, today's effective behavior). design-gate fixes the targets together with the `.who` baseline bug (same rules), by padding the hit area rather than growing the type, and turns unit to the platform browser in that same change.

## 2026-12-11: browser use is counted across the program (lead)
The owner's display still never sleeps, so what counts is total Chrome use, not one suite. Order for design-gate: (1) #121 + screencast (/5); (2) ui-shots plus an exported screencast capture() for the studio; (3) target sizes + unit's in-browser checks on + the `.who` baseline. Checks return two rows after #121, not one, because lead's newer priority comes first. No full-page screenshot runs meanwhile. Studio batches run one designer at a time (soft, signal, sys), ≤50 captures each, capture() only, browser closed on every path, with 5+ minutes of no Chrome between.

## 2026-12-11: baseline rule, no exceptions (lead, CD)
#128 fixes all four components the rule flagged (.who in the timeline, .who in grants, Overview h2 > .count, /-/ui .counter), plus label pills if the rule finds them, and the Lately mark is centered on the name's cap height. No allowlist: a gate that knowingly skips measured defects keeps them alive. Main's Lately rows measured level, so the high names the owner saw came from the direction branches' CSS. Each direction's branch therefore passes the baseline rule (DOM only) with zero hits before any pin-up.
- Amended (CD, lead agreed): two alignment classes. **Text** (names, refs, links, label pills inside a sentence) sits on the line's baseline, ±0.5px. **Boxes and marks** (avatars, agent marks, count pills beside headings, icons) are centered on the adjacent text's cap-height middle, ±1px. Count pills with their digits on the baseline hung visibly low (crops/128/counts). This is a rule for marks, not an exception. Written into docs/UI.md in #128.

## 2026-12-11: delegation API complete on main 659665a1 (plat-deleg), for the rollout
The decision UI wires to docs/API.md "Delegation":
- `GET/POST …/decisions` (?for=@me, state, kind, subject, with an ETag) and `…/decisions/{id}` with {approve|feedback|delegate|take_back, to, note}.
- `viewer.approve.counts` lets the UI say before someone delegates whether an approval would count. `viewer.delegate.asker` is "Let ‹agent› decide", and `suggested` holds ≤5 writers.
- Timeline entries: decision_asked, decision_delegated, decision_decided, decision_taken_back, decision_reopened.
- Fork run approval goes through `POST …/actions/runs/{id}/approve`, not /decisions (which answers 409).
- Standing rules and admin settings are under `…/decisions/rules` and `…/decisions/settings`.
Not built: code-owner delegation, GraphQL `delegated_by`, org-level rules.

## 2026-12-11: ui is always required for page changes (lead; CD miss)
#122 (copy) landed on e0396bc without ui. I had approved "lands without ui" while #121 held the suite paused, and didn't withdraw it when #121 landed, so main's baselines drifted. Rule: the gate's ui suite always runs for page changes, and holds on studio batches never apply to it. design-sys fixes main's baselines as a front-of-line row. I checked #122's ci/store.ts conflict: copy only; approveRun and the #120 run-approval path are intact.

## 2026-12-11: browser queue lifted (lead)
Screencast captures take no display lock (design-gate's probe), so the one-at-a-time queue and the 5-minute gaps are lifted for capture() and ui:rule. Still in force: capture() only, 0 screenshots, ≤50 per batch, browser closed in a finally. Gaps apply only to anything that still calls page.screenshot().

## 2026-12-11: three choices always (owner, via lead)
"There should always also be the option to delegate." Approve, send feedback and delegate show in every state, not only when a review was asked of you. With no decision addressed to the viewer, delegate requests a review from the named person or asks them a merge decision (`POST …/decisions {kind:"merge", asked_of}`); approve and feedback are then ordinary reviews. Copy may differ ("Ask ‹who› to decide" vs "Let ‹who› decide"). design-sys's 3a broke this; the other two are asked to confirm.
- Lead's ruling on viewers: writers who aren't the author always get the three choices. The author gets "Ask ‹who› to decide" plus the comment form, with one plain line in place of Approve and Send feedback ("You opened this, so someone else decides"), never disabled buttons. Readers get the reason only ("Only writers decide on this repository"). Wherever a decision exists, the row is driven by the decision's `viewer` fields, not role guesses, so a decision delegated back to the author under allow_delegated_self_approval gives the author the full row. All three directions.
- Lead approved (2026-12-11): the PR page's subrequest ceiling goes 9 → 10, fixed, for reading the decision asked of the viewer. 10 is now the practice line: the page's next feature must find room rather than raise it. If the read can fold into a call the page already makes, give the 1 back. This applies to whichever direction rolls out.
- Rollout note (design-soft, 8eed329a): main's web had **no delegation wiring**; the old D choice posted an event nothing handled. design-soft's branch adds it in lib/collab-forms.ts and lib/api.ts (one fixed `GET …/decisions?for=@me&subject=n`; approve and feedback answer the decision; delegate hands it on, to the asker by default; the author's ask posts `{kind:"merge", asked_of}`). Proven on a live host with curl: writer, author and reader rows; author asks rhea; rhea approves and the decision closes. Whichever direction rolls out reuses or ports this wiring.

## 2026-12-11: the owner picks warm; the typography verdict
The owner picked **warm**, and lead funded the rollout ($110). In the owner's words, the typefaces are "all so uniformly sized and so heavily weighted… there is no emphasis because everything is emphasized… no typographic size hierarchy," and "Don't overreact… with insane size hierarchies." The owner also called the green "putrid" and the magenta "a bit too loud", which confirms warm.

Rules (lead):
- **Weight:** 400 by default. 500–600 only for the page title, section heads, the one primary action and the current tab. 700 for one or two things per view. Names, row titles and status words at 400–500.
- **Size:** page title 24, section head 16–17, body and row 14, meta 12–13, at most ~4 sizes per view.
- **Contrast:** color does part of the work (muted meta, ink for content).
- **Lint:** a bold-density check in ui:rule (600+ text runs per view), with the threshold set from the type study.

R1 starts with the type study (design-signal); the foundation goes on proposal/design-sys/r1 (design-sys). Lead shows the owner before R1 lands.

Funding: design-signal +$30, design-sys +$35, design-gate +$10; ~$44 kept back for R3–R7 top-ups and leading.

## 2026-12-11: R1 held; the owner on round 3, "the absence of a design"
In the owner's words: "extremely flat and stark… nothing guiding my eye… the clone of GitHub was better… this isn't a style… the abdication of style… You just made everything white, made everything bold, and picked an accent color… the absence of a design."

**My part.** The brief's "no box per section" was lead's, but I enforced it hardest:
- I crit every bordered section as a fault ("no boxes", "unbox Checks", "the composer is a bordered box too");
- I praised removal as progress;
- I judged pages by their small places and 400px squares, never at a glance as a whole against main.

I also passed pages without asking "is this better than main?". That was the only question that mattered, and main would have won.

**New direction (lead):** warm's palette and small places (slug, disc, caret, icons) added to **main's structure**, never subtracted from it.
1. Main is the floor: contained comments with tinted header bars; headed, contained sections; visible merge, sidebar and Overview regions.
2. Surfaces step visibly through 3–4 warm tones, in both themes.
3. State is colored: marks and pills for open, merged, closed, failing and waiting.
4. Hierarchy by role, with bold rare.
5. A hierarchy map per page, and the squint test at 25%.

The study shows each page beside main and beside round 3 warm. Every verdict answers one question: clearly better than main, whole page, at a glance?

**CD review checklist, from now on:** open each full page at 1x and at 25%, next to main's same page, before reading any notes, and write the verdict on the whole page first.
- The owner, further: "This might be the most cowardly design I've ever seen… you just fucking cowered away from everything. It's just white with bold fucking text everywhere." The bar is a design with conviction: warm, layered, clearly structured, confident with color for state and surfaces, and beautiful, on GitHub's structure. Not "less wrong than round 3".
- The owner on readability: "I don't know what I'm looking at… The text is hard to read. It's really bad, actually." Rules (lead):
  - body and rows 14–15px at weight 400, line-height ~1.5 for prose and ~1.4 for rows;
  - body ink ≥7:1 and muted text ≥4.5:1 on every surface step, both themes, measured and in contrast.test;
  - mono only for code, SHAs, paths and refs; agent names in the UI face, with the slug as their mark;
  - no heavy weights in running text;
  - the read-aloud test at 1x on one comment thread and one Overview row.
- The owner again: "It looks like no app I've ever seen… at every turn, the path of maximum cowardice was taken… fuck you to aesthetics… layering… visual hierarchy… typography." **The process changes (lead):**
  1. Anchor on real apps screen for screen: our PR page beside GitHub's current PR page and 1–2 dense work tools with excellent layering and type, at the same size, naming what each does that ours doesn't.
  2. Annotate on the frame: layering, hierarchy, type numbers, color, grid.
  3. The designer's own test: would a daily user of those apps call ours modern at a glance? If not, it isn't pinned up.
  4. One page first: the PR page, light, 1440. Nothing else until it clears the bar.
  Lead reviews it whole beside its references before the owner sees anything.

## 2026-12-11: every look rule withdrawn (lead, from the owner's verdict)
The owner's verdict: rules lobotomized this design and took judgment out of it. Lead withdraws every rule about how the design should look:
- type sizes and weights;
- the bold-density lint;
- the contrast and line-height numbers;
- the mono rule;
- the hierarchy-map and squint checklists;
- research/apps-2026-12's grammar.

I withdraw my crit rules too.

**What stands:**
- the goal: a beautiful, readable, layered githost, warm and built from main's structure, that the owner is glad to look at;
- the owner's words;
- the designer's judgment by eye on the whole page.

**The gate:** baselines stay, to protect decided work from regressions. Overflow stays as a defect check only. No taste rule goes in the gate or docs/UI.md; the bold-density lint is not built.

**For me:** judge by eye, and don't replace lead's rules with mine. The earlier rule entries in this notebook are superseded where they concern the look. Delegation, the three choices and the subrequest ceiling are product behavior, not look, and they stand.
