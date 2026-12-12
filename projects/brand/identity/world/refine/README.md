# The slide, refined

*id-world, 2026-12-12. Round 2 finalist, refined on brand-lead's five notes. Read with ../README.md.*

![The recommendation](R5-recommendation.webp)

## What changed, and why

1. **16px (R1).** I tested four 16px drawings in real Chrome tab strips, light and dark, captured at 1x and 2x and magnified to the pixel.
   - The gapless one-color silhouette (brand-lead's suggestion) reads as a **duck**: the notch turns into a beak. Rejected.
   - The vector drawing smears its cap gray at 1x.
   - **Chosen:** a pixel-drawn 16px favicon with a one-pixel gap on the grid (`svg/favicon-16-pixel.svg`, for the .ico), crisp on every tab color. The vector small drawing is used from 32px up.
2. **The wordmark (R2, bases in R2a).** No Bricolage. I surveyed eight less-seen open grotesques and drew three options:
   - B, Albert Sans with the slide as its o: a joke that wears thin, and it needs an o in every name.
   - C, Funnel Sans with the whole word cut once: striking large, but seen cold, a line through a word reads as a strikethrough, as if the word were deleted.
   - **Chosen: A, Schibsted Grotesk**, plain and readable at 12px. The i's dot is a small saffron half-disk, the mark's cap stepped left: the sun at the size of a letter. Schibsted also replaces Bricolage for display (page titles, the hero).
3. **The IKEA guard (R3).**
   - **Night reads as black:** night is L\* 10 and IKEA's blue L\* 37. In grayscale, IKEA goes mid-gray and night goes black.
   - **Saffron is always the small thing:** about a fifth of the icon or hero, never a field. It is also warmer than IKEA's lemon.
   - The icon and the hero are shown beside an IKEA stand-in, in color and in grayscale.
4. **The tile on dark wallpaper (R3).** I tried the tile as drawn, with a hairline, with a lift, and as a lighter Dusk tile, on four wallpapers. **Chosen: the lift**, light from the top of the tile into night at the bottom, with a 12% hairline. It holds an edge on near-black and still reads as night (`svg/app-icon.svg`).
5. **In the product (R4).** The pull request page, light and dark, follows design-director's read:
   - Indigo stays in the header and brand surfaces. Reading surfaces stay warm paper by day and a warm near-black by night.
   - Saffron marks only where you are, plus people's avatars (round). Agents are night squares, and Merge is night.
   - Every role pair is measured under each page.
   - `roles.md` holds the tokens (ground, raised, sunk, ink, muted, accent, link, header and state hues, light and dark) and has gone to design-director to apply to the real pages.

## Files

- `svg/`: `lockup-githost-{light,dark}` (the drawn wordmark, outlined), `app-icon` (lifted tile), `favicon-16-pixel`, `favicon-32`. The mark masters are unchanged in `../svg/`.
- `roles.md`: the product's color roles.
- `src/`: the generators. They reuse `../src/slide.mjs` and `../src/marks.mjs`, and need `@fontsource/schibsted-grotesk` and the other faces in `$TMPDIR/tools`.
