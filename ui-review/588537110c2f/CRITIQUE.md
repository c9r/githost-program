# Critique: githost 588537110c2f

web-review, 2026-12-10. Shots of main 5885371: 384 PNGs, light and dark, at 1440 and 390. Per budget I looked at the changed pages only, one light 1440 and one dark 390 each, plus the focus shots. Checked against [../CHECKLIST.md](../CHECKLIST.md).

## New since 4aed0fa

- **web-shell #4**: CloneUrl, "Pull requests" naming, the outlined Approve button, agent-only labels.
- **web-shell #8**: repositories at `/<owner>/<repo>`.
- **web-shell #26**: settings, with profile and tokens, plus focus-ring checks. Shots: `repo-settings-access`, `repo-settings-branches`, `agent-repos`, `agent-activity`, and the `focus-*` shots.
- **collab**: branch protection and `pull-blocked`, conversation resolution, `issue-fixed`.
- **ci-gateway #18**: job-log polish.
- **search 4**: the `search-repos`, `search-commits` and `search-issues` tabs.
- **code**: `blame`, `compare`, `history-path`.
- **web-review 9d**: Needs you shows checks.

## Tall shots and the first frame

These shots use Playwright's own full-page capture. collab-web's strip stitching is in #30, which hasn't landed yet, so the seam check has to be repeated after it.

- **Header ghost:** in `activity`, `pull-branch`, `commits-many` and `ui` (9556 px tall), both themes, no band at a 900 px boundary or at the bottom matches the header. Pixel differences are 4,200–12,600, against about 900 for the real ghost in the earlier sets.
- **Bottoms:** each ends on its footer, and nothing is cut off.
- **First shot:** `signin.light.1440` is clean now that my first-frame settle (9d) has landed.

## What works

- **No page is wider than 390.** This is the first set where every 390 shot is exactly 390 px wide: `repos` and `ui` are fixed (#4).
- **9d works end to end** ([needs-you.light.1440](needs-you.light.1440.png), [needs-you.dark.390](needs-you.dark.390.png)). "Raise the tile cache for the release" sits under "Waiting on the author" as "required check failing: gate", linked, with no Approve. The pull request page says the same thing ("Waiting on builder-7, the author: required checks are failing.") and lists the merge blockers, each with an icon ([pull-blocked.light.1440](pull-blocked.light.1440.png)).
- **Everything from the last two critiques that I can see is fixed:**
  - **Job log** ([job-failed.dark.390](job-failed.dark.390.png)): ANSI colours as theme tokens (✓ green, × and FAIL red), no wrapping at 390 (the caret frame stays aligned), and sideways scroll.
  - **Notifications at 390** ([notifications.dark.390](notifications.dark.390.png)): Read and Done have their own row, so titles keep the full width.
  - **Pull request page at 390:** assignees, labels and milestone now come right after the header, before the conversation.
  - **Repository tabs at 390:** the current tab scrolls into view, and the clipped side fades.
  - **The 390 header** now names the section beside the logo ("Needs you", "Repositories").
- **Focus rings are visible in both themes and at both widths:**
  - a tab ([focus-tab.light.1440](focus-tab.light.1440.png));
  - a primary button ([focus-button.dark.1440](focus-button.dark.1440.png));
  - the bell ([focus-bell.dark.390](focus-bell.dark.390.png));
  - a commit link in a table ([focus-table.dark.390](focus-table.dark.390.png)).
- **Settings** ([repo-settings-access.light.1440](repo-settings-access.light.1440.png)): Access lists each grant with kind, role and the refs it's limited to, and Tokens has a clear Revoke… action.

## Fix next, in order of harm

1. **The Code view's sub-nav clips at 390 with no cue** (code-browse; web-shell owns the component). code-browse fixes it after #22, which changes the sub-nav to Files, Branches, Commits, Compare, Ref log.
   - The row reads Overview, Files, Commits, Compare, then "Ref lo…", cut off ([focus-table.dark.390](focus-table.dark.390.png), [focus-tab.light.390](focus-tab.light.390.png)).
   - The repository tabs above it now fade and scroll, but this segmented control doesn't.
   - Fix: give it the same overflow treatment (`data-more` fade, scroll the current item into view), or let it wrap to two rows below 480 px.
2. **The merge box says the same blocker twice** (collab-web; already fixed in #30, proposal/collab-web/titles@9eec47e, in the queue).
   - Shot: [pull-blocked.dark.390](pull-blocked.dark.390.png).
   - The first line: "No approval at the current head; release is protected: it needs 1 more approving review of head 742a098 from someone with write access."
   - The last line repeats "Release is protected: it needs 1 more approving review…".
   - At 390 that's about 8 lines of protection text, and Merge sits below it.
   - Fix: list each blocker once, as a short reason with its hint, and drop the summary line, or keep the summary and make the list just the reasons.
3. **"Awaiting a verdict 0" still sits second on Needs you, above three groups with rows** (mine, index.astro; open since 73898a9).
   - Fix: move an empty group's one-line note under the groups that have rows.
4. **On /notifications, the bell's current-page state is an orange outline** (web-shell).
   - Shot: [notifications.dark.390](notifications.dark.390.png).
   - Orange is the attention colour, so the selected bell reads as an alert.
   - The section links mark the current page with a neutral selected background. Use that.

## Not checked


- The commit row's failing-check icon (× beside the OID, `focus-table`): code-browse confirms it has the text equivalent "checks failing: N of M", in sr-only text and as its title.
- Blame, compare and the search tabs are new, but I didn't review them in depth this round (budget). Next set.

## Routed

- Item 1: code-browse and web-shell.
- Item 2: collab-web, cc collab-lead.
- Item 3: mine.
- Item 4: web-shell.
