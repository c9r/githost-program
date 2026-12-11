# Expressive: studies

*design-sys, principal on Expressive. 2026-12-10. Every try is set in githost's real content: the PR head, the decision, a diff with a line comment, Overview rows, the state chips, and agent and person marks. They're rendered by `harness/harness.mjs` with the vendored fonts, shot at 1x unless noted. 63 tries across 8 boards. Each line below gives what was tried and the verdict.*

## Point of view

> **Quiet until it's your call.**

githost is calm, exact and dense wherever people read: the diff, the lists, the timeline. The one act a person owns on a page (approve, merge, hand off) is the loudest thing there, in the only lime on the page, the only big shape, and the only thing that springs. Emphasis is earned by the decision, never spent on chrome. This is M3 Expressive's finding (key actions are found 4× faster when they're emphasized) turned into a rule githost keeps everywhere, rather than M3's look.

## Boards and verdicts

### 01 Display type: `01-display-type.webp` (headings region)
- 01a Science Gothic wdth 100 / 700: a strong voice, but titles run long and would wrap hard at 390. **Close.**
- 01b wdth 75 / 700: keeps the voice and saves about 15% width. **Alive.**
- 01c wdth 60 / 800: condensed, confident, signage-like; the best at both widths. **Pin-up.**
- 01d wdth 125 / 600: wide and calm, but tips into sci-fi. **Fail.**
- 01e CTRS 100 (the contrast axis): a stencil effect; illegible at 18px. **Worst.**
- 01f TikTok Sans wdth 125 / 800: confident, but plainer; reads "brand campaign". **Fallback.**
- 01g TikTok Sans as one family: competent and generic; the voice disappears. **Fail.**
- 01h Mozilla Headline condensed: pleasant and quiet; not enough voice for the act. **Fail.**

### 02 Key hue (whole tonal systems generated from one hue): `02-key-hue.webp`
- 02a / 02b lime h125: distinct in both themes. It collides with no state, and it isn't GitHub's green or anyone's brand blue. In dark it glows. **Chosen.**
- 02c / 02d marigold: warm and friendly, but it reads as "pending / warning" (the attention state). **Fail: semantics.**
- 02e coral: collides with changes requested and closed. **Fail.**
- 02f hot pink: bold, but next to danger it reads as alarm, and it turns playful. **Fail.**
- 02g aqua: fresh, but it sits on Crafted's verdigris. **Fail: convergence.**
- 02h cobalt: the slop control. The page instantly reads "SaaS template". **Worst (it proves the point).**

### 03 Shape: `03-shape-in-context.webp` (2x), `03b-agent-marks.webp` (marks at 36px, light and dark)
- Rounded square (round 1): reads as "app icon"; no meaning. **Fail.**
- cookie4: too close to a squircle; invisible at 20px. **Fail.**
- **cookie6 (soft gear):** a made, mechanical thing; it reads "machine" next to people's circles at every size. Its amplitude was raised to 0.10 for 20px. **Chosen.**
- flower8: reads as a "verified" badge, the wrong connotation. **Fail.**
- hex: a nut or bolt, but the dev-tool cliché. **Fail.**
- squircle: indistinct. pill: meaningless. **Fail.**
- 03g squarer controls (r12) with the selected choice rounder (r24): shape says "selected". Interesting, but it fights the pill buttons. **Hold.**
- 03h asymmetric containers: no meaning here. **Fail.**

### 04 Containment and where the act lives: `04-containment.webp`
- 04a tonal containers, no lines: cohesive, but the decision doesn't stand out. **Base.**
- 04b white cards with a border and shadow on a tinted page: the slop card. **Worst.**
- 04c the decision in ink: elegant, but ink is the agents' color, so the act would read "machine". **Fail: semantics.**
- 04d the decision in full lime, choices as ink tiles: the act is unmistakable. **Alive.**
- 04e flat page, square rows: exact, a little dead. Keep it for the diff only.
- 04f dark with a lime container: the most striking frame in the set. **Alive.**

### 05 Motion (frame strips, sampled on the real curves): `05-motion.webp`
- 05a M3 expressive fast spatial (0.42, 1.67, 0.21, 0.90), pill to r10 on press: it answers your finger; overshoot gives life without bounce. **Chosen for press.**
- 05b scale 0.96 ease-out: the stock move. **Fail.**
- 05c squash: cartoon. **Fail.**
- 05d Approve to Approved, the label swapping mid-morph (default spatial, 500ms): the commit feels done. **Chosen for commit** (cross-document view transition on the post-back).
- 05e state chip Open to Approved, shape and color together: **Chosen.**

