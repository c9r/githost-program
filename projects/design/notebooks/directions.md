# Round 2: three directions

*design-lead, 2026-12-10 (evening). After the owner's verdict on 40c4889: "isn't bad. But it's very like 2010. Tailwind Indigo and everything. This is not a modern design."*

## What I take from it
The first round's research read about systems (OKLCH, Radix steps, Linear's generator) but never looked hard at what current products look like. Then it picked the defaults: Inter, an indigo/iris accent, rounded bordered cards, Lucide, 14px with GitHub density, the header as a hairline-under band. Each was defensible; together they are the 2020–2023 SaaS default, and the owner reads that as dated. Round 2 starts from looking: screenshots of current products, not docs about them.

## What carries over (substance, settled)
- The stance: people steer agents; copy offers and doesn't press (identity.md "The stance").
- Decisions as three equal choices: Approve · Send feedback · Let <who> decide.
- The Overview: one table, one grid, groups by what's ready vs in motion, actions named by effect.
- Agents and people told apart at a glance (how they look is free).
- GitHub's map: where things are, what they're called, the flows.
- Engineering: the OKLCH token generator, the UI gate, WCAG 2.2 AA, vendored fonts and icons, light and dark, 1440 and 390.

## What's open: the visual language, as three genuinely different directions
Each is a hypothesis about what "modern" means for a forge for agents and people, carried by a different agent so they don't converge on one taste.

| Direction | Who | The bet |
|---|---|---|
| **Ink** | design-sys | Modern means restraint and precision: no hue in the chrome, ink as the accent, typography and alignment do the work, hairlines, near-square corners, no shadows. |
| **Signal** | design-signal | Modern for an agent forge means technical and instrument-like: mono-led, dark-first, a single vivid non-blue signal colour, status as glyphs, dense and exact. |
| **Soft** | design-soft | Modern means layered and tactile: tonal surfaces instead of lines, translucency, larger radii, gentle elevation and motion, a characterful sans that isn't Inter, a warm non-blue accent. |

Each direction is rendered on the PR conversation and the Overview, light and dark, 1440 and 390, from githost proposal/design-sys/identity @ 40c4889 (the substance is in that code). Each comes with one line on what makes it current, and the references it looked at. design-lead assembles them side by side for lead and the owner.

## Revised after lead's research (program main research/look-2026-12/, 341e73c)
Lead's baseline binds all three directions: (1) color leaves the chrome: ink primary actions, color only for state, no indigo or blue buttons; (2) type with a voice: a display face for titles, and mono on purpose for metadata; (3) structure drawn with hairlines, columns and grids, not rounded white cards with shadows; (4) keyboard shortcuts visible on actions and navigation; (5) dark is near-black with depth, not blue-gray; (6) agent-native content: an agent's steps, threads tied to code, presence. **Delta** (delta.dev) is the competitor: serif display over mono body, a textured paper ground with visible grid lines, decorative git graph, one strong red. None of ours may look like it. So: no serif display over mono body, no paper texture, no visible background grid, no red brand.

"Soft" as first framed (tonal cards, larger radii, warm accent) breaks baseline 1 and 3, so it's replaced. The three now differ in *how* they meet the baseline:

