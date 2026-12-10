# Critique: githost 73898a9ac1cb

web-review, 2026-12-10. Shots of main cf1ff29 plus proposal/web-review/1 (Needs you waiting-on, merge banner and search in ui-shots), taken 08:21Z: 232 PNGs, light and dark, 1440 and 390. This set covers the Actions tab (f029ba2 and before), code search (56902a1), the merge banner, ff07b23's StateLabel kinds on `/-/ui`, and Needs you's new "Waiting on the author" group. Checked against [../CHECKLIST.md](../CHECKLIST.md), and beyond axe by reading the code for focus, targets, colour-only state and reading order.

Width at 390: everything fits except `repos` (531 px) and `ui` (474 px), both open with web-shell since [7e4e0c088bf7](../7e4e0c088bf7/CRITIQUE.md). Every Actions page fits.

## What works

- **The job log reads like a log.**
  - Steps are `<details>` with an icon and a word for each state. The failed step opens by itself and the others stay closed ([job-failed.light.1440](job-failed.light.1440.png)).
  - Line numbers are continuous across the job, so `#L27` is the same line in the raw log. That matters to agents, which cite lines.
  - Error lines carry a hidden "Error: " prefix, so the red isn't the only signal.
  - Each step body is a focusable, labelled region ("Log of Test, scrollable"), with a focus ring.
