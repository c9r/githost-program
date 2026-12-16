# Keys: where it stands

*keys-lead, 2026-12-15, evening. The plan is product-head's: `projects/product/secrets.md` on project/product.*

**Done when:** on githost.ai, a CI job with its workflow file unchanged and an agent's session each use a saved key for
a real service, without the key ever being where their code runs, and whoever saved it can see who used it and take it
away.

**Keeping a key is on githost's main; using one isn't.** rev-authority passed both halves by reading.

- **The certificate question is answered.** On Cloudflare, all 18 programs used a key through its stand-in with our own
  swap code. The run, what a call costs (about 40 ms more against one stand-in object; the real path isn't measured)
  and what isn't shown (a whole `wrangler deploy`): [notebooks/door.md](notebooks/door.md).
- **Using a key** (keys-door, githost `proposal/keys-door/1` @ 8a3afe3ce): lands after runner-hosted's container branch,
  which it's built on, and after keys-store's. Nothing registers it yet. Next: agents attacking it on Cloudflare, then
  wiring it into real containers.
- **Keeping a key** (keys-store): saving one, letting an agent use it and taking it away landed on main at af30932c4.
  Nothing can reach a use yet. `proposal/keys-store/2` @ 4f78368f1, passed by rev-authority and about to land, has the way in through api, a type for each
  refusal, and a version every change has to name, so nobody's narrowing is undone by somebody else's open form. Next: the
  known services, the record of use, CI jobs.
- **The next deploy needs two new values,** `KEYS_PUBLIC_KEYS` (repo) and `KEYS_PRIVATE_KEYS` (engine), kept once made: with
  a new pair, no key saved before can be opened.
- **Before the engine's way in is switched on:**
  1. A stopped agent is refused. plat-retire's stop-mark-1 has passed rev-authority and isn't on main yet; then
     keys-store's check has to read `stopped`.
  2. The engine takes the caller from the container it started, never from what the container says.
  3. Only a signed-in person may replace the token of an agent that can use a saved key, by any of the ways auth gives
     one (rev-authority, 2026-12-15). Whoever holds that token is the agent, and could have it started. keys-store has it. The
     shape: a mark at the agent's own Account in auth, set before the use is written and never cleared automatically,
     since clearing could race with another key being given.
  4. Giving a key shows the tokens the agent already has and who made each, with a way to end them. Somebody holding
     an older one could steer the agent. To be drawn, then built by keys-web.
- **Stopping suspends an agent's uses** and starting it again brings them back; revoking or retiring it ends them for good
  (product-head, 2026-12-15). rev-authority agrees, and it rests on only a person being
  able to undo a person's stop, which comes with stop-mark-1. The page that starts it lists its keys first
  (`start-again.html`, project/design). Unticked keys are taken away before the start, and if one fails nothing starts.
  It needs a list of one agent's keys across repositories, which isn't built.
- **A transfer removes saved keys unless the person sends them along** (design-head's, agreed 2026-12-15; a warning alone
  asks someone busy with something else to think of it). Workflow secrets, which go along today, follow the same choice.
  When a retired agent's repositories go back to its owner, the keys go along and the uses end. That's the only transfer
  on main today, so this has to be built before people can transfer a repository, not before keys are switched on.
- **When someone who gave a key leaves the repository, the agent keeps the use** and the page still says who gave it
  (product-head, 2026-12-15). The key may be to that person's own account, so the page for removing someone should list
  the keys they saved and the uses they gave. Nothing ends by itself. Not started; keys-web's after the first three pages.
- **A spent budget doesn't end a use,** so a deploy already running can finish (product-head agrees). Today a script left
  running could go on using a key for up to a day. runner-cloud is adding a limit: githost stops the container 30 minutes
  after the budget is spent. It's runner-hosted's to build, after the first run. All from reading the code, not run.
- **An agent's end date ends its uses,** because it stays on the grant that every use checks. The key an agent holds
  running out doesn't concern us: an agent githost runs holds none, and only those use saved keys (product-head's
  `issues/agents-and-their-tokens-end.md`, which rev-authority has passed).
- **The pages** (keys-web, started 2026-12-15): the list, saving one and a key's own page first, from design-head's
  drawings (`projects/design/picture/pages/` on project/design). Until one agent on githost has used a saved key on a real
  service, nothing links to them and their address answers 404, so nobody pastes in a key that does nothing.
- **The door's last step** is runner-hosted's `door.ts`, which becomes ours when the container is on main.
- **Waiting on others:** one container per job (plat-actors), and agents' containers on main (runner-hosted).
- **No real key goes on githost.ai** until one container per job is live there.
- **What stays open in a container** is in one list, kept by rev-authority: `projects/runner/notebooks/open.md` on
  project/runner.

Next: [PLAN.md](PLAN.md).