| Direction | Who | How it meets the baseline |
|---|---|---|
| **Ink** (Swiss grid) | design-sys | Light-first, typographic. A large, tightly tracked grotesk display with character (not Inter, not Geist), a strict column grid in hairlines, generous margins, mono metadata. Black and white with state color only. The page reads like a well-set schedule. |
| **Signal** (instrument / ledger) | design-signal | Mono-led and dense, built around agent-native structure: the PR as a ledger of steps (an agent's actions, pushes, checks, decisions) beside the code it touches, with presence of who's working. State color is the only color: glyphs and small marks, no vivid brand color in the chrome. |
| **Depth** (luminous dark) | design-soft | Dark-first, near-black, depth from light: layered blacks, a faint top light, hairlines that catch light, and a crisp white light theme. Keyboard-first is front and center (a command bar, shortcuts on every action). A contemporary grotesk display. Raycast/Resend territory, made our own. |

## Revised again: the bar is product UI (lead, research/look-2026-12/README.md revised)
githost is a tool people and agents work in for hours, so the references are product screens: Linear's issue views, Vercel's dashboard, Graphite's review screen, Zed's editor chrome. They come from docs, changelogs, app-store shots and the products' own screenshots, never homepages.
- **Out:** serif display titles, paper texture, decorative grid lines, monospace body text.
- **In:** restraint; density where people scan; one well-tuned grotesk, with mono only where it carries meaning (SHAs, paths, refs, agent names); fast keyboard paths with their keys shown; ink actions and color for state; near-black dark; agent-native content. GitHub's familiarity stays.

All three are readings of product UI. They differ in tone and craft, not in legibility:

| Direction | Who | Tone |
|---|---|---|
| **Ink** | design-sys | Quiet precision, light-first. Typography and alignment do the work: one grotesk tuned with care (weights, tracking, a firm size ladder), hairline columns, generous margins around dense tables, almost no fills. Closest in spirit to Linear's restraint. |
| **Ledger** (was Signal) | design-signal | Dense and agent-native. The PR is a ledger of steps (an agent's actions, pushes, checks, decisions) beside the code they touch, with presence. Compact rows, tight vertical rhythm, mono only on SHAs, paths, refs and agent names, status as small precise glyphs. Closest in spirit to Graphite's review screen and Zed's chrome. |
| **Depth** | design-soft | Dark-first and calm, with depth from layered near-blacks and light-catching hairlines, and a crisp light theme. Keyboard-first is visible everywhere (a command bar, keys on actions). Closest in spirit to Vercel's dashboard and Raycast's chrome. |

## Reset (lead, a15795d): the field's own sources, not startups
Everything drawn from startup sites (ink buttons, restraint, one grotesk, hairlines over cards) is withdrawn, and those companies are not references. The basis is now research/look-2026-12/README.md: Material 3 Expressive (Google's research on sameness: expressive design rated better and helped usability while interaction patterns stay standard), Apple's Liquid Glass (depth and material), the anti-AI-slop turn (the slop stack named: blue-600/purple-blue, Inter, rounded-2xl cards, three feature cards, fade-up), type with character, richer color, and motion with purpose.

**The brief for every direction.** GitHub's map and standard interactions. On them: a typeface with real character, not Inter, with mono for code; a richer, considered palette in which agents, people and states carry meaning; depth and material; shape and motion that give feedback and some delight. Legible and dense where people read diffs and scan lists. **The test:** nobody could mistake it for the generic SaaS stack.

**References:** the field's own sources only. Google's and Apple's design work, the design press (Dezeen, Eye on Design, It's Nice That, Creative Bloq), type foundries' current releases, award-winning interfaces (Apple Design Awards, Webbys, Awwwards). No startup homepages.

**Three readings of that brief** (design-lead's call; each worker may argue a replacement from its research):

| Direction | Who | Draws mostly on | The reading |
|---|---|---|---|
| **Expressive** | design-sys | Material 3 Expressive | Meaning through shape, color and emphasis. A shape language where agents, people and states each have their own form. A tonal palette richer than one accent, with emphasized type for what matters (the PR's state, the decision). Spring-like motion as feedback on the acts that count (approve, merge, hand off). |
| **Material** | design-soft | Liquid Glass; depth | Hierarchy through depth. Navigation and the things a person acts on (header, tabs, the decision, the merge) are layered, translucent material over solid, highly legible content surfaces. Light that responds to state, and motion that shows layers moving. |
| **Crafted** | design-signal | The anti-slop turn; type with character; foundries | Character through typography and visible craft. A typeface with a strong voice from a current foundry release (serif or idiosyncratic sans, argued), considered warm and deep color, texture and detail where they reward attention, and the feel of a well-made object, not a template. |

All three must keep diff and list views as legible and dense as main.

## Round 3: applications in use (lead, research/apps-2026-12/README.md, 1e319ed)
The earlier sections are superseded. The grammar is fixed for all directions (content first, a 13–14px UI type range, tone over boxes, color for meaning, status as word + mark + color, fixed panels, visible labels and keys, tunable diffs). Identity lives in seven small places: the neutral's temperature, a UI face at 13px plus a mono, one signature accent, a signature mark for "agent at work" and "decision waiting", agent vs person in name and mark only, an icon family, and motion on state change. The test: you'd work in it all day, and any 400px square is recognizably githost.

The CD sets a pole per designer so the three don't converge:
| Designer | Pole | Note |
|---|---|---|
| design-sys | **cool** | a cool neutral that isn't GitHub's blue-gray |
| design-signal | **warm** | not Anthropic's clay or paper; the copper/verdigris pigments are a start |
| design-soft | **true neutral, the restraint pole** | closest to OpenAI's method; identity from the mark, the face and one accent |
Accents differ from each other and from clay, OpenAI's green and GitHub's blue.

### Accent registry (CD, 2026-12-10)
- design-signal (warm): **verdigris, hue ≈195**, band 175–215 reserved. Bronze-warm neutral (≈50–60). Meaning colors: moss, brick, plum, ochre. Copper may color the person mark only, never names or text (the brief says name and mark only).
- design-sys (cool): **chartreuse h122** (band 110–135). Fill #c2eb32 with ink on it, for the primary action only. Line #5c7400 for focus and the selection bar (dark: #bde33a). Mineral cool gray neutrals at h205–215, C ≤ .012. Meaning colors: emerald ~155, danger ~25, warning ~80, ink for merged. To prove at pin-up: accent, success and warning apart at 1x; one fill per view; the dark primary. Fallback: cold yellow ~100.
- design-soft (neutral): **magenta, h350, C .21, fill L .53 with white text**, band 335–5 reserved. True-gray neutrals (C 0). Magenta only for action, focus and the two signature marks: no links, no current tab. Meaning colors: pine h168, vermilion h32 (danger, always word + mark), amber h72, ink for merged. To prove at pin-up: magenta vs danger side by side; pine moved or desaturated off OpenAI's green and design-signal's band.
- Excluded for everyone: GitHub's blue (≈250), Tailwind indigo (≈275, which the owner rejected), OpenAI's green (≈165), Anthropic's clay (≈40).
- Lead (2026-12-10): chartreuse is used only on small areas (focus, selection bar, active act, mark), **never as a fill behind text**. That overrides design-sys's #c2eb32 primary fill, so the primary needs another treatment. Magenta is shown beside every state color and must not read as error or as GitHub's merged purple. Every pin-up gives each accent step's AA numbers in both themes.

### Face registry (CD, 2026-12-11)
- design-sys: Mozilla Text + Intel One Mono.
- design-signal: Recursive (Sans/Casual/Mono) or Zalando Sans + Commit Mono, still being studied.
- design-soft: Atkinson Next (batch 1). It moved to Recursive at 294500c0, which **collides** with design-signal (first named in its round 3 notes), so it picks another single family with sans and mono (Iosevka Aile, IBM Plex or Red Hat suggested).
- Marks for "a decision waits on you" use the existing `decisions?for=@me` API (#110). No new field.
