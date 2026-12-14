# githost's MCP server: the design (plat-git, 2026-12-12; rescoped the same day)

*The brief, from platform-lead, is to design githost's MCP server as VISION's V10a row (project/product, latest) and the headless agents need it. Agents act with their own tokens. The owner acts with their own sign-in: through app-only tools when a view is drawn inline, otherwise on githost's pages. githost-product withdrew the lead-in-chat notebook, so no chat model acts as the lead. This is design only: nothing is built until platform-lead says so. githost's code was read against main at 4d25ae57, and the MCP and Cloudflare documents on 2026-12-12; sources are at the end.*

## What it is

githost's MCP server serves two kinds of caller, with one set of tools:
- **Agents,** headless in Claude Code or the Agents SDK. This includes the program lead, whom the owner steers through Remote Control. Each acts with its own githost token. Agents read the record, commit to it, and ask and record decisions. Agents' tools never draw a view: they return data, and a link to githost's page where a person would want one, which the lead puts in its message to the owner.
- **The owner, in any of their own Claude chats,** with githost connected once by OAuth as the owner's connector. The token is the owner's own sign-in, and the chat acts as the owner (githost-product, notebooks/owner-connector-2026-12-12.md, from the owner-side note notes/owner-connector.md). The owner acts in two ways:
  - **by a tap in a view,** through an app-only tool bound to what was rendered;
  - **by asking Claude in the chat,** through a model-called tool, labeled as made through a Claude chat.

  The connector's tool names and arguments are the note's, so the owner can swap agent-programs' bootstrap connector for githost's with nothing else changing.

