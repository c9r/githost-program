# Brand landing on stones: trial frames and notes

pr-type, 2026-12-11. githost `proposal/design-director/brand-stones` @ **998ae588**, rebased on main 1715866e (land-3).
Source of truth: program `project/brand` @ 0aa1b5a, `projects/brand/identity/symbol/final/`.

## Frames

`frames/main/` is main 1715866e (seed h8). `frames/stones/` is the branch (seed h9). Each has 1440 frames
(`pr`, `failing`, `overview`, `repo`, `notfound`, `empty` × light/dark) and the same set at 390 in `390/`,
without `failing`. `frames/icons.png` shows the favicon at 16 in a tab and at 32, and the app icon at 60 and 180 on paper and ink.
Seed times differ between the two (23 min ago vs 4 min ago); the data is the same.

## What's in

1. Header lockup (paper/ink SVGs inlined, swapped by `prefers-color-scheme`); the mark alone at 390 when a section title shows, with no vertical rule.
2. favicon.svg, favicon-16.png, and app-icon.svg as apple-touch-icon. These replace the blue branch glyph.
3. Colour roles per the README: paper `#f4f1ea` / ink `#151311` grounds, ink text, and warm muted text. Clay is gone from the UI: the current-tab underline, the focus ring and primary buttons are ink; the accent (links-as-accent, the notification dot, selected) is the stone indigo `#4a5180` / `#aeb3dc`.
4. Stone avatars (F3): an exact port of `avatars2.mjs` in `apps/web/src/lib/stones.ts`. Agents get slabs and people get round stones, in six tones. Orgs keep the tile.
5. Social card as og:image, and twitter:card.
6. Settle: the leaning stone drops in once on page load (600 ms), only under `prefers-reduced-motion: no-preference`.
7. README header as a `<picture>`.
8. 404 and empty repo use the v2 copy ("Nothing at this address", "No commits yet" with the push line for writers).

The contrast test passes (3/3) and tsc is clean. **axe was not run on these frames**. It runs with V5 when I next hold the slot.

## Blunt notes: what strains

- **There's no accent left but state.** With clay out of the tab underline, the button and the dot, the light page's only colour is green Open, amber Next and red. The stone indigo appears in a few small places (links, the notification dot) and doesn't register as brand colour. Main had one warm thread (the clay underline and dot) tying the header to the page. Stones is calmer and more serious, and also flatter. If brand-lead wants a thread, the owner's rule leaves only the leaning stone itself; I would not reintroduce clay.
- **The lockup reads small at 22px.** In the light header the word "githost" looks lighter and smaller than the nav labels beside it. I'd try 24px, or a heavier word weight in the SVG; that's brand-lead's and id-symbol's call, not mine.
- **Avatars, light: the tones cluster.** On the Overview, docs-writer, rhea-scout and planner all draw brown/umber stones; builder-7 and migration-planner both get steel. With seven agents, three look like the same stone. Six tones across a hue band this narrow (warm grey, umber, slate, steel, indigo, taupe) read as "a few greys" at 20px and below. At 16px in meta rows, slab vs round is barely visible, and the shapes don't carry identity yet; the initial does.
- **Avatars, dark: they're the brightest things on the page.** The dark tones are pale (`#aab6c1`…`#cdb19c`) with ink initials, so each avatar is a light chip on ink, brighter than the titles. On the PR timeline at 390 they pull the eye more than the content. I'd drop the dark tones about 15–20% in lightness and use paper initials, keeping 3:1 for the shape against `--bg-default`.
- **The dark ground holds.** `#151311` with warm text reads well and isn't muddy. The amber "Review required" attention panel on dark (390) is the warmest field on the page. It's attention, not clay, and it reads correctly, but next to the clay rule brand-lead should look at it.
- **State chips:** unchanged and fine: green Open, red failing, amber review. They're now the only saturated colour, which is arguably right.
- **Merged plum: not shot.** The seed has no merged pull in these frames. Plum vs the stone indigo accent is the obvious risk (two violets), and it needs one frame before landing.
- **404:** the copy is good. The warning triangle reads as an alarm for what is usually a permissions miss; I'd use a neutral glyph, or the leaning stone alone. I haven't changed it.
- **Empty repo:** good. The push line is the useful thing, and the commit glyph is quiet.
- **Favicon at 16** holds in a tab; at 32 and the app icon at 60/180 the clay ground with the ink word reads right on both paper and ink. app-icon.svg is only linked as apple-touch-icon (an SVG there is ignored by iOS; a 180 PNG is needed before it means anything).
- **Settle** only runs on load, so it fires on every navigation, not only "when something lands or arrives". To honor that brief it should be tied to an arrival event (a push or merge landing live). For now it is quiet enough to keep, or I can drop it.

## Recommendation

Land items 1–5, 7 and 8 as they are. Before landing, adjust the dark avatar tones and shoot a merged pull. Make the lockup size and the accent thread brand-lead's look. Settle: drop it from page load until there's an arrival to attach it to.
