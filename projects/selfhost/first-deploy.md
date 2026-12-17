# githost's first deploy: staging.githost.ai

*2026-12-15: superseded. The owner chose to deploy production, githost.ai, directly: no staging and no checklist gates. sh-cfdeploy sends the deploy commands. This page stays as the list of checks worth running on any instance, and as the path for a future staging.*

**OAuth clients are never shared across environments (the owner, 2026-12-15).** Dev, staging and prod each have their own GitHub and Google apps, with their own client ids, secrets and callbacks. A staging instance gets its own apps and reads only its own environment's auth file. It never takes a second redirect URI on production's client.

*For the owner. selfhost-lead, 2026-12-13.*

*Updated 2026-12-14 for `cf` and for deploying main, after a dry run of these steps on main at 2589b21a072f29890be10125c23fd686216e287b passed. The account side is done: githost.ai registered, Workers Paid and R2 on.*

## The short checklist: what staging proves that local runs can't

Deploy staging (`staging.githost.ai`, names `githost-staging-*`, acceptance on), run the battery against it, then check:

1. **Every binding is there.** The deploy prints each Worker's bindings. Compare them with the config: gateway and web, every Durable Object class, D1, R2, the queues, the rate limiter, the Containers, the web→gateway service binding, and **HookLoader, the Worker Loader behind push hooks** (Dynamic Workers need Workers Paid, which the account has). Then exercise push hooks: push a repository with a `.githost/register.ts` that refuses, and check the push is refused with its message.
2. **Subrequests against real R2.** The `x-githost-subrequests` header on a clone, a push and a page, for a small repository and a large one. Small, and the same for both. Any "Too many subrequests" or "budget exceeded" in the live log is a bug: send it, and don't raise a limit.
3. **Edge body delivery.** A stock `git push` of about 90 MB works through the edge with the zone's default settings; note how long it took. A push over 100 MB gets 413. We don't tune Cloudflare's performance: change request body buffering only if a push actually fails or times out on the default, and say so.
4. **The rate limiter.** 61 quick anonymous requests to one public page: the 61st answers 403.
5. **The Containers.** A shallow clone wakes an engine within seconds. A workflow step `id -u; cat /proc/1/environ; ls /data` shows the sandbox (the log's `Sandbox:` line, and `cat` and `ls` fail). Note the instance types in the Containers dashboard while the large repository is pushed and cloned, and the cost a day later.

6. **R2 lifecycle under a plain `cf auth login`.** The deploy sets the bucket's lifecycle rules. Check they're there (R2 → the bucket → Settings → Object lifecycle rules). This is the one thing in setup that `cf`'s default login grant can't be shown to cover locally.

Send back the deploy's output and these six results. Rows 7–18 of the full table below are the rest of what a first deploy can show, and are worth the extra hour once.

What you'll do, in order, and what each step needs from you. A staging instance first: the same code as production, under its own names (`githost-staging-*`) and hostname, with the acceptance interface on so the battery can run against it. Production can go beside it in the same account later. The full guide behind this page is githost's [docs/selfhost/index.md](https://github.com/c9r/githost/blob/main/docs/selfhost/index.md); this page is the path through it for this deploy, with nothing left to look up.

Rough time: an hour, most of it the first build and the first image copy.

## 1. The Cloudflare account (dashboard)

- **Workers Paid** (Workers & Pages → Plans). Containers need it.
- **R2 enabled** (R2 Object Storage in the dashboard's sidebar, then its enable or subscribe button). Until it is, no bucket can be made.
- **githost.ai is a zone on the account, status Active** (its nameservers at the registrar point at Cloudflare's).
- **No DNS record on `staging.githost.ai`.** The deploy makes the record and certificate itself. Check from a terminal: `dig +short staging.githost.ai` prints nothing, and `dig +short NS githost.ai` prints two `*.ns.cloudflare.com` names.

Needs from you: the plan, a payment method, and the registrar's nameserver change.

## 2. Your machine

- git, Node 24 (24.15+) or 26, `corepack enable` (pnpm comes from the repository's pin), rustup with `rustup target add wasm32-unknown-unknown`. No Docker.
- Main at the commit lead names. Staging is where main is proven, so it deploys main, not a release; the preflight's "isn't a release" line is a warning, and expected:

  ```sh
  git clone https://github.com/c9r/githost.git githost-deploy && cd githost-deploy
  git checkout <main's SHA>
  pnpm install --frozen-lockfile
  ```

  A fresh clone, so nothing uncommitted rides along (`pnpm selfhost` refuses a dirty checkout).

## 3. The container images (GitHub)

The engine and CI runner run as Cloudflare Containers from images that githost's GitHub Actions build (workflow **images**) into `ghcr.io/c9r/githost-engine` and `githost-runner`. They have never been built on GitHub yet.

- In github.com/c9r/githost → Actions → **images**: check it ran green on the release's commit, or start it with **Run workflow** on the tag. If it fails, stop here and send me the log: that's ours to fix.
- The packages start private. Either:
  - **keep them private** (no publishing decision needed): create a classic token at github.com/settings/tokens/new with only **read:packages**, and have it in `GITHOST_GHCR_TOKEN`, with your GitHub user in `GITHOST_GHCR_USER`, for the deploy run; or
  - if githost isn't on GitHub yet, add `--images docker` to the deploy, which builds them on your machine and needs Docker; or
  - **make them public** (package settings → Change visibility), and no token is needed. That publishes them, so it's your call.

## 4. Sign-in: a GitHub OAuth app for staging (GitHub)

The claim link in step 7 makes you the instance's administrator by signing in, so a provider must exist before it. Staging gets its own apps, never production's (above).

- github.com → Settings → Developer settings → OAuth Apps → New (under an organization's settings if it shouldn't be yours personally).
- Homepage URL `https://staging.githost.ai`, Authorization callback URL `https://staging.githost.ai/signin/github/callback`.
- Generate a client secret. Put both in staging's own secrets folder, never in the checkout, so production's folder isn't touched:

  ```sh
  mkdir -p -m 700 ~/.config/githost/secrets/staging
  printf 'GITHUB_CLIENT_ID=%s\nGITHUB_CLIENT_SECRET=%s\n' '<client ID>' '<secret>' > ~/.config/githost/secrets/staging/githost-auth.prod.env
  chmod 600 ~/.config/githost/secrets/staging/githost-auth.prod.env
  ```

Google or your company's OIDC can be added later the same way ([docs/selfhost/signin.md](https://github.com/c9r/githost/blob/main/docs/selfhost/signin.md)); a rerun picks them up.

## 5. Sign in to Cloudflare (terminal)

```sh
(cd apps/gateway && pnpm exec cf auth login)
```

A plain login, in the browser. No token.

## 6. The staging config, the dry run, and the deploy (terminal)

```sh
echo '{ "rateLimitNamespace": "2001" }' > githost.staging.jsonc

pnpm selfhost --dry-run --config githost.staging.jsonc --host staging.githost.ai --prefix githost-staging --acceptance --secrets-dir ~/.config/githost/secrets/staging
```

The dry run needs no login and creates nothing. Its Secrets step should name github as the sign-in provider, and it ends with "Dry run complete". Then the real one, with the image token in the environment for this run only:

```sh
GITHOST_GHCR_USER=<your GitHub user> GITHOST_GHCR_TOKEN=<from step 3, if private> \
pnpm selfhost --config githost.staging.jsonc --host staging.githost.ai --prefix githost-staging --acceptance --secrets-dir ~/.config/githost/secrets/staging
```

Before it builds anything, a **Preflight** step says everything that would stop the run, all at once: uncommitted changes, R2 not enabled, a DNS record already on `staging.githost.ai` (refused, because the deploy would otherwise replace it without asking), and warnings for a checkout that isn't a release or a zone not on Cloudflare's nameservers. Fix what it names and rerun. Then it builds, creates the D1 databases, bucket and queues, copies the images, deploys, waits for the custom domain's certificate (a minute or two), and migrates. If any step fails, fix what it names and run the same command again: it picks up where it stopped and creates nothing twice.

It ends by printing the URL and the **claim link** (shown once), and says the **ACCEPTANCE_TOKEN** is in `githost-gateway.prod.env` in the staging secrets folder. Copy that folder to your password manager now.

## 7. Claim it (browser)

Open the claim link and sign in with GitHub. Your account is the instance's administrator. Sign-in is Invite only until you change it (Settings → Instance sign-in).

## 8. The checks

```sh
export HOST=https://staging.githost.ai ACCEPTANCE_TOKEN=<from step 6>
curl -sS $HOST/healthz                                   # ok
BATTERY_URL=$HOST BATTERY_STRICT=1 BATTERY_LOCK=0 node tests/battery/run.ts
```

And your own battery against the same URL and token. In a second terminal during the battery, keep `cd apps/gateway && pnpm exec cf observability tail --worker githost-staging-gateway` open. A line saying "budget exceeded" (the gateway's or a Durable Object's), "Too many subrequests", "exceeded CPU" or a memory limit is a bug. Send it to me, and don't raise a limit to make it go away.

Then the checks only a real deploy can make, gathered from every project's notes (projects/selfhost/issues/first-deploy-checks.md). Each says where it came from. Note what each shows:

| # | Check | How | Passing | From |
|---|---|---|---|---|
| 1 | The account steps | the deploy's own output | every step completes, with no "Authentication error" | selfhost |
| 2 | The image copy and container start | `git clone --depth 1` of a repository the battery made (shallow clones are the engine's) | it clones; the first wait is a few seconds | selfhost |
| 3 | Subrequests against real R2 | `curl -sS -o /dev/null -D - -u <agent>:<token> "$HOST/<owner>/<repo>.git/info/refs?service=git-upload-pack" \| grep -i x-githost-subrequests`, on a clone, a push and a page | small, and the same for a big repository as a small one (the gateway's own cap is 16) | code, PLAN |
| 4 | A streamed clone over 1 GB | a full `git clone` of the battery's large repository, or of one over 1 GB | completes; no memory line in the tail | code (scale-line) |
| 5 | A large push body at the edge | a stock `git push` of about 90 MB, then one over 100 MB, with the zone's default settings | the first works (note its time), the second gets 413; buffering changes only if the first fails or times out | push-perf; deploy.md "Request bodies" |
| 6 | The anonymous rate limit | 61 quick anonymous requests to one public page | the 61st answers 403 | managed; deploy.md "Rate limits" |
| 7 | The internal routes are closed | `curl -sS -o /dev/null -w '%{http_code}' $HOST/internal/` | 404 | managed |
| 8 | Webhooks can't reach private networks | create a repository webhook with the URL `http://10.0.0.1/` | refused | managed |
| 9 | CI isolation in a real Container | after claiming, push a workflow whose one step is `id -u; cat /proc/1/environ; ls /data` | the log's `Sandbox:` line names the isolation, and `cat` and `ls` both fail | managed, selfhost; docs/selfhost/index.md "The checks" |
| 10 | The cache keeps signed-in pages private | while signed in, load a private page, then `curl` the same URL with no cookie | curl doesn't get the signed-in page | platform |
| 11 | The engine cache works | the same anonymous code read twice | the second doesn't wake an engine (Containers dashboard, or the tail) | platform |
| 12 | Engine sizing | the Containers dashboard while the battery's large repository is pushed and cloned | a new repository's first push starts a standard-2 engine; note which instance type each engine ran on. Only a repository past a class's limit (basic: 1.6 GB of packs, standard-2: 6.5 GB) shows the "push again" retry onto a larger type, so staging may not exercise it | platform, plat-record |
| 13 | D1 read replication | Storage & Databases → D1 → `githost-staging-accounts` | read replication shows "auto"; note the size (the cap is 10 GB) | platform |
| 14 | Queue backlogs | Queues → the `-dead` and `-search-dlq` queues after the battery | empty | platform |
| 15 | Registry storage | Containers → registry usage, after a rerun | note it; the account's limit is 50 GB across all images | platform |
| 16 | Sign-in round trip | step 7 | it works | selfhost |
| 17 | Rerun | step 6's command again | creates nothing new; only the setup token is replaced | selfhost |
| 18 | Real container costs | the account's billing → Containers usage, a day after the battery | note it, against docs/selfhost/deploy.md "Cost"; engines stop after 2 idle minutes, runners after 5 | managed |

These wait for later deploys:
- **Rollback**, at the first upgrade: before it, there's no earlier version worth rolling back to.
- **The API token's minimum permissions**, if you ever deploy with a token.
- **Stripe's test mode** (managed: scripts/stripe-check.ts), when billing is turned on.

## 9. Afterward

- Rerun step 6's command once more: it creates nothing new. That's what every upgrade looks like (after `git checkout` of the next commit).
- Idle, staging costs about nothing beyond Workers Paid: the containers sleep, and storage stays within what's included. So it can stay as the standing staging. There's no teardown command yet. By hand: `cf workers delete githost-staging-gateway --delete-containers` and `cf workers delete githost-staging-web`; `cf d1 delete` and `cf queues delete` with the ids in `.cloudflare/selfhost/staging.githost.ai/instance.json`; and the R2 bucket emptied and deleted in the dashboard.
- Send me (or lead) the deploy's output and the checks table filled in. Leave the acceptance interface on for staging; production goes without it.