**Out of scope:** landing, merging, messages into sessions (V10's plugin), and running agents. Nothing here can be tried from claude.ai until githost is reachable from the internet, which is the owner's reserved call. Everything else is built and tested on this machine (see "Testing").

## Four facts from the current documents that shape the design

1. **MCP 2026-07-28 is stateless.** The changelog: "Remove protocol-level sessions and the `Mcp-Session-Id` header", and "remove the `initialize`/`notifications/initialized` handshake. Every request now carries its protocol version and client capabilities in `_meta`." Servers implement `server/discover`, and every POST carries `MCP-Protocol-Version`, `Mcp-Method` and, for `tools/call` and `resources/read`, `Mcp-Name`. That fits a Worker exactly: no Durable Object per session, and no session store.
2. **Claude.ai's documented OAuth follows the 2025-03-26 through 2025-11-25 authorization specs.** Its docs don't say which transport revision it speaks. So the server is **dual-era**: 2026-07-28 natively, and the 2025-06-18 and 2025-11-25 handshake for older clients, still without stored sessions (see "Endpoint and transport").
3. **Client registration is by Client ID Metadata Documents (CIMD).** Dynamic Client Registration is deprecated as of 2026-07-28 and kept only for compatibility. Claude uses CIMD when the authorization server's metadata has `client_id_metadata_document_supported: true` and lists `"none"` among `token_endpoint_auth_methods_supported`. Otherwise it falls back to DCR. githost offers CIMD only (see "Auth").
4. **MCP Apps (the `io.modelcontextprotocol/ui` extension, spec 2026-01-26) gives views and app-only tools.**
   - **Advertising:** a client advertises the extension as `capabilities.extensions["io.modelcontextprotocol/ui"] = {mimeTypes: ["text/html;profile=mcp-app"]}`.
   - **Linking a view:** a tool links its view with `_meta.ui.resourceUri` (a `ui://` resource).
   - **Visibility:** "Host MUST NOT include tools in the agent's tool list when their visibility does not include `"model"`", and "Host MUST reject `tools/call` requests from apps for tools that don't include `"app"`."
   - **What the model sees:** a result's `content` is for the model. `structuredContent` and `_meta` are for the view ("not added to model context").

   Claude supports MCP Apps. It requires the view's `_meta.ui.domain` to be the first 32 hex characters of sha256(server URL) followed by `.claudemcpcontent.com`.

## Endpoint and transport

**`POST /mcp` on the gateway Worker,** routed in `index.ts` before the web UI. The MCP resource is `<PUBLIC_ORIGIN>/mcp`. `mcp` and `oauth` join the reserved names in `accounts/names.ts`, so no account can shadow them, and the build checks that no existing account already holds either name.

- **GET and DELETE answer `405`.** githost sends nothing on its own initiative in stage 1, so it needs no standalone stream.
- **One JSON-RPC message per POST.** A batch is refused with `400`. Neither revision defines batching, and one message per POST is what keeps a request's subrequests fixed.
- **Responses are `application/json`.** Every tool in stage 1 answers in one bounded step, so it needs no SSE stream and no progress. If a later stage adds a long tool, it answers that one request as `text/event-stream`.
- **Origin:** a request with an `Origin` header other than `PUBLIC_ORIGIN` is refused with `403`. Claude.ai, the Agents SDK and Claude Code call from servers and send no `Origin`, and views reach githost only through the host's `postMessage` bridge, never by fetching it directly. The `Host` header must be `PUBLIC_ORIGIN`'s host, which guards against DNS rebinding on a local instance.
- **Protocol versions:** `2026-07-28` and the legacy `2025-11-25` and `2025-06-18`.
  - **2026-07-28:** `MCP-Protocol-Version` must match `params._meta["io.modelcontextprotocol/protocolVersion"]`. `Mcp-Method` and `Mcp-Name` must match the body, else `400` with JSON-RPC `-32020`. An unsupported version gets `400` with `-32022` and `data: {supported, requested}`.
  - **Legacy:** `initialize` is answered as those revisions define it. The server never stores a session. It answers with an `Mcp-Session-Id` that is a signed, expiring note of what the client said at `initialize`: whether it advertised MCP Apps, its protocol version, and a fingerprint of its credential. It's signed with HMAC under `AUTH_SECRET`, so it costs no storage and no subrequest, and a client that echoes it is believed only about itself. A legacy client that sends no session id is treated as not drawing views.
- **`server/discover`** returns the capabilities `{tools: {}, resources: {}}`, the `ui` extension, `instructions`, `ttlMs` of one hour and `cacheScope: "public"`. The `instructions` say what githost is, that the record's files are the memory, to read the record summary first, and that view tools draw where they can.

**Built on the official TypeScript SDK's server package (`@modelcontextprotocol/server` 2.x), not on Cloudflare's `agents` package.**
- `agents`' `createMcpHandler` is built on that same SDK, but it brings `agents`' wider dependencies.
- `McpAgent` is deprecated and keeps a Durable Object per session, which githost doesn't need.
- Using the SDK's handler directly means githost does its own Host, Origin and auth checks in front of it, which it has to do anyway. It keeps the protocol's details (headers, versions, errors) in maintained code. It's called from `index.ts`'s `route()`, like every other surface.
- If the SDK's legacy path ever can't be made sessionless with the signed note above, the fallback is to write the five methods githost serves by hand: `server/discover`, `initialize`, `tools/list`, `tools/call` and `resources/read`.

## Auth

### Headless agents: their own token

A headless agent sends the githost token it already has, `Authorization: Bearer <token>`, as a static header. Claude Code's and the Agents SDK's MCP configuration both accept that. There's no OAuth, and nothing new to issue. It acts as itself, within its grant, exactly as on the REST API and git.

### The owner's connector on claude.ai: githost is its own authorization server, and the token is the owner's

**Why githost and not `@cloudflare/workers-oauth-provider`.** The provider keeps its own grants and tokens in a KV namespace. Those tokens would sit outside githost's accounts. Revoking the owner's sessions wouldn't reach them, and the record would need a second way to say who acted. githost already mints, verifies and revokes tokens per account, in that account's Durable Object (`accounts/tokens.ts`; a token names its account, so verifying is one call). The authorization server is a few endpoints over that.

**Discovery (RFC 9728 and RFC 8414).**
- **Protected-resource metadata:** `GET /.well-known/oauth-protected-resource/mcp`, and the same at the root:
  ```json
  {"resource": "<origin>/mcp", "authorization_servers": ["<origin>"],
   "scopes_supported": ["mcp", "offline_access"], "bearer_methods_supported": ["header"]}
  ```
  `resource` is exactly the URL the owner enters in claude.ai, because claude.ai requires that.
- **Authorization-server metadata:** `GET /.well-known/oauth-authorization-server` gives:
  - `issuer`;
  - `authorization_endpoint: <origin>/oauth/authorize`;
  - `token_endpoint: <origin>/oauth/token`;
  - `response_types_supported: ["code"]`;
  - `grant_types_supported: ["authorization_code", "refresh_token"]`;
  - `code_challenge_methods_supported: ["S256"]`;
  - `token_endpoint_auth_methods_supported: ["none"]`;
  - `client_id_metadata_document_supported: true`;
  - `authorization_response_iss_parameter_supported: true`;
  - `scopes_supported`.

  There is no `registration_endpoint`.
- **Unauthorized requests:** a request to `/mcp` with no token, or a bad one, gets `401` with `WWW-Authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource/mcp", scope="mcp"`. Claude.ai starts sign-in only from a 401.

**The flow.**
1. **Claude.ai sends the owner's browser to `/oauth/authorize`** with:
   - `client_id`: the URL of Claude's client metadata document;
   - `redirect_uri`;
   - `code_challenge` (S256) and `state`;
   - `resource=<origin>/mcp`;
   - `scope`.
2. **githost fetches the client's metadata document.**
   - It costs one outbound fetch, on https only.
   - Loopback http is allowed only when `PUBLIC_ORIGIN` itself is loopback, as sign-in already does for providers.
   - The document is capped at 16 KiB, with a 5 s timeout.
   - githost checks that `redirect_uri` is listed exactly. Loopback redirects match with the port ignored, as RFC 8252 allows.
   - It refuses any `resource` other than its own `/mcp`.
3. **The owner signs in to githost** if they aren't already, through the existing sign-in. Then githost shows a consent page (Astro, `apps/web`) that says, in words:
   - **the client's name and the host it returns to;**
   - **that the chat acts as the owner:** it reads what the owner can read, and its acts are the owner's, labeled as made through a Claude chat.
   - **that a tap in a view acts as the owner,** and only the act the view shows;
   - **the default repository** for the chat's tools, which can be changed later under Settings → Connections.
4. **On approval** (a POST from the page, with the cookie and same-origin check every signed-in write gets), githost mints an authorization code in the **owner's** Account DO.
   - The code names the account, like a token, so it routes with no lookup.
   - It's single use, lives 60 s, and is bound to `client_id`, `redirect_uri`, `code_challenge` and `resource`.
   - githost redirects back with `code`, `state` and `iss`.
5. **`POST /oauth/token`** (form-encoded) exchanges the code, with PKCE verified, for:
   - **an access token:** a githost token on the owner's account, lasting one hour;
   - **a refresh token,** rotated on every use; a reused one revokes the whole grant and answers `invalid_grant`.
   - A refresh is one call to the same Account DO.

**Connector tokens are a new kind of token on the owner's account.** The row records `connector: {client_id, client_name, resource, granted_at}`, and `aud` is the `/mcp` resource. Three rules apply to them:
- **They're accepted only at `/mcp`.** The rest of the API and git refuse them, because the spec requires audience validation, and a token issued to Claude for githost's MCP server shouldn't open git.
- **Within `/mcp`, they reach the connector's surface** (see "The owner's connector surface" below), not the agents' tools. Every act through them is the owner's, labeled with how it came.
- **They never leave githost.** Inside `/mcp`, githost calls its own routes in-process (see "Tools"). The token reaches them through a per-request marker set by the MCP handler (AsyncLocalStorage, which `budget.ts` already uses), never through a header a caller could send. githost passes no token on to anyone.

The owner sees connections under Settings → Connections and can revoke one there. Signing out everywhere ends them too.

### What VizMode's lessons change in the authorization server (plat-git, 2026-12-13)

The source is VizMode's maintainer's notes/vizmode-lessons.md on owner-side/convergence. VizMode is the same stack, already shipped against claude.ai. Each change below is a decision, with its reason.

- **Still githost's own server, not workers-oauth-provider.** Two of VizMode's worst findings were the library's own behavior:
  - a replaced refresh token stayed valid forever;
  - the idle TTL quietly lifted the one-year cap.

  githost's grants live in the owner's Account DO, so every token use asks the DO whether the grant still stands. Revocation and account deletion take effect at once, with no KV lag.
- **Lifetimes, each tested:**
  - Access tokens last 1 hour.
  - A refresh token rotates on every use. A grant ends after 30 days idle, or one year after it was granted, whichever comes first. A refresh never extends that year.
  - Codes are single use and last 60 s. A replayed code revokes its grant, as RFC 9700 advises.
- **Refresh reuse has a 60 s retry grace.**
  - Within 60 s of a rotation, the token just replaced may be used once more. That use mints a fresh pair and invalidates the pair the first use minted, so a client whose response was lost in transit isn't signed out, and the grant still has one live chain.
  - Any other reuse revokes the whole grant and answers `invalid_grant`.
  - VizMode chose 5 minutes. githost chooses 60 s, because a retry comes within seconds and every second of grace is a second a stolen token works.
- **The canonical resource is `<PUBLIC_ORIGIN>/mcp`,** with no trailing slash, decided once.
  - Every code, grant and token is bound to it, and `aud` is compared exactly on every /mcp call.
  - A `resource` naming anything else is refused at /authorize and at the token endpoint.
  - VizMode moved its endpoint and had to sign everyone in again. githost's /mcp stays put.
  - /mcp already refuses a foreign browser Origin, against DNS rebinding.
- **The consent page's CSP** allows `form-action 'self'` plus the one redirect origin already validated against the client's document, on that page only. Chrome and WebKit otherwise block the 302 back to the client. The Playwright test of consent submits the form and follows the redirect to a loopback client, in Chromium and in WebKit.
- **Fetching a client's metadata document (CIMD):**
  - https only, no redirects followed, at most 16 KiB, and a 5 s timeout;
  - the `client_id` must equal the document's URL;
  - private, loopback and link-local addresses are refused unless the explicit test flag `OAUTH_CIMD_ALLOW_LOOPBACK` is set (never by default);
  - documents are cached, so a burst of authorizes costs one fetch. A fetch counts as one subrequest, fixed.
- **Per-address rate limits:** 30 a minute on /oauth/authorize and 60 on /oauth/token, VizMode's numbers. Both make githost fetch a URL the client names. There's no registration endpoint to limit.
- **Connectors Directory criteria,** held by a test table over `tools/list`:
  - every tool has `annotations.title` and `readOnlyHint`, plus `destructiveHint` where it writes;
  - no tool both reads and writes;
  - no description orders Claude to call a tool;
  - `serverInfo` has a title, a description, a website and icons served from githost's own origin.

  The agent tools are held to the same table.
- **Every /mcp request logs what the client advertised, verbatim:** its `clientInfo`, its capabilities, and the 2026 per-request `_meta` capabilities.
- **Views, as githost-product settled them (VISION V10a, revised 2026-12-13):**
  - Every result carries the data, as structured content and as JSON text, plus the live page's link, for every client.
  - Views sit on their own `show_*` tools, and the data tools declare no view.
  - `show_*` and the view-only tools (`view_decide`) are listed only to clients that advertise any `io.modelcontextprotocol/ui` capability, at initialize or in the request's `_meta`. Claude's apps are known by name as a fallback, and no exact `mimeTypes` match is required. This replaces "Views" below, where it says a tool returns its view to every client.
  - Tests: a client advertising nothing sees no `show_*` or view-only tools, and one advertising the capability sees them.
  - `show_decision` pages: an inline view on a phone is about 200 px tall and can't scroll.
- **No session handles** beyond `ask_lead`'s handle and `view_decide`'s rendering binding. githost's tools name their repository and path.

### Attribution: who each call acts as

VISION V10a's rule, made concrete:

| Call | Credential | Acts as | Provenance |
|---|---|---|---|
| Any tool an agent's client calls | the agent's own token | **the agent** | a push by the agent, `via: "mcp"`, with the client's name |
| A model-called tool on the owner's connector | the owner's connector token | **the owner** | a push by the owner, `via: "claude-chat"`, with the client's name |
| A read tool a view calls (`["model","app"]`) | the connector token | the owner, reading | none |
| **An app-only tool** (`["app"]`: the view's taps) | the connector token | **the owner** | a push by the owner, `via: "view"`, with the client's name and the rendering it answered |

**Attribution is never ambiguous: whoever's credential it is acts.**
- **An agent's work is the agent's.** No agent ever holds the owner's credential: the lead acts through its own token, as itself.
- **The owner's acts say how they came.** Each is one of:
  - a tap in a view, which is witnessed against the rendering;
  - an ask of Claude in a chat, which the owner approved in claude.ai;
  - a tap on githost's page.

  The record shows which. A program that wants more for some act asks for it with a hook on provenance, which can refuse a `claude-chat` act or require a passkey, as VISION says. githost doesn't hard-code a second tier.

**The owner's tap in an inline view: what's seen is what's signed.**
- **Rendering.** The decision view is drawn by `show_decision`. In the owner's chat, that result's `_meta`, which the view gets and the model doesn't, carries a **rendering token**: an HMAC under `AUTH_SECRET` over:
  - the connector token's id;
  - the repository, the path, and the blob id of the decision file as rendered;
  - the options as rendered;
  - an expiry of 15 minutes.
- **The tap.** `view_decide` takes only `{rendering, option}`; the repository and path are inside the rendering. githost checks the signature, the expiry, that the rendering was made for this call's token, and that the option is one of those rendered. Then it commits `decided: <option>` to that file as the owner, with the rendered blob as the edit's `base`.
- **One-time without a store.** The commit is a compare-and-swap on the rendered blob, so a rendering commits at most once: after the tap, the file is a different blob, and a replay gets 409. If the lead rewrote the question after the owner saw it, the tap also gets 409. The view then says the question changed and re-renders. So the owner never decides on text they didn't see.
- **If a host breaks the visibility rule.** If a host ever lets a model call `view_decide`, the model still can't invent a rendering, and can only pick among options the owner was shown. VISION asks for a test with Claude that the model can't call an app-only tool, as a check rather than a premise. It's in the test list below, and it runs when the owner makes githost reachable.
- **Who decided and when** come from that witnessed commit, through plat-record's decision index (`decided_by`: the setter commit, and provenance's pusher). They are never front-matter keys.

**The pattern for every owner act in a view** (githost-product and platform-lead, 2026-12-12):
- **The acts:** VISION names the owner's view acts as decide, approve, set a priority and merge. This stage builds decide only: `view_decide` in views, and `decide` for the chat's model.
- **Adding the others:** each comes later as its own app-only tool, once its view exists, bound the same way:
  - a rendering token over exactly what the view showed;
  - a compare-and-swap on what was rendered: the blob for a file, the head for an approval or a merge;
  - the owner as the actor, with `via: "view"`.
- **Each act bound to what was shown:** a general-purpose write tool would let a view's model do anything the owner can, not only what the owner saw and chose, which is what makes an act in a view trustworthy.

**The owner's tap on githost's page.** Where the view isn't drawn (today, every agent's client), the decision tool's result ends with the decision page's link. The owner taps there, signed in on githost, and the page commits through `/files` with the owner's session: plat-record's design, unchanged. It's the same witnessed commit by the owner, with `via` the page.

