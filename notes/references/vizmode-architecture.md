*From the owner's side, December 14, 2026: an architecture write-up of one of the owner's own systems on Workers, Durable Objects and D1, read from its code by an agent of the owner's side. It is a data point to think with, never a template: it explains what the system does and why, so a reader can judge whether each reason holds in githost's situation. Copying it would be the same failure of judgment as following a rule.*

# VizMode's architecture

This note is for the engineers of githost. It describes VizMode, a production service on Cloudflare Workers, Durable Objects, D1, KV and R2, built by the same owner and with the same backend patterns (the `backend` skills) that githost uses. It is one data point to think with. It explains what VizMode does and why, with the trade-offs, so that a reader can judge whether each reason holds in their own situation. It makes no recommendation for githost.

Everything here was read from the code at commit `c872ed8b` on `main`, and from the project's own record (`PLAN.md`, `STATUS.md`, `notebooks/`). Paths are relative to the repository root. Where a statement is my inference rather than something the code or its notes say, it is marked **(inferred)**. Where a document and the code disagree, the section says so, and the last section collects those cases.

## What VizMode is

VizMode lets Claude explain things through a live, narrated, animated scene that it edits turn by turn over MCP. Claude calls tools such as `scene_beat`. The server validates each "beat" against a scene language, commits it to the story's record, voices its narration through ElevenLabs, and plays it in a viewer: a local browser window, an MCP App inside Claude, or a page on vizmode.ai. People can share a story by link, publish it to a reviewed public gallery, group stories into series, and buy voice minutes.

The same core runs locally (`packages/host-local`, a stdio MCP server writing sessions to disk) and hosted (`packages/mcp`, a Worker and its Durable Objects). One of the project's fixed rules is "local first: hosting wraps the same core and never forks its logic" (`CLAUDE.md`). That rule shapes the hosted design: a story's Durable Object holds an instance of core's `Session`, unchanged, and supplies it with host interfaces for storage, speech, compiling and rendering.

## The system as a whole

### Packages

The repository is a pnpm workspace of nine packages under `packages/`. Six are libraries or local tools; three are deployed Workers.

- **`scene`**: the isomorphic scene evaluator, which turns component code, scene data and params into keyed primitives. No DOM and no Node APIs, so the browser and the server share it.
- **`core`**: host-agnostic sessions, beat validation and commit, snapshots, narration orchestration and the MCP tool definitions. It depends only on host interfaces (`SessionStore`, `Compiler`, `Evaluator`, `Rasterizer`, a TTS provider, and so on).
- **`viewer`**: the page that plays a story, built with Vite into several bundles (the player, the MCP App shell, the standalone export).
- **`ui`**: the design system.
- **`host-local`**: the `vizmode` CLI, local MCP server and local viewer. It is not deployed.
- **`auth`** (Worker `vizmode-auth`): the OAuth authorization server, sign-in with Google and GitHub, people, sessions, usage limits, voice-minute credits, billing and promo codes.
- **`mcp`** (Worker `vizmode-mcp`): the MCP endpoint at `mcp.vizmode.ai`, the stories' and studios' Durable Objects, the public writer, the engine's isolates, and the RPC entrypoints the site calls.
- **`site`** (Worker `vizmode`): vizmode.ai in Astro with server rendering: the home page, gallery, story pages, a person's stories, account pages and docs.

A tenth directory, `packages/host-cf`, is the first Cloudflare spike. It is ignored by git (`.gitignore`) and outside the workspace; `STATUS.md` says `packages/mcp` superseded it.

### Three Workers, split by trust

`PLAN.md` ("The hosted service") states the split: "Three Workers, split by trust and by what they load, not by feature."

- **`vizmode-auth`** holds the only provider secrets (Google, GitHub, Stripe), the OAuth grant store, and every person's record. Its routes are paths on the apex, `vizmode.ai`, because it is the issuer (`packages/auth/wrangler.jsonc`, `env.production.routes`).
- **`vizmode-mcp`** holds the ElevenLabs and Anthropic keys, every story, and the Worker Loader that runs untrusted component code in isolates. It serves no pages of its own in production.
- **`vizmode`** (the site) holds no secrets and no Durable Objects. It renders pages, calls the other two over service bindings, and keeps public pages in the edge cache when that is turned on.

The Workers call each other only through named RPC entrypoints on service bindings, never over the public network:

- the site binds `vizmode-auth`'s `AuthRpc` and `vizmode-mcp`'s `ViewerRpc` and `SiteRpc` (`packages/site/wrangler.jsonc`);
- `vizmode-mcp` binds `AuthRpc` (`packages/mcp/wrangler.jsonc`);
- `vizmode-auth` binds `vizmode-mcp`'s `MemberRpc`, which a work account's retention alarm uses to delete the account (`packages/auth/wrangler.jsonc`).

Each binding carries `props: { caller: "<worker>" }`, and each entrypoint checks it before doing anything (`AuthRpc.#caller` in `packages/auth/src/service.ts`; `SiteRpc`, `ViewerRpc` and `MemberRpc` in `packages/mcp/src/`). The reason, from the comments: only a Worker's own configuration can set a binding's props, so the check proves which Worker is calling.

### How a request flows

**An MCP tool call from Claude** (`packages/mcp/src/service.ts`, function `mcp`):

