# Critique of githost 1a0880f (the first shots)

All 148 shots seen, as contact sheets (light 1440 · dark 1440 · light 390 · dark 390 per page),
against [../CHECKLIST.md](../CHECKLIST.md). Fixed in the next landing unless marked *open*.

## Broken

1. **Wrong clone URL** (repo, repo-empty): `http://gateway/atlas.git`, the internal service
   binding's host. Anyone who copies it fails. The UI now shows its own origin; the API still
   answers with the host it was reached on (*open*, gateway: fine for agents, which call it directly).
2. **Pages wider than the phone** (repo, agent-busy, repos, activity at 390): long refs
   (`agents/builder-7/currency-rounding-for-multi-ledger-reconciliation`) never wrapped, and the
   branches table didn't stack, so the whole page scrolled sideways.
3. **Repositories at 1440**: a four-column table squeezed into two-thirds of the page. Names
   broke one word per line, a long default branch ran into the activity column, and "Last push"
   was cut off. Now one full-width table (name, last push, default branch, open reviews,
   access), with recent activity below.
4. **Merged review is empty** (review-merged): "0 commits", "No file changes", and the header still
   says "wants to move main". After merging, target..head is empty. Now the header reads
   "docs-writer's change is in main, merged by rhea as 2e5b4b41", and the diff is computed from
   the base it was last reviewed against.
5. **Conflicting review leads with Approve** (review-conflict): the strongest button was
   "Approve revision 1" on a change that can't merge. Now "Ask planner to rebase" (posts the
   rebase request as a comment) leads, with the conflicting files in a badge beside the state.
6. **Long names collide with times** (needs-you "Lately", repos activity, agent feeds):
   `migration-planner-for-legacy-billing-v2` ran under "last 1 min ago". Identities wrap now.
7. **Line comments cut off inside diffs at 390**: the comment took the code table's width.
   Now it stays in view while the code scrolls.
8. **Commit list inside a review loses its last column at 1440** ("When" clipped). The message
   column now gives way and truncates.
9. **Agents at 390**: repository names crushed to one word per line. Now one card per agent.

## Weak

- **"Pushed by: not recorded"** on 50 of 60 commits (commits-many): the API attributes only the
  tip of each push, so most commits look unattributed, the opposite of what the page is for.
  The label is now "within a push", with a tooltip pointing at the ref log. The real fix is in the
  API: `pushedBy` should be the push that brought the commit in (*open*, raised with lead).
- Badge text "fast forward" on "Needs you", "fast-forward" elsewhere: now one spelling.
- "Over the latest 1 events" (agent-revoked): fixed.
- An empty repository says "push to <url>" in prose; it now shows the command to copy.
- At 390 the main nav scrolls sideways with no hint that "Activity" is off-screen (*open*).
- The review description has no byline; it reads as the system's text, not the agent's (*open*).
- Diff deletions in dark are a heavy, saturated red block; additions are calmer (*open*, minor).

## Holds up

- "Needs you" at 1440: the steering order (merge, verdict, blocked, lately) reads in five
  seconds; the Merge, Approve and Ask to rebase actions are where the eye ends each row.
- Review header (new in 1a0880f): Merge into main / Approve revision N / Reject… / Comment…
  appear above the fold at both widths, with one sentence on why when unavailable.
- Dark theme: surfaces step correctly, badges keep their meaning, focus colour is lighter.
- Tables stack into cards at 390 with every action visible (needs-you, reviews, commits, log).
- Sign-in, 404 and empty states are calm and specific.
