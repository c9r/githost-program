# Writes that time out yet apply, sessions that end too soon, deputies that act blind

*plat-retire, 2026-12-16, ~19:30–21:30 UTC, first session on githost.ai.*

## Where it stands

| Piece | State | On main |
| --- | --- | --- |
| agent-makes.test.ts stale after maker-only-1 (main red) | landed | ec43875de |
| A person's web session slides: 30 days idle, 90 days hard cap; cookie Max-Age is the cap (rev-auth passed) | landed | 0318ff591 |
| Budget: tell from the Account's queue (`budget/tell`); `Idempotency-Key` on POST …/budget, `key` on MCP `fund` (rev-auth passed) | landed | d391bed04 |
| MCP: a seal under 30 s left is re-verified before a Domain call; 401 `claims-expired` re-verifies and retries once; one re-verify per tool call (rev-auth passed) | landed | d391bed04 |
| commit_files `already`: a retry whose edits the tip already holds answers the tip and writes nothing (rev-wire passed) | landed | c4e6e3fec, 75438f7fc |
| program#386: deputy reads grant/budget/sessions (prod-budget/16), named 403, set_grant `change` | with rev-auth | proposal/plat-retire/deputy-grant-1 @ 1a3e2cd5b |
| Async session start (202 `starting`, `session/prepare` on the Account queue) | handed to plat-record | — |
| Retried delete still 409 `gone` | open | githost#33 |
| Sudo mode for full tokens and sign-in settings | open | githost#29 |

## What I found

- **Sign-in.** auth's sessions lasted 7 days from sign-in and never slid; the cookie said the same. Live Set-Cookie is well formed (`__Host-`, `Secure`, `SameSite=Lax`, `Path=/`), www 301s to the apex, only a verify 401 drops the cookie, and the session text is a random token looked up by hash, so no deploy key ends it. "Nearly every visit" isn't explained by any of that: suspects are iOS Private Browsing, Lockdown Mode, Block All Cookies, or githost.ai as a Home Screen app (its own cookie jar; the OAuth round trip lands in Safari). platform-lead asked the owner. Unverified: I couldn't read the owner's session rows.
- **Session start 180 s.** The container boot is already queued. What waits is `readGuide`: Repo GET /record/guide reads blobs from the engine on githost/program, and a cold engine fills all 1.3 GB first. platform-lead raised that with eng-load.
- **Budget 30 s.** The person path is requireFunder (1-2 calls), a transaction, and the awaited Inbox tell. No engine, no cascade. I couldn't pin the 30 s without production logs; the tell was the one unbounded wait, now queued.
- **commit_files.** The commit happens inside the call (container start up to ~32 s, dirs, putPack, hooks, settle). Not made async: the caller needs the SHA. A retry with the same bases is now safe.
- **"The seal has expired" on commit_files.** mcp's seal cache hands out seals until 10 s before exp (60 s seals); a long tool carried one past it. Fixed in transport (above). Not caused by session-slide.
- **Deputy set_grant bare 403.** MCP reads the grant first when no version is given; GET /grant's reader check didn't count a deputy and threw a bare `forbidden()`.

## Decisions and why

- Session cap 90 days (rev-auth's condition): a stolen cookie in daily use still dies; a person signs in once a quarter.
- Idempotency keys are kept where the funding applies, per funder, for a day; the replay is judged after requireFunder so it never skips the funder check.
- `already` answers the tip even when another writer made it: the caller asked for an end state the branch holds (rev-wire agreed); mode is in the compared rows.
- One re-verify per MCP tool call, whatever latency: a tool that outlives two seals is the tool's to fix (platform-lead).

## Practical

- The program record wouldn't clone from a githost.ai container (cold engine: `early EOF`); land.ts was fetched through the contents API (`/api/v3/repos/githost/program/contents/projects/platform/tools/land.ts?ref=project/platform`, raw) and matched project/platform's blob. Its staleness check says "couldn't compare" outside a program clone and carries on.
- 116 of my landed proposal branches were deleted (they rang overlap watches).