1. `VizModeService.fetch` receives `POST /` on `mcp.vizmode.ai`. It refuses a browser `Origin` other than its own.
2. `workers-oauth-provider`'s `OAuthResourceServer` checks the bearer token by calling `AUTH.validateToken` over the service binding. In `vizmode-auth`, the library checks the token against its KV store, and then the person's `PersonDomain` confirms the grant still stands (`packages/auth/src/oauth/oauth.ts`, `oauth-grants.ts`).
3. The Worker applies per-person rate limits (`MCP_LIMIT`, 300 a minute, or `VIEW_LIMIT` for the in-chat view's reads), counting each message of a JSON-RPC batch.
4. It calls the person's `StudioDomain` (`ensure`, then `conversation`, `start`, `has` or `switchTo`) to decide which story the call is for. The studio maps a conversation id, which this Worker mints because the SDK's stateless serving gives none, to a story id. A call naming no story starts one.
5. It forwards the request, without the `Authorization` header and with headers naming the caller's studio, the client and whether views render, to that story's `StoryDomain` at its internal `/mcp` path. The story's object runs the MCP SDK handler over core's `Session`.
6. Engine work (checking a beat, drawing a frame) leaves the object for a Dynamic Worker loaded through `LOADER`. Speech passes the global `VoiceDomain` gate, then ElevenLabs. Audio and pictures go to R2 by content key, after the story "holds" each key in the `AssetDomain` registry.

**The owner watching their own story on vizmode.ai:** the site's middleware asks `AuthRpc.siteVisitor` who owns the session cookie (one `PersonDomain` call, plus an `IssuerDomain` call for a work account). It forwards the viewer API's paths, including the WebSocket upgrade, to `ViewerRpc.fetch` with the person's id in a header (`packages/site/src/viewer.ts`, `packages/mcp/src/viewer/viewer-rpc.ts`). `ViewerRpc` checks the story is the person's and hands the socket to the `StoryDomain`, which accepts it with WebSocket hibernation (`packages/mcp/src/viewer/viewer-ops.ts`).

**A visitor reading a public story page:** if the edge cache is on and the request has no session cookie, the site answers from the Workers Cache API. Otherwise it calls `SiteRpc`, which reads the D1 read model and R2 only. No Durable Object is on this path (`packages/mcp/src/reads/reads-ops.ts`). In production the edge cache is still off, because the purge token has not been created (`STATUS.md`), so today every visitor read reaches D1's primary.

**Sign-in:** the browser goes to `vizmode-auth`'s `/signin`, then to Google or GitHub with sealed state, and back. The person's id is derived from the provider and subject, the session is written in their `PersonDomain`, and a cookie is set on the apex, which the site reads (details under "Identity, auth and secrets").

## Decomposition: the Durable Objects

### The classes, and what one instance is

Every Durable Object is reached by `idFromName` on a natural name, through a small client function per class (`*-client.ts`). None uses `newUniqueId`.

| Class | Worker | One instance per | Named by | What it holds |
|---|---|---|---|---|
| `StoryDomain` | mcp | story ("explainer") | story id | the beat log, libraries, drafts, events, narration state, poster, shared snapshots, usage outbox, viewers' sockets |
| `StudioDomain` | mcp | person | person id | their list of stories, each MCP conversation's current story, viewer settings, series and their order, the series submission queue |
| `PublicDomain` | mcp | the service (one) | `"public"` | everything public: story pages and share flags, gallery submissions and review decisions, series pages, handles, votes, views, rankings; also the maintainer's feedback index, review verdicts and the stories census |
| `AssetDomain` | mcp | shard of asset keys (16) | shard number | which stories hold each R2 asset key |
| `VoiceDomain` | mcp | the service (one) | `"voice"` | in memory only: the gate on concurrent ElevenLabs requests |
| `PersonDomain` | auth | person | person id | identity, sessions, handoff codes, usage counters and limit buckets, the voice-minute ledger, Stripe events, promo redemptions |
| `IssuerDomain` | auth | issuer of identity assertions (one per Claude organization, or per registered IdP) | issuer URL | registration, spent assertion ids (replay), the bucket on accounts it creates |
| `DirectoryDomain` | auth | the service (one) | `"directory"` | registered issuers, work accounts by email digest, promo code listing, a per-address guard on promo guessing, the people census, the billing audit log |
| `PromoDomain` | auth | promo code | the normalized code | the code's definition and every use of it |

### Why the cuts fall where they do

**A story is its own object** because a story is the unit of editing, and core's `Session` is a single-threaded, in-memory object over one story's record. Putting it in one Durable Object gives the commit transaction a single writer, lets the object hold viewers' WebSockets for that story, and lets the record live in DO SQL beside everything else that changes with it (`packages/mcp/src/story/story-domain.ts`). Every RPC method and the `fetch` entry take a `caller` naming a studio, and `#check` refuses any studio but the story's own.

**A person's studio is its own object** because it owns what spans their stories: the list, the conversations, and series membership and order. `PLAN.md` ("Series", "Data model") says "the studio is the authority for membership and order." The studio makes each story before recording it, "so a recorded explainer always exists" (`newExplainer` in `packages/mcp/src/studio/studio-ops.ts`).

**People live in `vizmode-auth`, not `vizmode-mcp`.** A person's `PersonDomain` and their `StudioDomain` share one id, the person id, but they are two objects in two Workers. Identity, money and limits sit with the secrets that guard them. Usage limits are there too: `PLAN.md` quotes the owner, "efficient usage tracking and rate limiting too. Both presumably a good fit for the account DO", and the plan explains that a token bucket checked in one object is "exact because the object is single-threaded."

**Promo codes are one object per code.** This is a per-name object, so its reason matters. A code is a counter with a hard total ("50 uses, once per account") that many people may hit at the same moment, such as a classroom. One object per code gives an exact count with a check-and-reserve that has no `await` in between. Codes are made only by the maintainer, are few, and are never on a read path. The per-account limit lives in the person's ledger, so each use spans two objects, and `notebooks/costs.md` ("Promo codes", "The protocol between the two objects") specifies a four-step reserve and commit protocol between them, covered below under "Storage". A code nobody made also has an object, since any guess names one, so the object writes nothing for an unknown code ("guesses don't create storage").

**Issuers are one object per issuer** because an identity assertion's `jti` must be spent exactly once, and the issuer is the scope of that uniqueness. The comment on `IssuerDomain` says it "answers one request at a time, so what it says of a jti or of the bucket is exact" (`packages/auth/src/issuer/issuer-domain.ts`).

**Assets are sharded, not per-asset or global.** R2 stores narration and pictures by content digest, one copy for every story that uses the same words or image, forks included. So deleting a story may delete an asset only if no other story holds it. `packages/mcp/src/asset/asset.ts` explains the design: a story holds a key in its shard before it relies on it; only the shard deletes, and only when no story holds the key; while a key is being checked or deleted, a hold on it waits. The shard count is fixed at 16, by FNV-1a of the key, "never changed once set."

### How aspects compose within a Domain

Each Durable Object follows the aspect pattern of the backend skills. One directory per concern, each with its own type file (`story.ts`, with `Ref`, `Def`, `Val` and `Context`), SQL layer (`*-sql.ts`), operations (`*-ops.ts`) and, where needed, an R2 or D1 layer (`*-r2.ts`, `*-d1.ts`). Files import each other under capitalized namespaces (`StorySql`, `PosterOps`).

`StoryDomain` shows the composition. Its class imports eleven aspects (`story`, `engine`, `media`, `poster`, `usage`, `freeze`, `narration`, `shared`, `viewer`, `export`, `card`), and its `migrations()` function concatenates their migration lists. `applyAspectMigrations` (`packages/mcp/src/util/migrations.ts`) keeps an `AspectMigration` table of `(aspect, version)`, so each aspect numbers its own migrations and a wake costs one read when nothing is new. The migration files themselves live under `packages/mcp/migrations/<aspect>/` and `packages/auth/migrations/<aspect>/`.

Each aspect's operations take an access object (`{ context }`) holding the environment, the storage and the entity row. Aspects share the object's SQL and its one alarm, but not each other's code paths: the class's `alarm()` asks each aspect whether it is due and for its next time (see "Async work").

Two things differ from the skills' default shape. First, cross-object calls are JavaScript RPC methods on the Durable Object classes, not HTTP routes through a dispatch tree; `PLAN.md` calls this "the newer aspect pattern, with JS RPC instead of `fetch` to fake hosts for internal calls." `StoryDomain` keeps a `fetch` only for its two streaming entries, `/mcp` and `/live`. Second, there is no actor queue (covered under "Async work").

### What is global, and why it does or doesn't become a bottleneck

Three objects are shared by every tenant: `PublicDomain`, `VoiceDomain` and `DirectoryDomain`. `AssetDomain` is shared too, but in 16 shards.

**`PublicDomain` is the instructive case.** It exists because some facts must be checked and changed in one step without knowing whose story or page a stranger's id names: that a page id maps to a story, that a handle is free, that a vote is not the author's own, that a gallery query sees a consistent set. `packages/mcp/src/public/public.ts` gives the reason: "One object, since a share id or a gallery id must be found without knowing whose story it names, and the gallery is searched whole."

Until 2026-12-08 it also served every public read, until review caught it and the reads moved out (`PLAN.md`; `notebooks/hosting.md`, "Public reads leave the PublicDomain"). The notebook gives the reason: "A Durable Object coordinates one entity's writes. It is not a database for everyone's reads: a single global one serializes every page view in the world through one thread in one place." Before the change, one published story's page cost seven calls to the one `PublicDomain`, and a shared story's page cost fourteen, half to its own `StoryDomain`.

The fix kept the object as the single writer and moved every reader to a read model in global D1, mirrored by the object through a transactional outbox (details under "Storage"). The read functions take a `ReadEnv` type with no Durable Object binding in it, so the compiler refuses a read that reaches an object, and `packages/mcp/test/reads.test.ts` counts Durable Object calls at run time (`VIZMODE_COUNT_DO`, `packages/mcp/src/util/do-count.ts`). Measured locally with 200 concurrent views of one story: 1,400 `PublicDomain` calls and 14.0 s before; no Durable Object call and 9.5 s after with the edge cache off, 3.5 s with it on. The notebook warns that local latency flatters the object, since locally it runs in the same process as the Worker.

What still passes through the `PublicDomain`, all writes:

- sharing and unsharing, publishing, review decisions, series pages, handle claims;
- votes, mirrored to D1 before the voter is answered;
- views, one call per play of any public story, sent with `waitUntil` so the page never waits on it, and added up by the alarm every few minutes (`packages/mcp/src/view/view-ops.ts`);
- the census of stories, told by each studio as its counts change;
- the maintainer's review queue, verdicts and feedback.

So the object still sees traffic proportional to public activity. Views are the largest stream. The notebook considered a Queue and declined it: its messages would carry the visitor's address before the object's daily secret hashes it, and the privacy page promises nothing stored identifies anyone. Batching views correctly "means hashing in the Worker with a salt the PublicDomain publishes each day. Not built." (`notebooks/hosting.md`). Each vote and each other change also waits, before answering, for a D1 batch written on the object's single write chain (`#serial` in `public-domain.ts`). Concurrent changes coalesce, since one drain writes every entity marked dirty, up to 200 **(inferred from `MirrorOps.drain`)**. No production throughput figure for the object is recorded.

**`VoiceDomain`** is global on purpose. ElevenLabs enforces a concurrency limit per account, and VizMode has one account, so the limit is a global fact. The object holds a first-come-first-served gate in memory only (`packages/mcp/src/gate/`): slots up to the account's limit as ElevenLabs reports it in response headers, a shared backoff after a 429, and slots reclaimed after a minute. It stores nothing; a restart forgets its slots and ElevenLabs' refusals cover the moment. Its throughput need is bounded by the external limit (10 concurrent requests by default, `VIZMODE_VOICE_CONCURRENCY`), so the gate's own capacity is far above the traffic it can admit **(inferred)**. Its header says "it is on no read path."

**`DirectoryDomain`** handles rare things by design: issuer registration, a work account's first assertion, the maintainer's lookups, promo guessing per address. Two flows are proportional to activity, though. Each `PersonDomain` tells the directory every new ledger entry for the billing audit log, after each change that moves minutes or money, which includes every usage report that spends voice minutes (`packages/auth/src/audit/audit.ts`; `notebooks/costs.md`, "The directory's log"). And each person's object tells the census its changed totals. The 2026-12-08 audit in `notebooks/hosting.md` judged the directory "fine as it is" because none of its calls is a page view. The audit-log stream was added later, on 2026-12-12, and nothing in the record weighs it against the directory's capacity **(inferred: a possible future hotspot, not one the notes discuss)**.

**`IssuerDomain`** is not global but is per organization. It is read on every signed-in page of a work account, for the organization's name, and spent once per member per hour by auto-connect token exchanges. The hosting notebook says it "could be cached in the person's record if one organization's members ever make it hot." The `EMA_LIMIT` rate limit, 600 exchanges a minute per issuer, is commented as "some 36,000 members of one organization at once."

## Storage

### What lives where

**DO SQL** holds every entity's own state, and is the default. That covers stories (`Story`, `Beat`, `Library`, `Edit`, `Image`, `Event`, `Change`, drafts and checks), studios (`Studio`, `Explainer`, `Conversation`, `Series`, `SeriesStory`, `SeriesQueue`), the public writer's tables (`Share`, `Publication`, `Handle`, `Vote`, `VoteTally`, `ViewCount`, `RankSnapshot`, series pages, the FTS5 gallery index, and the mirror's outbox), people (`Person`, `Session`, `Handoff`, `SiteLink`, `UsageMonth`, `LimitBucket`, `CreditEntry`, `StripeEvent`, `PromoRedemption`), and the smaller objects' state. Outboxes live in DO SQL too: `UsageOutbox` in each story, `MirrorDirty` and `MirrorPurge` in the `PublicDomain`, `CensusSent` and `AuditTold` in each person or studio.

**Global D1** holds exactly one thing: the read model of what is public (binding `reads`, database `vizmode-reads`, schema `packages/mcp/migrations/reads/0001-initial.sql`). It has the same tables and columns as the `PublicDomain`'s, "so the gallery's queries run in D1 as written", with looser constraints, since "the writer enforces them, and a mirror written key by key must never refuse a row the writer holds." It has its own FTS5 index. The `PublicDomain` is its only writer and applies its schema itself as it wakes, tracked in its own storage, with idempotent statements. VizMode does not use D1 for cross-Domain lookups such as handle-to-person, as the skills describe global D1's usual role; those lookups are rows in the `PublicDomain` and, for readers, in the read model.

**There is no per-Domain D1 and no Vectorize.** Gallery search is FTS5, both in the writer's DO SQL and in the D1 read model.

**KV** holds one thing: `workers-oauth-provider`'s grant store (`OAUTH_KV`): clients, grants and tokens, by hash, as the library keeps them. VizMode's own code writes no KV. Its eventual consistency matters in one place, account deletion, covered below.

**R2** holds blobs:

- `media` (`vizmode-mcp`): narration audio and its timing, and pictures, under content-digest keys (`assets/<key>`, `packages/mcp/src/media/media-r2.ts`), shared across stories; plus each story's poster, share card, exported page, frozen submission snapshots, shared-link snapshots (`shared/<story>/<revision>`), review renders and series files.
- `AUDIT_ANCHORS` (`vizmode-auth`): one object a day holding the billing audit log's row count and head hash, in a bucket with a ten-year lock rule (`notebooks/costs.md`, "The anchor").

**Static assets** (the viewer's bundles, fonts) are a Workers assets binding. The engine's and rasterizer's code are bundled as Data modules, decoded only when an isolate is made, because a Text module of the engine's 12 MB would stay in the JavaScript heap of every isolate that loads the Worker, every Durable Object's included (`packages/mcp/src/engine/isolates.ts`).

### Names, identifiers and uniqueness

- **Person id.** The first 16 bytes of SHA-256 over `vizmode-person`, the provider and the provider's subject, as hex (`personIdOf`, `packages/auth/src/person/person-ops.ts`). It is deterministic, so sign-in needs no lookup or claim: the same account always lands on the same `PersonDomain`. The same email at two providers is two people on purpose: "linking by email alone would let whoever controls an address at one provider into the other's studio." Work accounts use the issuer and the member's identifier as the subject.
- **Studio id.** The person id.
- **Story id.** A UTC timestamp plus four random bytes (`explainerName`, `packages/mcp/src/studio/studio-ops.ts`). "Names are one space across everyone's explainers", and the name is not a secret, since every route checks ownership. Uniqueness rests on randomness. A collision would surface as `StoryDomain.create` refusing with 409 because the object already holds a story; `newExplainer` does not retry **(inferred from the code; at four random bytes per second the odds are small but not negligible at high creation rates)**.
- **Page ids and gallery ids.** 128 random bits, base64url (`newShareId`, `packages/mcp/src/share/share.ts`). `Share.shareId` is the primary key in the `PublicDomain`, and `Share.storyId` is `UNIQUE`, so a story has one page.
- **Handles.** Settled by SQL constraints in the `PublicDomain`: `Handle.handle` is the primary key, and a partial unique index allows one live handle per person (`packages/mcp/migrations/handle/0001-initial.sql`). A released handle stays held for its former owner, then for no one, until its hold ends. Claiming a handle renames the credit on the person's published stories in the same synchronous transaction (`claimHandle`).
- **Votes.** One per person per story, in the `PublicDomain`, cast inside `transactionSync`.
- **Promo codes.** The code's normalized text names its object, so the object is the uniqueness check: creation refuses a code made before. The directory keeps a listing for the maintainer.
- **Assertion ids (`jti`).** Spent once in their issuer's object.
- **Series.** `seriesId` is random per studio; a series page id is 128-bit like a story page's.

### The single writer of each fact

- A story's content and history: its `StoryDomain`.
- Which stories a person has, each conversation's current story, series membership and order: their `StudioDomain`.
- Everything public (pages, share flags, publications, review decisions, handles, votes, views, rankings, public series pages): the `PublicDomain`. D1's read model is its projection.
- Identity, sessions, usage, the minutes ledger, billing events, redemptions: the person's `PersonDomain`.
- Which stories hold an asset, and deleting an asset from R2: the asset's `AssetDomain` shard.
- A promo code's total uses: its `PromoDomain`. Its per-account uses: the person's `PersonDomain`.
- OAuth clients, grants and tokens: `workers-oauth-provider`, in KV.
- The audit log, the people census, the issuer listing and the member index: the `DirectoryDomain`.

### Writes that touch more than one place

VizMode has no distributed transaction. Each multi-place write is ordered, idempotent, and retried by whoever owns the outcome. The patterns, from strongest to weakest:

**The public mirror: a transactional outbox filled by triggers** (`packages/mcp/src/mirror/`). Every mirrored table in the `PublicDomain` has insert, update and delete triggers, generated from one TypeScript spec, that mark the owning entity dirty (`story:<id>`, `vote:<story>:<person>`, `handle:<handle>` and so on) in `MirrorDirty`, and mark edge-cache tags to purge in `MirrorPurge`, all in the same transaction as the change. The reason: "no write path can forget, including ones written later." Each mark takes the next value of a counter that only grows, and a drain clears an entity only if nothing marked it again while D1 was being written.

After each committed change, before answering, the object drains: it reads each dirty entity whole from its own rows in one synchronous step and writes it whole to D1, deleting its rows there and inserting the current ones, in D1 batches. Writes run one at a time on the object's chain, "so D1 is written in the order rows were read." A failed batch backs off (1 s, 5 s, 30 s, 2 min, then every 10 min) and the alarm retries "forever." So the read model "can lag, but never stays behind." Reads open a D1 session at the primary (`withSession("first-primary")`), which gives a person read-your-writes on their next page. Read replicas are deliberately not used: "a replica a moment behind would refill the edge with what a purge had just removed."

**Revocations go to D1 first.** Unsharing, unpublishing, deleting a story, a review decision against a published story, and deleting an account are written to D1 and purged from the edge before the `PublicDomain` commits them (`#revoking`). If D1 cannot take the revocation, the change is refused with a 503 and nothing changes anywhere. While a revocation is under way it is held in memory, and every mirror batch applies it again last, so a drain that read rows from before the commit cannot put back what the revocation removed. The notebook names this as a departure from the skills' "DO-first" rule and gives the reason: "a mirror that failed after the commit would have left an unpublished story readable until a retry." The trade-off is availability: when D1 is down, nobody can unshare or delete.

**Usage: an outbox with sequence numbers** (`packages/mcp/src/usage/usage-ops.ts`). Costly work is admitted once, before it starts, by an RPC to the person's `PersonDomain` (`AUTH.admitWork`). What the story actually did is written first to its own `UsageOutbox`, numbered, and sent in batches after the work. `PersonDomain` keeps `UsageSource(personId, sourceId, appliedSeq)`, so "a report sent again changes nothing twice." A failed report is resent by the story's alarm. Admission is on the path of a new story and of speech; reporting is not.

**Census and audit: tell the difference, remember what was told.** Each person's and studio's object keeps what it has told the census (`CensusSent`) and sends only the change, so a telling sent twice counts once and a failed one is folded into the next (`packages/auth/src/census/census.ts`). The audit works the same way with `AuditTold`, and the directory verifies each entry's hash and its link to that ledger's previous entry as it appends. The ledger itself is hash-chained inside each `PersonDomain`, appended in the same synchronous run as the change that caused it. The SHA-256 is synchronous (`@noble/hashes`) on purpose: an `await` on WebCrypto would let another request into the object between reading the last entry and writing the next (`notebooks/costs.md`, "What is chained, and how").

**Promo codes: reserve, decide, tell** (`notebooks/costs.md`, "The protocol between the two objects"). The person's object writes a pending use first, so a second try a moment later already counts it. The code's object checks and reserves in one synchronous step. The person's object decides once, committed or released. Then it tells the code. Each step is idempotent and keyed by a random use id. Lost replies are covered by the code's alarm, which asks the person's object what it decided once the hold expires. The notes walk through each failure point.

**The asset registry: hold before relying.** A story holds a key in its shard before storing or naming the asset; only the shard deletes, and only when no story holds it. Assets that predate the registry are marked `legacy` and never deleted until the maintainer's backfill has every older story declare its holdings and "seals" the registry.

**Deletion: ordered, idempotent steps, repeated by the caller.** Deleting a story in the studio (`deleteStory`, `packages/mcp/src/studio/studio-ops.ts`) asks the `PublicDomain` to forget it, deletes the story's object (R2 files, asset holds, a final usage flush, then `deleteAll`), asks the `PublicDomain` to forget it again in case anything reappeared, and only then unlists it. Closing an account deletes stories in batches of 25, then revokes OAuth grants, then deletes the person (`packages/auth/src/account/account-close.ts`), so "a run that stops part way leaves the person able to sign in and ask again." Because KV's lists lag its writes, a grant made moments before can escape revocation; the check on every token that the person still exists closes that gap.

**Best-effort pushes.** Two cross-object updates have no outbox. A story tells its studio its listing (title, beat count, narration state) after a change, and "a failure only leaves it stale" (`story-ops.ts`). A studio commits a series change in its own transaction and then pushes the series' whole state to the `PublicDomain` (`SeriesOps.run` and `tell`, `packages/mcp/src/series/series-ops.ts`); if that push fails, the error reaches the caller after the local commit, and the public copy stays behind until the next change or a retry **(inferred from the code; the notes do not discuss this case)**.

## Scale

**What grows with tenants and users:**

- `PersonDomain` and `StudioDomain` objects: one each per person who has signed in.
- `StoryDomain` objects: one per story, including empty ones. A tool call that names no story starts one; a studio's sweep discards empty ones after a day idle and drafts that never showed a beat after 30 days (`EMPTY_IDLE_MS`, `studio-ops.ts`).
- R2 media, deduplicated by content across stories.
- Rows in the `PublicDomain` and the D1 read model: one page per story that was ever shared or listed, one handle per person with a public page, votes, view counts, ranking snapshots.
- `IssuerDomain`s: one per organization using auto-connect.

**What grows with traffic:**

- MCP calls: per-person and per-story objects, plus a KV read and a `PersonDomain` call per token check. No singleton is on this path except the `VoiceDomain` gate when speech is made and an `AssetDomain` shard when an asset is held.
- Public page views: D1 reads, or the edge cache when on. One `PublicDomain` call per play, off the response path.
- Signed-in page views on the site: one `PersonDomain` call per page (`siteVisitor`), and one `IssuerDomain` call for work accounts.

**Hot paths and architectural caps:**

- **The `PublicDomain`** remains one object for every public write. That is a hard cap on the rate of public changes and view counts. No production measurement of its throughput is recorded.
- **The `DirectoryDomain`** is one object receiving every ledger entry and census change **(inferred cap, not discussed in the notes)**.
- **The `AssetDomain`** has 16 shards, fixed. Changing the count would mean moving every key's holders **(inferred)**.
- **D1's primary** takes every public read while the edge cache is off, which is production's state today. With the edge cache on, it would see only misses.
- **Memory.** A Worker or Durable Object isolate has 128 MB, and objects of one class share an isolate. This is why the engine never runs in a Durable Object: it measured 31 MB loaded and 49 MB after four stories, with transient peaks, so engine work runs in Dynamic Workers through the Worker Loader, one isolate per set of library versions, or per person for stories with their own components (`PLAN.md`, "Why the engine runs in Dynamic Workers"; `packages/mcp/src/engine/isolates.ts`).
- **External limits.** ElevenLabs concurrency, gated globally. Cloudflare's purge-by-tag rate, which the outbox batches at up to 100 tags a request.
- **Per-identity rate limits** (Workers rate-limiting bindings): `MCP_LIMIT` 300 a minute per person, `VIEW_LIMIT` 3,000 a minute per person, `PAGE_LIMIT` 600 a minute per address, sign-in, token and registration limits per address, and `EMA_LIMIT` per issuer. Costly or abusable work also has exact token buckets per person in `PersonDomain` (`LimitBucket`): voice, new stories, exports, publications, checkouts, votes, promo tries and pictures fetched by address (`LimitedKind`, `packages/auth/src/usage/usage.ts`). The review agent's daily cap per person is kept separately, in the `PublicDomain`'s review gate.

## Async work

VizMode uses alarms, in-memory serialization, one Workflow, one cron trigger and `waitUntil`. It uses **no actor queue and no Workers Queue**.

**Alarms, one per object, earliest wins.** A Durable Object has one alarm, and several aspects want it. Every aspect asks for a time through `alarmBy` (`packages/mcp/src/util/alarm.ts`), which sets the alarm only if none is set sooner. The handler runs every aspect that is due and asks again for each aspect's next time. Each aspect keeps its own due time in its own table (`Poster.due`, `NarrationRetry`, `Freeze`, the mirror's `due` columns). This replaced bare `setAlarm` calls after a real bug: the `PublicDomain`'s handler computed its next time, awaited other work during which a view set an earlier alarm, and then overwrote it, leaving a view uncounted until midnight (`notebooks/hosting.md`, "One alarm, earliest wins"). A test now holds the alarm mid-run to reproduce it.

What runs on alarms:

- `StoryDomain`: keeping frozen snapshots of submissions, retrying narration that failed or hit the hourly limit, keeping the shared-link snapshot after a change, drawing the poster two seconds after the last change, and resending usage reports.
- `StudioDomain`: the sweep of empty stories, the series submission queue, and retries of an account's final deletion.
- `PublicDomain`: rolling up views, re-ranking the gallery, forgetting each day's view secret and digests, sweeping submissions into the review agent, asking stories to prepare snapshots, and retrying the mirror.
- `AssetDomain`: retrying R2 deletions.
- `PromoDomain`: resolving reserved uses whose hold expired.
- `PersonDomain`: deleting a work account 180 days after its last assertion.

**In-memory serialization instead of an actor queue.** Where work must not interleave, VizMode uses one of three things. Synchronous transactions (`transactionSync`) with no `await` between read and write, as in votes, handle claims and every ledger append. Promise chains held in memory, such as the `PublicDomain`'s `#serial` for D1 writes and `Serial` for census tellings. And single-flight promises (`#drawing ??= …`, `#exporting`, `#preparing`, `#sharing` in `StoryDomain`), so a second request waits for the first's result. Durable work that must survive eviction is in DO SQL as rows with due times, which the alarm drains. Nothing in the code or notes says why the actor queue of the skills was not used **(inferred: the per-concern due columns cover the same need, with each aspect owning its own retry state)**.

**One Workflow: the gallery's review agent** (`packages/mcp/src/reviewer/review-workflow.ts`). One instance per submitted revision, started by the `PublicDomain`'s sweep. Its header gives the reason for a Workflow over a Queue: "it keeps each step's result: a retry after the model has answered never asks, or pays, again." Steps load the frozen content, gate on daily and monthly caps (sleeping until the next day if needed), render pictures in the engine isolates, ask the model, and apply the decision in one `PublicDomain` step only if the submission is still that revision. Any final failure holds; it never approves.

**One cron trigger**, in `vizmode-mcp` only, at 03:17 UTC: the billing audit's daily anchor and reconciliation (`packages/mcp/src/audit/audit-daily.ts`). It runs in `vizmode-mcp` because that Worker holds the ElevenLabs key; it calls `AuthRpc.auditDaily` for the rest.

**`waitUntil`**: counting a view after the page has been answered.

**No Workers Queue.** The one place a queue was weighed, view counting, was declined for privacy, as described above.

## Identity, auth and secrets

**OAuth for MCP clients.** `vizmode-auth` runs `@cloudflare/workers-oauth-provider` 1.x (`packages/auth/src/oauth/oauth.ts`): Client ID Metadata Documents first, dynamic registration as a fallback, PKCE, tokens bound to one of two resources (the root endpoint and `/sandbox`), one scope (`explainers`) plus `offline_access`. Access tokens last an hour. Refresh tokens rotate on every use; a grant ends after a month unused or a year in all. `/authorize` is VizMode's own code. Every token check also asks the person's object whether the grant still stands, and revokes an orphaned grant on sight. Fetching a client's metadata document from a URL the client names is protected by the `global_fetch_strictly_public` compatibility flag and the sign-in rate limit.

**Sign-in with Google and GitHub** is VizMode's own, "after another codebase's `LoginProvider` and encrypted-state flow" (`packages/auth/src/signin/`). The flow state (provider, PKCE verifier, return target, a binding to a per-flow cookie) is sealed with AES-GCM under `VIZMODE_AUTH_KEY` and must match the browser's binding cookie on return. A verified email is required. Return URLs are fixed. A local stand-in provider exists for development and tests and opens only with a loopback issuer and a loopback request, so a deployed Worker, whose issuer is https, cannot offer it; `packages/auth/test/production.test.ts` checks that.

**Sessions.** A session cookie holds `<personId>.<secret>`; the person's object stores only a digest of the token (`packages/auth/src/session/session.ts`). The person id prefix lets any Worker route the cookie straight to the right `PersonDomain` without a lookup. Sessions are bound to the origin that issued them. The site and the issuer share the apex, so the site reads the same cookie through `AuthRpc.siteVisitor`.

**Auto-connect for organizations.** Claude can exchange a signed identity assertion for an access token (the JWT bearer grant). The `IssuerDomain` spends each `jti` once. Work accounts are separate people from any Google or GitHub account, have eight-hour site sessions opened by single-use links, and are deleted after 180 days without an assertion.

**Service-to-service calls** are service bindings to named entrypoints, each checking the `caller` prop. Inside `vizmode-mcp`, Durable Objects are never reachable from the network: the Worker passes the caller's studio in a header on the one `fetch` path and as an argument to every RPC method, and the object checks it against the story's owner.

**Secrets** are `wrangler secret` in production and `.dev.vars` locally; committed configs name none. `env.production.secrets.required` makes a deploy fail while one is missing.

- `vizmode-auth`: `VIZMODE_AUTH_KEY` (32 bytes, seals sign-in state), `VIZMODE_CONSENT_SECRET` (signs remembered consent), the Google and GitHub client ids and secrets, and optionally `STRIPE_SECRET_KEY` (a restricted key in production) and `STRIPE_WEBHOOK_SECRET`. Billing stays off until both Stripe secrets exist.
- `vizmode-mcp`: `ELEVENLABS_API_KEY` (required, read only on the server, never sent to a viewer or an isolate), and optionally `ANTHROPIC_API_KEY` (read only by the review Workflow), `VIZMODE_REVIEW_TOKEN` (the maintainer's routes, which do not exist without it), and `CLOUDFLARE_PURGE_TOKEN`.
- The site holds none.

No application-level encryption of stored data was found beyond hashing session tokens, codes and the view digests. Key rotation for `VIZMODE_AUTH_KEY` or the consent secret is not described **(not found in the code or notes)**. The engine isolates get no bindings and no network.

## Deployment and configuration (summary)

- **Environments.** Each Worker's `wrangler.jsonc` top level is local development; `env.production` is vizmode.ai. Bindings are not inherited by an environment, so each is listed twice, and `packages/mcp/test/production.test.ts` and `packages/auth/test/production.test.ts` check the lists agree. Production names match local names so service bindings and `wrangler secret --env production` name one Worker.
- **Routes.** The site takes the apex as a custom domain; `vizmode-auth`'s path routes on the apex outrank it, so sign-in and OAuth paths are its own. `mcp.vizmode.ai` is a custom domain. `workers_dev` and preview URLs are off, so each Worker has one origin.
- **Bindings.** As listed above, plus the Worker Loader, Workflows and the assets binding on `vizmode-mcp`. Rate-limit namespace ids are the Workers' own numbering, not account resources.
- **Ids out of the repository.** `packages/mcp/scripts/deploy.ts` deploys all three Workers in dependency order (auth, then mcp, then the site) from `wrangler.deploy.jsonc` copies that git ignores, because wrangler writes created resource ids back into the config it deployed from. D1 and R2 are found by name, and KV is created on the first deploy. The deploy refuses a dirty tree, an unpushed HEAD, or a HEAD that has not passed CI's fast lane, unless `--skip-ci=<reason>`.
- **Migrations.** Durable Object classes use wrangler's `migrations` tags (`v1` to `v4` in `vizmode-mcp`, `v1` to `v3` in `vizmode-auth`). DO SQL migrations are per aspect, applied on wake. The D1 read model's schema is applied by the `PublicDomain`. Filling D1 after the first deploy was a backfill the maintainer runs (`review reads backfill --yes`, then `review reads verify`), not an automatic step, by the coordinator's decision.

## Testing

All tests run on `node:test`. There are about 350 test files. Unit and integration tests live in each package's `test/` directory, end-to-end tests in `e2e/`.

- **Unit tests** cover pure logic, and storage through a fake of `SqlStorage` built on Node's own SQLite, which has FTS5 like workerd's (`packages/mcp/test/sqlite.ts`, `packages/auth/test/sqlite.ts`). Importing it makes Node load `.sql` migration files as text, so a storage layer's real migrations and queries run as written, without a Worker.
- **Integration tests** run both Workers in workerd under wrangler's `createTestHarness`, with their real `wrangler.jsonc` files joined by their real service binding, at the origins local development uses (`packages/mcp/test/stack.ts`, `worker.test.ts`). About 46 of `vizmode-mcp`'s test files run this way. Claude's side is the MCP SDK's client signing in through the stand-in provider; the viewer's side is its page, API and WebSocket. A site stand-in or the built site can be added.
- **No network.** `VIZMODE_NO_NETWORK` makes each Worker's `fetch` refuse anything but localhost and log a line every test looks for (`packages/mcp/src/util/net.ts`). External services are fixtures or recorded bodies. No test calls ElevenLabs, Stripe or Anthropic.
- **Faults and clocks by environment.** `VIZMODE_TEST_FAULTS` and similar variables, honored only with `VIZMODE_NO_NETWORK` set, inject failures (a D1 write that fails, an engine that overruns its CPU limit) and shorten timers (ranking intervals, retention, idle sweeps).
- **Architectural assertions.** `reads.test.ts` counts Durable Object calls on every visitor read and requires zero. The production-config tests check binding parity and that nothing in production can open the stand-in.
- **End-to-end tests** drive the hosted stack and the local loop in Playwright's own Chromium and WebKit (`packages/host-local/e2e/launch.ts`), with a fake voice.
- **CI** (`.github/workflows/`) runs build, check, lint, the unit and integration tests in six balanced shares, and a deploy dry run on every push. Browser tests run on main and nightly, with a production smoke test.

## Where VizMode departs from its own backend skills

Each of these is in the code; the reason is given where the code or notes give one.

- **JavaScript RPC between objects, not HTTP dispatch trees.** The skills' `backend-routing` and `backend-client` describe in-Domain routing by URL and typed HTTP clients. VizMode's clients wrap RPC stubs, and its Domains expose methods. `PLAN.md` calls this "the newer aspect pattern." `StoryDomain` keeps `fetch` only for MCP and WebSockets.
- **No actor queue.** Retry and deferred work live in per-aspect tables with due times, drained by one alarm through `alarmBy`, and in-memory single-flight promises (no stated reason; see "Async work").
- **Revocations are D1-first**, against the skills' "writes go DO-first and are mirrored to D1 after." The reason is stated and quoted above. Ordinary changes stay DO-first.
- **Global D1 as a projection of a singleton writer**, not as a lookup table from names to Domains. Names resolve in the writer's own SQL.
- **No per-Domain D1, no Vectorize, no Workers Queue.** None was needed; the one queue candidate was declined for privacy.
- **Integration tests under `node:test` with wrangler's harness**, not `vitest` with `@cloudflare/vitest-pool-workers`. `worker.test.ts` gives the reason: the newest pool "pins wrangler 4.124 and a workerd of August, older than the wrangler 4.171 and workerd this package runs and step 1 measured under, and it wants vitest, where the workspace runs every test with node:test." The `backend-integration-test` skill says "there is no equivalent for node:test"; the harness turned out to be one.
- **Tests in `test/` directories**, not co-located with the source as `backend-unit-test` describes. No reason is stated.
- **The `PublicDomain` read path.** Before 2026-12-08 the code contradicted the skills' own storage-tier guidance by reading through a singleton. The fix brought it back in line, and the notebook says "The backend conventions said so already."

## Weaknesses and open problems

From the code and the project's own notes:

- **The `PublicDomain` is still one object for every public write**, including one call per play of any public story. Batching views without storing an address needs a Worker-side hash with a daily salt the object publishes, which is not built (`notebooks/hosting.md`).
- **Every vote and public change waits for a D1 write before answering**, on one serialized chain. It buys read-your-writes, at a latency cost on every change **(inferred trade-off)**.
- **Unsharing and deleting depend on D1 being available.** If D1 cannot take a revocation, the change is refused.
- **The edge cache is off in production** until the owner creates a purge token, so D1's primary serves every public read today.
- **The `DirectoryDomain` takes every ledger entry**, through the audit log, and census changes from every person's object. The notes do not weigh this against one object's capacity **(inferred)**.
- **Fixed sharding.** `AssetDomain` has 16 shards, "never changed once set."
- **Enumerating objects needs Cloudflare's API.** There is no in-system index of every person or studio. The census and audit backfills list Durable Object ids through the account API (`packages/mcp/scripts/cloudflare-api.ts`), so they run only from the maintainer's machine with an account token.
- **Best-effort cross-object updates.** A studio's listing of a story, and the public copy of a series, can go stale after a failed push.
- **Unbounded small work.** A tool call with no `session` makes a new empty story, bounded only by `MCP_LIMIT` and swept after a day. Conversations are never pruned (`notebooks/security.md`, "Not fixed: risks that remain").
- **Per-account limits with free accounts.** "Spend scales with the accounts someone makes."
- **Refresh token reuse** is not detected by the OAuth library; `notebooks/security.md` records it as a library behavior worth reporting upstream.
- **Blocking an organization's issuer** does not revoke its members' access tokens until they expire, up to an hour, because refusing them at once "would cost an issuer lookup on every token check."
- **The shared standard engine isolate** lets one person's slow check stall others on the same machine for up to the engine's 30 s limit; keying isolates per person was "recorded and not taken."
- **A shared story's download page** still reaches its `StoryDomain`, since building it from the snapshot would need the exporter in a Worker.

## Where the documents and the code disagree

- `PLAN.md` ("The hosted service") says the site "binds `vizmode-auth` over RPC and `vizmode-mcp`'s Durable Objects by `script_name`, so a viewer's WebSocket goes straight to its explainer's object." The code binds no Durable Object in the site; it forwards the viewer API and the socket upgrade through `ViewerRpc`'s `fetch` (`packages/site/wrangler.jsonc`, `packages/mcp/src/viewer/viewer-rpc.ts`).
- `PLAN.md` says `vizmode-mcp` owns "the video job that drives the Container," and lists "the video Container" as step 5. No Container exists. Video is encoded in the person's browser with WebCodecs, decided on 2026-12-06 (`notebooks/viewer.md`, "Video downloads in the browser"), and the hosted `export.mp4` path answers 501 with directions (`packages/mcp/src/export/export-ops.ts`).
- `PLAN.md` ("Conventions") says "Tests: integration tests with `vitest-pool-workers`." The same document's "What step 2 decided," and the code, use wrangler's test harness under `node:test`.
- `PLAN.md` ("Series", "Data model") says "Public reads are one object's SQL." That predates the 2026-12-08 change; public series reads now come from D1.
- `PLAN.md` ("Packages") lists a `runtime` package and describes `host-cf` as the hosted wrapper. There is no `runtime` package (the viewer contains that code), and `host-cf` is an ignored spike superseded by `packages/mcp`.

## The reasons, in one place

For a reader testing whether a reason transfers, these are the reasons VizMode's code and notes give for its main choices, without judgment of whether they apply elsewhere:

- An object per story, because the editing session is single-threaded, in memory, and owns that story's sockets and record.
- An object per person, in each Worker, because a person's limits, money and lists are each checked by one writer, and the person id is derived so no lookup or claim is needed to find it.
- One object for what is public, because page ids, handles and gallery queries must be resolved without knowing whose story a stranger names. Readers were moved off it because one object "serializes every page view in the world through one thread in one place."
- Uniqueness of names by primary keys and unique indexes inside that one writer, not by an object per name.
- An object per name only where the name carries a contended exact counter or a spend-once set: promo codes and assertion issuers.
- A global object for a global external limit, holding nothing durable: the voice gate.
- A fixed set of shards where an exact reference count is needed per key and keys are many: the asset registry.
- Outboxes in the same transaction as the change, idempotent receivers keyed by sequence or by whole-entity replacement, and alarms that retry forever, so a lagging copy always catches up.
- The opposite order (external copy first) only where showing too much is worse than refusing the change.
