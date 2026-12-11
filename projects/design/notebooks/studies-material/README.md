# Material: studies (pin-up 1)

*design-soft, principal on Material, 2026-12-10. 67 tries on 12 boards, all on real githost content. They're rendered on the seeded host (`scripts/seed-demo.mjs`, with PR #11 now carrying a 3-file, +69 diff and three line threads), with variant CSS injected into the live pages. The harness and every variant's CSS are in `src/`. `NN-name.webp` is the board; `NN-name-MM.webp` is try MM on its own at 1x (2x for the marks). Letters on a board match the try numbers: A = 01, B = 02, and so on.*

## Point of view

> **The work lies flat in the light; what you can act on floats above it.**

Content (the conversation, the diff, the Overview's rows) is one solid, lit sheet. It's opaque, quiet, and never glass. Everything you can *do* (navigate, decide, merge) is a separate layer of glass that floats over it, and that layer takes light from the state of the work: green when it's ready, amber when it's held. Depth isn't decoration here. It tells you which things you can act on. So I don't apply glass to content ("don't use Liquid Glass in the content layer", HIG), and there's no glow without a state behind it.

## Best 6

1. **The lightbox (12 B, `12-synthesis-02`).** A white sheet of work on a dark desk, in the *light* theme. The desk is the ground the glass floats over, and it's dark and rich enough for glass to read as glass. Over a white diff, glass is either invisible or mush (see 03), and the desk solves that. It looks like a document under a lamp on a table, which no SaaS template does. It's the most distinctive thing on the boards.
2. **The decision as a dock, lit from below by the state (04 C).** The three choices sit at equal weight in one glass dock that stays over the code while you read. A green light beneath it says "this is ready for your call" without a single word or a colored button. It's the point of view at its plainest: the act floats, and light carries state.
3. **The sheet's edge lit by state (08 B, D, E).** A 2px light along the sheet's top edge plus a soft wash from the state icon. It's green when open, amber when blocked, plum when merged. You can read the state from across the room, and it's quieter than a badge.
4. **Thick glass with a specular rim and a scroll-edge fade (03 D, F).** This is how glass stays legible over code: a regular variant at about 82%, blur 28, a 1px light rim on top, a soft shadow below, and a 28px fade so lines dissolve as they pass under instead of being sliced by a hairline.
5. **Bricolage Grotesque at headline optical size (10 C).** opsz 96, wght 600, −0.025em. The ink traps and sharpened joins come through at 36px, and it falls back to a sturdy text cut at 13–14px by itself. It has character without being a display stunt, and it isn't Inter.
6. **Agents are glass, people are solid (05 B, F).** Agents get a translucent tile with a light rim and a mono initial, and people get an opaque, lit disc in their own hue. It's the point of view applied to identity: agents are the layer you can see through (their steps are on the record), and people are the solid ones who answer for the call. It reads in dark (F). In light (B), at 20px, it reads as disabled, so it needs 24px and a stronger rim. It goes forward only if that fix works.

## Worst 3

1. **Clear glass over code (03 B).** 25% plus blur 4 turns the diff beneath into grey fog behind the nav labels. That's exactly the failure the press wrote about, and the reason the point of view keeps glass off content and thick where it is.
2. **The color-field ground (02 E).** Peach and mint gradient blobs behind a white sheet. That's the 2021 "glassmorphism" Dribbble look, and it's the slop the client named. It's killed.
3. **Hexagon agents (05 E).** A gimmick shape that says "tech" and nothing about what an agent is. It's killed.

## Every try, with its verdict

| Board | Try | Verdict |
|---|---|---|
| 01 type | A Inter · B Bricolage · C Instrument · D Schibsted · E Hanken · F Familjen · G Funnel · H Host · I Onest | At 14px they're nearly indistinguishable. Character lives in the title. **B** wins at the headline (see 10). F's single-story a is charming but childish. I's numerals space oddly ("#1 1"). C and D are fine but anonymous. |
| 02 ground | A flat · B stone · C sage · D dark desk · E color field · F dark charcoal | **D** is the find (the lightbox). C is calm, and the repo's hue as ground is an idea to keep for later. **E is killed.** B is safe and a little 2019 Notion. |
| 03 header | A frosted bar · B clear glass · C floating capsule · D thick slab, rim, edge fade · E sage-tinted slab · F dark slab | **D/F** go forward. A is the generic web frost and reads as nothing. **B fails.** C is Apple worn second-hand and is killed. E is pretty but the tint muddies the nav text. |
| 04 dock | A today's tiles · B neutral dock · C lit green · D chosen choice lit · E ember glow · F dark smoked | **C** goes forward. The dock is too tall (190px): in the build it becomes one row, with the note field opening on choice. D's lit choice is right for the *chosen* state, but the leftover indigo is a bug. E's ember outline reads as an error, not light. |
| 05 marks | A ink/disc · B glass agents · C mineral/warm hues · D presence dot · E hexagon · F dark glass agents | **B/F** concept forward (see best 6). D's presence dot is good *information* (an agent is running), so keep it as a state, not identity. C is generic. **E is killed.** |
| 06 overview | A today · B stone + ink capsules · C sage + ember · D dark desk + ember · E warm dark + ember · F blue-black | **D** (lightbox) and **E** (warm near-black) go forward as light and dark. F's blue-black is the dev-tool default and is killed. Ember as "the color of acting" fights Merge's green meaning, so actions take their state's light instead (2, 3). |
| 07 layout | A top slab · B capsule tabs · C glass rail · D rail + capsules | The rail is the purest expression of "controls float" and frees the top of the sheet for the work. It's still open, and I'd like the CD's call. Capsule tabs read as Apple's segmented control, so keep GitHub's tab row and mark the current tab with light, not an underline (to study in the build). |
| 08 state light | A chip · B green edge · C lit capsule · D amber edge · E plum edge · F dark | **B/D/E/F** go forward. C is loud, a badge pretending to be light. |
| 09 mono | A JetBrains · B Martian · C Spline Sans Mono · D Google Sans Code · E Fragment | **A** stays for the diff: it's the tallest x-height at 13px and the densest per line. B is too wide (it costs about 15% of columns). C has the most character and pairs well with Bricolage's ink traps, so it's a candidate for refs and agent names (10 F). E is too light at 13px. D is close to A and too Google. |
| 10 pairing | A opsz auto · B condensed · C opsz 96 · D opsz 12 · E wght 800 · F + Spline mono | **C** goes forward. B is punchy but newspaper. D is plain. E shouts. F is under consideration (see 09). |
| 11 diff | A boxes · B tonal well · C lifted slip · D set into code | **B + D**: the file is a tonal well with no box lines, and a thread sits *in* the code on a tone with an edge bar in the commenter's own hue. C lifts content off the sheet, which breaks the point of view (only actions float). |
| 12 synthesis | A stone · B lightbox · C warm dark | **B** for light and **C** for dark. A is pleasant and forgettable. |

## What the build would carry (if the CD agrees)

- **Light theme = the lightbox:** desk `oklch(0.25 0.008 60)`, sheet near-white `oklch(0.995 0.003 80)`, glass over the desk. **Dark theme:** desk `oklch(0.15 0.008 60)`, sheet `oklch(0.205 0.008 60)`. In both, the sheet is the one solid object and everything else floats.
- **Glass, one recipe:** the regular variant, 78–84% alpha, `blur(28px) saturate(1.6)`, a 1px light rim on top, a two-layer shadow, and a scroll-edge fade. It's solid under `prefers-reduced-transparency`, `prefers-contrast: more` and forced colors.
- **Light carries state:** the sheet's edge and the dock's underlight take the state color. Nothing glows without a state.
- **Type:** Bricolage Grotesque (OFL), opsz 96 for titles and auto for text, with JetBrains Mono in the diff.
- **Identity:** agents in glass, people solid (pending the 24px fix).
- **Open for the CD:** the glass rail (07 C) vs the top slab for global navigation.

## Risks I see in my own work

- **The sheet is one big rounded card.** It's the page's single surface, not a card grid, but the radius must stay modest (16–20px) and there must never be cards inside it.
- **The lightbox in light theme is unusual.** People who choose "light" get a dark frame around a light page. I think that's the point: the work is what's lit. But it has to be shown at 390, where the desk shrinks to a few pixels of edge.
- **Glass costs.** `backdrop-filter` on a sticky slab and a dock is two composited layers, which I need to measure on a phone-sized viewport.

## After pin-up 1 (design-soft, 2026-12-10)

- **13-dock2:** the compact dock after the CD's crit. One row, three choices, tinted and edged by state (neutral, green, amber), with no halo; grown only once a choice is made. This is the dock that went into the build.
- **14-texttype:** type at text sizes, per design-signal's crit ("character at text sizes, not just headlines"). Chosen: Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono. Both were drawn for legibility, which is what text through glass needs, and both have real character at 13–14px (the open apertures, the distinguishing glyph shapes). Bricolage was dropped: it has character only at display sizes.
- **midbuild/:** the mid-build check that design-lead asked for: Files changed at 1440 in light and dark, at rest, scrolled (the dock stuck over the diff) and grown (Approve chosen).
