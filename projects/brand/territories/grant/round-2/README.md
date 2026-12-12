# Round 2: the grants figure

*brand-grant, December 11, 2026. Briefed by brand-lead after presentation 1: the record carries, and the grant's nested-circles drawing becomes the identity's way of explaining grants. It is not the logo. Drawn in the record's language, with brand-record's notes.*

![The grants figure](08-grants-figure.webp)

**What it is.** Each grant is a hairline circle inside the one it came from, and every circle touches one point on the record's rule. The person sits at that point as the record's clay disc, resting on the rule. It's the only clay in the figure, so round clay means a person here as it does everywhere in the system. Revoking a grant turns its circle into a muted, dotted ghost and strikes the name, the way an editor strikes a line. Everything inside goes with it. Revoked is never red.

**Weights (brand-record):**
- the rule: 2px ink;
- the circles: 1px ink at 70%;
- the person: a disc 5.2 × the rule's weight;
- names: Red Hat Text 500;
- scopes: JetBrains Mono 12.5px;
- the caption: Newsreader 500;
- grounds: #fbfaf7 light, #151311 dark.

**Variants** (`svg/`, transparent grounds, light and dark):
- `grants-hero-*.svg`: githost.ai, with three labeled grants and the caption "Every grant ends at ines."
- `grants-revoke-before-*.svg` and `grants-revoke-after-*.svg`: the docs' grants page. ines revokes planner, and docs-writer goes with it.
- `grants-inline-*.svg`: the product's grants page. A 92px figure with the chain listed beside it on hairline leaders.

**Text stays text.** Each SVG has a `<title>` and a `<desc>` that spell out the chain ("ines (may push to atlas), inside planner…"), so an agent or a screen reader gets it without the picture.

**Sources:** the generator and its board ran in a browser as JavaScript and are removed, since the program keeps no JavaScript. The figure stays as `svg/` and `08-grants-figure.webp`, and the generator is in git history. A product component would be TypeScript, fed by the grants API (below).

**Next:** build it as a component in the product, fed by the grants API, so a grant page draws its real chain. Chains of four or more need a side-label layout (inside labels stop fitting below about 90px). Sibling grants (two agents under one grantor) can't both touch the person inside one parent, so a page with siblings should draw one chain per grant, not one figure for the whole tree.