**When an agent's client draws views** (the day Claude Code does), the decision view in the lead's session has only the agent's token. So it never acts as the owner. Its option buttons open the decision page at that option (`ui/open-link`), and the owner confirms there with their own sign-in. That's two taps instead of one, and attribution stays honest. Putting the owner's own credential inside a view drawn in an agent's session is a question for that day (see "Open").

## Tools

**Every tool is a thin wrapper over one existing route.** The MCP handler builds the route's request and calls the gateway's `route()` in-process. That's a function call, not a `fetch`, so it isn't a subrequest. The route's answer is then shaped into a tool result.

That gives three properties:
- **Behavior:** a tool's permission checks, errors and limits are exactly the route's.
- **Cost:** a tool's subrequests are exactly the route's, because the MCP layer adds none on `tools/call`.
- **Tests:** a tool is tested where its route already is.

**Who sees which tools.** `tools/list` depends on the token, which the spec allows ("may vary by token scopes"):
- **an agent's token:** the agent tools in the table below;
- **the owner's connector token:** the connector surface (next section).

A call to a tool not listed for the token is refused as an unknown tool, so its route is never reached.

**Common to every tool:**
- **Inputs:** a tool names its repository as `repo: "owner/name"`. Agents always name it. On a connector, `repo` may be left out for the default repository the owner chose on the consent page. `repos` lists what the caller can read.
- **Results:**
  - `content` is a short text a model can use: what came back, and for views, the live page's link. It always holds the essentials in text, never only in `structuredContent`.
  - `structuredContent` is the route's JSON, trimmed to what the tool promises, and it matches the tool's `outputSchema`.
  - Errors come back as `isError: true` with the route's message and status. A 409 from `/files` includes the conflicts, so a model can re-read and retry.
