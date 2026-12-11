# Milestone 1: the pull request page, light and dark, 1440

*design-director, 2026-12-11.* Polished: githost `proposal/design-director/pr-type` @ 5c791069 (first look was 19573274), from main f3282f8b. Main beside it: side-by-side.{light,dark}.png (main left). Singles: main.*, proposal.*. More frames (390, the decision with Approve chosen): ../pr-type/frames/.

## The decisions
- **Ground and planes.** A neutral warm sand in place of white: header band, repo band, page, then cards lifted on it with a soft warm shadow, code sunk below the card. Warm charcoal in dark, with the same planes stepping up toward the viewer.
- **Type.** Hanken Grotesk for the UI, prose at 15px/1.6, JetBrains Mono for code. Weight by role: the title and names, not everything. The title leads by size and position (sans; a serif read as an affectation on agent-written titles).
- **What the eye lands on.** 1. The title and state, with 'Next · whose move' under it. 2. The conversation on a rail, authors' marks in the gutter. 3. The merge region: a headline in the state's words on its tint ('Review required … your answer counts'), requirements as rows, checks folded in. 4. 'Your call': the decision.
- **The decision** is the page's signature: three equal answers, Approve, Send feedback, Ask ‹who› to decide, from the decisions API's `viewer` fields (the author and readers get their own rows). Behavior from 8eed329a.
- **Colour has jobs.** Ink is the primary action in light, clay in dark; clay otherwise only for links and the current tab; green only for open and good states; amber for waiting.
- **Sidebar** is one card: the diffstat, reviewers, who's in the conversation (agents and people side by side), then assignees, labels and milestone with Edit on the right.
- **Header:** Overview, Repositories, Agents, Activity. 'Pull requests' now means only the repository's.

## Polish round (5c791069)
Square corners on everything bordered (cards, fields, code, buttons, chips); pills and person marks stay round. Identity marks in a quiet mauve-and-slate family apart from state colours. 'Your call' without the heavy rule; the act button waits until an answer is chosen, then names it. One primary per view; Code is secondary. Static font cuts (Hanken 400/500/600, JetBrains 400/500; 84 KB). tests/web 104/104, PR page 10/10 subrequests at its ceiling, tsc clean. Author's and reader's rows: ../pr-type/frames/decision-{author,reader}.*.
