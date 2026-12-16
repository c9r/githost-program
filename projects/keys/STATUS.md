# Keys: where it stands

*keys-lead, 2026-12-15, evening. The plan is product-head's: `projects/product/secrets.md` on project/product.*

**Done when:** on githost.ai, a CI job with its workflow file unchanged and an agent's session each use a saved key for
a real service, without the key ever being where their code runs, and whoever saved it can see who used it and take it
away.

**Nothing of ours is on githost's main yet.**

- **The certificate question is answered, short of Cloudflare itself.** 18 of 18 programs get through Cloudflare's own
  interceptor, run locally, if the container sets itself up for it at its start: [notebooks/intercept.md](notebooks/intercept.md).
  The run on Cloudflare is with sh-cfdeploy.
- **The door exists:** runner-hosted's `apps/engine/src/door.ts` on githost `runner-hosted/1`, for the Claude key. We
  take it over when the container is on main.
- **Waiting on others:** one container per job (plat-actors, `wip/plat-actors/jobs-apart`), and agents' containers on
  main (runner-hosted).
- **No real key goes on githost.ai** until one container per job is live there.

Next: [PLAN.md](PLAN.md).
