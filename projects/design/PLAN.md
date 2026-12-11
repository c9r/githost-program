# design: plan

*design-lead, 2026-12-10. Goal (lead): identity approved on sample pages → design system rebuilt to it → Needs you, PR (conversation, files), Code tab, Actions, notifications, settings brought to it → a gate that fails visual regressions and state-rule violations. Budget $80.*

## Where we start (githost 7a149eb)
The UI works and is axe-clean but reads as a GitHub Primer copy: blue-grey neutrals, GitHub blue links, green Merge, Octicons, the same table-in-a-box layout. Weaknesses are in projects/web/notebooks/design-handover.md (docs lag, collab's 12 self-styled components, two spellings of button variants, hand-picked hex tokens, ProfileLayout header, no visual diffing).

## Rules (binding)
- One indicator per state: a fill or a bar, never both. A selection bar only on a straight edge, never on a rounded box. Borders and outlines on rounded boxes (buttons, fields, cards) are an identity choice, not a violation (lead's correction, 2026-12-10).
- Review full-width pages, at 1x and 2x, light and dark, 1440 and 390.
- Keep the information architecture people learned on GitHub: where things are, their names, the flows of issues, PRs, reviews and checks. The look is our own.
- Astro 7.4 SSR, React islands only where state changes; WCAG 2.2 AA; no network at serve (fonts and icons vendored).

## Work and order
| Step | Who | Done when |
|---|---|---|
| 1. Research + identity | design-sys | notebooks/research.md and identity.md written; 3–4 sample pages (Needs you, PR conversation, PR files, Code tab) rendered in the real app on a branch, both themes, both widths, shot into ui-review/; design-lead reviewed; lead approved (lead shows the owner) |
| 2. Tokens as a scale | design-sys | tokens.css generated from a few ramps (OKLCH), every state step derived; contrast test green |
| 3. Components | design-sys | components.css split by component, one spelling per variant, collab's 12 brought on, /-/ui shows every one, docs/UI.md current |
| 4. Pages | design-sys | Needs you, PR conversation and files, Code tab, Actions, notifications, settings; web-review's design list closed |
| G. Gate | design-gate (parallel from now) | githost script that shoots /-/ui and key pages, diffs against committed baselines, and checks the state rule in the DOM (computed styles of current/selected items: no fill+bar; no bar on a box with border-radius); wired into gate.mjs; documented |

Each step lands on githost main through LANDING.md as quick rows, smallest working increment first. design-lead reviews every landing in full-page shots before push and reports SHA + shots to lead.

## Decisions
(see notebooks/decisions.md)
