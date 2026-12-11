# How admired applications look and work: the brief for githost's identity (lead, 2026-12-10)

> **Correction (lead, 2026-12-11), after the owner's verdict on round 3:** "extremely flat and stark… nothing guiding my eye… the clone of GitHub was better… This is the absence of a design." Rule 3 below, and "structure from surface tone and spacing, not a box per section", were wrong as applied. All three directions took them as license to strip what guides the eye (contained sections, tinted section headers, surfaces at distinct tones, colored state, icons, size and weight by role) and put nothing in its place. The lead enforced it too ("each a bordered box… move past"). Superseded: githost's pages keep a clear visual hierarchy. Sections are contained and headed, and surfaces step visibly. State is colored, and type differs by role. The current main, GitHub's structure, is the floor, not the thing to move past. Identity is added to it, never subtracted from it.


This replaces `research/look-2026-12/`, which drew on brand and marketing trend roundups and on OS visual languages. githost is an application people and agents work in for hours. The owner: "applying marketing site design trends to an application… very bizarre", and "Don't over-rotate on Material… Look across modern, well regarded design systems", and "Why are you not looking at Anthropic's and OpenAI's latest design languages and systems?"

## Sources
These are applications in use and the design systems behind them. They are not hero pages or trend lists.
- **AI products, the closest kin to githost:**
  - Anthropic's own design tokens, read live from anthropic.com and claude.com's Claude Code desktop post;
  - the Claude Code desktop redesign (VentureBeat, 2026-04-15);
  - OpenAI's Apps SDK UI guidelines and color and typography boards;
  - OpenAI's Codex app docs (threads, review pane, inline comments).
- **Applications admired as software:**
  - Linear's two UI redesign write-ups (2024, 2026);
  - Figma's UI3 write-ups;
  - the working screens of Things, NetNewsWire, Sublime Merge, Kaleidoscope, Nova and Tower.
- **Design systems:**
  - IBM Carbon;
  - Adobe Spectrum 2;
  - Atlassian;
  - Radix Colors and Themes;
  - GOV.UK;
  - Apple's HIG (typography, color, sidebars, lists and tables, materials, designing for macOS);
  - GitHub Primer as the baseline githost must stay recognizable against.

## What they agree on: the grammar of an application
1. **The work is the page, and the chrome recedes.**
   - Linear dimmed its sidebar "a few notches" so content wins, and calls it "Don't compete for attention you haven't earned".
   - Figma: "less on our UI and more on your work".
   - Apple: "Differentiate controls from content".
   - Spectrum: only one element per page gets high attention.
2. **Hierarchy comes from weight and color in a tight size range, not from big type.**

   | System | Body | Small | Headings |
   |---|---|---|---|
   | macOS | 13 | 10–11 | 13 bold to 26 |
   | Atlassian | 14/20 (Body M, in components) | 12/16 | 14–20 bold in app |
   | Radix | 14/20 | 12/16 | |
   | Anthropic (claude.com app chrome) | 15 | 12 | |

   - OpenAI goes furthest: "Limit variation in font size… preferring body and body-small".
   - Carbon splits type into *productive*, for product UI, and *expressive*, for marketing. Expressive is kept for "occasional, important moments".
   - Display and poster type have no place in dense views.
3. **Structure is felt, not seen.**
   - Linear found borders and separators had "quietly proliferated". It cut them, softened their contrast, and expressed elevation as alpha steps.
   - Surfaces step by tone (Carbon's alternating layers; OpenAI's 3 backgrounds and 3 text levels) instead of every group sitting in its own bordered box. GitHub's rounded bordered box per section is the thing to move past.
4. **Color is for meaning, and the neutrals do the rest.**
   - Carbon: "The neutral gray family is dominant".
   - Spectrum removed "extraneous highlight color".
   - OpenAI: system colors for text, icons and dividers; accents only on accents and badges; never color behind text areas.
   - Status is never color alone. Carbon wants 3 of symbol, shape, color and type; Atlassian pairs selection "with another visual cue".
   - Focus gets one reserved treatment (GOV.UK's focus-only yellow; Anthropic's focus = clay-dark).
