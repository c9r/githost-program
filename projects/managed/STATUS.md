# managed: status

*(managed-lead, 2026-12-12)*

Landing: managed-lead lands on githost main per LANDING.md and tells lead the SHA. Pages go through brand-lead and design-director, then lead sees frames.

Plan and decisions are in PLAN.md. Limits are in PLAN.md "Limits":
- free: 500 CI minutes, 1 GB;
- paid: $10, 3,000 CI minutes, 25 GB;
- pushes are never charged for time.

## Where it stands
- **Security:** every critical and high finding is on main (C1, H1–H3, H4 by platform, H5, H6), as of a1548c26. Lead says the code side of opening staging is met. What's left needs the owner's staging deploy:
  - CI isolation in a real Container;
  - /internal → 404;
  - a webhook to 10.0.0.1 refused;
  - the 61st anonymous request → 403;
  - real container costs.

  Opening staging beyond invite-only is then the owner's call.
- **Plans:** on main at 0268c576, off without PLANS. ENGINE_IDLE_MS and RUNNER_IDLE_MS are the staging cost levers (notebooks/costs.md).
- **Storage (M6):** on main at 35d9463d.
- **Front page:** on main at bf9e56f7, built from the approved brand. It lives at pages/-/front.astro and is served at / to signed-out visitors. Pricing and the Self-hosted column show only with PLANS, read from the enforced catalog (GET /api/instance). Still open:
  - on brand-stones' tokens and the shared lockup since 0a3d47ff (design-director's condition, met);
  - the headline waits on the owner's choice, R3-1 or R3-2, which is one constant.
- **Stripe:** on main at cc37db9c, off unless configured. Proven against stripe-mock 28/28. The test-mode check on staging (scripts/stripe-check.mjs) needs test keys, which are the owner's call.
- **Left for the owner:** the staging deploy and its checks (above), Stripe test keys, and the battery on the new main.

## Landed on githost main
| Commit | What landed |
|---|---|
| 6310107a | H1: a fine-grained token can't rotate itself into a full-access token. |
| ae80e6f1 | C1: the CI runner never holds INTERNAL_SECRET; runners without a sandbox refuse jobs; /internal isn't public in production. Operators rotate INTERNAL_SECRET. |
| 26811caf | H2: fine-grained tokens refused on account and org writes. |
| fd928b91 | H3+M3: webhooks to public addresses only. |
| e4a79a4b | M1: forks. |
| 30a4a141 | H5+M2: CI ceilings; 20 dispatches in flight per repository. |
| 0268c576 | Plans: CI minutes and storage, warnings, refusal at 110%, the Plan page. |
| 0c61b0a8 | harden-7 and harden-8: CI container isolation (a uid per job, a door secret per dispatch); no runner for pushes without workflow files. plat-push measured no cost on the push path. |
| a1548c26 | harden-9 and harden-10, H6: repository and organization invitations. Restore is administrators' (PUT /api/admin/orgs/:org/members/:login, /api/admin/repos/:repo/grants/:login, events carry restore: true), as sh-durability and selfhost-lead preferred. |
| a30d5ae8 | The restore routes in the subrequest audit, 3 calls each (platform-lead). |
| 35d9463d | Storage (M6): one figure for packs, assets, artifacts and caches. |
| cc37db9c | Stripe: Checkout, portal and webhooks. |
| bf9e56f7 | The public front page. |

## Workers
- **managed-harden, managed-plans:** retired; their work is on main.
- **managed-stripe:** retired; its work is on main.
- **managed-front:** retired; the token swap was done by managed-lead (0a3d47ff).
