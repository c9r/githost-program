# githost's mark as a creature: first sheet

*mark-creature, 2026-12-14. Brief from brand-lead: the G critter reads as Google's G at first glance, and worst of all on Google's own consent screen. A G mark beside "GitHost" also doubles the letter. The wordmark already says the name, so the mark can be a creature rather than a letter. This sheet has four readings, so we choose between ideas rather than variations.*

## The boards

Every board says inside it what it shows: version (creature v1), mode and scale.
- `1a-pair-1024.webp`, `1b-knot-1024.webp`, `1c-cluster-1024.webp`, `1d-sailor-1024.webp`: each reading at 1024 on the app-icon tile, by day and by night.
- `2-beside-critters-512.webp`: the four readings on the critters' round, beside ines, builder-7, ada, review-2 and mo (`individual()`), all at 512, with day above and night below.
- `3-lockup-githost-GitHost-2x.webp`: the header lockup as githost and as GitHost, day and night. It's shown at a 46px ascender and at the header's 20px, at 2x, with today's G critter lockup in the first row.
- `4-tabs-16-at-2x.webp` and `4-tabs-16-at-1x-enlarged-3x.webp`: the favicon at 16 CSS px in Chrome-like tab strips, light and dark, beside Google's own tab. One is shot at 2x (a 32px icon); the other at true 1x, enlarged 3× and pixelated.
- `5-google-consent-mock.webp`: a mock of Google's "Sign in with Google" account chooser for each mark, with today's G first. The logo is shown both as the night app icon on its tile and as the day drawing on transparent. At the bottom, Google's G and ours side by side at 48 and 120.

## How they're drawn