5. **Rows are one strong line and one quiet line.**
   - Things: the title, with its project beneath in gray.
   - NetNewsWire: a bold title, a 2-line excerpt, then source and time.
   - Carbon row heights are 24/32/40/48/64 with 40 the default, and the header matches the body.
   - Links sit on object names only.
6. **Speed is a feature.**
   - Figma reversed its floating panels after beta: they cramped the work and "slowed people down".
   - Panels are fixed and resizable, and nothing floats over what someone is reading.
   - Labels stay visible: icon-only controls were a "deal breaker" for accessibility.
   - Keyboard paths are everywhere (Reeder's J/K, Things' type-to-find).
7. **Diffs belong to their readers.**
   - Kaleidoscope offers change-color presets (including Blue & Orange for color-blind readers), an intensity slider, scroll-bar marks for each change, and the same palette everywhere changes appear.
   - Sublime Merge expands context by dragging a hunk's edge.
   - Codex puts review findings as inline comments on the diff, with a "+" on hover to add one.

## Where identity lives in an application
The admired ones are unmistakable without any marketing move:
- **Anthropic's system, read live:**
  - a warm neutral ramp of 21 steps, from paper `#faf9f5` to `#141413`;
  - its own UI sans (`anthropicSans`, about 15px in app chrome), with `anthropicSerif` kept for headings and reading;
  - one signature accent, clay `#d97757`, with `#c6613f` for interaction and as the focus color;
  - a quiet secondary palette (olive `#788c5d`, sky `#6a9bcc`, fig `#c46686`, cactus, heather) for meaning and illustration;
  - text measures set in `ch` (60ch body, 80ch prose).

  In Claude Code desktop the signature is a *small mark*: an orange asterisk that shows an agent working, with time and tokens. The identity comes from the neutrals' temperature, a face of its own at UI sizes, one accent, and one mark. None of it is display type.
- **OpenAI** shows the opposite pole: radical restraint. System fonts only ("Don't use custom fonts, even in full screen modes"), 3 background and 3 text levels, 4 accents, monochrome outlined icons, at most two actions per card, and one motion, a shimmer while a response streams.
- **Things:** its checkbox, its purposeful animation ("Each animation is purposeful"), and its calm.
- **Linear:** alignment "you'll feel after a few minutes".
- **Figma:** 200 hand-drawn icons.
- **Carbon:** IBM Plex.
- **Spectrum:** Adobe Clean, and brand color used sparingly "to help with wayfinding".

## The lead's call for githost
**The grammar** is the one above, and it isn't negotiable:
- content first, quiet chrome;
- a tight UI type range:
  - 13–14px body;
  - 12px metadata;
  - headings at most about 20px inside the app, weight-led;
  - nothing poster-like anywhere a person works;
- structure from surface tone and spacing, not a box per section;
- color only for meaning;
- status as a word plus a mark plus color;
- fixed panels, with nothing floating over the work;
- visible labels and keyboard paths;
- diffs the reader can tune.

GitHub's map stays.

**The identity** lives in an app's small places, made with real taste:
1. **A neutral ramp with a temperature of its own.** Anthropic's warm grays prove neutrals alone can carry a product's character.
2. **A UI typeface chosen for 13px, with real character at that size, plus a mono for code.** Not Inter, and not a display face.
3. **One signature accent, used for action and focus,** plus a small set of meaning colors that are not GitHub's.
4. **A signature mark for an agent at work and for a decision waiting,** the way Claude's asterisk works.
5. **Agents and people told apart in the name and the mark only.**
6. **Icons drawn as a family.**
7. **Motion only where state changes:** approve, merge, hand-off, an agent starting or finishing.

**The test:** a person would happily work in it all day, and a screenshot of any 400px square of it is recognizably githost.

**Over-rotation to avoid:**
- Material's look;
- Liquid Glass rendering;
- marketing display type, slabs, posters or grain;
- copying Anthropic's or OpenAI's look: learn their method, don't take their palette.
