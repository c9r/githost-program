---
state: todo
assignees: [lead]
labels: [inventory, deploy]
---

# What only a first deploy can check is spread over five projects' notes

Several projects left checks that need a real Cloudflare account, each in its own notes:
- **managed:** CI isolation in a real Container, /internal → 404, a webhook to 10.0.0.1 refused, the 61st anonymous request → 403, real container costs, Stripe test mode.
- **The program's PLAN:** a heap-limited streamed clone over 1 GB, and the subrequest audits against real R2 (code's STATUS too).
- **push-perf:** whether the edge hands a Worker the request body whole.
- **selfhost:** the container images have never been built (images.yml's first run), and the ui suite's Chrome in a job sandbox is untried.
docs/selfhost/index.md's "After your first deploy" carries the operator's version. Deploying is the owner's call. This issue keeps one list, so the first deploy checks everything once.

Done when: one checklist (here or in docs/selfhost) names every check with its source, and each is ticked off with what it showed at the first deploy.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
