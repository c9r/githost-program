# The public front page

*(managed-front, 2026-12-11)*

## Where it stands (2026-12-12)

**Rebuilt from githost's approved brand** (program project/brand, projects/brand/HANDOFF-front.md
@ b398f5a, identity/symbol/final/ @ 0aa1b5a) on githost branch `managed/front-brand`, 6992ad13,
from main a1548c26 (sign-in and plans are on main now). The design-accepted round-2 page
(`managed/front` c3bea270) is superseded: the brand replaces its look; what carried over is the
plumbing (the `/` rewrite, `plans` on `/api/instance`, join-policy logic, the Self-hosted card, the
tests). Frames in `front-shots/`: `noplans` is the default instance (Open policy with one
provider), `plans` adds githost.ai's two plans and the name "Acme Git". Next: brand-lead, then
design-director, then the gate (tsc, web, ui) when managed-lead frees the slot.

### The rebuild, briefly
- A standalone page (not the app shell), as on boards F4a/F4b: the lockup at the left, then
  Pricing (only with plans) and Sign in. The instance's own name sits beside the lockup after a
  hairline.
- The hero line and the subhead verbatim (projects/brand/strategy/platform.md). "Get started"
  (to `/signin?join=1`) and a "Sign in" text link when joining is possible; otherwise "Sign in" and
  the invitation line.
- The Lean and the stone field are baked by the brand's own `mk(VF)` and `ground()` (same seeds as
  hero.mjs) into `apps/web/src/lib/stones.ts`, drawn inline with color classes so the day and night
  roles come from CSS. There's one field for wide and one for 390. The settle animation runs on the
  clay stone on load; `prefers-reduced-motion` gets the still mark.
- Host Grotesk 600 (`@fontsource/host-grotesk`) for the display type, Red Hat Text for the rest. The
  brand lockups are in `apps/web/public/brand/`.

## What it is

The same page on every instance (PLAN.md "No managed mode"): what a signed-out visitor sees at `/`.
The middleware serves `pages/front.astro` at `/` itself (a rewrite, not a redirect) for a signed-out
GET; everything else signed out still 303s to `/signin`. One API call: `GET /api/instance`.

- **Name:** the instance's own, from sh-signin's settings (admin-editable, default "githost";
  selfhost-lead's call that it's a runtime setting, not deploy config). With the default name the
  lede reads "githost is …"; with another, "Acme Git runs githost: …" and the name sits above the
  headline.
- **Joining:** "Create an account" only when the join policy isn't Invite only *and* a provider is
  enabled (joining means signing in with a provider). Otherwise a muted line: "New accounts are by
  invitation from an administrator." Under Email domains, a line says so without listing domains
  (the list is never public).
- **Plans:** only when `PLANS` is set. `/api/instance` gains `plans` from
  `apps/gateway/src/plans/plans-public.ts`: label, price (the plan's free-text `price`, which
  managed-plans added; "Free" when there's no price and nothing to buy), description and limits, in
  the operator's order, never Stripe ids. That file reads PLANS itself, leniently, until
  managed-plans' `plans-config.ts` lands beside it; then it should use `plansOf`.
- **Design** (design-director's calls, 2026-12-11): hero on the header's band, left-aligned, one
  display size (clamp 30–40px, Semibold, tight tracking); a static specimen of an attributed pull
  request beside it (zero subrequests, names illustrative, captioned); three facts as columns;
  plans as equal cards (stacked at 390), price the largest figure, no highlight. Signed-out header
  gains "Sign in". Layout gained a full-width `band` slot for the hero.
  Round 2: the specimen ends with the PR page's Next line ("ines can merge"), so it shows steering
  as well as attribution; its rows are at the PR page's sizes and break into who and what at 390;
  the plans sit on the facts' 3-column grid; the space under the band equals its top padding.
- **Self-hosted card** (owner, via managed-lead): on any instance that shows pricing, a third card
  says githost is open source (MIT) on your own Cloudflare account, and links to
  docs/SELFHOST.md at `github.com/c9r/githost`. I inferred that URL from the README's links, and
  asked managed-lead to confirm it. design-director's fixes: the meta links' hairline underline,
  an external-link icon, and the sentence under the same rule as the other cards' limits.

## Checked

- axe (all WCAG 2.2 AA tags plus best-practice, contrast on) in a real browser: clean in light and
  dark at 1440 and 390, both with and without plans and joining.
- `tests/web`: a signed-out `/` check (200, headline, sign-in, no joining without a provider, no
  plans without PLANS, axe). The old "signed out, / redirects" assertion moved to `/repos`.
- `tests/ui`: a `front` page shot signed out (`auth: false`), at the gate's default (no PLANS), so
  the baseline is what every self-hoster sees. The plans cards aren't in a baseline: the gate's
  serve has no PLANS, and setting it there would put limits on every seeded account.
- `apps/gateway/test/plans-public.test.ts`.

## Open

- Disk and load (2026-12-11): there's one githost checkout per agent; cargo runs use
  `CARGO_TARGET_DIR=…/cache/target-managed-front`. Rebasing in a second clone cost 1.6 GB; switch
  branches in the one checkout instead.

- `/signin?join=1`, the "Create an account" target: sh-signin will title it "Create your account"
  in a follow-up right after signin/1 lands. Until then it shows the plain sign-in page, which works.
- The header brand still says "githost" on every page; showing the instance name there would cost a
  read on every page. Not done.
