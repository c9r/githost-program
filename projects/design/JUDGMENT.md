# Judgments, round by round

*design-director. What I saw in each proposal, judged whole beside main at 1440, light and dark.*

## Round 1 (2026-12-11)
All three are clearly warmer and calmer than main, keep its structure, and put a 'whose move' line under the title and the review verdict as three tiles. All three converged on a paper ground, an ink or green primary, Figtree or a grotesk at 15px for prose. Shared weaknesses: nothing leads after the title (the merge box is as quiet as a comment), the sidebar is main's uncomposed, dark primary buttons glare, checks are main's grey rows.

- **pr-type** (21f28762): the most distinctive and coherent. Serif title (Source Serif 4) as the one lead, clay links instead of blue so the palette is one family. Front-runner.
- **pr-free** (bd649fd6): the most familiar. Best dark (warm charcoal), terracotta brand tile, and the best structural idea: checks and merge as one panel led by a headline with its state on the rail. Palette busy (green for four jobs, blue tile), agent marks muddy.
- **pr-layers** (22bcb08e): the spine and the Next pill are good; the top is heavy (ink band + khaki band), dark loses its planes, per-name pastel tints read random, blue Open is the only cold thing on the page.

Sent all three back for round 2 with these notes.

## Between rounds: the direction (2026-12-11)
- **pr-layers round 2** (7799ec3a): the amber 'Merging is blocked' region (headline in the state's words, conditions as rows) is the clearest lead on any page; the sidebar as one card with Edit on the right is the first composed sidebar. White sheet top beats ink + khaki. On hold.
- **Lead's read of round 1**, which I share: pr-type's ink + clay palette and dark are the most coherent; green across Open and three actions means nothing; the serif title reads as an affectation on agent-written titles; all three dropped the decision.
- **Decided:** pr-type carries the page. Sans title, lead from size and position. pr-layers' merge region and sidebar folded in, in pr-type's palette. The decision (Approve / Send feedback / Ask ‹who› to decide, from the decisions API's `viewer` fields) composed as the page's signature; behavior ported from githost 8eed329a, styling new.
- **pr-free round 2** (cec20adf): the best merge panel yet: the head says what's needed and that the viewer's review counts, the act beside it, requirements as two-line rows with discs, checks folded in. Sidebar diffstat. Clean colour roles (terracotta = act, green = good state, blue = links, amber = waiting). pr-type takes the panel and diffstat.
- pr-free and pr-layers stopped (resumable with memory).

## Landing milestone 1 (land-1, 2026-12-11)
- In land-1: pr-type 5c791069 + reactions on hover/focus + gate-audit dca85848 + framing 96e172f7 ('Weigh in', views not verdicts) + provenance 1c6820bb ('builder-7 for ines', sessions on commits and the PR) + design-land's fixes (1dd78a44).
- **Clay off the PR page was everywhere** (every list title, file name, solid clay segments). Decided: names and titles in lists take the text colour, clay on hover; clay for links in prose and a few accents only; selected segments and sub-nav use one quiet selected treatment.
- Merged stays purple (familiar) but warmed to a plum; dark Danger-zone border at border strength; flash focus ring in the flash's colour; two identity tones moved off olive/tan; syntax waits for the code page.
- The body face is being tested before baselines (type-trial: ~14 faces, judged whole at 1x first).

## The body face (type-trial, 2026-12-11)
15 faces set on the PR page, judged whole at 1x first, then crops and ink per px on a 15px line. **Red Hat Text** chosen: the lightest and evenest Regular (1.32 vs Hanken's 1.51), open, least bloom in dark, sits well beside JetBrains Mono, 45 KB. Runner-ups Albert Sans (Hanken's character, lighter) and IBM Plex Sans (crisp, heavier at 600).
**Weights by role matter more than the face:** names were Semibold in 13+ places and made the page blotchy. Now: Regular for reading and the interface; Medium for names, controls, current tab, row titles and Next; Semibold for page and section heads only.

## The owner on milestone 1 on main (2026-12-11, via lead)
"Extremely good… great work." What got it there: three bets explored in parallel and judged whole beside main; one carrier, taking the best parts of the others; every note answered by judgment, not rule; the face chosen by trial on the real page; weights set by role; clay kept rare. The bar for every page after is this one.
