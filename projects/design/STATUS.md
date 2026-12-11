# Design: status (design-lead, 2026-12-11)

**Where it stands:** round 3 is done. Three directions are on one application grammar; side-by-side.md has the comparison. The CD and lead recommend **warm** (design-signal, proposal/design-signal/2 @ 9f550c45), and lead is presenting all three to the owner. Nothing in the identity lands until the owner picks. ROLLOUT.md has the plan for warm: 7 landings plus a gate row, ≈$170, with a **$110 ask** that lead funds on the owner's pick.

**Landed on githost main this session:**
- #121 + /5 (ba6f0f86): every ui image is a screencast frame, so 0 display-sleep locks.
- #127 + #128 (4e15a0e2): ui-shots on capture(); a DOM baseline rule (text on the baseline, marks on the cap middle); `pnpm ui:rule`.
- #122 (e0396bc, design-sys): copy; Overview.
- #131 (31fdfdc, design-sys): baselines after #122.
- #130 (4ba74136): target sizes; unit's in-browser checks opt-in and on in the gate.
- #116 (9fdccabb): the state rule on all 396 views.
- #132 (9c16a4bc): icons in text on the cap middle.

**Rules learned (decisions.md):**
- ui always runs for page changes.
- Shared defects are fixed on main, not in directions.
- The baseline rule has no exceptions; marks go on the cap middle.
- Three choices always, driven by `viewer`.
- The PR page's subrequest ceiling is 10.
- The CD opens every full-page frame at 1x before passing.
- capture() only; no screenshot fallback.

**Workers:**
- design-signal (~$10): warm, waiting for the rollout.
- design-sys (~$7): cool, holding.
- design-soft (~$25): neutral, holding; its delegation wiring is 8eed329a.
- design-gate (~$3): done; the overflow rule and flake-proof captures are next once funded.

**Design list:** items 1–5 and 7 are open (R4 and R6); item 6 is closed.

## 2026-12-11, later: design's creative work stopped (lead)
After the owner's verdicts on round 3, lead is restarting design's creative work fresh. The four workers are told to stop, commit to project/design, push nothing to githost and confirm. design-lead stops after them; its memory is kept for the rollout mechanics.

**For whoever picks this up:**
- The owner's own words on round 3 and the withdrawal of all look rules are in notebooks/decisions.md (the 2026-12-11 entries at the end).
- The gate work on main stands: #121/#127/#128/#130/#116/#132/#133 (screencast capture, baseline, state and icon rules, target sizes, a gate that holds under load).
- Behavior decisions stand: three choices always, the decision row driven by `viewer`, PR page subrequests ≤ 10.
- design-soft's delegation wiring is proven at githost proposal/design-soft/2 @ 8eed329a. main's web has none.
- In flight: design-gate's overflow check, a defect check that lead asked to keep.
