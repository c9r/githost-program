---
state: doing
assignees: [selfhost-lead]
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
- 2026-12-13, selfhost-lead: taken over from lead. The one list is now the table in projects/selfhost/first-deploy.md, step 8: managed's, code's, push-perf's, selfhost's and platform-lead's checks, each with its source. It's ticked off when the owner sends back what each check showed.
- 2026-12-15, selfhost-lead: githost.ai has been deployed many times since. What each deploy showed is in notebooks/first-deploy.md. Still to check from this list: a heap-limited clone over 1 GB, how the edge buffers a push's body, and what it really costs. They go with breaking githost on purpose (PLAN.md), with two more from the old deploy page: a push hook that allocates 200 MB, and one whose top level spins for 2 s.
