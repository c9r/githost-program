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
