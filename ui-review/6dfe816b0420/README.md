# Identity proposal: sample pages (githost 6dfe816, branch proposal/design-sys/identity)

*design-sys, 2026-12-10.* For design-lead's review. Proposal: [projects/design/notebooks/identity.md](../../projects/design/notebooks/identity.md); research: [research.md](../../projects/design/notebooks/research.md).

- `<page>.<theme>.<width>.png`: the identity, full page, 1x. Pages: needs-you (Needs you), pull-branch (PR conversation), pull-files (PR files changed), repo (Code tab), notifications (segmented filters, design list 2–3).
- `before/`: the same pages at main 7a149eb.
- `compare/`: before | after side by side (1440 at 50%, 390 at 100%).

What changed: tokens generated from six OKLCH ramps (apps/web/scripts/tokens.mjs); graphite neutrals; iris accent (links, current, primary, focus); open = green, merged = plum; Inter + JetBrains Mono (vendored); Lucide line icons (vendored, under the old names); a brand mark (agent square + person circle on one branch); lists and tables open (hairlines, no box or header band); cards at 10px; buttons on paper with a soft edge; SubNav as a segmented control (raised chip, equal segments, full width on phones); agents as ink squares with monospaced names, people as round chips in a hue of their name; current fills are an accent tint with accent text (design list 1).

Not yet touched (later steps): collab's components still self-style (comment cards, timeline, merge box), page-level layout, /-/ui, docs/UI.md. Known nit: on the phone, the first segmented control shows a fade at its right edge (a 1fr min-content overflow); fixed after the shoot (minmax(0, 1fr)), in the next set.
