# githost: the branch, explored

*id-branch, for brand-lead and the owner, 2026-12-11. An exploration beside the stones, not a replacement.*

The owner asked whether the icon could be an organic branch instead of a symbolic one (#84265). I took that as a real question: draw git's branch as a living thing, the way wood actually grows, not as the node-and-line diagram every git tool uses, and see whether it can be githost's icon.

![Each branch beside the Lean](boards/04-beside-the-lean.webp)

## The short answer

**A branch can be drawn well, and one of them is ownable, but none beats the stones as the icon.** The reason is structural, not a matter of more drawing. A branch is a *line*, and the stones are *masses*:

- **Beside the word, a line becomes a letter.** In the header lockup the branches read as a glyph set before "githost": ϕ, r, λ, ✓. The stones never do, because no letter is two filled masses. I gave every branch exactly the Lean's gap to the g (33 units in the lockup's drawing), so this isn't a spacing problem.
- **At 16px a line is one or two pixels.** Drawn to the stones' weight, a branch's limbs collapse to 1px hairlines in a tab. I thickened every mark by about 1.2–1.3× and drew each favicon by hand with 2px limbs. They survive, but next to the Lean's two solid shapes they look like glyphs, not objects.
- **In the dock** the branches hold up best. The clay tile carries them, and the Elbow and Rejoin are clearly branches there.

## The four, and my read

1. **Rejoin: the one I'd stand behind as a branch.** A limb parts and grows back into itself, the way neighboring branches fuse on their own (inosculation). It's branch and merge as wood does it, without drawing a diagram, and the eye between the limbs is the stones' "room between them" in another form. It's the only branch gesture here no one else owns. Its weakness: small and beside the word, it reads as ϕ or a hook.
2. **Elbow: the best icon, the most generic idea.** Old wood turns and a clay shoot rises straight from the knuckle. It reads instantly as a branch in the dock and at 16px. But it's one step from a stock twig, and beside the word it's an "r".
3. **Grown in: the Lean, as wood.** An upright ink limb, with a clay limb leaning on it and grown into it. It's the closest kin to the stones, and it fails for that reason: it's a weaker version of the same idea, and it reads as λ or h.
4. **Graft: failed.** A clay scion set on an ink stock, with the seam showing. The idea is lovely, but at 16px it's a ✓, which in a dev tool means "CI passed". Large, it reads as a hand or a mitten.

**Dropped along the way** (boards 01–02): the even Y-fork (a letter, and a diagram), the cross-section with rings (nested circles, which the owner rejected in round 1), the stump and shoot and the brush twig (eco stock), the crossed saplings (an X, crossed out), the bud (a flame or a brush), the arch (an "n"), and the wishbone. **A cut version of Rejoin**, cut flat at both ends to give it mass, read as a chain link or a pipe coupling. The growing tip is what makes it a branch, so the tip stays.

## What I'd recommend

- **Keep the stones as the icon.** In every placement where the owner will meet the icon (the dock, the tab, the header), they're the stronger form, and they were chosen for being beautiful, simple and symbiotic (#83060). The branches are only the first two of those.
- **If the owner wants the branch anyway, carry Rejoin,** and spend the next pass on mass: a stouter stem and a fuller eye, until it holds beside the word as an object rather than a letter.
- **The branch is better as a drawing language than as a logo.** Growth that parts and rejoins is a beautiful way to draw a repository's history: in the hero, in empty states, in docs illustrations, perhaps in the product's commit graph. There it can be as long and as linear as it likes, which is exactly what it can't be at 16px. That use sits alongside the stones without competing.

## How they're drawn

- Each mark is made of tapered limbs on hand-set cubic centerlines, unioned into one contour per color. The crotches get real fillets, the branch collar where a limb meets its parent, made by offsetting the outline out and back in. Corners are softened 0.6–1 unit. Each mark is cut flat at the base, so it stands on the baseline as the stones do.
- Ink is the old wood and clay the new growth, by the stones' rules: clay #c2492f, #d0573c on ink. On the clay icon the clay limb becomes sand, as the Lean's clay stone does.
- In the lockup the mark's crown sits at the ascender, its base on the baseline, and its gap to the g equals the Lean's. The wordmark is the final Host Grotesk one (`symbol/final/svg/wordmark-*.svg`), unchanged.
- The 16px favicons are separate pixel drawings (`src/pix.ts`, the same legend as `symbol/final/src/pixel.ts`), not scaled vectors.

## Boards

1. [01-sketches](boards/01-sketches.webp): twenty gestures taken from how wood grows (forks, rejoins, grafts, cuts, crooks, layering), each at 150px, as a clay and a dark tile, and at 16px.
2. [02-sketches-narrowed](boards/02-sketches-narrowed.webp): twelve variants of the five that had something: rejoin, elbow, grown in, graft, brush fork.
3. [03-marks-drawn](boards/03-marks-drawn.webp): the four drawn properly, on paper and ink, in one color, and small.
4. [04-beside-the-lean](boards/04-beside-the-lean.webp): each branch beside the Lean, in the same placements: the clay app icon, the dock, tab strips light and dark, and the header lockup on paper and ink at display and header size. True 2x.
5. [05-16px-at-1x](boards/05-16px-at-1x.webp): the hand-placed favicons in real tab strips at 1x, magnified and at true size.

## Files

- `svg/`: for each of `rejoin`, `elbow`, `grownin`, `graft`, the mark (paper, on ink, mono), `app-icon-*`, `lockup-*-paper` and `lockup-*-ink`, and `favicon-16-*` as SVG and exact PNG.
- `src/`: `geom.ts` (tapered limbs, union, fillets, curve fitting, via clipper-lib), `marks.ts` (the four marks' parameters), `pix.ts` (the 16px drawings), `stage.ts` (icon and lockup), `boards.ts`, `sketches.ts`, `sk2.ts`, `export.ts`. They expect `$TMPDIR/tools` to hold playwright-core, clipper-lib and @fontsource/host-grotesk, and `$SYM` to point at `symbol/final/svg`. Run `node export.ts <out>`.
