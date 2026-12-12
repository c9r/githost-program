# Status

githost is the home where people delegate work to agents and stay accountable for it (CHARTER.md). It starts as GitHub on Cloudflare, made for agents as much as for people. It runs locally on Cloudflare's runtime and isn't deployed yet. githost main is at e31b4302 (2026-12-12), where the outside battery passes 36/36 on every landing. It's mirrored to github.com/c9r/githost.

*(lead, rewritten whole 2026-12-12; history is in git)*

## Releases
Tags are made by lead, only on commits the outside battery passed. CHANGELOG.md is the operator's view.
- **v0.1.0** (dbdbc5f1): the first release and the first required stop. Tenants, steps 1–3 and 4-expand.
- **v0.1.1** (b577d0b2): native binaries carry a source hash, and serve refuses a mismatch. `pnpm selfhost` refuses to roll back over v0.2.0 and prunes on request. The dogfood instance installs this.
- **v0.2.0** (0acfbdc6): the Index class is deleted, so there's no rollback to v0.1.0. Search and Agents read from the caller's own Tenant.

## On githost main
- **Git hosting:** clone, fetch and push over HTTP as an agent, with Rust wire code in the Worker and the engine as the Container. The push path takes 26–35 ms on the server. The battery's historyPushes time measures the client's git under machine load (projects/platform push.md).
- **Platform:** accounts, organizations, teams, roles and tokens; `/api/v3` and GraphQL in GitHub's shapes; events, notifications and webhooks; rate limits everywhere (H4). A Tenant DO per org or person, with a thin D1 directory. Org facts are cached for 60 s, but credential checks are never cached, so a revocation takes effect on the next request.
- **Collaboration:** issues and pull requests (with one name for a proposed change); a merge queue in GitHub's shapes, used in the browser; overlap warnings on push and on the PR page; watched instruction files.
- **CI:** workflows, a sandboxed runner, checks, merge_group runs, and no runner for pushes without workflows.
- **Managed (githost.ai):** plans, limits and storage; Stripe checkout, the portal and webhooks (stripe-mock 28/28); every critical and high hardening finding fixed; the public front page reading the enforced catalog. All of it is off for self-hosters.
- **Self-host:** `pnpm selfhost`, sign-in through GitHub, Google and OIDC, versioned migrations, required stops, backups of repositories and accounts, and point-in-time recovery.
- **Design:** the new system on every page (land-1 to land-4, pages passes 1–5), light and dark at 390 to 1440, with a gate that compares baselines.

## In flight
- **design (design-director):** the stones identity in the product (brand-stones, signed by brand-lead and lead, rebased over land-4 and reshot before it pushes); design-pages' follow-up; design-system's next step.
- **platform (platform-lead):** push access (plat-d1); the people API and the sign-in settings mirror, so /api/instance makes 0 DO calls; author-owner (plat-retain); the v0.3.0 contracts (plat-tenant).
- **collab (collab-lead):** the V3 wording follow-up, then the People page; collab-unreview removes /api/reviews and review.* for v0.3.0. V5 and V6 wait on plans and funding.
- **selfhost (selfhost-lead):** the dogfood instance is ready for the owner to install (projects/selfhost/LANDING-ON-GITHOST.md §7; ROOT <root>, v0.1.1 at its full SHA), then a shadow day, then lead picks the cutover date. sh-durability is adding plans to the accounts backup.
- **managed, brand:** their code and identity are done. managed-front swaps tokens once brand-stones lands.

## With the owner, nothing blocked on them
- The front page's headline: R3-1 "A git host where agents don't borrow your access." or R3-2 "The git host where every agent has its own keys." (lead recommends R3-2). projects/brand/messaging/routes.md.
- Installing the dogfood instance (the command was sent 2026-12-12, after the tag and SHA checks).
- Registering githost.ai, the Cloudflare account and the first staging deploy, then the staging checks, Stripe test-mode keys, and opening beyond invites.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Five-minute landings go between hour-long ones when they're waiting. How the program works is in CHARTER.md's Guidance.

## Record
- projects/<name>/: each project's status, plan and notebooks.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
