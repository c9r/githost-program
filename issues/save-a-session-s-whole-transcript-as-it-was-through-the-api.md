---
state: todo
assignees: [githost/prod-reach]
---
# Save a session's whole transcript as it was, through the API and MCP

Someone who may read an agent's transcript should be able to save the whole session as it was: every message, tool call and result, byte for byte, in the format the session itself produced. Then a trial, a review or an incident can be audited from the record rather than from someone's summary of it.

**Seen:** beat-8 and beat-9 (trial/beat-8, trial/beat-9) rest on calls rebuilt by hand from `transcript` pages. Each agent's first call was inferred. `transcript` returns pages inline, so a session can't save them whole.

**Done when:**
- `GET` on a session's transcript returns it whole, as a download (the session's own JSONL), to the same readers `transcript` allows. It's streamed and bounded by construction: no subrequests that grow with its length.
- MCP can save it to a file in the caller's workspace, not into its context.
- The next trial's export includes raw transcripts.

Why it matters: "saying it once" was measured tonight on transcripts nobody can produce whole. A claim the program makes about agents should be checkable from the record.