`creature.ts` draws them as `creature(reading, mode, size, { ground | free })`, in `individual()`'s own hand with the kit's exact materials (`longroom/room/kit/colony.ts`). Each has the same 1.3-unit glass line with a faint fill, an **inner line** inside every glass body (the glass's depth), the highlight, and the same `light()`: a bloom, a core and a cream heart, multiplied by day. Warm is a person and cool is an agent. **The thin drawing at every size:** there are no floors and no thickening. The free drawing (lockup, favicon) uses gradients rather than blur, as the G critter's does, and enlarges its lights 1.3× at 64px and under, as the critters' small rule does.

Each reading keeps the colony's stem where it hangs from one. In the lockup and the favicon the stem is dropped, as the G critter's lockup drops it.

**The lockup rule is a creature's, not a letter's.** The G overshot the baseline and the ascender as the font's o does. A creature isn't standing on the line. It hangs beside the word with its ink 1.3× the ascender, centered on the ascender's middle, with a gap of 0.34 of the ascender. It's a first guess, made by eye. `inplace.ts` builds it from the kit's `wordmark()`, so GitHost is the same drawing as githost.

Rebuild: `node sheet.ts <dir>`, then `NM=<node_modules with opentype.js, @fontsource/host-grotesk, @fontsource/roboto, @fontsource/red-hat-text> node inplace.ts <dir>`, then capture with `projects/brand/tools/shot.ts` (1x) or `shot-zoom.ts` (true 2x: the screencast frame ignores deviceScaleFactor).

## The four readings, and my read of each

**A · the pair.** A diphyid: two swimming bells, the second nestled into the mouth of the first, one body. The person's light is in the leading bell and the agent's in the one behind, and the stem trails out with two small buds. It has the most motion and the most of the critters' grace: faceted glass, inner lines, a sense of going somewhere together. The story is githost's own: two kinds, one body, moving as one. It has a strong diagonal silhouette at every size. **The risk is a rocket.** A pointed nose with a trail behind it reads as 🚀 at 16 and in the consent mock. At 1024 it reads as the creature, but large isn't where people meet a mark first. It's fixable without changing the idea: swim it more level or downward, blunt the leading apex the way real nectophores are rounded, and let the stem hang and curl with its buds rather than trail straight back like exhaust.

**B · the knot.** A cormidium, the colony's repeating unit: a glass bract leaning over a round flask (a person), a palpon (an agent) and a fishing tentacle. It's the truest to the biology, "many kinds in one body". It's also the busiest, and at a glance it reads as leaves or a bunch of bananas. At 16 it's a blob. I'd drop it, or keep only its palpon, whose drawing is good, for another reading.

**C · the cluster.** Three glass bulbs grown together on one drop from the stem. The largest holds a person's light, one an agent's, and the third, the newest, is still dark: room for whoever comes next. **It has the best silhouette of the four at every size.** It's round and compact, it holds in the header and the tab, and it's unmistakably not a G. It's the simplest, and it's calm. The risks: bubbles, a molecule or cherries (cherries mostly when the stem rose straight up, so it now hangs from the colony's pass-through stem). It's also the closest to the berries critter, so as a mark it stands apart from the avatars less than the others do. It has less intrigue than A.

**D · the sailor.** A raft colony: a glass float of concentric rings with a sail set across it, and its people and agents in the fringe below. Large, it's the most intriguing and the least like anything else. In a header or a tab it reads as a witch's hat, a UFO or a shark fin, and the fringe goes busy. It's also, strictly, not a siphonophore but its cousin (Velella), which the owner may or may not mind. I'd drop it.

**Dropped on the way:** a physophore crown (a float, two pairs of bells, and a ring of palpons). However I splayed the palpons, it read as a person in a dress, a meditating figure or a palm tree. A body with limbs below a head is a figure.

**The test this mark exists to pass:** in `5-google-consent-mock.webp` all four stand apart from Google's G, and today's G critter is the one that echoes it. At 16 in a tab, none of them reads as a letter.

**At true 1x on a light tab bar** every reading is as pale as the G critter was (`4-tabs-16-at-1x-enlarged-3x.webp`). That's the thin drawing, and the record says not to thicken it. A compact silhouette (C), or a strong one (A), is what holds it there.

## The casing: does a creature free the capital?

*Added after the owner's read of identity/casing/: beside a G mark, a capital G reads as a repeat, so with the G critter the name stays lowercase.* Board 3 sets every reading beside githost and GitHost at the same size, day and night, with today's G critter in the first row for comparison. In that first row "G GitHost" stutters. **With every creature it doesn't. None of them is a letter, so nothing repeats, and GitHost reads as a name beside its mark.** On this question the readings differ only in how they sit beside the word:
- **A, the pair:** its diagonal leans into the word, so the mark points at the name. It's the liveliest lockup.
- **C, the cluster:** it sits round and still before the word, more like a seal than a letter. It's the steadiest at the header's 20px.
- **B and D** also free the capital, but in the header B is a blob and D is a hat.

So on casing, any creature frees the capital, and the choice between githost and GitHost goes back to the reasons in identity/casing/ (the line "Agents forget. GitHost remembers.") rather than to the mark.

## Recommendation

**A, the pair, refined**, with C as the fallback. A has the beauty, etherealness and intrigue the owner asks of a mark, and its idea is githost's own: a person and an agent, one body, swimming together. Its one problem, the rocket, comes from posture and from the straight trail, not from the idea, and the next round can fix both. If refining it doesn't lose the rocket at 16 and 32, C is the safe choice: the clearest at every size, and calm, though less alive. Before deciding I'd show the owner A and C large, side by side.

What's open: the lockup's creature rule (1.3× the ascender, centered) is a first guess, and the Google logo in the kit is today's transparent night drawing. On a white consent screen, the day drawing or the night tile reads better for every reading here.

## Round 2 (creature v2): A refined, C regrown, a lowercase g

*mark-creature, 2026-12-14, after brand-lead's notes on round 1. The direction moved on before this was presented: first to the colony itself (the owner, "What represents the colony itself?"), then to the G critter made unmistakable from Google's. It's kept as the comparison.*

Boards: `v2-1-survivors-1024.webp` (side by side at 1024, day and night), `v2-2-beside-critters-512.webp` (beside review-2's berries, ines and builder-7), `v2-3-lockup-githost-GitHost-2x.webp`, `v2-4-tabs-16-and-32-at-2x.webp` and `…-1x-enlarged-3x.webp`, and `v2-5-google-consent-night-tile.webp`. Build with `ROUND=2 node sheet.ts` and `ROUND=2 NM=… node inplace.ts`.

- **A2, the pair refined** (it swims level, its crowns are rounded, and the stem hangs and curls with its buds): the rocket is gone at the header's 20px. In its place the first read is two fish, or two slippers, swimming into the word, and with the lights near the crowns they had eyes. With the lights moved back toward the mouths that's better, but it's still the fussiest lockup, and it lost the diagonal energy that made A worth trying. **Drop it.**
- **C2, the bud:** one glass body that has budded (a metaball outline, so the glass has grown rather than overlapped). The mother holds a person's light, a bud an agent's, and the newest bud is still dark, with only its seed. The drop from the stem curls on its way down, and a fishing tentacle trails from the agent's bud. It reads apart from the berries critter: one living thing with necks and walls, not circles on a thread. It holds in the header and the tab. It's the survivor.
- **G, the lowercase g** (a glass bowl on the g's own stem, whose descender is the tentacle): it reads as a g, and beside the word that's the problem. "g githost" doubles, as brand-lead suspected. **Drop it.**

## The G critter, told apart from Google's G (g-apart v1)

*mark-creature, 2026-12-14. The owner: "The g-critter is still the strongest. It's the f-ing Google G that is so ubiquitous that is the problem." So the work is the G critter kept, with its thin glass, inner line, the person's light and the agent's in one body, and its critter character, and made unmistakable from Google's G at a glance. No line is thickened anywhere.*

`g-apart.ts` draws each move from githost's master (`brand/mark/g-critter.ts` at main 2021e70b3: the same centerline, half-width profile, glass, inner line, highlight and lights), changing only what the move names. `g-sheet.ts` builds the boards. githost is unchanged.

**Why it reads as Google's G** (from round 1's mock and brand-lead's look): it's nearly a perfect circle, upright, with a flat bar running into the center, and its warm light sits left and its cool one low, about where Google's yellow-red and blue are. Each move breaks one of those:
1. **hang (posture):** the same drawing, turned 27° on its hanging point, so it hangs from its stem as any hanging thing does, its weight low. The lights fall lower in the bowl with it.
2. **tall (construction):** an upright egg, narrow at the crown and full low, as the critters' flask is (the centerline is 0.78 as wide).
3. **spur (how the bar ends):** no bar into the center. The tail rises up the right side and turns in briefly as a spur, and a fishing tentacle drops from the belly with an agent's bead.
4. **lights (color):** the master's shape, with the cool light high on the left and the warm one low by the bar.
5. **hang + spur** together.

Boards:
- `g1-moves-512.webp`: every move at 512 on the tile, day and night.
- `g2-beside-google-16-48-120.webp`: each beside Google's G at 16, 48 and 120 CSS px, as the day drawing on white, the night drawing on dark, and the night tile on white.
- `g2b-…-1x-enlarged-4x.webp`: 16 and 48 at true 1x, enlarged.
- `g3-consent-night-tile.webp`: the account chooser with our logo as the night tile, as the kit now uploads it.
- `g4-lockup-githost-2x.webp`: lowercase githost, day and night, at a 46px ascender and the header's 20px. It follows the master's lockup rule: the G's body overshoots the baseline and the ascender like the o, and a tentacle hangs below the line like a descender.

**My read:**
- **On the night tile** (the consent screen, the app icon) every version, today's included, is already far from Google's G: a dark tile with a glass creature in it against four flat colors on white. The confusion lives in the **free drawing on white**: the favicon, the lockup, and anywhere the G sits small beside Google's.
- **1, hang, separates it the most for the least change.** Google's G is never tilted; a hung G is a creature, not a logotype. At 48 and 120 it reads as something hanging on the stem, and it's still a G to anyone who looks. Nothing in the drawing changes, only how it hangs, so everything the owner likes is kept exactly. In the lockup it reads as a G leaning into the word, a little like an italic; at 20px that lean is what tells it apart.
- **3, spur, and 5, hang + spur,** separate it further: with no bar into the center there's nothing of Google's construction left, and the dropped tentacle is pure critter. But at 16 and 20 the G drifts toward a C with a curl, and 5 toward a seahorse. They cost the letter the owner chose.
- **2, tall,** helps a little. It's still upright with a bar, and at 16 it reads as the same G, narrower.
- **4, lights,** alone doesn't help: the shape is what's recognized, not the colors. Moving the cool light up the left side also crowds the head, where a light reads as an eye.

**Recommendation: 1, hang.** If the owner wants more separation than hang gives, the next step I'd test is hang with the spur only half as short, which keeps a trace of the bar, so the G stays a G. Then land it through githost's master and `pnpm brand`.

## The G critter as a lowercase g (g-apart v2)

*mark-creature, 2026-12-14. The owner asked what the G critter would be turned 180° into a lowercase g, "Or otherwise tweaked it in that vein?" Hang's landing is held meanwhile; it's on githost branch `proposal/mark-creature/hang`. Each g is the same creature: one glass body with its inner line and highlight, a person's light and an agent's, hung from the thread above its center of mass (as hang now is in the master).*

- **g1, turned over:** the G critter rotated 180°, with its lights moved low.
- **g2, single-story g:** one stroke from the descender's tip, hooking up into the stem, up it to the shoulder, then over the bowl and round it to close on the stem. The person's light is in the bowl and the agent's at the descender's tip.
- **g3, double-story g:** a person's chamber above and an agent's below, in one stroke.
- Round 2's g (a glass bowl with the thread as its descender) taught the problem the lockup shows below.

Boards (`G=1 NM=… node g-sheet.ts <dir>`):
- `gs1-512.webp`: today, hang and the gs at 512 on the tile, day and night.
- `gs2-beside-google-16-48-120.webp` and `gs2b-…-1x-enlarged-4x.webp`: each beside Google's G at 16, 48 and 120, as the day drawing on white, the night drawing on dark, and the night tile.
- `gs3-consent-night-tile.webp`: the consent mock.
- `gs4-lockup-githost-2x.webp`: each beside lowercase githost at a 46px ascender and the header's 20px. A g is set as the word's own g is (x-height down to the descender), not as a capital. The last row has g2 standing in as the word's own g.

**My read, judged at 16 and 20px beside the word first:**
- **g1, turned over, isn't a g.** With the opening low-left and the bar high it reads as ∂, or as a mirrored e, as lead feared. In the lockup it's "∂githost". Drop it.
- **g2, the single-story g, is the best g, and on its own it's the strongest mark against Google of everything drawn so far.** A lowercase g has none of a capital G's construction. As the app icon, the favicon and on the consent screen it's clearly ours and clearly not Google's, and it's still the creature. **But beside the word it doubles.** At 20px "g githost" reads as "ggithost", the same failure as round 2's g. Set as the word's own g, the thin glass is pale beside the 600-weight letters, and the word reads "ithost", the failure the owner saw with the critter as GitHost's G.
- **g3, the double-story g,** reads as an 8 or an ampersand at 16 and 20. Its two chambers carry the story well large, but not small. Drop it.
- **Hang** is still the one that works everywhere: in the lockup it's a G beside "githost" as today's is (which the owner accepts), and beside Google's G it reads as a creature hanging, not as their logo.

**Recommendation: land hang** (it's ready on the branch, hung above its center of mass so it hangs rather than tilting). If the owner loves g2, it can only be the mark where the mark stands alone (the app icon, the favicon, the consent screen, avatars), with the header carrying the word alone and no mark beside it. That's a real option, but it's a different identity system, and it's the owner's call.

**The g's two placements in the lockup** (the owner: a lowercase g is expected to descend, and one sitting on the baseline will probably look weirder still; drawn so it's judged rather than assumed). `gs4-lockup-githost-2x.webp` now shows g2 and g3 both ways, at 46 and 20px, day and night. Descending, the g is set from the x-height down to the word's own descender. On the baseline it's the same height with its foot on the line, so it rises to about the ascender.
- **g2, descending:** "ggithost". It doubles the word's g, as before.
- **g2, on the baseline:** it reads as a **9**: "9githost". A g's bowl over a tail, standing on the line, is a 9. The weirdest of all, as the owner expected.
- **g3, either way:** an 8 or an ampersand at 20px.

**So no g beats hang.** g2 is the strongest mark against Google where the mark stands alone, and the weakest beside the word, whichever way it's set. Hang is landed on githost main (f02a7256f).

## Settled: the hang (the owner, 2026-12-14)

"The hang is the winner." The mark is the G critter turned 27° on its hanging point, hung above its center of mass, on githost main since f02a7256f. The creature readings, the colony and the lowercase gs are closed. The g lost beside the word every way it was set: "ggithost" descending, "9githost" on the baseline, "ithost" as the word's own g. Google's OAuth logo, favicon.ico and the app icons are the night tile.
