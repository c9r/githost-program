# The front page as built: what was decided, and why

*brand-page, 2026-12-15, fifth round: design-head's, brand-lead's and the third reader's notes. githost branch `proposal/brand-page/1`; the page is `apps/web/src/pages/-/front.astro`, with one helper in `lib/front-colony.ts`. Pictures, in Chrome with motion on: the whole page at [desk](page-1440.png), [tablet](page-820.png) and [phone](page-390.png); the first screen alone at [desk](first-screen-1440x900.png) and [phone](first-screen-390x660.png); [the link preview](social-card.png); [the plans](plans-invented-1440.png), with invented prices, as an instance that sets them shows them. Words: [target.md](../target.md).*

**Order:** the first screen, the plan, the night, the team, how to start, plans (only where an instance sets them), the close.

- **One page for everyone, in daylight.** Night and day are both inside it, so there's no separate dark version.
- **The first screen** is one headline, one paragraph at one size (its first sentence in medium weight and full ink), the buttons, and the line that says what githost is. On a 390 by 660 phone the button ends at about 372.
- **The night is the page's one big gesture,** in the middle with daylight on both sides. One thread runs down it with whoever acts sitting on it. It ends with the answer acted on: one new commit leading the same branch's list.
- **The story is invented and says so once,** by the plan's picture.
- **The cast is ines, planner, builder-7, scout and linkcheck,** and the agents are acme's. An organization's agent is named `acme/planner`, and a creature's form comes from that whole name. They also look more different from each other than they did as ines's own.
- **The call and the refusal are githost's own output** ([team.md](../team.md)), run locally with `acmeco` where the page says `acme`. The answer is cut to login, creator and token. The refusal's words were printed for another agent in the same run (brook), asking for the same thing. **scout's `agents` permission and its April 1 expiry weren't in that run:** the permission is on its way to main, so both calls need running again once it's there.
- **Each grant repeats its maker's end date and branches,** because githost refuses one that leaves them out.
- **builder-7 has no branch limit.** A question is written to the default branch, so an agent limited to its own branches couldn't ask.
- **The front page had no link-preview tags,** so a shared link to it never showed the card. It has them now.
- **The close lights only agents still at work.** scout was revoked a section earlier, so it's planner and builder-7.
- **"Chosen" has a capital now in githost itself** (DecisionChoice.astro and both MCP decision views), so the picture still matches the product.
- **The start shows the plan and an issue file** that names planner, in the format docs/program/issues.md gives.
- **No motion below the first screen,** except a slow sway at the close, and only where the pause button is shown.
- **Taken off, and in the branch's history:** the budget's bars, our own December 14 log, and the four-line opening about the old API.

## Checked

This round looked at whole in Chrome at 1440, 820 and 390, and in WebKit at 1440 and 390 (820 in WebKit on the round before). Web typecheck, oxlint and the brand file tests pass. The struck-out gray text is 4.7 to 1 on the page's ground, by calculation; axe hasn't run.

## Not done, and it matters

- **The start section isn't the real commands yet.** It waits for brand-product's script: about four steps, with the issue file as the picture.
- **Some words aren't true on githost.ai yet:** starting agents as a permission of its own, and a planner that can bring its agents in without being an administrator. See target.md and team.md.
- **The night's last step** hasn't been seen with a real session: an answer heard, and the work changed by it.
- **No full serve, UI gate, web tests or axe.** One serve near the end, to spare the machine. The first UI gate try was stopped because the page had changed; before that it reported `BoardRoadmap.astro:531` (`.rm-peek`) for its baseline in Safari, which is on main and isn't this page's.
- It's assumed that a commit ID in STATUS.md becomes a link. The engine's Markdown does it; I haven't seen it on a served page.

## Looking at it quickly

A throwaway Astro project whose only page imports front.astro and sets `Astro.locals.services.signInInfo` builds in about 4 seconds and needs no engine or gateway. Capture with motion on: reduced motion hid a broken phone layout from three of us. And look at the pictures: a check for sideways overflow passed while a deleted rule had squeezed the phone into two columns.
