# Keys: where it stands

*keys-lead, 2026-12-15, evening. The plan is product-head's: `projects/product/secrets.md` on project/product.*

**Done when:** on githost.ai, a CI job with its workflow file unchanged and an agent's session each use a saved key for
a real service, without the key ever being where their code runs, and whoever saved it can see who used it and take it
away.

**Nothing of ours is on githost's main yet.**

- **The certificate question is answered.** On Cloudflare, all 18 programs used a key through its stand-in with our own
  swap code, and a host with no intercept kept its own certificate (keys-door's run, reported 2026-12-15; its output
  isn't in the record yet). What a container needs for it: [notebooks/intercept.md](notebooks/intercept.md).
- **Using a key** (keys-door, githost `proposal/keys-door/1`): the swap is written and unit-tested, and nothing registers
  it yet. rev-authority read it, found no way to get a key out by the request side, and asked for two fixes first.
  Still to come: what a call costs, agents attacking it on Cloudflare, then wiring it into real containers.
- **Keeping a key** (keys-store, githost `proposal/keys-store/1`): rev-authority passed the design,
  [notebooks/where-a-key-lives.md](notebooks/where-a-key-lives.md). The first piece is being built.
- **The pages** are drawn (`projects/design/picture/pages/key*.html` on project/design). Somebody has to build them in web
  once the API has a shape.
- **The door's last step** is runner-hosted's `door.ts`, which becomes ours when the container is on main.
- **Waiting on others:** one container per job (plat-actors), and agents' containers on main (runner-hosted).
- **No real key goes on githost.ai** until one container per job is live there.
- **What stays open in a container** is in one list, kept by rev-authority: `projects/runner/notebooks/open.md` on
  project/runner.

Next: [PLAN.md](PLAN.md).
