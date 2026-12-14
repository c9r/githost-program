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

## Open

- **Carry-down:** at 180 it holds beside the critters. At 40 and under it fades as the critters do by night. It needs the kit's line floor (`NIGHT_LINE_PX`) and a small-size form, as `individual()` has under 28px, before it replaces the favicon and the header mark (`identity/mark/small.ts` is the precedent).
- Not wired into the kit's `mark()` or into githost. That waits for the owner's read of the large sheets.

**Rebuild:** `node sheet.ts $TMPDIR/out`, then capture `large.html` (2192×1160) and `family.html` (3264×1280) at 1x with `projects/brand/tools/shot.ts`.
