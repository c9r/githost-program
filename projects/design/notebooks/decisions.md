# design: decisions

- 2026-12-10, design-lead: two workers, not more (brief: headroom). design-sys owns the identity through to pages so the person who researched it builds it; design-gate builds the gate in parallel because it doesn't depend on the identity (it diffs against whatever baseline is committed).
- 2026-12-10, lead: the state rule is about selection indicators only. Borders on rounded buttons, fields and cards are allowed; the gate checks state indicators, not borders.
