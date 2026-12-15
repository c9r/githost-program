# The front page as built: what was decided, and why

*brand-page, 2026-12-15, third round: the new first screen. githost branch `proposal/brand-page/1`; the page is `apps/web/src/pages/-/front.astro`, with one helper in `lib/front-colony.ts`. The pictures are of that branch, in Chrome, with motion on: [desk](page-1440.png), [tablet](page-820.png), [phone](page-390.png). The first screen alone, as a visitor gets it: [desk](first-screen-1440x900.png), [phone](first-screen-390x660.png). [The link preview](social-card.png). Words: [target.md](../target.md).*

**Order:** hero, the opening, the plan, the team, the night, how to start, plans (only where an instance sets them), the close.

- **The first screen is design-head's setting:** one headline, the second line close under it at about two fifths of its size (nearer half on a phone), medium weight and full ink, then one sentence, the buttons, and the line that says what githost is, in full ink too. On a 390 by 660 phone the button ends at 380. The second line may change once more: it's `HERO.line` in front.astro, `second` in brand/mark/social.ts (then `pnpm brand`), and README.md.
- **The front page had no link-preview tags,** so a shared link to it never showed the card. It has them now.
- **One page for everyone, in daylight.** Night and day are both inside it, so there's no separate dark version.
- **The night is the page's one big gesture.** Dusk, night and dawn are the ground itself, and one thread runs down it with whoever acts sitting on it. No words stand on the dusk or the dawn, so contrast holds. It takes other moments without a new layout.
- **The opening is four lines with the weight in two places:** "External callers were not checked.", said once and then gone, and the customer's line, the largest. The heading is one line in the file (`#why-title`), to swap for the new reader.
- **Pictures are the product's own shapes:** STATUS.md as written beside the page it becomes, the commit one line names, the decision page after a click.
- **The story is invented and says so once,** under the opening: "An example, as are ines and the agents below."
- **The cast is ines, lead, builder-7, docs and linkcheck.** A creature's form comes from its name, and these five look different from each other. docs stands where target.md says scout.
- **builder-7 has no branch limit; docs has one.** A question is written to the default branch, so an agent limited to its own branches couldn't ask. builder-7 works on a branch by choice. `contents: write` is enough to ask and to push.
- **No budget yet.** It was built, with bars showing each share of its maker's, and is in the branch's history.
- **No motion below the hero,** except a slow sway at the close, and only where the pause button is shown.

## Checked

Chrome at 1440, 820 and 390, looked at whole, and the first screen and the team at 360. WebKit at 1440, 820 and 393 on the round before this one; this round only its first screen and the team were captured there. Web typecheck, oxlint and the brand file tests pass.

## Not checked, and it matters

- **The call and its refusal aren't real output.** The shape and "is outside the creator's grant" are from the gateway's code (`apps/gateway/src/accounts/grant.ts`). The new system words the refusal differently (`excessOf` in apps/auth). Real output from githost.ai replaces both.
- **The start section isn't the real commands yet.** It shows the two files and a paragraph until brand-product has run the shortest start.
- **The team's words aren't true on githost.ai yet:** see target.md's table.
- It's assumed that a commit ID in STATUS.md becomes a link. The engine's Markdown does it; I haven't seen it on a served page.
- Rendered from the real source in a small Astro build of this one page. No full serve, UI gate or axe run yet.
- `main` has moved since the branch last merged it.

## Looking at it quickly

A throwaway Astro project whose only page imports front.astro and sets `Astro.locals.services.signInInfo` builds in about 4 seconds and needs no engine or gateway. Capture with motion on: reduced motion hid a broken phone layout from three of us. And look at the pictures: a check for sideways overflow passed while a deleted rule had squeezed the phone into two columns.
