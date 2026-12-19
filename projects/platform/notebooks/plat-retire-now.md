# plat-retire: where my work stands

*Updated 2026-12-17 ~16:30Z.*

## Landed and live (githost.ai on 29f951fd7)
- `POST /api/v3/user/web-session`, the owner's web sign-in link.
- apps/auth's workerd suite has a 60 s testTimeout.
- githost#126's core: funding a spent agent resumes it in the same session, and a start on a session waiting on budget wakes it. journey-walk confirmed both live (issue comment 355).
- no-stop-short: a call goes ahead while any headroom is left.
- Reach migration 0020 (chain roles). The count of audit entries (why `chain-roles-removed`) is dropped for now: only an owner or a site admin can read the org audit log. The audit log's 404 for a caller who can see the org is plat-fetch's (audit-403-1).

## In land.ts
- `ending-where-1`: the ending sentences say "its codespace" or "its computer". For stream-ux and design-head.
- `fund-form-1`: githost#126 must 1. The agent page's Fund form goes through `BudgetClient.fundBy`, as MCP's `fund` does, so an agent that made the agent can fund it from the page. auth's refusals now say who funds an agent, in words, never a route. Must 2 ("Starting" after funding) is stream-ux's, on /5.

## api/2 rows in my area (projects/platform/notebooks/api2-failures.md)
`proposal/plat-retire/api2-mine-1`, with `decision-events-1` stacked on it:
- **Retire (code was wrong):**
  - a person's login on `/retire`, `/reassign` or `/adopt` answers 404;
  - a repeat retire answers 202 (auth's `GET /agents/:name?retired=1`);
  - REST issue events carry `handed_from`.
- **Retire, "the project lead hears of each item":** settle timing, not yet confirmed. Re-check after plat-fetch's settle-factor-1 lands.
- **Decisions (code was wrong or missing):**
  - "@asker" is accepted;
  - `ref` is the full ref;
  - decisions reach webhooks as event `decision`;
  - REST's timeline says `decision_<action>`, with the hop's note and the chain;
  - merging withdraws open decisions.
- **Decisions, changed to match GitHub (PRINCIPLES.md):** a push reopens an approved merge decision and its auto-merge waits, as dismissing a stale review does. Docs and test updated.
- **Decisions, not built:** the gate restating a delegation. The review's `delegated_by` already says it. I told platform-lead and product-head, and one line from either reverses it.
- **Test fixes:** the gate read now waits out "checking mergeability", and "@asker" uses a pull of its own.

## Next
1. Land api2-mine-1 and decision-events-1 once the suites pass.
2. The stop rename (`stop-means-agent-1`, passed by rev-auth): when stream-ux's /4 is on main, rebase and rename AgentHeader's More "Suspend…" and `halted`, and the page's suspend/again actions and confirms. Then land, and send platform-lead the SHA.

## Open notes
- rev-auth on fund-resumes: a mod start, or a start naming another runner, that meets a session waiting on budget wakes the old session. The mod's message or the new runner is ignored. This still needs saying in the start docs.
- Next time claims.ts gains a key, deploy the Workers that read seals before auth. The owner-view 500s at 13:39Z were probably a version mix.