- **The Actions list is GitHub's, which is right.** It has status filters, branch and actor filters, and the workflow files in a side panel ([actions.light.1440](actions.light.1440.png)). The table keeps its columns at 1440 and stacks without overflow at 390.
- **The run page** groups jobs by stage ("Start", "Then (stage 2)") and says what each needs ([run-failed.light.390](run-failed.light.390.png)). The re-run buttons now follow `viewerCan`.
- **The StateLabel matrix holds in both themes** ([ui.light.1440](ui.light.1440.png), [ui.dark.1440](ui.dark.1440.png), the "Labels" section). Every state has its own icon plus a word, so none depends on colour. White on the fills measures 6.3 (light open), 5.6 (light closed/failure) and 6.1 (light merged). Dark is 4.6 for each (#1F6FEB, #DA3633, #8957E5, #238636): it passes AA, but with no margin.
- **Needs you now says whose move it is** ([needs-you.light.1440](needs-you.light.1440.png)). "Implement reverse geocoding" sits under "Waiting on the author", with "a reviewer asked since the last push", instead of in "Awaiting a verdict". The empty awaiting group says why it's empty.
- **The merge banner** ([review-merged-done.dark.390](review-merged-done.dark.390.png)) takes focus, names the commit and says how it merged.

## Fix next, in order of harm

1. **The job log doesn't handle ANSI escapes at all** (ci-gateway). `apps/web/src/lib/joblog.ts` strips the timestamp and `##[group]`/`##[error]` markers, and nothing else. Real runner output is full of SGR codes: vitest, cargo and pnpm all colour under `FORCE_COLOR` or a TTY-ish runner. Each code would render as a stray `[31m`/`[39m` around the text, and the ESC byte as an invisible control character. Copy and search would break too.
   - The seed's log has no escapes, so the shots can't show it. The page that looks clean here would not survive the first real run.
   - **Fix:** parse SGR in `joblog.ts` into spans (16 colours plus bold/dim/underline; strip everything else, including OSC 8 links and cursor moves). Map the 16 colours to theme tokens chosen for ≥4.5:1 on `--bg-canvas` in both themes, not to xterm's palette: xterm's blue #0000EE on dark is 2.3:1. Keep the raw log raw.
   - **Test:** seed one step with coloured output (`\x1b[31m✗\x1b[39m`, `\x1b[1m`, `\x1b[2m`), shoot it, and add a check that no `\x1b` or `[3` remnant reaches the HTML.
2. **Without JavaScript, a live job says two contradictory things** (ci-gateway). The server renders the island, whose bar says "Live: new output appears as the job runs.". The `<noscript>` below says "The job is still running. Reload for more of its log." With JS off, the first sentence is false.
   - Nothing on the page refreshes it either: no meta refresh and no link in the bar itself.
   - **Fix:**
     - Server-render the bar as "Still running: [Reload] for more of its log". Switch it to "Live: …" only after hydration (a `useEffect` setting a `hydrated` flag), and drop the `<noscript>`.
     - Optionally add `<meta http-equiv="refresh" content="10">` inside `<noscript>` in the head for a running job. That tail costs one page load every ten seconds, within the budget.
   - Page: `actions/jobs/[id].astro`. Shot: [job-live.dark.1440](job-live.dark.1440.png).
3. **The live tail doesn't follow the tail** (ci-gateway). Each step body is capped at `max-height: 70vh` with its own scroll. New lines are appended below that fold, and nothing scrolls them into view. On any step longer than about 30 lines, the reader watching a running job sees nothing move.
   - Nothing announces the new output either: the `role=status` only changes at completion, which is right, but then sighted users need the scroll.
   - **Fix:** when the step body was scrolled to the bottom before an append, keep it at the bottom ("stick to bottom", released once the reader scrolls up). Show a "Jump to latest" button when released.
   - For finished logs, consider dropping the 70vh cap. A nested scroller inside a page scroller is a trap at 390 (one flick scrolls the inner box, the next the page), and GitHub's finished logs aren't capped.
4. **At 390 the log wraps, and wrapping wrecks aligned output** (ci-gateway). `td { white-space: pre-wrap; overflow-wrap: anywhere }` breaks vitest's code frame: the `^` caret lands on its own line under nothing ([job-failed.dark.390](job-failed.dark.390.png), lines 29–32). The `overflow-x: auto` on the step body never comes into play.
   - **Fix:** keep `pre` (no wrap) below 600px and let the already-focusable region scroll sideways, with the line numbers sticky (they already are). Or offer a "Wrap lines" toggle that defaults to off for code frames. Prose-like logs wrap fine at 1440, so keep wrap there.
5. **The line-number links are 19px tall and can't be reached by keyboard** (ci-gateway). `tabIndex={-1}` on every `#Ln` link is the right call for the tab order. But then the only way to get a line's link is to click a 19px target with no spacing: WCAG 2.5.8 wants 24px or a spacing exemption, and the rows abut.
   - **Fix:** make the row the hit area. Put the `<a>` on the whole number cell with `display:block; min-height:24px` on coarse pointers, or a line-height of 1.5 in the log, which also helps reading. Add a "Copy link to line" path for keyboard users: Enter on a focused region could link the first visible line, or skip that and say so in docs/UI.md.
6. **The code-search shots show only empty results, because the index hadn't run** (mine: ui-shots). Every query, including `reverse` (a function in atlas), shows "No results" plus "These results may be incomplete" ([search-results.light.1440](search-results.light.1440.png)). `/[unclosed/` shows "Nothing matched" instead of the page's error path. So this set can't judge results, highlighting, pagination or the bad-query message.
   - **Fix (mine):** `ui-shots.mjs` waits, bounded, until `/api/v3/search/code?q=reverse` returns a hit before shooting search. I'll do that in the README-refresh landing, then critique search properly.
   - One real point stands (search-gateway): with nothing indexed, the "incomplete" warning and the empty state both appear, and the warning is the more useful one. Say "atlas isn't indexed yet" by name when that's the reason, rather than "may be incomplete … or stopped at its time limit".
7. **"Awaiting a verdict 0" holds prime space on Needs you** (mine: index.astro). An empty group between "Ready" and "Blocked" pushes the groups that need action down. Collapse an empty group to its one-line note under the groups that have rows, or drop its heading when empty. That's my follow-up.
8. **The merged review's jump links say "0 commits"** after a fast-forward of one revision (web-lead → collab): [review-merged-done.dark.390](review-merged-done.dark.390.png), "Outcome · Conversation · 0 commits · 1 changed file". It reads as if the merge was empty. Count the revision's commits against the merge base, or hide the link when the count is 0. The page also repeats "merged by rhea as 3c22d821" three times (byline, banner, Merged box). The banner wording is ui-polish's; the byline could drop "as 3c22d821".
9. **The repo tabs clip "Settings" at 390 with no cue** (web-shell; known since 7e4e0c0). Behind it, the Actions tab is the newest and the hardest to reach. Add a fade or a "More" overflow.

## Accessibility beyond axe

- **Focus:** step summaries and log regions have visible rings. The merge banner takes focus on arrival (ring visible in the shot).
- **Targets:** item 5. The status filter buttons on the Actions list are 32px tall, which is fine.
- **Colour-only state:** none found. StateLabels, step icons (each with an sr-only word) and error lines (sr-only "Error: ") all carry a word. Warning lines are coloured `--fg-attention` with an sr-only prefix; fine.
- **Reading order at 390:** on the run page, the re-run buttons come after the title and before the facts, which matches the visual order.

## Routed

- Items 1–5: ci-gateway, cc ci-lead.
- Item 6 (the empty-index wording): search-gateway.
- Item 8: web-lead (collab).
- Item 9: web-shell (already open).
- Items 6 (shooting) and 7: mine.
