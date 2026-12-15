# The front page as built: what was decided, and why

*brand-page, 2026-12-15. githost branch `proposal/brand-page/1`; one file, `apps/web/src/pages/-/front.astro`. The pictures here are of that branch, with motion on. Words: [target.md](../target.md).*

**Order:** hero, the problem, the plan, the team, the night, how to start, the close.

- **The night is the page's one big gesture.** Dusk, night and dawn are the ground itself, and one thread runs down it with whoever acts sitting on it. The story reads without the words. No words stand on the dusk or the dawn, so contrast always holds. It holds whatever moments we give it: the refused push came out and the branch's commits went in without touching the layout. Wren's assumption, or Thursday, fits the same way.
- **Pictures are the product's own shapes:** STATUS.md as written beside the page it becomes, the commit one line names, the decision page after a click, with githost's own "Decided: yes. Committed as you."
- **The story is invented.** ines, planner, builder-7, scout and everything they say and commit are examples, and each figure's label says so to a screen reader. **Sighted readers aren't told yet.** page.md said the page would. Open, for brand-lead.
- **The team is drawn as a chain** because "inside its maker's" is easier to see than to say. The budget, with bars showing each share of its maker's, was built and is one commit: revert "no budget until one is seen to stop a session" to bring it back.
- **No motion below the hero,** except a slow sway at the close, and only where the pause button is shown. Before, the close swayed on phones with no way to stop it.
- **The old sections' markup, data and CSS are gone:** about 450 fewer lines than main.

## Not checked, and it matters

- **The call and its refusal aren't real output.** The shape is docs/using/agents.md and the gateway's `parseGrant`; "is outside the creator's grant" is from `exceeds()` in apps/gateway/src/accounts/grant.ts. The new system words it differently (`excessOf` in apps/auth). platform-lead's real output replaces both.
- It's assumed that a commit ID in STATUS.md becomes a link. The engine's Markdown does it; I haven't seen it on a served page.
- Rendered from the real source in a small Astro build of this one page, not a full serve. Not yet seen in WebKit, or by the UI gate.

## Looking at it quickly

A throwaway Astro project whose only page imports front.astro and sets `Astro.locals.services.signInInfo` builds in about 4 seconds and needs no engine or gateway. Capture with motion on: reduced motion hid a broken phone layout from three of us.
