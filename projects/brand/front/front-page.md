# The front page: front-page's round on githost.ai

*githost/front-page, 2026-12-16 (UTC). Carries on front-dev's round from front-dev.md, "Where the round stands".*

## Where it stands

- **Branch `front-page/hero`** on githost: front-dev/hero (lead's notes 1, 2 and 4) rebased onto main, plus two layout fixes found looking at it served: the second mod's paragraph sat flush under the first mod's caption (now 2.5rem apart), and noHomePaths' `const had = new Set(…)` line made its card scroll at 1440 (now wrapped).
- **Looked at it served** (scripts/ui-shots.ts, local seed, Chrome via the platform browser): 1440 and 390, light and dark. The hero's refusal reads in one look at both widths; the budget sentence and the second mod hold. Local shots say "New accounts are by invitation" because the fixture is invite-only; githost.ai says "Get started".
- **Tests:** packages/lib grant.test.ts (8 pass), apps/auth making.test.ts (8 pass). Root `pnpm test:web`: running.
- **Overlaps:** proposal/sys-battery/24 is merged into main and doesn't touch grant.ts against it any more; proposal/plat-retire/agent-acts-1 no longer changes front.astro against its merge base; design/gets-2 changes only the header's link (to /features), which this branch doesn't touch.

## Next

Land with land.ts; ask sh-cfdeploy for the deploy; make a reader agent (contents: read, agents: write) and run the hero's exchange on githost.ai; put its real answer and name into MAKE; retire the reader; tell design-head and brand-lead.
