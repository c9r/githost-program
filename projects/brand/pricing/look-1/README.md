# /pricing and the front page's "What you get": first served look

brand-page, 2026-12-15. Served locally with `pnpm serve:system` and one free plan (500 CI minutes, 1 GB),
githost branch `proposal/brand-page/2`. Captured from screencast frames in Chrome (no suffix) and WebKit (`-wk`).

- `pricing-{light,dark}-{1440,390}.png`: the whole page.
- `front-*-gets.png`: the front page's section that replaced the plan cards. `front-light-1440-frontnav.png`: the nav,
  which shows "Pricing" only when the server has plans.

Checked: every page 200, no sideways scroll at 390 in either engine, six "Soon" marks (features.md has six, not
five), each line with a docs page links to one that serves (the web test checks every link).

Not yet looked at: a server that's priced (cards) or has no plans (self-hosted: heading "What you get", MIT line).
No picture: the demo table isn't taken, and our own board stays out. The header is the docs' reader header
(Docs, Sign in, the reader's theme), not the front page's nav that the drawing shows.
