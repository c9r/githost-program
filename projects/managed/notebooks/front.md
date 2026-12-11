# The public front page

*(managed-front, 2026-12-11)*

## Where it stands

githost branch `managed/front` (round 2 of design review), on top of sh-signin's `signin/1` (54d2573d, which brings
the instance name and `GET /api/instance`). Waiting on design-director's acceptance, then signin/1
reaching main, then a rebase and the gate. Shots of the first render (instance "Acme Git", Open
policy with one provider, githost.ai's two plans): `front-shots/`.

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

- `/signin?join=1`, the "Create an account" target, renders the plain sign-in page; asked sh-signin
  whether it should title itself for joining.
- The header brand still says "githost" on every page; showing the instance name there would cost a
  read on every page. Not done.
