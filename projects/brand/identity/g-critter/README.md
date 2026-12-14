# githost's G as a critter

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

`gCritter(mode, px, { free: true })` is the same critter with no ground and no stem, its viewBox trimmed to the body. `px` is its rendered height, and the size rules follow from it. Two things differ from the tiles, both for where it sits beside type and in tabs:
- **The glows are radial gradients, not blur filters,** because WebKit draws blur badly at tab sizes (mark-colony's finding). It has `overflow="visible"`, so a bloom isn't cut at the box.
- **A day line floor of 1.4 px** (the drawn line wins where it is wider). In the header the day glass came out at about 0.3 px beside a 600-weight word, a ghost of a G. A first floor of 0.9 px still read a touch paler than the word in the front page's nav (brand-lead), and 1.4 holds equal weight while the glass and lights still show (0.9, 1.15 and 1.4 compared at 20 and 28px). It stops at the small drawing: on the 16px favicon it filled the glass into a solid G and hid the cool light, and the kit's bare small line read lighter than the favicon that landed, so the small drawing keeps 0.9 px, the favicon as landed. By night the kit's own floor already holds it, and the lights there are 1.3× as in the small drawing.

`{ stem: true }` keeps a short length of the stem, fading at both ends. I tried it in the lockup as brand-lead asked (3-lockup.webp, right). At 80px it's a pleasant ornament, and at the header's 20px a loose hair. **The lockup ships without it,** and the app icon keeps the full stem as the critters' tiles do.

**The night favicon on a light tab bar** (design-head's edge: Safari can take the page's color, so a dark-scheme favicon can sit on cream). The pale glass all but vanished there. Under the small night drawing's glass line there is now a faint deep halo (the night tile's color at 60%, 1.9× the line), which gives it an edge on cream and white and vanishes into a dark bar. `9-night-favicon-on-light-and-dark-bars.webp` shows it at 1x enlarged 5×, old then new on each bar: cream, Chrome light, white, Chrome dark, and the deep. It doesn't pull against the day lockup's firmer line (`10-day-lockup-line-0.9-1.15-1.4.webp`, header and front-page sizes): they are separate drawings.

## The identity in use

- `3-lockup.webp`: the lockup (lockup.ts), with brand-lead's shipped wordmark and the G critter in place of the curl-G. It's shown large (ascender 80) and at its real sizes: the header's 20px ascender and the front page's 28px height, day and night. Beside it are the stem version and the shipped curl-G at the same size. The G is set as the font's own round letters are (the owner's rule): its ink overshoots the baseline and the ascender by 1.2 units. It's at the letter's size, not the airy colony mark's 1.15×, because it reads as a solid letter. The gap to the word is 0.3 of the ascender, judged by eye at both sizes.
- `4-tab-and-app-icon.webp`: favicon.svg at 16px in Chrome- and Safari-like tab strips, light and dark. Also the app icons: 180 day and night, on a home screen at 60pt, and the maskable icon in a circle.
- `5-front-page-day-night-1440.webp` and `6-home-day-night-1440.webp`: the real product with these assets in place, served from githost branch `proposal/g-critter/1` (on main at 8fc119a4, brand-lead's new subhead and crisper day colony) and shot by `scripts/ui-shots.ts`: the first screen at 1440, day and night. On Home the G in the header sits above the critter avatars in Agent activity, and that's where it shows itself as one of the family.
- `7-headers-1x-zoomed-3x.webp`: the front page's and Home's headers at true 1x pixels, enlarged 3× with pixelated scaling, day and night. The glass G reads at the header's size, with both lights visible.

**In githost:** `assets.ts` writes every asset into a githost checkout: the lockups (src/assets/brand and public/brand), favicon.svg, the app-icon SVGs, the 180/192/512 PNGs, the maskable icon, and the notification badge (the body's silhouette). Then `node scripts/favicons.ts` makes favicon.ico. They're on githost branch `proposal/g-critter/1`. The README's headers (public/brand/readme-header-*.svg) and the social card are still the curl-G's, and those are brand-lead's to move.

**Rebuild:** `node sheet.ts <dir>` and `node present.ts <githost>/apps/web <dir>` (put the shipped lockups beside it as shipped-lockup*.svg), then capture with projects/brand/tools/shot.ts. `PLAYWRIGHT=<dir>/node_modules/playwright-core/index.mjs node assets.ts <githost>/apps/web`.

## The social card

`social.ts` builds apps/web/public/social-card.png (1200 × 630, by day: a card has no color scheme). It's a 1x capture with projects/brand/tools/shot.ts. The old card carried the retired line ("Room to try. A record to trust.") and the curl-G. The new one has the shipped lockup and the front page's line set as its hero sets it (Host Grotesk 600, the turn in the accent). It carries no URL: the file ships in every instance, and a self-hosted githost mustn't announce githost.ai (brand-lead). A card generated per instance could take the instance's own host. The G critter hangs large on the right, from a stem that runs off the card's edges as the critters' stems run out of their rounds. That uses `gCritter(..., { bleed: true })`, which is unclipped. The fonts are embedded from githost's @fontsource packages. `11-social-card.webp` shows it.
