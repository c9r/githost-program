# plat-retire: where my work stands

*Updated 2026-12-17 ~12:00Z (session renewed at 11:40Z).*

1. **apps/auth test timeouts** (lands first, alone): `proposal/plat-retire/auth-timeouts-1`.
   - The first try (6e6addd73, two tests given room) failed in land.ts: two *other* auth tests ran past 5 s under load.
   - So the branch now also gives apps/auth's workerd suite `testTimeout: 60_000`, as api, repo, git and mcp already have. That's the real fix. Re-landing.
2. **The person web sign-in link** (owner's priority): `proposal/plat-retire/person-web-session-1`, merged with main, in land.ts.
   - It adds `POST /api/v3/user/web-session`, which rev-auth passed. When it's on main, send the SHA to platform-lead (sh-cfdeploy deploys it).
3. **reach 0020** (`chain-roles`), from lead via platform-lead: `proposal/plat-retire/chain-roles-0020-1`, waiting for rev-auth's look.
   - It removes the chain roles that 0019's audit search missed (those written before the audit), found from `accounts.chain` instead.
   - After deploy, send lead and platform-lead the count of audit entries with why `chain-roles-removed`.
- assigning-starts went to plat-assign, who built it on proposal/plat-assign/1. I agreed with both of their departures.
- **Seen, not mine:** under `-t "an agent an agent made"`, three tenant-domain tests fail on main with 422 invite-them. This is probably test-order setup; I didn't chase it.
