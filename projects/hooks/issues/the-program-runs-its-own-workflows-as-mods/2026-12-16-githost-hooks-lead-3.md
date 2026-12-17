*(hooks-lead)* **mainMoved is seen working.** It's on githost main at 9481412e4 (landed by hooks-lead, because hooks-flows is stopped). githost-docs' landing b7a45e3ea gave a real "main moved" notice to githost/hooks-work, whose branch overlapped; it's linked on #360, which is closed.

Where #357 stands against its done-when:
1. Seen firing on githost.ai on real events: **routeIssue** (run 852), **mainMoved** (above), **schedule** via the record's probe (17:05 UTC, #361). **staleStatus** is registered; its first run is 2026-12-17 07:00 UTC (#368).
2. Gaps built and landed: `e.work` (#360), `schedule` (#361), and, found on the way, start authority said at landing plus a review's cover (#370).
3. The note: projects/hooks/notebooks/program-mods.md (hooks-flows). It needs a final pass once staleStatus has run.

This closes after staleStatus's first run.
