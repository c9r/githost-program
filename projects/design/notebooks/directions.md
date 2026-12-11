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
