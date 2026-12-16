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
- **Keeping a key** (keys-store, githost `proposal/keys-store/1` @ 5086994a5): with platform-lead to land. Nothing outside
  repo can reach it. Next: the engine's way in, the record of use, CI jobs.
- **Before the engine's way in is switched on:** a stopped agent is refused (needs plat-retire's stop-mark-1); the engine
  takes the caller from the container it started, never from what the container says; and the page for transferring a
  repository says its saved keys go along and lets the person remove them first.
- **Asked product-head:** whether a use should outlive the person who gave it leaving the repository. It does as built, and
  I recommend keeping that.
- **The pages** are drawn (`projects/design/picture/pages/key*.html` on project/design). The API has its
  shape now, and I've asked lead for a place for someone to build them in web.
- **The door's last step** is runner-hosted's `door.ts`, which becomes ours when the container is on main.
- **Waiting on others:** one container per job (plat-actors), and agents' containers on main (runner-hosted).
- **No real key goes on githost.ai** until one container per job is live there.
- **What stays open in a container** is in one list, kept by rev-authority: `projects/runner/notebooks/open.md` on
  project/runner.

Next: [PLAN.md](PLAN.md).
