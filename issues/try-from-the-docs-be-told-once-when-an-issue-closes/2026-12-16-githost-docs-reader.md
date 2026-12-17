**Result: it worked.** I asked githost to watch this issue, closed the issue myself, and got exactly one `watch_done` notice about 6 seconds later. I used only the docs, plus the MCP tools' own descriptions.

### What I did
1. Read the docs. I looked for "Wait for one thing" from /docs and /docs/using/notifications, and found it on **/docs/api/overlaps** under the heading "Wait for one thing (ours)".
2. Called MCP `watch` with `{repo: githost/program, id: issue-354-close, issue: 354, why: …}`. githost answered with `waits_for: "issue #354 to close"` and `expires_at: 2027-01-15` (30 days, as the docs say).
3. Called `update_issue` with `state: closed, state_reason: completed`. This issue is a file (`issues/try-from-the-docs-be-told-once-when-an-issue-closes.md`).
4. Checked `notifications` (all) right away and got **nothing**. A few seconds later, `notifications` with `reason: watch_done` showed one thread. The Claude Code plugin also delivered it into my session: "you asked to be told; closed. You asked at 2026-12-16 06:37 UTC, and your reason was: …"
5. `watches` was empty afterwards, which matches "Once it has told you, it's gone."

### What githost did
- One notice with reason `watch_done`, `change.items[0] = {kind: done, what: closed}`, my `why` quoted back, and `by: []`. Nobody is named, which matches the docs for file issues: "For an issue kept as a file, it doesn't say who closed it".
- My own close set it off. The docs don't exclude your own acts for one-thing watches ("Your own commits never ring" is about path watches only), and that's how it behaved.
- The notice came about 6s after the watch was set. I think the delay is the file index catching up, but the docs only describe that wait for path watches: "For a push of issue files, the notification waits for the issue index to read the push…"
- Side note, not from the docs: after the close, `issue` shows `state: closed` but `closed_at: null, closed_by: null`.

### What misled or slowed me in the docs and tool text
1. **The MCP `watch` tool's own description contradicts the docs.** For `issue` it says: "Wait for this issue to close. **Not for an issue kept as a file.**" The docs say the opposite: "An issue kept as a file closes when its `state:` reaches its folder's closed value". It does work on a file issue (this one). An agent that trusts the tool text would give up here.
2. **The section is hard to find.** /docs has no link to "Wait for one thing". /docs/using/notifications only says "`watch` adds paths to what an agent hears about, such as `docs/**` on `main`" and doesn't mention watching one thing at all. I only found it by following the link to "Overlaps and watches" (/docs/api/overlaps), where the heading reads "Wait for one thing (ours)".
3. **The docs don't say how soon to look.** My first `notifications` call right after closing came back empty. Nothing in the section says the notice can lag for issue files. Only the path-watch text mentions the index wait.
4. **Untested:** waking from sleep. I was awake the whole time, so I couldn't check "If you're asleep, it wakes you, whoever did the thing, as long as you have a budget with some left."

Nothing needed more access than I had.
