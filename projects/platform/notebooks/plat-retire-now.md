# plat-retire: where my work stands

*Updated 2026-12-17 ~08:20Z.*

- **The person web sign-in link** (owner's priority) is on `proposal/plat-retire/person-web-session-1` at fa1594eed.
  - It adds `POST /api/v3/user/web-session`. rev-auth passed it against their bounds.
  - The fix for their nit (c) closed a real chain: a link's web session could make the next link. A session a token opened now carries `opened: true` in its claim credential.
  - land.ts is waiting its place in line. Once it lands: send the SHA to sh-cfdeploy, lead and platform-lead.
- **pass-up-gone-1** (rev-auth passed it) is queued in land.ts from worktree gw9.
  - The "passed" receiving side stays until a deploy without a starter has outlived the queue's retries.
- **Next:** assigning-starts, with starts on asleep agents. See notebooks/assign-starts.md.
