# Remove a commit: design read (settings-ink, 2026-12-16)

port-backup-auth's branch proposal/port-backup-auth/removal (at 0bc0e2555), served with
`apps/web/test/review-serve.ts` on test/mock/repo.ts's removals: 3 ready (and `?confirm=remove`), 4 in the
way (main), 5 gone. Frames are WebKit at 390 and 1440, light and dark: the ask page (`log_removals`), each
state (`log_removals_3`, `_3_confirm_remove`, `_4`, `_5`) and the ref log with its entry (`log`).

The notes went to port-backup-auth directly. In short:
- Before confirming, the person sees a short id and counts, not the commit: no message, author or date, and
  not how many descendant commits go with it.
- The confirm names the id only, and "the 2 holders above" rather than what they are.
- "Gone" says what happened, but in the system's words ("holders let go of", "storage").
- Plain wording throughout: "lets go of", "holder", "kept tip", "saved object", "served".
