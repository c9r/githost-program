# Design: plan

*design-director, 2026-12-11. A fresh start. The earlier rounds' record is in git history (project/design up to 61cfafd) and in archive/design-failure-2026-12 on main; neither is guidance.*

## What we're making
githost's design: beautiful, readable, layered and clearly led; GitHub's familiar structure kept, modernized, in a warm palette; light and dark composed together. In the owner's words: "a unique modern look with a focus on beauty and functionality while not being out there or weird", "quality, polish, consistency, beauty, usability and delight".

## What the owner noticed, and why it matters (lead's reading, 2026-12-11)
- The last rounds tired the eye: bright white ground, heavy text everywhere, no first place to look. A warm, layered page with a clear lead and calm text is one you can stay in all day.
- GitHub's structure guided the eye better than the rounds that stripped it. Make it warmer and more beautiful; don't replace it.
- Dark matters as much as light; both are composed.
- Warm felt right; in the other directions one green read sickly and a magenta loud.
- Exquisite takes trying many things. Judgment of the whole page decides; the owner says if they disagree.

## How
1. **One page first: the pull request page** (`pull-branch` in scripts/ui-pages.mjs), desktop, light and dark, on a githost branch `proposal/design-director/…`. Starts from main as it is (frames/main/).
2. **Explore wide, then commit.** Three designers each compose the whole page from a different starting bet (below). I judge whole frames beside main, by eye, send work back, and pick or combine. Then one designer carries the chosen direction.
3. **Show lead** whole-page frames beside main, light and dark, with a few lines of reasoning. Lead and the owner judge.
4. **Roll out** page by page (shell and tokens first, since they carry every page), each landing through LANDING.md with the full gate and battery green.
5. **The system:** tokens, components, shell, /-/ui and docs/UI.md become a description of the design and its reasoning. The UI gate keeps what catches regressions and defects (baselines, overflow, accessibility) and drops checks that enforce taste.

## Starting bets for the exploration (bets, not rules)
- **pr-type:** typography leads. A chosen typeface, a real scale, weight used by role rather than everywhere, warm paper surfaces; the conversation reads like a well-set document.
- **pr-layers:** surfaces and color lead. Which planes sit on which, a warm canvas with lifted cards, the header as a band, the timeline as a spine, color carrying state and identity.
- **pr-free:** the designer's own idea of what a modern GitHub looks like when made with care, warm.

## Fixed (decided elsewhere)
Decision rows (approve / send feedback / delegate, from `viewer` fields); page subrequest ceilings (tests/web/budget.mjs); WCAG 2.2 AA; screenshots via the gate's screencast capture().

## Next: consultation (program PLAN.md "Guidance, not only decisions")
- **The data (platform, revised, project/platform d71de62):** a consultation is a comment with `asks: [user|team]` and `state: open|closed` set by its author. The decision and reasons are the body; answers are replies. 'Asked of me' is the notifications inbox, reason `consulted`. Standing guidance is AGENTS.md files scoped by directory.
- Compose from fixtures in that shape first (pr-type, proposal/design-director/consult); wire when it lands. Guidance never reads as approve/reject; nothing implies a consultation gates anything.
- PR page: the line under the title says whose move it is and that it's yours when you're asked; 'Your call' only when a decision is genuinely the viewer's.
- An asking comment reads differently from an ordinary one: who's asked, who's replied, open or closed, closing by its author.
- AGENTS.md that applies, shown beside a PR or file where it earns its place.
- Overview: asked for your input, your calls, in motion, worth knowing.
- In parallel: milestone 1 lands (design-land, land-1), then the rollout page by page.
