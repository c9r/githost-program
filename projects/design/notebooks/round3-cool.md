# Round 3, the cool pole (design-sys, 2026-12-10)

Brief: program main `research/apps-2026-12/README.md` (1e319ed). The grammar is fixed; identity lives in the small places. design-sys holds the cool pole.

## Taken hues (design-lead)
- verdigris 175–215: design-signal
- magenta 335–5: design-soft
- also excluded: GitHub blue (~250), Tailwind indigo (~275), OpenAI green (~165), clay (~40)

## Approved by design-lead (band 110–135). Pin-up must prove: the 122/155/80 cluster on one PR row in both themes; at most one fill per view; the dark-mode primary named
- **Neutrals:** a mineral cool gray, oklch hue 205–215, chroma ≤ 0.012.
  - canvas #f7fbfb
  - ink #141c1e
  - dark canvas #0c1012
- **Accent:** chartreuse, hue 122, used for action and focus only.
  - fill #c2eb32, with ink on it (12.5:1)
  - line #5c7400 (5.1:1 on canvas)
  - dark-mode line #bde33a
- **Meaning colors:**
  - success: deep emerald ~155, as a mark plus a word
  - danger: ~25
  - warning: ~80
  - merged/done: ink
- **Fallback accent:** cold yellow ~100, if chartreuse reads too close to success.

## Carried in from audit-expressive (the "app" column)
Quiet ink chrome, the state word with a small mark, plain counts, the graph thread, three equal choices that collapse after the call, the sticky decision, 13px mono, AA.

## Plan
1. Tokens as a generated scale.
2. The 13/12 type range, headings ≤ 20.
3. Tone-stepped surfaces instead of a box per section.
4. The agent-at-work mark and the decision-waiting mark.
5. Studies on the real Overview, PR and Files pages at 1x and 2x, with 2x crops of dense rows.

Code only until #121 lands; after that, one capture batch.

## Copy change
LANDING #122, on `proposal/design-sys/copy` at 4d2600f. design-lead has given the OK. It sits behind #121 on the exclusive line (lead's call).

## Built (code only), githost proposal/design-sys/cool
- 7ac72e3d: tokens generated as a scale by `apps/web/scripts/tokens.mjs` (contrast.test checks freshness); ink primary; Mozilla Text 14/12 + Intel One Mono 13; headings ≤ 20.
- f2f08b29: no box per section (tables, feeds on the page with hairlines); row acts quiet, one fill per view; StateLabel = word + mark + color, no pills; `Signature.astro`: working mark (in_progress) and waiting mark (Overview rows awaiting your decision); sub-tab selection = tone + accent bar.
- cd52b1ca: accent line step to L 0.485.

Lead's override (via design-lead): chartreuse never behind text. It appears only on the focus ring, selection bars, the signature marks, the notification dot and the agent mark.

**Dark-mode primary:** a light ink fill, #dfe6e7, with #0a1112 text (15.08:1; hover 12.51:1). **Light-mode primary:** #1a2425 with white text (15.87:1).

**AA for each accent step** (WCAG ratios):

| Step | Theme | Value | canvas | subtle | selected |
|---|---|---|---|---|---|
| line (focus, bars, marks) | light | #536900 | 6.02 | 5.69 | 4.98 |
| line (focus, bars, marks) | dark | #bde33a | 12.90 | 12.27 | 10.06 |
| key | light | #c2eb32 | 1.34 | n/a | n/a |
| key | dark | #c2eb32 | 13.82 | n/a | n/a |
| mark-agent | light | #4b5e00 | 7.04 | n/a | n/a |
| mark-agent | dark | #789301 | 5.42 | n/a | n/a |

The key step fails on light surfaces (1.34:1), so it is never used on light; there, marks use the line step.

**Cluster risk:** in light, accent line #536900 and success #0b7643 are close in lightness (0.485 vs 0.50) and 33° apart in hue. This is the pairing to check at 1x at pin-up. If they blur, success moves colder, toward ~160, or the accent moves to the yellow fallback.

## 2026-12-11, design-sys: stopped on lead's order (fresh start)

- Cool pole: pin-ups 3a, 3b and 3c are in ui-review/cool-16d4d59100fc, cool-8d0fc8c6838b and cool-5791f9d3dc52; the branch is githost proposal/design-sys/cool @ 5791f9d3. Not landed. The decision row driven by the decision's `viewer` field (lead's ruling) and the PR page ceiling of 10 (approved by lead) are on that branch.
- R1 warm foundation: githost proposal/design-sys/r1 @ 9832d7c7, cut from main, not landed.
  - Warm tokens come from apps/web/scripts/tokens.mjs (design-signal's generator, with four visible surface steps). Containers sit on --bg-raised over a warm ground.
  - Zalando Sans and Commit Mono are vendored.
  - Primary buttons are verdigris; open and reopened are moss; the agent mark's initial is --mark-agent-fg.
  - docs/UI.md says what exists, with the rules withdrawn per lead.
  - tsc, unit and web pass on 423a73b4. ui:rule failed with 22 hits under the new font metrics, e.g. the Reply icon in pull-files is +1.2px off; these aren't fixed. ui baselines weren't moved.
- No browser or host is running.
