# Crafted: studies

*design-signal, principal on Crafted. 2026-12-10. Every try is set in githost's real content (PR #11 "Match queries without diacritics", its suggestion, the line thread on `src/geocode.ts:6`, Overview rows, the decision) with the vendored OFL fonts. They're rendered by `harness/` (`lib.mjs` holds the components; `boards*.mjs` hold the variants) and shot at 1x. **74 tries on 14 boards.** Each line gives what was tried and the verdict.*

## Point of view

> **People write in ink; agents print in type.**

On githost, you can tell a person's hand from an agent's work the way you tell handwriting from print. A person's name and words are set in a warm serif and signed in their own ink. An agent's name is stamped in mono, its words set in the plain sans, on a verdigris mark. Everything else is the well-made page they share: exact, dense where people read, and made by someone who cared. Copper is the person's hand (your acts, your place), and verdigris is copper's patina, the agents'. The risk named by the CD is nostalgia, so: no paper texture, no beige, no letterpress costume. The craft is in the letterforms, the color and the feel of the controls, not in pastiche.

## Boards and verdicts

### 01 Display face for the PR title: `01-display.webp`
- 01.1 Fraunces 560, opsz 72, SOFT 30: handsome, a little polite. **Base.**
- 01.2 Fraunces 640, SOFT 100, WONK 1: soft ball terminals and leaning shoulders; the most voice that still reads as a title. **Chosen direction.**
- 01.3 Fraunces 400, opsz 144, SOFT 0: high-contrast elegance, but spindly at 34px on dark, and it reads as fashion magazine. **Fail.**
- 01.4 Fraunces 720, opsz 48, tight: '70s photo-lettering swagger, close to 01.2 but heavier; it shouts. **Hold** (for big numerals?).
- 01.5 Newsreader: a newspaper's voice; correct, without warmth. **Fail.**
- 01.6 Literata: bookish; it makes githost an e-reader. **Fail.**
- 01.7 Zalando Sans Expanded: wide and loud, with no hand in it; wraps a short title to two lines. **Fail** (and it's the 2025 fallback, so it's ruled out).
- 01.8 Fraunces at GitHub's 28px: the voice shrinks to "a serif". The title needs size to carry it. **Fail.**

### 02 UI face + mono at 13px (diff + Overview rows): `02-ui-mono.webp`
- 02.1 Zalando Sans + Commit Mono: open, calm and dense; Commit Mono's kerning makes code read evenly. **Chosen.**
- 02.2 Host Grotesk + Commit Mono: fine, slightly more generic. **Fail (close).**
- 02.3 Geologica + Google Sans Code: Google Sans Code is crisp, but the pair reads Google, and that's Expressive's territory. **Fail.**
- 02.4 Funnel Sans + Martian Mono: Martian is too wide at 13px; it truncates. **Fail.**

### 03 Palette, round 1: `03-palette.webp`
- 03.1 umber dark: warm and deep, but brown reads "coffee shop" over a whole page. **Hold.**
- 03.2 umber light / ivory: the beige risk. **Fail** (see worst-3).
- 03.3 oxblood dark, saffron accent: rich but theatrical; red-black sits next to "closed". **Fail.**
- 03.4 linen light: warmer still, nostalgic. **Fail.**
- 03.5 olive dark: drab. **Fail.**
- 03.6 paper light, near-neutral: crisp; the pigments sing on it. **Alive.**
- 03.7 ink dark (cool black, warm accents): clean, a little anonymous. **Hold.**

### 04 Agent and person marks: `04-marks.webp`
- 04.1 agent: verdigris square with a mono initial; person: round, italic serif initial. Two shapes and two typefaces mean two kinds of being. **Chosen.**
- 04.2 outline agent / ring person: lighter, but agents lose their solidity. **Fail.**
- 04.3 notched-corner agent: a "ticket" gimmick. **Fail.**
- 04.4 hex agent: the dev-tool cliché. **Fail.**
- 04.5 stamp (double edge) agent: literally "stamped", but it doubles the visual weight in a list. **Fail (cute).**
- 04.6 control: roman name and a sans initial. The distinction collapses; this proves the italic matters. **Fail.**

### 05 Depth and shape on the decision: `05-depth.webp`
- 05.1–05.6 flat / stock shadow / stock + grain / letterpress inset / lifted edge / radius 10: **all too alike to matter.** Depth that whispers this softly isn't a decision. **Fail as a set;** it led to board 11.

### 06 State headline + suggestion comment: `06-state-comment.webp`
- 06.1 glyph + word: clear, generic. **Hold.**
- 06.2 tinted pill: GitHub's pill. **Fail.**
- 06.3 **"Open" as a serif italic word in state color:** the state reads like a word someone wrote. **Chosen** (with a glyph kept for AA and scanning).
- 06.4 rule: a bar on a text run, which reads as a quote. **Fail.**

### 07 The signature (how a person's name is set): `07-signature.webp`
- 07.1 plain italic + round mark: good. **Base.**
- 07.2 **the name in the person's own ink** (their hue, at text lightness): rhea is green, sam is blue, and each person signs in their own color. **Chosen.**
- 07.3 the name as the only mark (no avatar): it breaks the row grid; the timeline loses its column. **Worst-1.**
- 07.4 a hairline underscore under the name: reads as a link. **Fail.**
- 07.5 bigger signature, WONK: lovely alone, but it jumps the line height in a list. **Fail.**
- 07.6 ring mark + ink name: too delicate at 20px. **Fail.**

