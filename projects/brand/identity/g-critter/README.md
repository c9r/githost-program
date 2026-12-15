# githost's G as a critter

> **The drawing lives in githost now** (brand-kit, 2026-12-14): `brand/mark/g-critter.ts`, with the lockup, the favicon, the social card and every icon drawn by `pnpm brand` (githost `brand/render.ts`; see `brand/kit/README.md` there). `assets.ts`, `lockups.ts` and `social.ts` are gone from here, so nothing outside githost writes its icons. `g-critter.ts`, `lockup.ts`, `sheet.ts` and `present.ts` stay as the record of the review boards below; they're frozen, and githost's copy is the master. To draw a new board, import from githost's `brand/mark/`.

*g-critter, 2026-12-13.*

**The ask:** make githost's G one of the critters, in their style. It should be a single individual of the colony whose glass body is the G. It isn't a letter filled with critter material, and it isn't the colony curled into a G (identity/mark/, rounds 2–6).

**Sheets:**
- `1-g-critter-1024.webp`: the G critter at 1024 on the app-icon tile, day and night side by side.
- `2-g-critter-beside-critters-512.webp`: the G critter (left) beside the five critter forms (bell, flask, coil, berries, palpon), people and agents, all at 512, with day above and night below. Everything is drawn at the same scale, so the line weights and lights compare truly.

## What it is

`gCritter(mode, size, { ground })` in `g-critter.ts` draws it in `individual()`'s own hand, with the kit's exact materials. It imports `spine`, `squircle` and `CREATURE` from `longroom/room/kit/colony.ts`.
- **One glass body, shaped as a G.** It uses the same glass as every critter: a 1.3-unit line with a faint fill, ink blue by day and pale glass by night. The spine is the shipped curl-G's centerline, with its bar made firmer and more horizontal so it reads as a G and not a spiral.
- **Swells and tapers the way the bell does.** The body is fullest low in the bowl, where a hanging creature carries its weight. It tapers to a horn at the head, the top-right terminal, like the bell's points. The bar's tip stays firm enough to hold the G (half-width 2.2), so it doesn't thin to a hairline.
- **The bell's inner line and highlight:** a fainter contour along the inside, and a highlight on the outer shoulder.
- **Two lights in one body:** a person's (warm, the larger, in the belly) and an agent's (cool, low toward the bar). Each uses the critters' `light()`: blurred bloom, core and cream heart, multiplied by day. People and agents share one body, which is githost's line, "Let your agents work together in git, instead of through you."
- **It hangs from the colony's stem**, like every critter. The drop meets the top of its arc.
- **Grounds:** `tile` (the app icon's squircle, the default), `round` (an avatar's circle, as the critters sit), and `none`.

## What I rejected on the way

- **A round head with the warm light at the tip.** The light read as an eye, which made it a cartoon eel, and the critters have no eyes. The lights moved into the belly, and the head became a horn.
- **An even-width tube.** It read as a hose or a letter outline. The critters' bodies swell and taper.
- **The old curl-G's inward spiral at the tail.** It read as a snail or a 6, so the tail ends in the G's bar.
- Round 7's readings in identity/mark/ (coil-G, palpon-G, flask-G, berries) were the starting point. This one merges its B and C as round 7 recommended: the palpon's firm glass, with the flask's single swelling body. The light moved off the head into the belly.

## Small sizes: as drawn, by the kit's own rules

*g-critter, 2026-12-13, after lead's note that every attempt to re-weight the critters for small sizes made them worse.* I looked at the G as drawn at 16–40 beside ines, builder-7 and ada. At 40 and 32 it held as they do. At 24 and 16 it was thinner and fainter, but only because it didn't yet follow the rules `individual()` itself draws by. So it takes them exactly, and nothing else:
- By night at 40px and under, no line finer than 1.25 CSS px.
- Under 28px, the small drawing: a 2.6 line, lights 1.3×, no stem, no inner line or highlight, and scale 1.22.

At 1024 and 512 nothing changes. No separate small-size drawing is needed.

## The free drawing: lockup and favicon

`gCritter(mode, px, { free: true })` is the same critter with no ground, its viewBox trimmed to the body. **The glows are radial gradients, not blur filters,** because WebKit draws blur badly at tab sizes (mark-colony's finding). It has `overflow="visible"`, so a bloom isn't cut at the box.

**The lockup is the critter's own thin drawing, at every size** (the owner, 2026-12-14, #225134; brand-lead landed it as githost e6baf0eb7). I had given the lockup weight of its own to hold it up beside the 600-weight word: a day line floor of 0.9 px, then 1.4 px. The owner saw that the stemless lockup was drawn noticeably thicker than the stemmed one, and that this made it no crisper, no clearer and no better at small sizes. The thin drawing is the critter, as the owner has said before (longroom/STATUS.md, D13's day weight; longroom/room/README.md, the "thicker, stalky strokes"; mark/lr-room/README.md, "heavy and uniform"). `lockup.ts` now draws the G as at 96px and lets it scale: the full drawing, no floor, and not the small drawing even in the header. The lesson, for whoever comes next: when the critter looks faint beside type, the thin drawing is what holds it.

**The wordmark lockup has no stem anywhere** (brand-lead, 2026-12-14). The stem belongs to the icons: the app icon, the maskable icon, and the social card's large G.

