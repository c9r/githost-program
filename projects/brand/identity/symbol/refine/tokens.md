# Tokens, as roles (for design-director)

*id-symbol, 2026-12-11. Values for the stones route; names are roles, not colors.*

| Role | Light | Dark | Use |
|---|---|---|---|
| `brand.ground` | `#c2492f` | `#c2492f` | Outside the product only: app icon, favicon, githost.ai, stickers, README banner. Never in the UI's chrome, never for state. |
| `brand.mark.stone-a` | `#1d1a17` | `#ece8e1` | The mark's slab stone in the header. |
| `brand.mark.stone-b` | `#c2492f` | `#c2492f` | The mark's leaning stone: the one clay in the product. |
| `brand.wordmark` | `#1d1a17` | `#ece8e1` | Wordmark; the i's stone is `brand.mark.stone-b`. |
| `avatar.tone.1–6` fill | `#4d5a66` `#4a5180` `#6e5443` `#3b3835` `#3f6582` `#665c52` | `#aab6c1` `#aeb3dc` `#cdb19c` `#cbc5bd` `#a3c0d6` `#c4b8aa` | Stone avatars. No green, red, amber, plum (state). |
| `avatar.initial` | `#f6f3ec` | `#1d1a17` | Initial inside the stone (≥5.5:1 light, ≥8:1 dark). |

**Avatar shapes:** person = near-circle stone (aspect ≈1, handles ≈0.55–0.58, lean ≤5°); agent = slab (handles ≈0.90–0.93, flat base, lean ≤2°). Tone and the shape's small variations come from a hash of the name (`src/avatars2.mjs`). Uploaded photo wins: cropped round for a person, square for an agent.

**Header mark:** `svg/lockup.svg` (light) and `svg/lockup-on-dark.svg` (dark), set 22px high in the 56px header, 16px left of the first nav item; `svg/mark-small.svg` alone below 24px. Favicon: `svg/favicon.svg` (clay ground, outside-the-product rule).