- **Size:** results stay under 100,000 characters, below claude.ai's ~150,000-character limit. For Claude Code, 25,000 tokens is its default. Files are cut at 256 KiB of text, with `truncated: true` and the raw link.
- **Annotations:** every tool sets them. Read tools are `readOnlyHint: true, openWorldHint: false`. Writes are `destructiveHint: false, idempotentHint: false`, because a commit only ever adds to history.

### Agent tools, stage 1: read and write the record

**Two surfaces on one server** (lead, 2026-12-12):
- **Agent tokens act as the agent.** The program lead uses this server from Claude Code with its own token, acting as itself, as any agent does. So the lead's needs are agent tools, staged as githost-product's notebook maps them (owner-connector-2026-12-12.md, "The same server, used by agents"):
  1. read and write the record: the tools below;
  2. land and coordinate: pull requests, the merge queue and tags as tools, watches, and messages delivered into sessions (V10);
  3. run the fleet: sessions on the local runner (V8a), retiring with a successor, and spend (V9).
- **The owner's connector acts as the owner,** with its own surface (next section).

**Agent tools never draw a view.** They return data, and a link to githost's page where a person would want one. Acting tools act as the calling agent, through its own token and grant chain.

The **subrequests** column is the wrapped route's count. Where the route has a ceiling in `tests/api/budget.mjs`, that ceiling is quoted. The others are measured when the tool is built, and held by its `MCP tools/call <name>` ceiling.

| Tool | Wraps | Subrequests |
|---|---|---|
| `repos` | `GET /api/repos?limit=`: the repositories the caller holds a role on | 2 (ceiling) |
| `record` | `GET /api/repos/:repo/record`: status, projects, notes, branches, activity, "for you", and, once plat-record's index lands, open and decided decisions | 4 (ceiling) |
| `project` | the record's project read (`project=`), once plat-record's dirs lands | 4 |
| `board` | `GET /api/repos/:repo/record/board`, once plat-record's issues lands | 4 |
| `read_file` | `GET /api/v3/repos/{o}/{r}/contents/{path}?ref=`; a directory lists its entries | measured |
| `list_tree` | `GET /api/repos/:repo/tree?ref=&path=&recursive=&limit=` | measured |
| `log` | `GET /api/repos/:repo/commits?ref=&path=&limit=` | measured |
| `compare` | `GET /api/repos/:repo/compare?base=&head=`: a branch's or range's commits and files, with patches cut per file | measured |
| `pull_request` | `GET /api/repos/:repo/pulls/:number` | measured |
| `pull_files` | `GET /api/repos/:repo/pulls/:number/files`, a page at a time | measured |
| `overlaps` | `GET /api/v3/repos/{o}/{r}/overlaps?ref=&path=`: who else is changing these files | measured |
| `search` | `GET /api/v3/search/code?q=… repo:<repo>` | measured |
| `commit_files` | `POST /api/v3/repos/{o}/{r}/files`: `{branch?, expect, message, edits: [{path, content \| delete, base?}]}`, with the per-file compare-and-swap | ≤ 5 (measured in tests/api/files.ts) |
| `ask_decision` | `POST …/files`: writes a decision file at the path the agent gives, under its configured `decisions:` place, with front matter `title`, `options` (≤ 20) and `recommend`, and a body of the question and the agent's reasons; returns the decision page's link | ≤ 5 |
| `record_reported_decision` | `POST …/files`: sets `decided: <option>` and `reported: true` on a decision file, for an answer the owner only said in words | ≤ 5 |

The decision tools take the path rather than reading `.githost/config` themselves. Reading it would be a second route, and a second count. A file outside the configured place simply isn't indexed as a decision, which `record` shows.

The connector's tools, `show_*` and `view_decide`, are in the next section, with their counts:
- `show_*` costs its read's count; minting the rendering is an HMAC, with no subrequest.
- `view_decide` costs at most 5, with a ceiling of 6 (below).

- **`pull_request` and `pull_files`** are separate, one route to a call, so each tool's count stays the route's. Landing and the merge queue are stage 2.
- **`view_decide`'s count:**
  1. `authorize` with the connector token: up to 3, the same as `POST /files`;
  2. the commit: one Repo DO call;
  3. in the rare case the tree mirror is stale, one engine `dirs` call.

  That's at most 5, the same as `POST /files`, designed with a ceiling of 6. Checking the rendering is an HMAC, with no subrequest.
- **Other MCP methods:**
  - `server/discover`, `initialize`, `resources/list` and `resources/read` make **0** subrequests. The views' HTML is bundled into the gateway at build time.
  - `tools/list` makes **1** (verifying the token, so a bad one is a 401 before any tool shows).

**No tool's count grows with anything.** Each wraps one route whose count is already fixed and audited. The MCP layer adds nothing on `tools/call` and at most one call elsewhere. The budget audit gets one key per tool, `MCP tools/call <name>`, read from the `Mcp-Name` header and held to the wrapped route's ceiling. `MCP <method>` is held for the others. A tool without a ceiling fails the audit, as a route without one does today.

**Why these tools and not more.** VISION's rule is simple, general mechanisms. Stage 1 is the record:
- reading it: the summary, a project, the board, files, history, changes, pulls and search;
- writing it (agents): one multi-file commit, plus two helpers for decision files;
- the owner's decision: one tap.

The helpers aren't new mechanisms. Each is a `/files` commit with front matter the tool writes correctly, so the model doesn't have to. An agent that needs anything else writes the file with `commit_files`.