### 08 Voices (how a person's and an agent's words are set): `08-voices.webp`
- 08.1 one voice: all prose in the sans. **Control.**
- 08.2 **two voices: a person's words in Fraunces text (opsz 14, 15px), an agent's in the sans.** The point of view becomes the reading experience: you know who's talking before you read the name. **Best-1.**
- 08.3 two voices + a thread rule in who's color: the rules are redundant with the voice. **Fail.**
- 08.4 two voices, light: works in both themes. **Chosen.**

### 09 The PR head as a masthead: `09-masthead.webp`
- 09.1 **44px Fraunces title, "Open" as an italic word, one line of fact:** a page with a headline. **Best-4.**
- 09.2 56px, narrow measure: dramatic, but too much for a tool; long titles take three lines. **Fail.**
- 09.3 ledger margin (number and repo in a left column): editorial, but it costs 140px of width that the diff needs. **Fail.**
- 09.4 44px, light. **Chosen.**

### 10 Pigments, round 2: `10-pigments.webp`
- 10.1 **patina dark: a verdigris-black ground** (oklch .17 .018 195). It's not beige and not blue-gray; it's the agents' material, with copper and people's inks glowing on it. **Best-3.**
- 10.2 aubergine dark: beautiful, but it collides with "merged". **Fail.**
- 10.3 ink dark, cool black: safe. **Fail (generic).**
- 10.4 vivid dark: copper too hot; it starts to read "warning". **Fail.**
- 10.5 bone light: gray and drab. **Fail.**
- 10.6 vivid light on white: copper at .55 .19 is too orange. **Close;** pulled back in the final light.
- 10.7 umber light: beige; "artisanal" pastiche. **Worst-3.**
- 10.8 **paper light, near-white with a breath of warmth:** crisp; the pigments carry the warmth so the ground doesn't have to. **Chosen light.**

### 11 The decision, round 2: `11-decision.webp`
- 11.1 **keycaps (3px bottom edge):** the choices are physical keys you press, with their letter. **Chosen.**
- 11.2 sunk slabs: they read as disabled. **Fail.**
- 11.3 copper top edge: a bar on a rounded box breaks our state rule. **Fail.**
- 11.4 **copper-tinted panel:** "your call" in your color, the person's hand. **Chosen** (tint only, no edge).
- 11.5 italic "Your call", WONK: the heading becomes a voice. **Chosen.**
- 11.6 copper left tabs: three bars read as three selections. **Fail.**

### 12 The diff with a line thread (13px): `12-diff.webp`
- 12.1 wash + gutter tint, flat thread: solid and legible. **Base.**
- 12.2 edge bars + lighter wash: two indicators per line; noise; a generic review tool. **Worst-2.**
- 12.3 gutter only: the quietest, but lines no longer scan as added or removed. **Fail.**
- 12.4 **the thread as a raised note in the margin (indented to the code column), with two voices:** the conversation sits on the code like a note someone pinned there. **Best-2.**
- 12.5 a serif hunk label ("lines 1–5, in forward()"): humane, but it hides the @@ numbers people use. **Fail** (maybe as a secondary label).
- 12.6 13/1.45: cramped with the threads. **Fail;** use 13/1.55.
- Dark washes are too saturated (the red block). **Fix:** lower chroma in the build.

### 13 Overview rows: `13-overview.webp`
- 13.1 17px roman heads: fine, quiet. **Hold.**
- 13.2 26px italic WONK heads: alive, but too loud for a list you scan daily. **Fail.**
- 13.3 **17px italic heads, dense rows (7px):** voice in the heads, density in the rows, and "approved by *you*" in your copper ink. **Best-6.** Bug: "Ask to rebase" wraps; it gets a minimum width.

### 14 Motion: `14-motion.webp`
- 14.1 **Approve: the key sinks 2px on press (80ms), a copper ring draws (160ms), it fills and the word turns to italic "Approved" (320ms).** The ink sets. It's feedback with one moment of delight, on the act that counts; reduced motion shows the end state at once. **Best-5.**

## Pin-up 1 (`pinup1/`)

**Best 6**
1. `best-1-two-voices`: a person's words in Fraunces, an agent's in Zalando Sans. The point of view as reading.
2. `best-2-diff-margin-note`: the line thread as a raised note at the code column, with two voices, in both themes.
3. `best-3-patina-ground`: verdigris-black dark. Not beige, not blue-gray; the agents' material.
4. `best-4-masthead-italic-state`: the 44px Fraunces title, with "Open" written in italic.
5. `best-5-ink-sets`: Approve sinks, the ring draws, the ink sets.
6. `best-6-overview-dense-italic-heads`: italic group heads, dense rows, "approved by *you*" in your ink.

**Worst 3**
1. `worst-1-name-as-mark`: dropping the avatar for the signature breaks the column. Craft can't cost structure.
2. `worst-2-edge-bars`: bars and washes together is two indicators per line, the generic review-tool look.
3. `worst-3-umber-beige`: the "artisanal" ivory. Exactly the nostalgia the CD warned about.

**Carrying forward:** Fraunces (640, SOFT 100, WONK 1 at display; opsz 14 for prose), Zalando Sans, Commit Mono. Patina dark and paper light. Copper for the person's hand, verdigris for agents, each person's own ink, states in earth pigments. Keycap choices on a copper-tinted decision. The italic state word. Threads as margin notes. The ink-sets motion.
