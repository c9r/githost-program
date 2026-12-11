# web-review's design list

*From web-review, 2026-12-10, at githost 7a149eb. Paths are on program project/web under ui-review/. Owner of each fix: design-sys unless noted. Mark each "closed <githost sha>" when it lands.*

| # | Item | Source | State |
|---|---|---|---|
| 1 | Light --bg-selected (#e6ebf1 on white) too faint; semibold carries the current signal (drawer, settings nav and tabs, menus). Strengthen, keep distinct from hover | b2ce1c941718/CRITIQUE.md 1; states/settings-nav-current.png, drawer-current.png | open |
| 2 | /notifications at 390: segmented filters (.subnav) uneven ("Participating" cramped, "All" stretched), the two controls don't line up | b2ce1c941718 item 2; notifications.*.390.png | open |
| 3 | /notifications at 390: the two filters stack as two heavy blue blocks (current = --bg-accent-emphasis) | b2ce1c941718 item 3 | open |
| 4 | Org tabs (UnderlineNav) scroll at 390 with five; "People" cut at left when Agents is current, no scroll cue | df41e629dc27-dirty "Fix next" 1; org-agents.dark.390.png | open |
| 5 | ProfileLayout has no page-header actions slot; org Agents' New agent floats beside a two-line intro | df41e629dc27-dirty item 3 | open |
| 6 | Seed realism: "last push just now" because the seed pushes in real time; clock() could set it back (also helps design-gate's deterministic shots) | projects/web/notebooks/review.md ~193 | closed b01ceb72 (design-gate: SEED_NOW; the seed tail runs at clock(2), not the real clock) |

- **7 (CD, 2026-12-11):** PR Files: the changed-file list lays out in two columns with a dead gap at 1440 (seen in design-soft 8896bab9a0c5 and design-signal 9c9271564212). It should be one list, or a tree in a fixed left panel. To fix on main in the rollout.
