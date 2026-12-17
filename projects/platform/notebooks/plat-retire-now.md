# plat-retire: where my work stands

*Updated 2026-12-17 ~14:20Z.*

## Landed and live
- `POST /api/v3/user/web-session` (the owner's web sign-in link): on main at 03ee86605, live in 62d37cdd0.
- apps/auth's workerd suite now has a 60 s testTimeout: main 03ee86605.

## In land.ts
These have been waiting since ~13:30Z. The queue is stuck: main hasn't moved since 8aa2d06ea, and I've told platform-lead.
- `fund-resumes-1` (githost#126, journey 6; rev-auth passed). A live session asleep on the proxy's "budget is spent" refusal (`Session.waitsOnBudget`), or plainly asleep with less left than a call needs, counts as waiting on budget:
  - `fund` or a budget set resumes it (`resumed: true`, and its tell wakes it);
  - a start, once it's funded, wakes it instead of answering 409;
  - its ending reads budget / fund.
  - githostd changes nothing: runner-cloud closed #130.
- `no-stop-short-1` (rev-auth passed): a call goes while any headroom is left, the last one held to at least LEAST_TOKENS (owner, 2026-12-16).
- `chain-roles-0020-1` (reach migration 0020; rev-auth passed): removes the chain roles 0019 missed. After it deploys, send lead and platform-lead the count of audit entries with why `chain-roles-removed`.
- `ending-where-1` (for stream-ux and design-head): the ending sentences say "its codespace" or "its computer". The pages pass `where`; it defaults to "computer".

## In review
`stop-means-agent-1`, the stop rename lead decided.
- `stop_agent` is what suspend was. Starting it again lifts the stop, only for a starter who outranks the stop's maker (`StopOps.requireMayLift` inside `startSession`).
- `stop_session` ends a session. `lift_suspension` is gone. The Inbox's held state is `stopped`.
- Page: End session, Stop…, Start it again…, and the heading "Stopped".
- rev-auth and design-head have it; design-head's changes are in.
- **Next:** rebase onto stream-ux's /4 once it lands, then rename what stream-ux listed: AgentHeader's More "Suspend…" and `halted`, and the page's suspend/again actions and confirms.

## Open notes
- rev-auth on fund-resumes: a mod start or a start naming another runner that meets a budget-waiting session wakes the old one, and the mod's message or the new runner is ignored. To be said in the start docs.
- Owner-view 500s at 13:39Z: probably a version mix while new `credential.opened` seals met older Workers. Told plat-walkfix and sh-cfdeploy. Next time claims.ts gains a key, deploy the Workers that read seals before auth.