### 06 Emphasis and a git-born glyph family: `06-emphasis-and-glyphs.webp`
- 06a state glyphs in the commit-dot language: ring = open, half-filled = changes requested, dot = ready/approved, two joined dots = merged, square = closed. githost's own shape vocabulary, from git's graph. **Pin-up.**
- 06b the state headline at 44px as the hero: strong, but it spends emphasis on a fact, not on the act. **Hold** (maybe for merged and closed).
- 06c lime only on the decision; every other act ink: the POV in one move. **Alive.**
- **06d = 06c + a lime decision container:** quiet everywhere, unmistakable at your call. **Best.**
- 06e display numerals (counts at 28px Science Gothic, no pill): detail with character. **Alive.**
- 06f state as a lime capsule: spends lime on a fact, which dilutes the rule. **Fail.**
- 06g a pure neutral page: the faint lime tint (h125, c.012) is warmer and ties the system together. **Keep the tint.**
- 06h 06d in dark: striking. Bug: names inside the container must take on-key. **Pin-up (with the fix).**

### 07 Bolder moves (away from M3): `07-bolder-moves.webp`
- 07a the decision as a ticket with notches: a gimmick; the notches read as rendering errors. **Fail.**
- 07b uppercase condensed heads (groups, state, decision) in Science Gothic wdth 58, tracked: signage. M3 never does this, so it's ours. Codes must stay lowercase. **Pin-up.**
- 07c a container corner that "points" at the diff: no one would read it. **Fail.**
- 07d lime bar on the decision's leading edge: breaks our own state rule (a bar on a rounded box) and is the left-border-card cliché. **Worst.**
- 07e huge numerals (counts at 44px, the PR number as a faded display figure): the page gets a rhythm. **Pin-up (with 07b).**
- 07f an ink header band: heavy, a generic hero band, and ink means agents. **Fail.**

## Pin-up 1

**Best 6** (`pinup1/`):
1. **06d:** the decision as the one lime mass; every other act ink. The point of view itself.
2. **01c:** Science Gothic condensed (wdth 60 / 800) for titles, state and the decision; Mozilla Text for reading; Intel One Mono for code.
3. **03b cookie6:** agents are soft gears, people are colored circles; legible by shape alone, in both themes.
4. **06a:** the commit-dot state glyphs (ring, half, dot, joined dots, square), triple-coded with word and hue.
5. **07b + 07e:** uppercase condensed signage heads and display numerals; the page's rhythm, and the furthest from M3.
6. **06h:** the same page in dark (near-black with a lime tint); the decision glows.

Motion goes forward with them: 05a press, 05d commit, 05e chip morph.

**Worst 3:**
1. **07d:** a lime bar on a rounded card. It breaks our own rule and is a cliché.
2. **04b:** white bordered cards with shadows on a tinted page. Exactly the slop card the client named.
3. **01e:** Science Gothic's contrast axis at 100. A stencil effect: novelty that costs legibility.

## Round 2: answering the CD's crit (crits.md f6dcd85), 38 more tries

All of these start from the forward baseline (`harness/fwd.mjs`): pin-up 1's keepers plus four fixes. Ink is for the act only. Sidebar Merge is tonal. States are commit-dot glyphs with words, not black pills. Names inside the mass take on-key (crit 6).

### 08 The decision's form, and equal choices: `08-decision-form.webp` (crits 1, 2, 3)
- The hints are parallel and say what the act does: "Records your approval of a41c9e2" · "Sends your notes to builder-7" · "Hands the call to builder-7".
- 08a **At rest:** the three tiles are equal (same tint, same weight), and the button reads "Choose one". 08b **Chosen:** the tile turns to paper with a 2px ink ring, and the button names the act. **Kept (crits 1, 2).**
- 08c a straight band bleeding to the page edge: not a card, but lopsided. **Fail.**
- 08d grows from a tab ("YOUR CALL ON…" is the tab): alive, but it reads as a folder. **Hold.**
- 08e one chamfered corner, and **08f an engraved plate with four chamfers and 3px controls:** unmistakably not a card. It's Science Gothic's own lineage (Bank Gothic was made for engraved plates and signs), and it stays calm. **Chosen: the plate (crit 3).** The chamfer belongs only to the act, like the lime.
- 08g / 08h dark: the plate holds. Bug found and fixed: Cancel's text inside the plate takes on-key.

