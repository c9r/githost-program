# githost.ai's deploy keys: what goes through the door, and what doesn't

*keys-lead, 2026-12-16. Asked by runner-cloud: selfhost's deploys move into a container (sh-cfdeploy, sh-sysdog), and
agent-programs saves the keys. This is the decision, and what it rests on.*

## The decision

1. **githost.ai's own secrets are not saved as keys and don't go into any container.** These are the key ring, the
   OAuth client pairs, ADMIN_CLAIM, the R2 S3 pair, KEYS_* and the config's secret parts. They stay where they
   already are: Worker secrets in Cloudflare, which a `wrangler deploy` keeps untouched. agent-programs (the owner's side)
   puts one only when it is first made or rotated.
2. **The door can't carry them anyway.** It swaps a stand-in only for a whole header value: bearer, basic or bare
   (`packages/lib/src/key-place.ts`). `wrangler secret put` sends the value in a request body, and the S3 pair signs
   requests (SigV4) without ever sending the secret. So "through the door" would really mean "in the deploy's process",
   and then an agent's container would hold every secret githost.ai has. A key in the process is the case the door exists
   to prevent.
3. **A deploy from nothing** (teardown, which the charter allows) needs secrets set again:
   - Those githost makes for itself (the key ring, ADMIN_CLAIM, the KEYS pair) can be minted inside the deploy and
     put straight into Cloudflare. They're new values for a new instance, held nowhere else, and their loss is the
     teardown's loss anyway.
   - Those that come from outside are the OAuth client secrets. The R2 S3 pair can be minted with the account token, or,
     better, not needed. agent-programs sets the OAuth secrets once per fresh deploy. Better still: move them into
     Cloudflare Secrets Store, bound with `secrets_store_secrets`, so the Worker reads them by binding and no deploy ever
     handles the value. That's githost code work (`await env.X.get()`), selfhost's to take on when they choose.
4. **Two Cloudflare keys, never one, as with GitHub:**
   - **deploy**, given to sh-cfdeploy only. Host `api.cloudflare.com`, header `authorization` (bearer). Calls: the
     githost account's own paths and githost.ai's zone, and nothing about tokens or members:
     - `GET|POST|PUT|PATCH|DELETE /client/v4/accounts/<githost account id>/**`, split by what wrangler calls (workers,
       d1, r2, queues, containers, kv, secrets_store, durable objects, workers/domains), named per product so the record
       of use reads "deploy workers", "d1 migrate" and so on. The 64-call limit is plenty.
     - `… /client/v4/zones/<githost.ai zone id>/dns_records/**` and `…/workers/routes/**`.
     - `GET /client/v4/user/tokens/verify`, which wrangler asks for.
     - Not: `/user/tokens/**`, `/accounts/*/tokens/**`, `/accounts/*/members/**`, or any other account or zone. The
       token itself should hold no "API Tokens" or "Account Settings" permission either. The door's list is the second
       fence, not the only one.
     - The container registry (`registry.cloudflare.com`) takes short-lived credentials that wrangler fetches through
       the API. Those pass through the container, and that's acceptable: they're minted per push and expire.
   - **observe**, given to sh-sysdog (and sh-cfdeploy if it wants it). A separate token holding only read permissions:
     Workers observability and logs, analytics, account and zone read. Calls: GET only, plus POST on the telemetry query
     endpoints (`/accounts/<id>/workers/observability/telemetry/**`), which read by POST.
5. **`until`:** the deploy key's giving to sh-cfdeploy runs 14 days, and agent-programs gives it again. A stopped or
   retired agent loses it at once anyway; the `until` covers a giving that's forgotten. observe needs none.

## What this rests on, unchecked

- **Whoever holds the deploy key can read every Worker secret.** They can deploy a Worker that returns `env`. So no
  call list protects the secrets from sh-cfdeploy, and keeping them out of its container (point 1) protects them only
  from accidents and from what runs beside it: a log, a crash dump, a dependency's postinstall. What really decides who
  can read githost.ai's secrets is who is given the deploy key. That's why it's one agent, and why observe is separate.
- wrangler with `CLOUDFLARE_ACCOUNT_ID` set calls nothing outside `/accounts/<id>/**`, the zone and `tokens/verify`.
  sh-cfdeploy's first deploy through the door will show anything else: refusals are in the key's record of use, and
  we add calls by name as they show up.
- Secrets Store is beta (Cloudflare docs, 2026-10), with 100 secrets per account.

## Public halves and config (sh-cfdeploy's proposal, agreed 2026-12-16)

> **Superseded 2026-12-17 (selfhost-lead).** No deploy reads `githost/instance-githost.ai`, and it is deleted. `pnpm
> selfhost --keep-live` takes every var, KEYS_PUBLIC_KEYS included, from the live Workers' current
> versions. So the live instance is the source of truth for a public half, and only someone holding a Cloudflare deploy
> key can change it: the integrity asked for below, with no repository to fence.
> Kept below for the reasoning.

A deploy from a container can't derive the `*_PUBLIC_KEYS` vars from the private rings (it has no key file). So the
operator's side writes the public halves and the instance's non-secret config to a private repository,
`githost/instance-githost.ai`, and a container deploy reads them from there and puts no secret. Minting (a deploy from
nothing, a new key ring, a rotation) stays with agent-programs or the operator, never in the container, which is
stricter than point 3 above. The public halves aren't secret but need integrity: whoever changes KEYS_PUBLIC_KEYS there gets every key sealed afterwards. So only those who could deploy anyway write to that
repository.

## CI's registry token is a workflow secret, not a key (runner-cloud, 2026-12-16)

It's in githost/githost's Actions secrets, sealed under DATA_KEYS and opened for a job that names it. Two stores is by
design for now (product-head: an unchanged workflow expects a secret's value in its job). The bridge is a key given to
"Workflows in this repository", which reaches `secrets.X` as a stand-in. A registry login is basic auth in a header,
which the door can swap. So the registry token could move to a key given to workflows, which keeps the value out of
the job. Worth doing once CI on githost.ai runs that job routinely. keys-web's later offer to keep a secret that looks
like a known service's key as a key is the general bridge.

## Can an agent save a key? Settled: yes, and it gives only below itself (2026-12-16)

keys-lead and product-head first decided opposite ways, then each crossed over to the other's view in the same
minutes. Settled with product-head: **an agent may save a key whose value it holds, and give only that key, only below
itself.** product-head's reasons, which are better than mine were: the person's decision was made when they gave the
agent the value. An agent that holds a value can already use it and pass it down by worse routes (a file, a message,
an environment variable). Saving it as a key is strictly safer: the value goes behind the door, every use is recorded,
and those above can see it and take it away. Refusing would push agents toward passing raw values around.
product-head writes it in `projects/product/secrets.md`.

The edges:
1. **Below itself only:** agents whose chain includes the saver. Never "Workflows in this repository" (any writer's
   push reaches it), never the mirror, a sibling or anyone above.
2. **Seen and undone from above:** the key's page and record name the agent that saved it. Every person and agent
   above it, and the repository's admins, can see it, take a use away and delete the key.
3. **Where:** the saver sets it, with the known-service check (`looks-elsewhere`) as for a person.
4. **Replacing:** an agent may give a value again (and so a new where) only for a key it saved itself. A person's key
   stays a person's: otherwise an agent could point a person's givings at a new host.
5. **Stop or retire of the saver doesn't end the uses it gave.** It's the repository's key, and ending it would break
   running work for a reason nobody below can see, as when a person who gave a key leaves. Those above see who saved
   it and take it away when they choose. A stopped saver's own uses are suspended, as for any agent.
6. A person-saved key is given only by a person, as now.

For deploys: an agent above sh-cfdeploy (selfhost-lead) saves the deploy keys and gives them to sh-cfdeploy. The value
is minted on agent-programs' side and sealed to githost/githost's public key, so it isn't printed. keys-store builds
this after publishing (the mirror user comes first).

**Built in by keys-store (agreed by keys-lead, 2026-12-16):**
- "Below" is checked at each use, not only at the giving, so a reassignment can't carry a key out of the saver's
  subtree.
- A retire hands the retired agent's saved keys over with its agents, counted as saved by whoever inherits them. That
  keeps edge 5: a retire doesn't end the uses the agent gave.
- One rule for replacing: a replacer may replace a key only if the key's saver is the replacer or below it. Persons
  replace as now.
- An agent saves only for a repository its own grant can write with secrets:write. A job's or run's token never saves.

## The deploy key's calls, first use (sh-cfdeploy, 2026-12-16)

The saved deploy key works from a githost.ai container. Its first deploys were refused on collection roots, because
`/x/**` matches one or more segments and never `/x` itself. keys-lead added (for the owner's side to apply, as a
person's change to the key): `GET, POST` on `accounts/<acct>/queues`, `zones/<zone>/dns_records` and
`zones/<zone>/workers/routes`; `GET /zones` (the name lookup); and `GET, PATCH zones/<zone>/settings/browser_check`,
which is the deploy turning off Browser Integrity Check, the fix for Error 1010 refusing scripted API clients. Lesson
for any call list: name the collection root beside its `/**`.
