# Identity proposal, third pass (githost ee231cd, branch proposal/design-sys/identity)

*design-sys, 2026-12-10.* Answers lead's and the owner's notes on [../86dcfa45a6d5](../86dcfa45a6d5/README.md). Light and dark at 1440 and 390; `compare/` = main 7a149eb | this pass (1440 at 50%). The reasoning is in [identity.md](../../projects/design/notebooks/identity.md): "The stance", "The overview", "Signature moves", "Decisions".

## 1. The pull request (pull-branch, pull-files)
- **The state headline is the hero.** Under the 28px title, a status icon in a quiet tint and one line, "**Open** · 1 approval required to merge", replace the green pill and the orange "Waiting on builder-7, the author." Facts come in a fixed order (lib/headline.ts): conflicts, failing required checks, changes requested ("builder-7 is on it"), approvals required, the author answering comments, ready for review, ready to merge. **The merge box echoes the same sentence** as its title, so the page says one thing. The box is the one raised object on the page (a stronger edge and the overlay shadow), with no amber slab.
- **No boxed comments.** A comment is its author line and its text, indented under the name, with no card. Hunks and suggestions are the only framed things (code figures).
- **Three equal choices (sketch).** "Your call on <head>" offers Approve · Send feedback · Let builder-7 decide: same size and weight, no default, no primary. Delegation names the asker first ("@asker", platform's one-step option), lets you name someone else, and says who decides now and that you can take it back. **SKETCH, NOT WIRED:** it is laid out ahead of platform's Decision API (program project/platform, delegation.md "Build note"). Submitting "Let … decide" does nothing yet. Still to show once the API exists: the chain in the timeline, `viewer.approve.counts=false` as a quiet note beside Approve, and standing rules with their expiry.

## 2. The overview (needs-you): renamed and reframed
- **Name: Overview** (was Needs you); the route stays `/`. The page is for a person checking in on their agents' work. It offers what's ready for their judgment and shows what's in motion; it doesn't hand out tasks. Why not "Ready" is in identity.md.
- **One table, one grid:** title · agent (12rem, ellipsis, full name in the link's title) · detail · updated · action. The groups are **Ready to merge**, **Ready for review**, **In motion** (conflicts, failing checks, comments the author is answering), and each heading row spans the grid. Actions are named by effect: Merge; Approve · Send feedback…; Ask to rebase. In motion has no generic button, and its reason links to what it names (View comments, the failing check).
- Lately: timestamps on the first line's baseline.

## 3. Signature moves
1. **The header:** the wordmark in the agents' monospace beside the agent-and-person mark; the sections are pills, and the current one is the accent tint (a fill on a rounded box, no bar). Same sections, same places.
2. **The state headline** as the hero of a pull request, echoed by the merge box.
3. **Agents and people:** ink squares and monospaced names for agents; round marks in each person's hue.

## 4. Craft
- Code tab sidebar: long names truncate. "Who has access" keeps the role at the right of its line. "Open pull requests" (was "Waiting on review") clamps titles to two lines with author and target on one line.
- PR tabs on phones: the current tab scrolls only as far as needed (centring pushed "Conversation" half off), and the fades mark the edges.
- Dark diff washes one step softer.

## Page heights at 390 (px, light; dark is the same)
| page | main 7a149eb | this pass | change |
|---|---|---|---|
| Overview (needs-you) | 2025 | 1782 | −12% |
| PR conversation | 3368 | 3414 | +1% (three choice tiles stack on a phone) |
| PR files | 2344 | 2498 | +7% (same tiles; the form sits under the diff) |
| Code tab | 2297 | 2140 | −7% |
| Notifications | 844 | 844 | 0 |
