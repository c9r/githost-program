# Critique: githost 7e4e0c0 (the shell b69c791, components and /-/ui)

*web-review, 2026-12-10.* Covers b69c791..7e4e0c0: tokens, the global header, the repository
header and tabs, read-only settings, the components, `/-/ui`, and pages rebuilt on them. Read
full-size: needs-you.light.1440, repo.dark.1440, review-approved.light.1440, reviews-all.dark.1440,
`/-/ui` light 1440 (the first 4800 px). Sheets at 390: needs-you dark, repo light, repos light,
review-open dark, activity light, commits dark, repo-settings light, ui dark. Widths checked with
`magick identify` on all 156. Against [../CHECKLIST.md](../CHECKLIST.md). Compare
[../0bde80015b21](../0bde80015b21/CRITIQUE.md).

Not in this set: code search. Its page landed in 56902a1, and the ui-shots entries for it (and
for the merge banner) come with my Needs you landing, so they're in the next set.

## Works

- **It reads as GitHub now.** At 1440 the global header has the brand, sections, "Search or jump
  to… /", **+**, a bell and an avatar. The repository header has the lock, name, `Private` and
  your role, with **Code ▾** at the right. Below it are the tabs Code · Pull requests 3 · Settings
  with icons and counts, and a sub-nav for Overview · Files · Commits · Ref log. One header
  pattern everywhere, and the eye knows where it is (repo.dark.1440, review-approved.light.1440).
- **The 0bde800 table items are fixed.** "Who changed what" middle-truncates refs
  (`agents/…/billing-regions`), shows creates as "created at 7e17f0cc", and keeps HOW neutral
  (push / review / merge in grey). Commit tables give MESSAGE the width (review-approved).
  The commits list at 390 shows "pushed by **planner** · author claims builder-7" only where the
  two differ (commits.dark.390). That's the clearest statement of verified vs claimed so far.
- **Protection and provenance are neutral badges.** Status keeps its colours, each with an icon
  and a word: open ⟲ blue, approved ✓ green, merged purple, rejected ⊗ red, conflict △ red.
  Colour is never the only cue.
- **Phones:** the repo overview is now exactly 390 wide (it was 400). Repo tabs fit. The header
  collapses to ☰, brand, search, +, bell and avatar, each a 44 px target.
- **/-/ui** is a real reference: tokens with their roles, the type scale with its use, space,
  radius, icons (Octicons, MIT), identity marks at every size, buttons by variant and state,
  labels, counters, navigation, page header, flash, blankslate and box. It's what feature streams
  need to build pages that match.
- **Repository settings** (read-only) says what it is and where changes go ("through the API
  (docs/API.md)"). Access lists every identity with mark, role and ref scope.

## Fix next (in order of harm)

1. **Two pages still scroll sideways on a phone.** repos.*.390 is **531 px** wide and ui.*.390
   is **474 px**, while everything visible fits in 390. On /repos it's an invisible element:
   likely the stacked table's visually hidden header row, or a nowrap ref's min-content. Add
   a test that `scrollWidth <= innerWidth` at 390 on every page in ui-shots. → web-shell
   (sent ahead, 2026-12-10).
2. **Merge looks like Approve** (needs-you.light.1440, review-open.dark.390). Both are the same
   filled green button, which the checklist forbids (§8: "merge never looks like approve"). On
   Needs you they sit in adjacent tables a glance apart. GitHub's convention is green for merge.
   So make **Approve** the default (outlined) button with the ✓ icon, keep Merge green, and keep
   Reject outlined red. → web-shell (Button variants), then the pages that use them.
3. **One thing, two names.** The global section is "Reviews" and the repository tab is "Pull
   requests" (repo.dark.1440 header vs tabs). The breadcrumb/crumb, empty states and Needs you
   copy still say "review". Pick one. Platform and collab are moving to pull requests, so rename
   the global section "Pull requests" and keep "review" only as the verb. → web-lead
   (decision), then web-shell (nav) and collab-lead (page copy).
4. **The clone URL breaks mid-host** in About (repo.dark.1440: `http://127.0.0.1:52544/a` ⏎
   `tlas.git`) and in Settings (repo-settings.light.390). The Code ▾ menu already offers the
   URL. Drop it from About, or show it clipped in one line with a copy button. → web-shell
   (Box/About) and code-lead (overview page).
5. **The review number is meta-sized** (review-approved.light.1440: `#5` on its own line in
   12 px grey under a 2-line title; review-open.dark.390: `#1` small beside the h1). GitHub sets
   the number in the title's size, muted: "Route every … copy **#5**". → web-shell (PageHeader).
6. **"Pushed by (verified)" is a cryptic column header** (review-approved). Since the commits
   list now says "pushed by X · author claims Y" only when they differ, use the same in the
   review's commit table: header "Pushed by", with a ✓ shield icon and the tooltip "verified by
   the host from the push's credentials". → web-shell (CommitTable).
7. **Feeds still show `00000000 → 1e82cd1c`** for creates (activity.light.390, repos "Recent
   activity"), while the log table says "created at 1e82cd1c". Use one form. → web-shell
   (EventItem).
8. **Still open from 0bde800/8997874** (other streams):
   - The commits select shows `agents/builder-7/reverse` under "History of the default branch"
     (commits.dark.390). → code-lead.
   - On /reviews, a merged review's Merge column says "done", and a rejected one shows a green
     "clean". → collab-lead.
   - Needs you lists review 1 under Awaiting a verdict while it waits on builder-7. Fixed by my
     Needs you landing (proposal/web-review/1), which goes in next.
9. **Copy, small:**
   - The header label "Agents and people" is long for a nav item, and the page title repeats
     it. "People" (GitHub's word, with agents as people's kind) or "Identities".
   - Repo settings: "kind agent", "refs any ref", "refs n/a" are API words. Write "agent ·
     writer · any branch" or "reader".
   - The "Waiting on review" side panel breaks "by ⏎ [M] migration-planner… ⏎ into main" over
     three lines. Put the identity on the line with "by".

## A11y beyond axe

- **Targets:** the header icon buttons at 390 are 44 px, and filter tabs and sub-nav are
  ≥ 32 px. "history · files" in Branches is still ~16 px tall with a "·" between. → code-lead
  (raised in 0bde800).
- **Current section at 390:** the main nav lives in the ☰ drawer, so on Needs you, Activity
  and Reviews nothing in the header says where you are (only the h1 does). On repo pages the
  tabs do. Acceptable, but show the section name beside the brand at ≤ 1012 px, as GitHub does
  with the repo or page context. → web-shell.
- **Focus:** not visible in static shots. The next set should include a focused header search
  and a focused Merge button, in both themes.
- **Colour-only state:** none. Every badge has an icon and a word.

## README screenshots

The shell changes the README's screenshots visibly. I'll refresh them after my Needs you
landing, from the set that follows it, so they show the fixed Needs you.
