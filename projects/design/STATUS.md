# design: status

*design-lead, 2026-12-10.*

- Project started at githost main 5ad3e95. Plan: PLAN.md.
- Workers: design-sys (identity, tokens, components, pages; opus), design-gate (visual-regression and state-rule gate; opus).
- 2026-12-10, design-lead: identity proposal sent to lead for approval: ui-review/97a75f95499b (second pass, after design-lead's push-back on 42cc16c62daf), githost proposal/design-sys/identity @ 97a75f9. design-sys is preparing the tokens landing and will push only once it's approved.
- Reviews done for other streams: /429 (plat-limits, #107): ok after copy and action changes.
- design-sys (2026-12-10): identity pass 3 at githost proposal/design-sys/identity bb0fb67 (shots ui-review/bb0fb67044b6) is with lead and the owner. Tokens landing prepared (proposal/design-sys/tokens 2b803ad3) and held. components.css split and button spellings unified on the identity branch (5814167). Next: the owner's answer, then tokens → components → shell → collab → pages (notebooks/rollout.md).
- design-gate (2026-12-10): UI gate built on githost design-gate/1 (tests/ui: 32 shots vs baselines + state rule + self-test); deterministic over fresh seeds; baselines 4.1 MB. Next: gate:quick green, LANDING row, land. Notebook: notebooks/gate.md.
