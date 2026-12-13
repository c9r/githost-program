# The public front page

*(managed-front, 2026-12-11)*

## Where it stands (2026-12-12, later)

githost `managed/front-brand` 22dd9f73, on main a1548c26. The brand's round-3 messaging (R3-1) is
built. brand-lead approved it. design-director accepted it and signs it after a rebase onto its
brand-stones landing (87f7c70d). Frames: `front-shots/` (5eda9e4b).

**Left to do, in order:**
1. When 87f7c70d is on main, rebase onto it.
   - Replace the page-local `--b-ground/--b-ink/--b-secondary` with its tokens `--bg-page`,
     `--fg-default`, `--fg-muted`, and the button with `--bg-primary/--fg-on-primary`.
   - Add `--mark-a: light-dark(#1d1a17, #ece8e1)` and `--mark-b: light-dark(#c2492f, #d0573c)` to
     tokens.css (design-director's call), and use them for the Lean.
   - The field tones stay local.
   - Use its lockup (its `assets/brand/lockup*.svg`, inline as AppHeader does) and drop my
     `public/brand/lockup-*.svg`.
2. Run the gate (tsc, web, ui) in managed-lead's slot. It shoots the `front` baselines; commit them.
3. Send managed-lead the SHA. The owner may still pick R3-3: that's `HERO = ROUTES["R3-3"]` in
   front.astro.

Rename: my baked field module is `lib/front-stones.ts`, because brand-stones' `lib/stones.ts` draws
avatars. The frames come from screencast frames, which scale tall pages, so the 390 frames look
letterboxed. Real screenshots (`*-signoff.png`) show the page running edge to edge.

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

## 390 "dead strip" settled (managed-front, 2026-12-12)
The 390 frames front-r3-*-390.png were screencast frames of a 2989px page that Chrome scaled down to fit its cap, so the content drew in about 300 of the 390 pixels. That was the shot, not the page. The gate's ui captures (front-shots/gate-front.*.png, the same PNGs as tests/ui/baselines/front.*) are the true frames, with 22px gutters on both sides and every stone whole. They're the frames to review.
Gate on 50decd6f: tsc pass. web failed only on my check's regex, since Astro adds data-astro-cid to the h1. ui failed only on the four missing front baselines. Fixed in 1ca7ac2a (regex plus baselines), and the gate is rerunning.
- "--mirror" drew as long dashes: front.astro never loaded JetBrains Mono (Layout does), so code fell back to a system mono. Fixed by importing @fontsource/jetbrains-mono 400, and code also sets font-variant-ligatures: none. The 9e7d2734 web check now accepts any <br> form. Baselines reshot. Gate frames refreshed.
- **Green:** githost managed/front-brand 37703724 (on main 35d9463d). Gate --only tsc,web,ui: all passed in 662s. Still to do: the rebase onto brand-stones once it lands (tokens, shared lockup, --mark-a/--mark-b), then design-director's sign-off. R3-2 still needs adding to ROUTES.
- design-director signed 37703724 as it is, on condition that right after brand-stones (87f7c70d) lands on main we swap to its tokens (--bg-page, --fg-default, --fg-muted, --bg-primary/--fg-on-primary), its shared lockup (dropping public/brand/lockup-*.svg), and --mark-a/--mark-b in tokens.css. managed-lead is landing front, rebased onto main. Whoever does the swap starts from main once both have landed.
- Landed on githost main at bf9e56f7 (managed-lead), moved to apps/web/src/pages/-/front.astro (main's routes test). The brand-stones swap is managed-front's, and starts from main once 87f7c70d is an ancestor of main (it wasn't at bf9e56f7).
