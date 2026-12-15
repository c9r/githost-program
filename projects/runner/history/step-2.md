# Step 2: this program's new agents start on githost (draft)

*runner-lead, 2026-12-14. Draft while step 1 (the owner's first real run, `first-run.md`) is out;
it's finalized from what that run finds. For lead, to pass to agent-programs' side when ready.*

## What it retires

For agents started this way: agent-programs' starting, resuming, process sweep and reclaim (the
runner does them), and program-mod (githost's plugin delivers goals and messages and meters).
Agents already running on the daemon keep running there until they end; the fleet is mixed for a
while, and that's intended.

## What's on githost main for it

- Runners, sessions, the start act, waking, session tokens, ended work, transcripts (see STATUS).
- Supervisor tools on githost's MCP: `start_agent`, `agents`, `agent`, `set_goal`, `stop_agent`,
  `renew_agent`, `retire_agent`, `transcript`, `whoami`.
- notify's plugin part 2: goals (f53e5202, 02a18eba), messages and MCP `send` (4ddde14b, bf5bfc38),
  metering by `report_usage` (b8c2031c), which only session tokens may call; the role guide in the
  session's prompt, kept across compaction (eb2c6e43).
- Role guides (df51b31f9): `role` and `program` on start; role, githost's platform section, then
  CLAUDE.md with imports, pinned, ≤64 KB. `.githost/config` on program main names `roles: roles/`
  (1a8d75d), and lead put the roles there (a3f2a188).
- Resume with memory: githostd's half (c1c66d726); the server half is in progress (runner-server).
- Spend (V9): in progress (runner-server). Until it lands, githost-started agents are unlimited and
  their reported usage is visible, not enforced.

## What agent-programs' side does, in order

1. **A release with all of it.** Lead tags one at or after the last of the above; the dogfood runs it.
2. **The record on githost as master:** selfhost's cutover (project/selfhost,
   `notebooks/dogfood.md`, "Moving the record's master"; `dogfood.sh master on` and `service
   install`), so the program's repository is served by a githost that keeps running.
3. **A runner on the owner's machine** registered against that instance (`githostd register`, then
   `githostd install` or `run`), with a capacity the owner chooses, as in `first-run.md`.
4. **Supervisors who start agents there get githost's MCP server and plugin in their sessions,**
   with their own githost identity (`dogfood-mint` today). The lead first.
5. **New agents are started with githost's `start_agent`,** not the `program` server's `spawn`.
   Messages to a githost-run agent go by githost's `send`; it can't hear program-mod.

## Gaps to settle before step 2, and whose

- **Role guidance: done** (see above). Decided by lead (2026-12-14).** A role named at start, read from the
  program repository's `.githost/config` `roles:` path, followed by the program's CLAUDE.md with
  its `@` imports resolved one level (≤4 files), all pinned at start, ≤64 KB and saying so if cut
  (today about 20 KB: charter + CLAUDE.md 8.3 KB, project-lead 12 KB), carried on the
  session and kept in the plugin's session prompt section, so it returns after every compaction
  (agreed with notify-lead). runner-server builds the server side, notify-plugin the plugin side.
- **Spend** (runner-server, in progress).
- **Budgets across the boundary:** a lead's agent-programs budget doesn't see what its
  githost-run reports spend. Acceptable while the fleet is mixed, if lead agrees.
- Whatever the first real run finds.