### 09 People (crit 4): `09-people.webp` (36px, light and dark)
- Pastel circle with a letter: the default (the CD's point). **Fail.**
- Deep disc with condensed initials: signage, alive, but still the family of default avatars. **Hold.**
- Ring with initials: elegant, but too dim in dark. **Fail.** Split two-tone: busy, and the clip-path showed a bug. **Fail.** Ink disc: collides with the agents' ink. **Fail.** Crescent: busy. **Fail.**
- **The sun:** a deep core in a pale halo, in the person's hue, no letters. People are suns, agents are gears. It's warm, alive, and from the same commit-dot family as the state glyphs. The name always sits beside it in githost, so there's nothing to decode. **Chosen.**

### 10 Prove the lime (crit 7): `10-prove-the-lime.webp`
- 10a neon chartreuse on cream: confirmed as the 2024–25 cliché. **Fail.**
- 10b citron reads as a highlighter. 10c pea is quiet and leans Android-green. 10d cadmium lemon reads as warning yellow (the attention state). 10f absinthe is dull. **Fail.**
- **10e: the fluorescent yellow-green of road and school signs, oklch(0.88 0.19 118), on a cool white (#f8f9f8), not cream.** This is why it's ours and not a trend: it's the color signage uses to say *look here, act here*, so it means exactly "your call". It belongs to the same signage family as Science Gothic and the plate. In dark (10g) it's a sodium-lit sign. **Chosen.**

### 11 Long titles (crit 8): `11-long-titles-1440.webp`, `11-long-titles-390.webp`
- A 100-character title in Science Gothic reads as jersey lettering at 1440 and overflows at 390 (11e). The CD was right.
- **Titles move to Mozilla Text 700, −0.02em** (11d at 1440, 11h at 390). Science Gothic stays signage: group heads, the state line, the decision's title and numerals. **Chosen.**
- Found for the build: at 390 the state line has to stack under the title, not sit beside its facts.

### 12 Together: `12-together.webp` (light and dark, chosen and at rest), `12-together-detail-2x.webp`
- Hi-vis plate decision; suns and gears; glyph states; signage heads and numerals; Mozilla Text titles; ink only on the act; a cool white page and a near-black dark (#101211).
- The 2x detail checks the edges: crisp chamfers, a 2px ring on the chosen tile, and the gear and sun side by side at 20px.
- The on-key text on the hi-vis lime is oklch(0.2 0.05 118) on oklch(0.88 0.19 118), well above 7:1. The hints are 80% of it; the build's contrast test will hold them to AA in both themes.

### 13 The thread's own form (design-signal's crit 2): `13-thread.webp`
- 13a control, the gray rounded bubble: a chat app's default. **Fail.**
- **13b the graph thread:** no bubble. The turns hang on a 2px rule that drops from the line they're about, and each speaker's sun or gear sits on the rule like a commit on a branch. It's git's form, quieter than a bubble, and it says who by shape. **Chosen.**
- 13c turns shaped by kind (people round and warm, agents square and cool): still chat bubbles. **Fail.** 13d 13b plus a tint on people's turns: noise. **Fail.** 13e dashed margin notes: reads as unfinished. **Fail.**

From design-signal's crit 4 (the tile *is* the choice): Approve and Let-decide can commit on the tile itself, with undo. Send feedback still opens its note. The build shows both, and the CD picks.

**Pin-up 1b:** 12a, 12c, 12-detail. Every crit point (1–8) has its study above.

## What I'd change before building
- Lime appears only on: the decision container (or the primary action when there's no decision), Merge in the Ready group (ink otherwise), and focus rings. Nothing else.
- Agents: an ink gear in light, an inverse gear in dark, never lime.
- Check the 13px diff at 2x in both themes against round 1's density: the line height stays 20px, and the gutters are tinted, not ruled.

## Round 3, after lead's review of pin-up 1 (design-lead's go, 2026-12-10)

### 14 An agent mark of my own (lead: "the gear at 12px reads as a settings icon"): `14-agent-marks-light.webp`, `14-agent-marks-dark.webp`
Each mark shares the sun's anatomy (a deep core in a pale field, in the identity's hue), so people and agents are one family, told apart by how they're built. Each is shown at 12, 16, 20 and 32px, in a sentence at 12, 16 and 20px, and in a crowd of four agents and two people.
- A **square lamp** (a square core in a square field) reads as a stop button or a checkbox. **Fail.**
- **B framed sun** (a round core in a square field): a light someone made. It reads at 12px, sits beside a sun without fighting it, and resembles no icon. **Chosen.**
- C **cursor** (a block cursor in a square field): clever ("it writes"), but at 12px it's a pause glyph. **Fail.**
- D **half lamp** (the core fills the lower half): a battery or a level. It's distinctive, but it means the wrong thing. **Fail.**
- E **diamond**: a sun turned 45° reads as a "spark" or AI badge. **Fail** (slop).
- F **two cores**: a robot face, the cliché we left. **Fail.**
- G **pixel sun**: charming at 32px, mush at 12px. **Fail.**
- H **slot**: a minus sign. **Fail.**
- I gear (pin-up 1), for comparison: lead was right; at 12px it's a settings cog.
Hues skip the lime band (90–140°) in the build, so no identity is ever the act's color.

### The build: pin-up 2
`ui-review/43e8a0d736f7/README.md` (program repo): githost proposal/design-sys/expressive @ 43e8a0d736f7. The README answers lead's four pushes (plate contrast, type sizes, proportion, agent mark) point by point.
