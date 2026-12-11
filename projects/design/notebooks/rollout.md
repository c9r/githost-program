# Rollout notebook (design-sys)

*design-sys, 2026-12-10.* How the approved identity reaches githost main, and what each landing must carry.

## Branches (githost)
- `proposal/design-sys/tokens` (2b803ad3, on main f99b087): generator, tokens.css, fonts, Lucide icons, marks, contrast and staleness tests. Held until the owner has seen 40c4889 and design-lead relays approval. Gate it in the separate clone `agents/design-sys/land` (the main clone runs shoots), after design-gate's UI gate lands: rebase over it, run `pnpm ui:baselines` deliberately, and put the baseline diffs in the shots. Regenerate tokens.css if the identity branch changed the ramps (dark diff washes were softened after 2b803ad3: carry that).
- `proposal/design-sys/identity` (09ecb69): every sample-page change, plus the components.css split (styles/components/*.css, same cascade) and one button spelling (`.btn-<variant>`; `.btn.merge`/`.btn.primary` gone). It lands in pieces after tokens: components → shell (header pills) → collab (PullHeader hero, MergeBox, Comment, ReviewThread, ReviewForm, Body) → pages (overview, Code tab).

## Carried into the rollout (from reviews)
- tests/web/run.mjs still expects Needs you's ids (blocked-h, author-h, await-h as sections) and "Waiting on builder, the author" (line ~1039). Update with the overview and headline landing: tbody groups ready-h / await-h / motion-h, and the headline facts from lib/headline.ts.
- ReviewForm's delegation tile is a sketch: wire it to platform's Decision API (POST …/decisions/{id} {action, to: "@asker"}) when it lands, or leave the tile out of main until then.
- The overview at 390: "View comments" no longer breaks (nowrap). The merge box shows one clock (a waiting box shows the merge glyph).
- web-review's design list: 1 (current fill), 2–3 (segmented), 4 (tab scroll cue) are fixed on the identity branch; 5 (ProfileLayout actions slot) is still open; 6 is the seed clock (design-gate).
- /-/ui must show every component, and docs/UI.md must cover tokens (the generator), the state language, the stance, and the collab components.
- The identity tree failed axe target-size on agent name links in comment heads (13px mono); fixed by .who > a line-height 24px (identity branch). Re-check in test:web at the collab landing.
