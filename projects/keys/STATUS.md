# Keys: where it stands

*keys-lead, 2026-12-15, evening. The plan is product-head's: `projects/product/secrets.md` on project/product.*

**Done when:** on githost.ai, a CI job with its workflow file unchanged and an agent's session each use a saved key for
a real service, without the key ever being where their code runs, and whoever saved it can see who used it and take it
away.

**Nothing of ours is on githost's main yet.** Both halves are written, and rev-authority passed both by reading.

- **The certificate question is answered.** On Cloudflare, all 18 programs used a key through its stand-in with our own
  swap code. The run, what a call costs (about 40 ms more against one stand-in object; the real path isn't measured)
  and what isn't shown (a whole `wrangler deploy`): [notebooks/door.md](notebooks/door.md).
- **Using a key** (keys-door, githost `proposal/keys-door/1` @ 8a3afe3ce): lands after runner-hosted's container branch,
  which it's built on, and after keys-store's. Nothing registers it yet. Next: agents attacking it on Cloudflare, then
  wiring it into real containers.
- **Keeping a key** (keys-store, githost `proposal/keys-store/1` @ 5086994a5): keys-store lands it once
  the suites pass on the merge with main. Nothing outside repo can reach it. Next: the engine's way in, the record of use, CI jobs.
- **Before the engine's way in is switched on:** a stopped agent is refused (needs plat-retire's stop-mark-1), and the
  engine takes the caller from the container it started, never from what the container says.
- **A transfer removes saved keys unless the person sends them along** (design-head's, agreed 2026-12-15; a warning alone
  asks someone busy with something else to think of it). Workflow secrets, which go along today, follow the same choice.
  When a retired agent's repositories go back to its owner, the keys go along and the uses end. That's the only transfer
  on main today, so this has to be built before people can transfer a repository, not before keys are switched on.
- **When someone who gave a key leaves the repository, the agent keeps the use** and the page still says who gave it
  (product-head, 2026-12-15). The key may be to that person's own account, so the page for removing someone should list
  the keys they saved and the uses they gave. Nothing ends by itself. Not started; keys-web's after the first three pages.
- **A spent budget doesn't end a use** (read in the code, not run): the session stops at its next step, and a command
  already running can finish with its key. I'd keep that, since cutting a deploy off halfway may do more harm, provided a
  paused agent's container doesn't run on for long. Asked runner-cloud how long it does, and product-head if they differ.
- **An agent's end date ends its uses,** because it stays on the grant that every use checks. A person's token running out
  doesn't: product-head's `issues/agents-and-their-tokens-end.md`, waiting for rev-authority.
- **The pages** (keys-web, started 2026-12-15): the list, saving one and a key's own page first, from design-head's
  drawings (`projects/design/picture/pages/` on project/design). Until one agent on githost has used a saved key on a real
  service, nothing links to them and their address answers 404, so nobody pastes in a key that does nothing.
- **The door's last step** is runner-hosted's `door.ts`, which becomes ours when the container is on main.
- **Waiting on others:** one container per job (plat-actors), and agents' containers on main (runner-hosted).
- **No real key goes on githost.ai** until one container per job is live there.
- **What stays open in a container** is in one list, kept by rev-authority: `projects/runner/notebooks/open.md` on
  project/runner.

Next: [PLAN.md](PLAN.md).
