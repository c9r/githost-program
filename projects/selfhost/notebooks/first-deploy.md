# First deploy: githost's path, judged against VizMode's

## 2026-12-13, selfhost-lead

Lead asked for githost's path from the repository to a staging instance at a githost.ai subdomain, judged against how VizMode deploys (owner-side/convergence: notes/vizmode-deploy.md). The brief is one project's experience, to be taken under advisement. Where githost's situation differs, githost's judgment wins. The owner's page is projects/selfhost/first-deploy.md.

**Where githost already does as well or better, kept as is:**
- *Ids out of the repository.* VizMode copies each config to an ignored `wrangler.deploy.jsonc` so that wrangler's write-back stays out of git. `pnpm selfhost` renders `apps/gateway/wrangler.selfhost*.jsonc` from the committed template plus `githost.*.jsonc`, and all of these are gitignored. Resources are found by name on every run, and the committed production template carries only a placeholder database id. A half-failed first run is handled by design: every step finds before it creates.
- *Secrets.* VizMode keeps a folder of env files and runs `secret put` once per name. Its first `put` creates an empty Worker, which it lists among the things that tripped it up. `pnpm selfhost` generates its own secrets, puts them with `wrangler deploy --secrets-file`, and never stores them on the machine. Provider secrets come from the environment or a hidden prompt. So githost has no secrets folder and no empty-Worker trap.
- *workers.dev and preview URLs* are off in both rendered Workers (render.ts), the same as VizMode.
- *env.production inheritance* (a binding missing from production) can't happen here: the rendered config is flat, made from the production template, and the gate's dry run puts it through `wrangler deploy --dry-run`.
- *Routes that miss a query string* don't apply. githost serves the whole host as one custom domain and has no route patterns.
- *A smoke test after deploy:* githost has a stronger one. The battery runs against the deployed URL with the acceptance token (`BATTERY_URL`), and the acceptance battery takes the same URL and token.
- *A rehearsal:* `--dry-run` runs every step against a recording stand-in, keeps its pretend account between runs, and runs in the gate on every change.
- *Order:* the gateway is deployed without the web binding, then web, then the gateway again. That is built in, as VizMode's ordering is.

**Taken in:**
- *Read-only preflight before anything is built or created* (VizMode: "a deploy says what is missing rather than failing halfway"). Today, missing R2, a taken hostname, or an inactive zone show up only after the build, resource creation and image copy. Each rerun is safe, but the owner would discover these mid-deploy. sh-preflight is adding: a dirty checkout refused, an existing DNS record on a first deploy refused, R2 not enabled refused, and warnings for a non-release HEAD and a zone not on Cloudflare's nameservers.
- *A deploy only of what was tested* (VizMode gates on a clean, pushed tree with green CI). githost's version of this is release tags, which are cut only on commits that passed the battery. Refusing a dirty tree also keeps the version record honest.
- *GitHub's single callback per OAuth app:* staging needs its own app. The owner's page says so; signin.md should too (small docs fix, below).
- *Setting up the dashboard-only things first* (Workers Paid, enabling R2, the zone). These now head the owner's page, and the preflight checks the ones it can.

**Looked at and left:**
- *ASTRO_KEY stable across deploys.* The web UI has one server island (DocsHeader, `server:defer`). Without a fixed key, each build encrypts island props with a new one, so a page rendered before a deploy and opened after it fails to load that header until reload. The props are a path and a label, nothing secret, and the effect is cosmetic and brief. Keeping a key would mean a local file to keep safe, which githost avoids. Left, and noted here in case more islands come.
- *Deploys gated on CI through the GitHub API.* githost's gate runs locally and releases carry that guarantee. Asking GitHub at deploy time would add a dependency and a token for no more assurance.
- *Two environments in one config (top level and env.production).* Staging and production are separate configs and prefixes here, which is clearer for an operator running both.

**Open for the first deploy:** the images workflow has never run on GitHub, and GHCR packages start private. The owner's page has the owner check the Actions run first, and offers private packages with a read:packages token so that no publishing decision is forced. The checklist of deploy-only checks (issues/first-deploy-checks.md) is being completed with platform-lead's and the other projects' items.