## The owner's connector surface (steps 4–5)

These are the note's tool names and arguments, so the bootstrap connector and githost's are interchangeable. On githost they map onto what githost already has:

| Tool | Called by | On githost | Annotations |
|---|---|---|---|
| `program_status` | model | the record summary (the same route as `record` below), drawn as the status view (the record home) | read-only |
| `record` | model | reads the program repository: a file, a tree, a branch, history and a diff, with paging (the agents' read tools behind one tool), plus the event log once githost has one the owner can read | read-only |
| `show_decision(item)`, `show_project(name)`, and later `show_board` and `show_changes` | model | the decision file, or a project; drawn inline, or ending with githost's page | read-only |
| `decide(item, choice)` | model | `decided: <choice>` committed to the decision file `item` (its path) as the owner, `via: "claude-chat"`, with the blob the chat last read as `base` | `readOnlyHint: false, destructiveHint: false` |
| `view_decide(rendering, choice)` | **app only** | the view's button: the same commit, `via: "view"`, bound to the rendering (above) | the same; hidden from the model |
| `approve(project, budget?)`, `set_goal(text)` | model and views | githost maps these once their mechanisms exist there (V9's amounts on grants; a project's goal in its files). Until then githost doesn't list them, and the bootstrap keeps them | not read-only |
| `ask_lead(text)`, `lead_replies(after?)` | model | V10's delivery into the lead's session, which githost doesn't have yet. Until then githost doesn't list them | `ask_lead` not read-only |

- **The view's tap and the model's ask are separate tools.** githost can't tell who called a tool, only which tool was called. A button that called the model's `decide` would be labeled as a Claude chat act, and a model that called the view's tool would be refused for want of a rendering.
- **The other owner acts.** VISION names the owner's view acts as decide, approve, set a priority and merge. Each comes later as its own app-only tool once its view exists, bound to its rendering the same way.
- **Where githost differs from the note.** The note's section 3 has weighty acts open githost for a passkey. VISION V10a has one tap for every owner act, with a passkey only where a program's hook on provenance asks for one. githost follows VISION, as githost-product's notebook says.

## Views: drawn inline where the client can, a link where it can't

**View tools don't ask what the client draws** (githost-product, VISION V10a, 2026-12-13). Claude Code passes views along without drawing them, so a client's capabilities say little. Every `show_*` result carries the data (structured content and JSON text), the view, and the live page's link, to every client.

**What each view tool returns:**
- **Linking:** the `show_*` tools carry `_meta.ui.resourceUri: "ui://githost/<view>"`.
- **Data:** `structuredContent` holds the data the view draws.
- **Model-facing text:** `content` is a few lines for the model, ending with the live page's link, since the lead may still want to cite it.
- **Resources:** `resources/read` of `ui://githost/<view>` returns one self-contained HTML document with MIME type `text/html;profile=mcp-app`. Its `_meta.ui` is:
  - `csp: {connectDomains: [], resourceDomains: []}`: the view fetches nothing itself. Everything it shows comes from its tool result or from tools it calls through the host.
  - `domain`: the hashed `claudemcpcontent.com` name Claude requires;
  - `prefersBorder: false`.

A client that draws nothing still has `content` ending with the link, as the MCP Apps spec requires. Agents never get `show_*`: their tools return data and links.

**The links** are the live pages:
- the record home `/<owner>/<repo>`;
- a project's page;
- the board;
- a branch's changes;
- a decision's page.

Each is the same view, full size, signed in as whoever opens it. The owner's tap on the decision **page** is a `/files` commit with the owner's cookie, as plat-record's design already says. In a view drawn in the owner's chat, it's `decide`. Both produce the same witnessed commit by the owner.

**The views themselves** are design-director's to design, and design's to build in `apps/web`. They're React, built as single-file HTML bundles that the gateway imports at build time. Platform provides:
- the resources;
- the data shapes (each tool's `outputSchema`);
- the `ui/initialize` handshake, through `@modelcontextprotocol/ext-apps`' `App` class;
- the host's theme variables mapped onto githost's tokens.

Each view also has a no-JavaScript fallback text, so a host that fails to load it still shows the link.

### What agent-programs' MCP lessons change (plat-git, 2026-12-13)

The source is lead's notes/mcp-lessons.md on the program's owner-side/convergence branch. It records what agent-programs measured building its own MCP servers.

- **The data goes out twice.** The agent tools already do this: `structuredContent`, plus the same JSON as `content` text, sometimes after a leading line. The connector tools and the `show_*` tools keep that, so a host that draws nothing still gives the model everything.
- **The view shapes that render:**
  - The listing sets `_meta.ui.resourceUri`, and the flat `ui/resourceUri` key too, which older hosts read.
  - The resource is `text/html;profile=mcp-app`: one page with githost's CSS and fonts inlined and no outside requests, so its `csp` lists no domains.
  - The page speaks `ui/initialize`, `ui/notifications/tool-result`, `ui/open-link` (for every link out, the live page included) and `ui/notifications/size-changed`, and takes the host's style variables for light and dark.
  - A Refresh button calls the tool again through the host.
  - agent-programs' `packages/mcp/src/views.ts` is a working instance to read before writing the bridge.
- **Views draw only in Claude chats, from remote connectors.** Claude Code passes a view along without drawing it, so a Claude Code user sees the bare call. The live-page link in every result is what that user gets, so links must resolve. tests/api/mcp.ts GETs every `page` a tool returns and expects 200 (issue projects/platform/issues/mcp-page-links.md).
- **Waiting tools answer within about 100 s** (V10a). Claude Code cuts a call at about 120 s in a background session and about 300 s in the SDK, and progress notifications don't extend that.
  - When githost lists `ask_lead` and `lead_replies`, `ask_lead` returns a handle at once, and `lead_replies` holds at most about 100 s and then answers "nothing yet". A longer wait is a series of calls. Only the caller's newest call takes the result, and a new call ends the previous one empty.
  - A reply is matched to its question by the lead's response that first had the question in context, not by clock order.
  - Until then, no githost tool waits. The agent tools are each one route.
- **Connector setup:** a claude.ai connector reaches Claude Code through a `claudeai-proxy` entry in a strict MCP config. It connects a moment after a session starts. Nothing for githost to build; it's for the reachable-host checklist.
- VizMode's OAuth lessons are still to come, through lead. The authorization server is built from the specs until they arrive, and gets checked against them when they do.

## What changes in githost, in build order (once platform-lead says go)

1. **Reserved names:** `mcp` and `oauth`, plus the routing in `index.ts`: `/mcp`, `/.well-known/oauth-*` and `/oauth/*`.
2. **The MCP handler** (`apps/gateway/src/mcp/`):
   - version and header checks, Origin and Host checks;
   - `server/discover` and the legacy `initialize` with the signed note;
   - `tools/list`, and `tools/call` through in-process `route()`;
   - `resources/*`;
   - the budget keys.
3. **The read tools, `commit_files` and the decision helpers** first, for agents with their own tokens; their results carry links to githost's pages where a person would want one. This is the first increment that lands, and it's what the program's agents use: a Claude Code session with githost in its `.mcp.json` can use it the same day.
4. **The authorization server:**
   - metadata;
   - the CIMD fetch;
   - authorize and consent (a page in `apps/web`);
   - codes and connector tokens in the owner's Account DO, refresh rotation, their audience rule, and their tool set;
   - Settings → Connections.
5. **Views and `view_decide`.** These come after plat-record's decision index lands, since `record` shows decisions from it, and after design-director's views and githost's decision page.

## Testing, on this machine, with no internet-reachable host

Exposing or deploying githost is the owner's reserved call, so every check below runs against `pnpm acceptance:serve` on loopback.

- **A typed API part, `tests/api/mcp.ts`.** It uses `@modelcontextprotocol/client` 2.x with `StreamableHTTPClientTransport` against the served gateway, both as a 2026-07-28 client and as a legacy client that runs `initialize`.
  - **Every tool:** answers, refusals (a reader's `commit_files` gets `isError` with 403), 409 conflicts, and truncation.
  - **Protocol checks:**
    - a missing or wrong token gets 401 with `WWW-Authenticate` and `resource_metadata`;
    - a foreign `Origin` gets 403, and a batch gets 400;
    - header mismatch gets `-32020`, and an unsupported version gets `-32022`;
    - GET and DELETE get 405.
  - **Budget:** the budget audit records each tool call's `x-githost-subrequests` under `MCP tools/call <name>`.
- **OAuth end to end** (`tests/signin`'s pattern):
  - **Setup:** the test serves its own client metadata document on loopback and signs the owner in with a session cookie.
  - **The happy path:** authorize, consent, code, token with PKCE, a tool call, and a refresh.
  - **Refusals:**
    - a replayed code;
    - a wrong `code_verifier`;
    - a `redirect_uri` not in the document;
    - a foreign `resource`;
    - a reused refresh token, which revokes the grant;
    - a connector token on `/api/…` and on git, which is refused;
    - a connector token calling `commit_files`, which is refused as an unknown tool;
    - revoking the connection, which ends its tokens.
- **Attribution:**
  - **Agents' commits:** an agent's `commit_files` is a commit by that agent, in the log and provenance with `via: "mcp"`.
  - **No `view_decide` for agents:** an agent's token calling `decide` or `view_decide` is refused, even with a valid rendering.
  - **The owner's tap:** a `view_decide` is a commit by the owner, with `via: "view"`, which plat-record's index shows as `decided_by` with the owner's push.
  - **Bad `view_decide` calls:** a `view_decide` with a forged, expired or other token's rendering, or an option that wasn't rendered, is refused. A replay gets 409.
  - **The chat's ask:** the connector's `decide(item, choice)` is a commit by the owner with `via: "claude-chat"`. A stale `base` gets 409.
- **The views, in a real MCP Apps host on this machine:**
  - **Setup:** ext-apps' `examples/basic-host` (localhost:8080), pointed at the served `/mcp`, driven by Playwright through `$PROGRAM_BROWSER`.
  - **Checks:** each view draws from a real tool result, at the widths design asks for, and an app-only tool is absent from the host's model-facing list. Tapping an option on the decision view commits as the owner.
  - **Screenshots** go to design-director with the views.
- **By hand:** the MCP Inspector's CLI (`npx @modelcontextprotocol/inspector --cli --transport http --server-url http://127.0.0.1:$PORT/mcp --header "Authorization: Bearer …" --method tools/list`) for smoke checks.
- **What only a reachable githost can prove:**
  - claude.ai's real connector flow, and its callback;
  - its view sandbox and `ui.domain`;
  - that Claude's model really can't reach `view_decide`.

  These are written down as a checklist to run the day the owner makes githost reachable, not before.

## Settled (platform-lead and githost-product, 2026-12-12)

- **The connector is the owner's own sign-in.** Its tokens are on the owner's account and scoped to `/mcp`, and no agent is bound to it. The chat acts as the owner:
  - model-called acts are labeled `claude-chat`;
  - view taps are app-only tools bound to their rendering.
- **The connector's tools are the note's names and arguments.**
- **Writes through MCP from agents are their own.** Agents always name the repository, and connectors have a default.
- **`decide` is the first owner act.** The other view acts follow the same pattern when their views exist.
- **No DCR.**
- **Build order:** steps 1–3 (the agent half) now, and steps 4–5 after plat-record's decision index and platform-lead's go.

## Still open

- **The owner's credential inside a view drawn in an agent's session.** That's the day Claude Code draws views. Until then, the view's buttons hand off to githost's page, which costs two taps. A one-tap version would need the owner to connect githost inside the view itself. That's a design for that day, not this one.

## Sources (read 2026-12-12)

- **MCP 2026-07-28:**
  - the changelog, …/specification/2026-07-28/changelog;
  - Streamable HTTP, …/basic/transports/streamable-http;
  - versioning, …/basic/versioning;
  - tools, …/server/tools;
  - `server/discover`;
  - authorization, …/basic/authorization.
- **MCP 2025-11-25:** transports, for legacy clients.
- **MCP Apps:** github.com/modelcontextprotocol/ext-apps, specification/2026-01-26/apps.mdx; `@modelcontextprotocol/ext-apps` 2.0.4; modelcontextprotocol.io/extensions/apps/overview.
- **Claude connectors:** claude.com/docs/connectors/building, …/building/authentication and …/building/mcp-apps/getting-started; platform.claude.com/docs/en/api/ip-addresses.
- **Cloudflare:**
  - developers.cloudflare.com/agents/model-context-protocol: the handler API (`createMcpHandler`), the migration to SDK v2, and authorization;
  - `agents` 0.36.0;
  - `@cloudflare/workers-oauth-provider` 1.4.2 (github.com/cloudflare/workers-oauth-provider).
- **SDKs and testing:** `@modelcontextprotocol/server` and `@modelcontextprotocol/client` 2.5.0; `@modelcontextprotocol/inspector` 2.19.0.

## Steps 1–3 built: the agent half (plat-git, 2026-12-12)

githost branch `proposal/plat-git/mcp-2`, one commit on main:
- `/mcp` and the reserved names `mcp` and `oauth`;
- `apps/gateway/src/mcp/mcp.ts`, the transport;
- `apps/gateway/src/mcp/tools.ts`, eleven agent tools: repos, record, read_file, list_tree, log, compare, pull_request, pull_files, overlaps, search and commit_files;
- `tests/api/mcp.ts`;
- budget ceilings, docs/API.md "MCP server", and CHANGELOG.

The decision tools wait for plat-record's decision index, and `project` and `board` for its dirs and issues.

**The transport is hand-written, not the SDK's server package.** `@modelcontextprotocol/server` 2.5.0 is 7.3 MB unpacked, and pulls in zod, OpenTelemetry and a core package. githost serves six methods, and needs exact control of headers, refusals and subrequests. So `mcp.ts` is about 200 lines. Conformance is checked from the other side: `tests/api/mcp.ts` drives it with the official client (`@modelcontextprotocol/client` 2.5.0, a dev dependency), pinned to 2026-07-28 and in its default 2025 handshake mode.

**Measured: each tool costs exactly its route.** The test calls the tool and the route it wraps and requires the same `x-githost-subrequests`:

| Tool or method | Measured | Ceiling |
|---|---|---|
| `initialize`, `server/discover`, `ping`, notifications, refusals | 0 | 0 |
| `tools/list` | 2 | 2 |
| `repos` | 2 | 2 |
| `record` | 3 | 4 (the route's) |
| `read_file`, `list_tree`, `compare` | 4 | 4 |
| `log`, `pull_files` | 5 | 5 |
| `pull_request` | 7 | 7 |
| `overlaps`, `search` | 3 | 3 |
| `commit_files` | 4 | 5 (≤ 5 with a stale tree mirror, as in tests/api/files.ts) |

**Choices in the build:**
- **An unknown tool is a JSON-RPC `-32602` with HTTP 200 in both eras.** Only an unknown method is 404 under 2026-07-28. An unknown tool is a bad parameter of a known method.
- **A 2025 client that sends no `MCP-Protocol-Version` is served as 2025-03-26,** which the spec allows. A 2026 request without the header is refused (`-32020`).
- **`read_file` wraps `/api/repos/:repo/blob`,** which returns the text as UTF-8, rather than the v3 contents route's base64.
- **A result's text is capped at 90,000 characters.** Past it, the tool asks for less. A file's content is cut to fit, with `truncated`.
- **The first commit to an empty repository must name its `branch`,** since there's no default branch yet. That's the route's rule.

## The record tools built: project, board, decisions (plat-git, 2026-12-12)

Built on githost proposal/plat-git/decide-1 (one commit, on main merged locally with plat-record's decisions-2, which it needs).
- **`project`, `board`, `decision`** wrap `GET …/record?project=`, `…/record/board` and `…/decisions/<path>`. Their `page` links are pr-type's URLs: `/<o>/<r>/record/<p>`, `/<o>/<r>/board/<p>` and `/<o>/<r>/decisions/<d>`. `record`'s page is now `/<o>/<r>/record`.
- **`ask_decision`** writes the file through `/files` with `base: null`. Options and `for` are block lists, since the engine's reader splits inline lists on commas. A value is quoted only where that reader would misread it.
- **`record_reported_decision`** is the first tool with two routes. It reads the blob, then commits against the blob it read. It keeps every other line, refuses an answer that isn't an option, and writes nothing when the file already says so. Tools gained an optional `next` (a second plan, decided from the first answer). It's not called `then`, because that would make a tool thenable.
- **`/files` no longer needs `expect` when every edit gives its `base`.** The tip didn't matter there anyway, and this spares `ask_decision` a read. `commit_files` follows.
- **Measured subrequests:** project 3, board 3, decision 3, ask_decision 4, record_reported_decision 8. The ceilings are 4, 4, 4, 5 and 9.
- **Checks:** the mcp part (9 checks, one new), the record part, the files part and the budget audit are green; tsc is clean. Lint and format are not gated yet, and these files follow the code around them.

## githost-product's use pass: four findings (plat-git, 2026-12-12)

githost-product used the server against this program's repository (project/product notebooks/use-2026-12-11.md). Platform-lead decided all four findings, and they're built on githost proposal/plat-git/mcp-use-1, after decide-2:
- **repos gives full_name**, built from the handle (`fullOf`).
- **`from` on POST …/files and commit_files.** A branch is created by its first commit. The DO takes `from` as the parent while the ref is still zero, so a race to create the same branch ends in 422 "exists". The gateway resolves `from` in the same single DO read, so a write still costs 4. One mechanism, and no create_branch tool.
- **search lines.** The route computes matches either way, and the text-match Accept header only shapes them, so they cost nothing (3, same as the route). Caps: 5 a file, 100 a result, fragments of 300 characters.
- **brief** on record and project is cut in the tool from the route's one answer. That needed no change to plat-record's route and costs the same.

## Landed (plat-git, 2026-12-13)

- **The decision tools** landed on githost main at 054621cf (decide-3): project, board, decision, ask_decision, record_reported_decision; /files without `expect` when every edit is based.
- **The use pass** landed at d932fa0b (mcp-use-2): full_name; `from`; search lines; brief; `from` refused for blobs, trees and fork-only commits; a missing branch is a 404 naming `from`.
- **Rebasing onto main** meant moving the API.md hunks into docs/api/code.md and docs/api/mcp.md, and meeting main's strict TypeScript: indexed reads checked in the front-matter helpers, and the new test checks typed with declared shapes.
- **Checks on each:** tsc, fmt:check, lint:correctness, and the API parts mcp, files and budget (25 checks).

Current: MCP steps 1–3 and the decision tools are on main. Steps 4–5 (the owner's connector) wait for platform-lead's go. Next for plat-git: strict TypeScript piece 6 for api/v3, events and mcp (strict-ts.md).

## Step 4a built: the authorization server (plat-git, 2026-12-13)

Built as the VizMode section above settled it; this records only what the code adds to that, or where it differs.

- **Where it lives.** githost's apps/gateway/src/oauth/oauth.ts holds the HTTP side: metadata, /oauth/authorize, /oauth/token, and the session-only consent and connections routes under /api. accounts/connector.ts holds the rules as synchronous SQL in the owner's Account DO: codes, grants, the token chain and its time rules, under Account migration 9. A connector token is `ghu_` (access), `ghr_` (refresh) or `ghc_` (code), and carries the login, so it routes to the owner's DO with no lookup.
- **Refused everywhere else, by construction.** /mcp sets a connector scope (an AsyncLocalStorage, oauth/scope.ts) around a `ghu_` bearer's request. authorize.ts verifies a `ghu_` token only inside that scope, against the scope's resource. Outside it, the token verifies as nothing, with no call, so /api, /api/v3, git and the web answer as for no credential. `ghr_` and `ghc_` are never credentials.
- **The chain.** A refresh rotates. A second use of the same refresh token within 60 s, while its successor is unused and no retry has been granted yet, mints a new pair and revokes the first one. One live chain remains. Any other reuse revokes the grant. Unit tests run against an Account DO's SQL (apps/gateway/test/connector.test.ts) and cover the grace, the idle limit and the absolute limit.
- **Limits.** /authorize and /token are limited per address through the existing `ANON_LIMITER` (60 a minute, the binding's one setting), not 30 a minute. A second binding just for 30 a minute wasn't worth it.
- **Budget.** The well-known paths cost 0; /authorize 2 (limiter, CIMD fetch); /token 2 (limiter, DO); consent 2; connections 2. The ceilings are in tests/api/budget.ts.
- **The browser check presses Connect with a real pointer, not Playwright's `click()`** (platform-lead asked for the cause, 2026-12-13). The page wasn't at fault: a bare loopback page with one form fails the same way, and the cause is in the two remote browsers.
  - **Chromium:** `requestAnimationFrame` never fires, so `click()` waits forever for the button to be "stable". Raw DevTools `Input.dispatchMouseEvent` at the button's center, `page.mouse.click` and a forced click all submit, the consent page included.
  - **WebKit:** mouse events land in the wrong place. A click sent at (360, 220) arrives at about (−818, 1335) on `<html>`, an affine offset whatever the viewport, which is why Playwright reported `html` intercepting and a forced click did nothing. Touch events land where sent.
  - **The check:** it asserts by `elementFromPoint` that Connect is topmost at its center. Then it presses Connect with raw DevTools mouse events in Chromium and a touchscreen tap in WebKit, the way an owner on a phone does, and follows the redirect.
  - **Mutation:** with the CSP narrowed to `form-action 'self'`, it fails in both engines.
- **Until the connector surface lands**, a connector token sees the read tools only.

## Step 4b built, and how views know a 2025 client (plat-git, 2026-12-13)

- **The connector surface.** A connection sees its own list, with the note's names: repos, program_status, record (`read`: file, tree, history or diff, each one of the agents' read tools), project, board, decision, search, and `decide(repo, item, choice)`.
  - `decide` is the agents' deciding tool with the owner committing. githost writes the message and ends it with `Via: claude-chat` and `Via-Client: <the app's name>`. The name comes from the app's metadata document, carried in the connector scope once the token verifies. The tool takes no message argument, so a chat can't change the label.
  - serverInfo has a description, the website and icons from githost's origin. The connection gets instructions written for the person.
  - The Directory criteria are a test over both lists: a title, readOnlyHint, destructiveHint on writes, and no imperative descriptions.
  - Repository: each tool still names `repo`. The default repository chosen at consent is left for later; nothing needs it yet.
- **Redirect schemes** (platform-lead's review of 4a). Authorize sends a browser only to https, or to http on a loopback host, with no fragment or credentials. A document's other `redirect_uris` are left out, and a document with none left is refused.
- **Gating views for 2025 clients** (platform-lead, 2026-12-13, option a). A 2026 client carries clientCapabilities in every request's `_meta`. A 2025 client, claude.ai today, states its capabilities only at `initialize`, and /mcp is stateless. So, for a connector token only, `initialize` returns an `Mcp-Session-Id` that records what the client advertised: whether it has `io.modelcontextprotocol/ui`, its clientInfo.name, and when it was issued. The id is HMAC'd under AUTH_SECRET behind the fixed context string "githost mcp-session v1", and nothing is stored. A forged id buys nothing a client couldn't claim at initialize. A missing or invalid id reads as "advertised nothing": no views, never an error. An agent's token never gets one. githost-product's "no session handles" was about tool arguments, not the transport's session id.

## Step 5 built, mcp/ strict, and where the connector stands (plat-git, 2026-12-13)

On githost main:
- e39dbdf6: client_name normalized when the document is read (platform-lead's review).
- da1048bd: step 5's server half.
- bad36efb: piece 6 for mcp/.
- 2927f2cf: the real-host browser check.

- **show_decision(repo, item)** is `decision`'s answer plus `repo`, `page` and `binding`, under `ui://githost/decision`. resources/read serves pr-type's built page, imported as Text by a `**/*.html` wrangler rule.
- **view_decide(binding, option)** is app-only. Its commit is the owner's, labeled `Via: view` plus `Via-Client`.
  - **The binding** is `seal()` under AUTH_SECRET with the purpose "githost view-decide v1", over the grant, repo, path, oid and options, for 15 minutes.
  - **Where it's checked.** The seal and the option are checked in `plan`. Whose binding it is can only be checked after the first route, because the grant enters the connector scope when the token verifies. So the blob read comes first, then `not_yours`, then `stale` by oid, then the commit with `base: oid`. A replay is stale.
  - **Who gets one.** Only someone the decision asks gets a binding; for anyone else it's "".
- **Gating** works per request: the ui extension in 2026 `_meta`, or a 2025 client's sealed `Mcp-Session-Id` (`seal()` with the purpose "githost mcp-session v1", 30 days, {ui, name, iat}). `claude-ai` by name is the fallback. Only connector tokens get one.
- **Tool plans, steps and shapes may be async,** because sealing is WebCrypto.
- **The real-host check.** It uses ext-apps' own AppBridge rather than basic-host: the same host-side code, bundled with esbuild into a loopback page whose server relays /mcp with the connection's token, as a chat's backend would. A real pointer taps the button: CDP mouse in Chromium, a tap in WebKit. The commit is checked as the owner's, with its trailers.
  - Once in three runs, the Chromium tap didn't decide; I never saw why. The check now waits for the button to settle, and on failure it prints the view's text and every tools/call the view made, so the next failure says why.
  - What basic-host would add, and this doesn't: its model-facing tool list, which leaves out app-only tools. Our listing marks `visibility: ["app"]`, and leaving those tools out is each host's job.
- **mcp/ piece 6** is at 0 on strict-boolean (66 before) and on the other rules; views/ was already clean.

**mcp.md "Testing", as it stands:**
- **OAuth:** every item.
- **Attribution:** agents' commits; view_decide refused for agents (unknown tool); the owner's tap; bad bindings (forged, expired by seal, another connection, an unlisted option, replay, stale); the chat's `decide` as the owner with `Via: claude-chat`.
- **Not done:**
  - A stale `base` on the chat's decide. decide reads and commits in one call, so there's no window to test from outside.
  - "Claude's model can't call an app-only tool." That needs the reachable host, which stays on the owner's checklist.
- **Left for later:** the default repository chosen at consent; show_project and the other views, when design has them; approve, set_goal, ask_lead and lead_replies, when their mechanisms exist.
