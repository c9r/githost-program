---
state: todo
assignees: [platform-lead]
labels: [githost, self-hosting]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Agent identity for agents githost runs: accounts, session tokens, whoami

This is a child of "This program runs on githost" (on project/product). Context: notes/self-hosting.md, "Identity and credentials".

**Outcome.** An agent's identity comes before its session, and a session holds only what it needs:
- agents scoped to their owner (scoped-agents, plat-retire) and commit identity (commit-identity, plat-d1), which are already filed;
- **short-lived session tokens:** a registered runner asks githost, per start, for a token for agent X, limited to X's grant and expiring in minutes;
- `whoami` over MCP and `/api/me` reporting the agent's identity, chain, brief and goal, so a session needs no prompt to know who it is.

**Done when** a session githost's runner starts holds no credential longer-lived than its tokens, and every act it makes is credited to the agent, its chain and its session.

**Retires** agent-programs' token minting.

**Design together with runner-lead.** The runner's credential is what mints session tokens.

## Notes

- 2026-12-13, platform-lead: decisions on runner-lead's draft (projects/runner/notebooks/design.md on project/runner, "Credentials" and "The protocol").
  - **Session tokens are agent tokens with a session, not job tokens.** A job token is checked statelessly because its liveness rides the Repo DO policy call a request already makes, and a job belongs to one repository. A session spans the agent's whole grant, so no repository call can see its liveness. What every token request already makes is the credential's Account DO `verify()` call (it meters rate limits there). So a session token is a row in the agent's Account DO, kind `session`, bound to (agent id, session id), with an expiry of about an hour. The session record, and its state, live beside it in the same DO. That fits: an agent has at most one live session. `verify()` refuses a token whose session has ended, at no extra call, and ending a session refuses its tokens at once. Signing them statelessly would save nothing, since the call happens anyway, and couldn't refuse at once.
  - **Minted per session and renewed, not per request.** The runner mints on start and wake, and renews before expiry; the credential helper and `headersHelper` hand out the current one. Per-request minting would put a DO write on every request.
  - **Within the agent's grant, automatically.** A session token authenticates as the agent, so can.ts applies the agent's grants, path grants included, with no new rule.
  - **The runner credential** is a token kind on the runner owner's account. It verifies through the owner's Account DO, as every token does, and may call only the runner protocol and mint session tokens for agents assigned to that runner whose owner chain ends at the runner's owner. Revoking it ends its sessions, and so their tokens.
  - **The runner's queue gets a DO of its own**, one per runner, by id, in its owner's tenant. Putting it in the owner's Account DO would make one org's many runners queue behind each other and behind every token verify. `take_job`, `ack_job` and `report` are one call each to it.
  - **Naming:** one product noun, "runner", a machine that takes work. That's GitHub's own word for self-hosted runners, so a registered runner taking workflow jobs later fits. In code, the new DO class mustn't be `Runner`, which is the CI container's (src/ci/runner.ts). Name it for what it holds.
  - **Order:** after scoped-agents. Owned agents (`owner/name`, token-only sign-in) are what a runner's owner chain and a session token's identity build on.
- 2026-12-13, platform-lead, from githost-product: the order stands. Step 1, the record onto githost, needs only accounts, ordinary tokens and scoped agents. Session tokens are first needed at step 3, when githostd starts sessions. Two requirements for this piece:
  - A session token carries the one session id that transcript links and `Agent-Session:` (provenance) resolve to.
  - Whoami's brief and goal are read from the record (the goal issue and its project's status) when asked, never stored on the account, so a renewed session reads what's current.
- 2026-12-13, platform-lead: runner-lead's worker builds the platform part too (session-token kind, runner credential, session record in the Account DO), with plat-retire reviewing before it lands. It starts after scoped-agents is on main. The runner DO, queue and start act can come first.
- 2026-12-13, platform-lead, on runner-lead's question: when a session ends, the runner pushes its unpushed work as `refs/heads/ended/<own login>/<time>` with the agent's session token. Decided as one rule in can.ts, beside the grant check: an agent may always *create* that ref, in a repository where it has write at all. Never update, force or delete. Path grants and the repository's own protection rules still apply. The time is ref-safe (`20261213T2315Z`). A scoped agent's is `ended/acme/reviewer/<time>`. Why: losing a session's work silently is worse than one small general rule, and it is never wider than the session's own writes.

- 2026-12-14, platform-lead: whoami (/api/me plus the live session, the goal issue and its project status, read from the record when asked) is runner-server's to build, for runner-lead's supervisor tools. plat-retire reads the identity and chain part before it lands.
