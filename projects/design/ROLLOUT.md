# Warm rollout plan (design-lead, 2026-12-11)

**Amended after the owner's round-3 verdict:** every landing builds warm onto **main's structure** (contained comments, headed sections, visible regions, stepped surfaces, colored state), never strips it. R1 is held until the new study passes lead and the owner.

Direction: warm (design-signal, proposal/design-signal/2 @ 81154f20; side-by-side.md). Nothing lands until the owner approves. Every landing:
- is a small increment through LANDING (gate:quick with ui, test:api, test:web, battery, axe);
- passes ui:rule with 0 hits;
- comes with full-page shots (light and dark, 1440 and 390) reported to lead with its SHA;
- is reviewed by the CD on **every** full-page frame at 1x before it lands.

## Landings, in order
| # | Landing | Owner | Est. |
|---|---|---|---|
| R1 | **Foundation:** warm tokens from the generator (ramp, verdigris, moss/brick/plum/ochre, AA test), Zalando Sans + Commit Mono vendored, githost's icon family (no-curve cut) replacing the icon set, the shell (header, wordmark, nav, bell mark), and docs/UI.md "Identity" written. All baselines move once, and each move gets reviewed. | design-sys (tokens, docs) + design-signal (icons, shell) | $25 |
| R2 | **Components:** components.css split by component, one spelling per variant, one component per pattern (one file list, one state label, one decision row, one agent and person mark); /-/ui shows every component. | design-sys | $25 |
| R3 | **PR conversation:** the decision row under the tabs, three choices always, driven by `viewer`, with design-soft's delegation wiring (8eed329a) ported in; the state line; the unboxed timeline, checks and merge; reactions on hover. PR page subrequests ≤ 10. | design-soft (wiring) + design-signal | $20 |
| R4 | **Overview + PR Files:** Overview with Lately, slugs and carets, and the checks column (from cool); Files with one changed-file list (design-list 7) and quiet/strong wash settings. | design-signal | $25 |
| R5 | **Code tab + Actions.** | design-signal | $15 |
| R6 | **Notifications + settings:** design-list 1–5 (selected tone, the 390 filters, org tabs scroll cue, ProfileLayout actions slot). | design-sys | $15 |
| R7 | **Collab's 12 self-styled components** brought onto the system. | design-sys | $15 |
| G | **Gate:** the overflow rule (no box overhangs its container; no horizontal page scroll); a column-alignment check (R4); flake-proof captures (each strip taken twice, accepted when the two agree; gate.md round 6); baseline review on each landing. | design-gate | $15 |
| — | CD: reviews, crits, reports | design-lead | $20 |

**Total ≈ $170.** Worker headroom on hand is ≈ $63 (sys 17, signal 12, soft 25, gate 9), plus mine at ≈ $12. **Ask: $110** from lead.

## Retire
design-soft after R3, unless the wiring needs it longer. The others stay to the end.

## Copy and stance
- Overview, not "Needs you".
- Facts, not who-waits-on-whom; offers, not presses.
- American English; the voice lint lands with R1.

## Carried notes for R4 (Overview)
- At 390, a row whose state is short ("required check failing: gate") lays the state beside the agent, so the time drops to its own line, unlike longer rows. Give every row the same 390 order: agent, state, time.
- (lead) Each Overview group is its own table, so the Agent column starts at a different x in each (~693, 597 and 504px at 1440) and columns don't line up down the page. In R4 all groups share one column grid (one table with group rows, or a shared grid-template / subgrid), and ui:rule gains a column-alignment check for it.
