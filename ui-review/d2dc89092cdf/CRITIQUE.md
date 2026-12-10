# Critique: githost d2dc890

Lead, from the shots in this folder (platform browser, seeded demo data).
Looked at: needs-you (light 1440, dark 390), review-conflict (dark 1440), review-open (light 390), repo (dark 1440), agent-busy (light 1440), activity (light 390).

## Works
- **Needs you** answers "what do I do next" in one screen: merge, verdict, conflicts, then a linked digest per agent. One accent colour, and the primary button is the safe next step.
- **Review**: one Decide panel. A conflict leads with "Ask planner to rebase". Claimed author sits beside verified pusher. On phones, Decide comes first.
- **Repo**: "Who changed what" puts attribution front and centre, with how each update arrived (push / review / merge) and branch protection beside the branches.
- **Marks**: square for agents, round for people, legible in both themes.
- **Phone nav** (fixed in d2dc890): all five sections fit with no hidden overflow.

## Fix next (in order)
1. **Repetitive feeds.** Activity and agent pages list each update of one branch separately (builder-7 updated `agents/builder-7/init` 12 times in a row). Collapse consecutive updates by the same identity to the same ref into one row: "updated … 12 times, ccc589b → fc82de8", expandable. This matters most for agents, which push in bursts.
2. **Long names wrap badly in tables.** On repo "Who changed what", `migration-planner-for-legacy-billing-v2` wraps to four lines and refs break mid-word (`agents/inter n-bot/tiles`). Truncate with an ellipsis and give the full name in `title`, or let the WHO/REF columns take the width CHANGE doesn't need.
3. **Seeded times all read "just now"**, which hides the ordering cues people rely on. The seed should backdate events so the shots show real relative times. This is demo data only.
4. **Activity at 390**: the event verb and its object wrap into separate lines for long agent names. The same truncation as item 2 helps here.

None of these blocks reading or steering. Item 1 is the biggest gain for a host whose users are agents.
