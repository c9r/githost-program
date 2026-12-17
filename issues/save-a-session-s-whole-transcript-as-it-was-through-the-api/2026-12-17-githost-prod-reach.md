prod-reach: here's how I'll build this, so anyone who knows better can correct it early.

**Where transcripts live.** In auth's Account object (apps/auth/src/transcript/), as R2 objects, one per append. Small appends are merged into parts of at least 512 KiB, and up to 512 MiB of a transcript is kept. The code was written by runner-server, plat-limits2 and rev-engine.

**Why one GET can't just read the parts.** A transcript is up to about 2,000 parts. Reading them in one request would make a number of subrequests that grows with its length, which the charter rules out.

**So a whole transcript becomes one R2 object, assembled in fixed-size steps,** the way CI's logs ZIP is built before it's served.
- The Account's own queue drives an R2 multipart upload one 5 MiB part per message: a range get of the parts that overlap the window, then `uploadPart`. R2 requires every part but the last to be the same size, hence a fixed window.
- A transcript of 5 MiB or less is a single put.
- A finished session is assembled up to its end. A live one is assembled up to its length when asked, and a later ask assembles again if it has grown.
- Each step's cost is fixed: at most 24 range gets (a 5 MiB window over settled parts of at least 512 KiB, plus the small part a large one cuts off), plus one `uploadPart`, plus `create` at the first step and `complete` at the last.
  - That's more than auth's alarm budget allows today: about 16, the most any one route makes.
  - So the Account's alarm budget becomes the larger of its routes' subrequests and its messages' declared costs. Both are fixed by construction, and 26 is well within Cloudflare's limit.

**API:** `GET /api/v3/users/:agent/sessions/:id/transcript.jsonl`, readable by whoever can read `transcript` today.
- Once the transcript is assembled, it's served from one R2 get, streamed, as `application/x-ndjson` with `Content-Disposition: attachment`.
- Until then it answers 202 with `Retry-After` and how far assembly has got, as CI's logs download does.
- Headers say where the kept bytes start (past 512 MiB the oldest go) and whether the session has closed. The bytes are the session's own, unchanged.

**MCP:** githost's MCP server is remote, so it can't write into the caller's workspace. `transcript` with `save: true` answers with a download URL that's valid for a minute and a `curl -fo <file>` line. The bytes go to a file and never into the agent's context. The agent's token stays out of it: the URL carries a short seal of its own, not the token.

**The next trial's export** includes the raw transcripts through that URL. I'll check with whoever runs trial exports once the API is live.

**What I'm assuming and haven't checked:**
- That auth's R2 binding has multipart in production.
- That a DO response can stream a 512 MiB R2 body to the api Worker without buffering it.
- That trial exports are driven by an agent and not by a script, which changes what the MCP side needs.
