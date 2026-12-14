# githost's first deploy: staging.githost.ai

*For the owner. selfhost-lead, 2026-12-13. DRAFT, not ready yet: the preflight in step 6 is still being built.*

What you'll do, in order, and what each step needs from you. A staging instance first: the same code as production, under its own names (`githost-staging-*`) and hostname, with the acceptance interface on so the battery can run against it. Production can go beside it in the same account later. The full guide behind this page is githost's [docs/selfhost/index.md](https://github.com/c9r/githost/blob/main/docs/selfhost/index.md); this page is the path through it for this deploy, with nothing left to look up.

Rough time: an hour, most of it the first build and the first image copy.

## 1. The Cloudflare account (dashboard)

- **Workers Paid** (Workers & Pages → Plans). Containers need it.
- **R2 enabled** (R2 Object Storage in the dashboard's sidebar, then its enable or subscribe button). Until it is, no bucket can be made.
- **githost.ai is a zone on the account, status Active** (its nameservers at the registrar point at Cloudflare's).
- **No DNS record on `staging.githost.ai`.** The deploy makes the record and certificate itself, and fails if one exists.

Needs from you: the plan, a payment method, and the registrar's nameserver change.

## 2. Your machine

- git, Node 24 (24.15+) or 26, `corepack enable` (pnpm comes from the repository's pin), rustup with `rustup target add wasm32-unknown-unknown`. No Docker.
- The release, not `main`:

  ```sh
  git clone https://github.com/c9r/githost.git githost-deploy && cd githost-deploy
  git checkout v0.7.13          # RELEASE: confirmed when this page is final
  GITHOST_SKIP_PREBUILD=1 pnpm install --frozen-lockfile
  ```

  A fresh clone, so nothing uncommitted rides along (`pnpm selfhost` refuses a dirty checkout).

## 3. The container images (GitHub)

The engine and CI runner run as Cloudflare Containers from images that githost's GitHub Actions build (workflow **images**) into `ghcr.io/c9r/githost-engine` and `githost-runner`. They have never been built on GitHub yet.

- In github.com/c9r/githost → Actions → **images**: check it ran green on the release's commit, or start it with **Run workflow** on the tag. If it fails, stop here and send me the log: that's ours to fix.
- The packages start private. Either:
  - **keep them private** (no publishing decision needed): create a classic token at github.com/settings/tokens/new with only **read:packages**, and have it in `GITHOST_GHCR_TOKEN` for the deploy run; or
  - **make them public** (package settings → Change visibility), and no token is needed. That publishes them, so it's your call.

## 4. Sign-in: a GitHub OAuth app for staging (GitHub)

The claim link in step 8 makes you the instance's administrator by signing in, so a provider must exist before it. GitHub OAuth apps have exactly one callback URL, so staging gets its own app, and production will get another.

- github.com → Settings → Developer settings → OAuth Apps → New (under an organization's settings if it shouldn't be yours personally).
- Homepage URL `https://staging.githost.ai`, Authorization callback URL `https://staging.githost.ai/signin/github/callback`.
- Generate a client secret. Keep the client ID and the secret in your password manager.

Google or your company's OIDC can be added later the same way ([docs/selfhost/signin.md](https://github.com/c9r/githost/blob/main/docs/selfhost/signin.md)); a rerun picks them up.

## 5. Sign in to Cloudflare (terminal)

```sh
cd apps/gateway && pnpm exec wrangler login && cd ../..
```

(Or an API token in `CLOUDFLARE_API_TOKEN`, with the rows in docs/selfhost/index.md, "The API token", scoped to the account and the githost.ai zone.)

## 6. The staging config, the dry run, and the deploy (terminal)

```sh
cat > githost.staging.jsonc <<'EOF'
{
  "rateLimitNamespace": "1002",
  "signin": { "github": { "clientId": "<the OAuth app's client ID>" } }
}
EOF

pnpm selfhost --dry-run --config githost.staging.jsonc --host staging.githost.ai --prefix githost-staging --acceptance
```

The dry run needs no login and creates nothing. It ends with "Dry run complete". Then the real one, with the two secrets in the environment for this run only:

```sh
GITHOST_GHCR_TOKEN=<from step 3, if private> \
GITHOST_AUTH_GITHUB_CLIENT_SECRET=<from step 4> \
pnpm selfhost --config githost.staging.jsonc --host staging.githost.ai --prefix githost-staging --acceptance
```

Before it builds anything it checks the account and the hostname (PREFLIGHT: being added) and says what's missing. Then it builds, creates the D1 databases, bucket and queues, copies the images, deploys, waits for the custom domain's certificate (a minute or two), and migrates. If any step fails, fix what it names and run the same command again: it picks up where it stopped and creates nothing twice.

It ends by printing three things once: the URL, the **claim link**, and the **ACCEPTANCE_TOKEN**. Put the last two in your password manager now.

## 7. Claim it (browser)

Open the claim link and sign in with GitHub. Your account is the instance's administrator. Sign-in is Invite only until you change it (Settings → Instance sign-in).

## 8. The checks

```sh
export HOST=https://staging.githost.ai ACCEPTANCE_TOKEN=<from step 6>
curl -sS $HOST/healthz                                   # ok
BATTERY_URL=$HOST BATTERY_STRICT=1 BATTERY_LOCK=0 node tests/battery/run.ts
```

And your own battery against the same URL and token. In a second terminal during the battery, `cd apps/gateway && pnpm exec wrangler tail githost-staging-gateway`: any "subrequest budget exceeded", "Too many subrequests" or memory-limit line is a bug to send me.

Then the checks only a real deploy can make, gathered from every project's notes (projects/selfhost/issues/first-deploy-checks.md). Each says where it came from; note what each shows:

| Check | How | Passing | From |
|---|---|---|---|
| CHECKLIST: being completed | | | |

## 9. Afterward

- Rerun step 6's command once more: it creates nothing new. That's what every upgrade looks like (after `git checkout` of the next release).
- Send me (or lead) the deploy's output and the checks table filled in. Leave the acceptance interface on for staging; production goes without it.
