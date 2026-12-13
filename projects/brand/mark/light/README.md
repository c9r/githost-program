# Marks from light

*mk-light, 2026-12-12. For brand-lead and design-director. My starting point was light and color, not the creature.*

What's alive in the critters is their light: warm points for people, cool points for agents, glowing through glass. These marks keep the light and leave out the animal. They're related to the critters without being one, so the mark beside your critter in the header stays githost's and doesn't turn into a second avatar.

I stand behind two directions. **Backlight** is my first choice.

## Backlight (recommended)

![backlight](sheet-backlight.webp)

A cool light in front and a warm one behind it. The warm light shows only where it escapes round the cool one's edge, and it's brightest there, like the corona of an eclipse. A thin gap of ground separates the two. It reads as the product does: an agent's work out in front, with a person behind it who answers for it.

- **At 20px** it's the strongest of everything I drew. Two flat shapes, two colors, one clean gap, and its weight sits level with "githost" in Red Hat Text 600. It's round and warm-and-cool like the critter avatar at the far end of the header, but it doesn't look like that avatar: it has no glass outline, no tentacles and no tinted round.
- **Day and night are drawn separately.** By day the lights are deepened so they hold on warm paper. By night the crescent goes almost white at its rim and the cool disc glows from its center.
- **One color:** a disc and a crescent with a gap, which survives as a mask icon or in print.
- **The risk:** it's two round forms again, the same count as the stones it replaces. It might also be taken for a planet or a theme toggle. I think the light and the gap carry it, but the owner should see it next to the stones.

Files are in `backlight/`: `mark.svg` / `mark-night.svg` (32), `mark-small.svg` / `mark-small-night.svg` (20, drawn with a wider gap), `mark-one-color.svg` (`currentColor`), `favicon-16.svg` (one file that switches with `prefers-color-scheme`), `app-icon.svg` (512, night, full bleed so the platform rounds it, with no tile of ours) and `app-icon-day.svg`.

## Orbit

![orbit](sheet-orbit.webp)

Two lights share one tilted orbit, each trailing the arc it has just swept. It's more gestural than Backlight, close to a brushstroke, and in one color it's the more beautiful of the two.

- **At 20px** it's lighter than the wordmark and the heads get small. Below 20px the heads are drawn larger, but at 16px it's still the weaker favicon.
- **The risks:** a blue-and-yellow pair that turns around a center will make some people think of Python's logo. I tilted the circular orbit into an ellipse so it would stop reading as a refresh arrow (see Binary below).

Files are in `orbit/`, with the same names.

## What I tried and dropped

![sketches](sketches.webp)

- **Binary**: two comets on a circle. It reads as a sync/refresh icon, which is a bad thing to be in a git host. It became Orbit.
- **Conjunction**: two lights joined by a neck. It looks like a molecule or a snowman.
- **Lens**: a glass ring lit from two sides. It looks like a spinner, and the thin parts look like a rendering fault.
- **Inspiral**: two arms falling inward. As a silhouette it's a tomoe or a shuriken.

## Sources

Everything is generated in TypeScript, purely and deterministically. `src/marks.ts` holds the drawings (all six), `src/build.ts` writes the SVGs and the sheets' HTML, and `src/draft.ts` writes the sketch board. The header avatar is drawn by the kit's own `individual()`. The grounds are githost's header tokens (`--bg-chrome`, `--bg-canvas`).

    FONT_DIR=<@fontsource/red-hat-text/files> node src/build.ts     # from this folder
    node <shot.ts> sheet-backlight.html out.png 1700 1560 1        # projects/brand/tools/shot.ts; .html is ignored

Every mark sets its viewBox to fit its own drawing, so all of them fill their square in the same way. To drop one into `AppHeader.astro`, put `mark-small.svg` and `mark-small-night.svg` where `mark-small.svg` and `mark-on-dark.svg` are today, at 20px.