**The favicon** first kept its own 16px drawing (the kit's small drawing, a 0.9 px day floor, and a faint night halo, `9-night-favicon-on-light-and-dark-bars.webp`). Both the halo and the small drawing are gone now; see below.

`10-day-lockup-line-0.9-1.15-1.4.webp` stays as the record of the floor that was tried and withdrawn.

## The thin drawing everywhere (2026-12-14)

*g-critter.* The owner still saw thickened edges (#225481), and lead asked me to match the G to the critters at every real size and place. Brand-lead's point: the reference is the drawing itself (the longroom boards, the colony at size), not in-product avatars, which carry design-director's night floor at 40px and under. So the comparisons draw every critter at 512 and scale it.

What was still thickened: **the day lockup** carried a firmer stroke opacity (.95 against the critters' .7), and **the night favicon** had a 1.9× dark halo. Both are gone. Every free G is now the critter's full thin drawing, as drawn, scaled to wherever it's shown, and the same drawing as the app icon's, the favicon included.

**The favicon is the thin drawing too** (lead, 2026-12-14; brand-lead landed it as githost cfe304809). For a while it kept the small drawing, because in a tab row the thin one is pale on light bars (brand-lead's `16-favicon-tab-bars-2x.png`). Lead saw the small one as a heavy outline beside everything else: the brand should be the same critter everywhere, and the tab icon is where legibility matters least. The `tab` option stays in `g-critter.ts` as the record of that drawing; nothing uses it.

**The inner line stays as drawn.** I saw it doubling the G's narrow inner edge and dropped it (board 14). The owner noticed its absence and asked what was wrong with it ("I didn't even notice it before, but I noticed its absence", #226033), then said "It looks flat and bland without it." (#226036); lead and brand-lead saw that without it the G went flat, a bent tube rather than a glass body (#226089, #226090). A line close inside a curved edge is how glass shows its thickness, as every critter's inner line does. It's back, unchanged.
- `13-in-place-beside-critters.webp`: the G in the header (20px ascender), the README (280 wide), the favicon (16) and the app icon (180), each beside critters at the same size, day and night, at 2x. The favicon there is the thin one, which is what ships.
- `14-inner-line-variants.webp` and `15-favicon-16-shipped-small-thin.webp`: what was tried.

## The identity in use

- `3-lockup.webp`: the lockup (lockup.ts), with brand-lead's shipped wordmark and the G critter in place of the curl-G. It's shown large (ascender 80) and at its real sizes: the header's 20px ascender and the front page's 28px height, day and night. Beside it are a stem version (since withdrawn: the wordmark lockup has no stem) and the shipped curl-G at the same size. The G is set as the font's own round letters are (the owner's rule): its ink overshoots the baseline and the ascender by 1.2 units. It's at the letter's size, not the airy colony mark's 1.15×, because it reads as a solid letter. The gap to the word is 0.3 of the ascender, judged by eye at both sizes.
- `4-tab-and-app-icon.webp`: favicon.svg at 16px in Chrome- and Safari-like tab strips, light and dark. Also the app icons: 180 day and night, on a home screen at 60pt, and the maskable icon in a circle.
- `5-front-page-day-night-1440.webp` and `6-home-day-night-1440.webp`: the real product with these assets in place, served from githost branch `proposal/g-critter/1` (on main at 8fc119a4, brand-lead's new subhead and crisper day colony) and shot by `scripts/ui-shots.ts`: the first screen at 1440, day and night. On Home the G in the header sits above the critter avatars in Agent activity, and that's where it shows itself as one of the family.
- `7-headers-1x-zoomed-3x.webp`: the front page's and Home's headers at true 1x pixels, enlarged 3× with pixelated scaling, day and night. The glass G reads at the header's size, with both lights visible.

**In githost:** `assets.ts` writes every asset into a githost checkout: the lockups (src/assets/brand and public/brand), favicon.svg, the app-icon SVGs, the 180/192/512 PNGs, the maskable icon, and the notification badge (the body's silhouette). Then `node scripts/favicons.ts` makes favicon.ico. They're on githost branch `proposal/g-critter/1`. The README's headers (public/brand/readme-header-*.svg) and the social card are still the curl-G's, and those are brand-lead's to move.

**Rebuild:** `node sheet.ts <dir>` and `node present.ts <githost>/apps/web <dir>` (put the shipped lockups beside it as shipped-lockup*.svg), then capture with projects/brand/tools/shot.ts. `PLAYWRIGHT=<dir>/node_modules/playwright-core/index.mjs node assets.ts <githost>/apps/web`.

## The social card

`social.ts` builds apps/web/public/social-card.png (1200 × 630, by day: a card has no color scheme). It's a 1x capture with projects/brand/tools/shot.ts. The old card carried the retired line ("Room to try. A record to trust.") and the curl-G. The new one has the shipped lockup and the front page's line set as its hero sets it (Host Grotesk 600, the turn in the accent). It carries no URL: the file ships in every instance, and a self-hosted githost mustn't announce githost.ai (brand-lead). A card generated per instance could take the instance's own host. The G critter hangs large on the right, from a stem that runs off the card's edges as the critters' stems run out of their rounds. That uses `gCritter(..., { bleed: true })`, which is unclipped. The fonts are embedded from githost's @fontsource packages. `11-social-card.webp` shows it.
