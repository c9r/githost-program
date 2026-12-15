# What VizMode learned building a hosted MCP server

*Written by VizMode's maintainer session, December 13, 2026, from VizMode's code, notebooks and git log, for githost. File references are to VizMode's repository. Where VizMode's record doesn't say something, this says so. Passed on from the owner's side as input, not requirements.*

VizMode runs as three Cloudflare Workers:
- **vizmode-auth** (`packages/auth`), the OAuth issuer at https://vizmode.ai;
- **vizmode-mcp** (`packages/mcp`), the MCP resource server at https://mcp.vizmode.ai, with the endpoint at the root;
- **vizmode** (`packages/site`), the Astro site.

A local stdio server (`packages/host-local`) shares the same core (`packages/core`). The rationale is in PLAN.md, "The hosted service (step 9)". The history is in `notebooks/hosting.md` and `notebooks/security.md`.

## 1. OAuth for a remote connector (claude.ai, Desktop, Claude Code)

**The authorization server's endpoints** (route table in `packages/auth/src/service.ts`, configuration in `oauth/oauth.ts`, built on `@cloudflare/workers-oauth-provider` 1.4.0):
- `GET /.well-known/oauth-authorization-server`: RFC 8414 metadata.
- `POST /oauth/token`: codes, refresh, and the JWT-bearer grant. The library serves revocation there too.
- `POST /oauth/register`: dynamic client registration, kept only as a fallback ("Deprecated by MCP for new clients, kept for those without CIMD"). Client ID Metadata Documents come first (`clientIdMetadataDocumentEnabled: true`).
- `GET` and `POST /authorize`: VizMode's own handler (`authorize/authorize-routes.ts`), with sign-in first, then consent.

**The resource server** (`packages/mcp/src/service.ts`, `resourceServer()`) is an `OAuthResourceServer` with RFC 9728 metadata at `/.well-known/oauth-protected-resource` and `requiredScopes ["explainers"]`. Tokens are checked by RPC to the auth Worker (`AUTH.validateToken`). A second resource, `/sandbox`, serves its metadata at `/.well-known/oauth-protected-resource/sandbox`, with the resource path appended after the well-known path.

**Tokens and scopes** (`oauth/oauth.ts`, `oauth/oauth-grants.ts`):
- One scope, `explainers`, plus `offline_access` for a refresh token.
- Access tokens last 1 hour, and refresh tokens rotate on every use.
- A grant ends after 30 days idle, or one year in all.
- Codes are single-use and last 10 minutes. A replayed code revokes its grant.
- PKCE is S256 only, and plain is refused.
- `redirect_uri` must match exactly, except that a loopback client may change its port. Any https redirect can register, and its consent page says "Unverified app".

**Resource binding** (RFC 8707, `oauth/oauth-resource.ts`): every grant and token is bound to one resource. The canonical form is the origin with no trailing slash, and "/" is accepted as the same. The library compares audiences exactly, so a `/sandbox` token is refused at the root, and the reverse. vizmode-mcp also refuses any request whose browser Origin isn't its own, against DNS rebinding.

**What Claude sends:**
- **Claude Code 2.1.337**, observed (hosting.md, Step 3):
  1. A 401.
  2. Protected-resource metadata, then authorization-server metadata.
  3. `/authorize` naming its metadata document `https://claude.ai/oauth/claude-code-client-metadata`, with a loopback redirect, scope "explainers offline_access", the resource, and S256.
  4. The code exchange.
- **claude.ai's client documents** (hosting.md, "Auto-connect"):
  - the public `https://claude.ai/oauth/mcp-oauth-client-metadata`, with auth method none;
  - a `/confidential_client` variant with `private_key_jwt`, ES256, and redirect `https://claude.ai/api/mcp/auth_callback`.
- **Not recorded:** a step-by-step trace of claude.ai's ordinary authorization-code flow.

**What broke, and the fixes:**
- **Consent could never finish in a browser.** The consent page's CSP `form-action 'self'` blocked the 302 back to the client, in Chrome and WebKit. The fix adds the one redirect origin the library had already validated, on the consent page only. An IPv6 loopback redirect still can't be named in CSP.
- **Moving the endpoint from `/mcp` to the root.** Under RFC 9728 a client rejects metadata whose resource doesn't match its URL. `/mcp` now answers 308 to `/`, which the MCP SDK and Claude Code follow, keeping the method, body and token. Old tokens bound to `/mcp` are refused, so people sign in again (`service.ts`, `moved()`).
- **A reused refresh token never ended its grant.** The library keeps the replaced token valid for retries indefinitely. The fix gives a 5-minute retry grace, after which reuse revokes the grant (`oauth/oauth-refresh.ts`, security.md finding 1).
- **The one-year limit wasn't enforced.** `refreshTokenIdleTTL` moves a grant's expiry on every refresh, so `renewalFor` now caps renewal at what's left of the year (finding 4). Both of these are library behaviors worth checking in yours.
- **`/authorize` and the token endpoint make the server fetch a URL the client names** (CIMD), so both are rate-limited per address. A JWT-bearer exemption first let anyone make the Worker fetch arbitrary metadata without limit. Now only Claude's confidential client is exempt (`isClaudeBearer`, finding 2).
- **Account deletion and KV lag.** Grants live in KV, whose lists lag by up to about a minute. Every token check and exchange now asks the person's Durable Object whether the grant still stands (`stands` in `oauth-grants.ts`).
- **HTTP without HSTS on the sign-in origin.** The fix is a 308 to HTTPS, plus HSTS.
- **Org auto-connect.** claude.ai's connection test POSTed `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer` with `private_key_jwt` and got `unsupported_grant_type`. VizMode built Enterprise-Managed Authorization (`enterpriseManagedAuthorization` in `oauth.ts`, `src/ema/`), which advertises `authorization_grant_profiles_supported [urn:ietf:params:oauth:grant-profile:id-jag]`. Those tokens last an hour with no refresh, and error descriptions name the failed check so an admin can act. The real assertions' claims were still unverified when this was noted.
- **Deploys were blocked** because wrangler wrote the provisioned KV id back into the deploy copy, which the config checks refused.

## 2. MCP Apps

**Resource and tool shapes** (`core/src/tools.ts`, `mcp/src/mcp/mcp-ops.ts`):
- **The view** is `ui://vizmode/scene.html`, MIME `text/html;profile=mcp-app`, registered with ext-apps' `registerAppResource`. The resource's `_meta.ui` carries `csp.connectDomains` (the site's origin) and `permissions.clipboardWrite`.
- **Put the view on its own tool.** Hosts make one view per tool call, so the view hangs on `scene_show`, called once per reply, and `scene_beat` declares no view.
- **Declare the resource under both keys,** `_meta.ui.resourceUri` and the flat `"ui/resourceUri"`. With only the first, some claude.ai replies showed no view even though `scene_show` ran (commit 806d15a3).
- **Hide view-only tools with `_meta.ui.visibility ["app"]`.** The server can't tell a view's call from the model's. Claude Code shows hidden tools to the model as ordinary tools, so register them only for clients that render views (`host-local/src/mcp.ts`, `oninitialized`).

**The postMessage protocol in practice** (`viewer/src/shell.ts`, `gate.ts`):
- **Startup:** the view is an ext-apps App with `availableDisplayModes ["inline","fullscreen"]` and `autoResize: true`, over `PostMessageTransport`. It starts on `ontoolresult`, taking the session from the tool's `structuredContent`.
- **Reading the session:** through `callServerTool` on hidden tools, with no socket. It polls `scene_view_state` with a stamp (a few bytes when nothing changed) every second while its reply is the latest, stopping after 5 minutes.
- **Ordering:** events sent as separate tool calls arrived out of order under load. Chain them, and drop the hold after 10 seconds.
- **User actions** reach the model through `ui/update-model-context`, with repeated moves of one control collapsed into the latest. Per the docs as researched, each update overwrites the last and is delivered with the user's next message.

**The security gate** (a High finding): hosts forbid `eval`, so story components run in sval, which shares the page's realm. A component could therefore post `tools/call`, `ui/open-link` or `ui/message` to the host as the view.
- **The fix:** the resource is a 6 KB gate page that runs the real view in a nested `<iframe sandbox="allow-scripts" srcdoc>`, which works even under `frame-src 'none'`.
- **What passes:** the gate forwards only an allowlist (`gate.ts` `PASSED`, `VIEW_TOOLS`). View tools pass only for the session the host's result named, and links only to cited sources or the site. The gate writes model context itself.

**Sizing:** beyond `autoResize` and forwarding `ui/notifications/size-changed`, nothing is recorded. On iPad and phone an inline view can't scroll inside itself, because vertical pans go to the conversation, so design for paging. An inline view on a phone is about 200 px tall.

**Fullscreen and insets** (`viewer/src/fullscreen.ts`, `insets.ts`):
- Prefer the host's fullscreen. Ask with `ui/request-display-mode` only where `availableDisplayModes` includes it, and follow the host's answer.
- Reading `document.fullscreenEnabled` in a frame not granted fullscreen logged console errors in WebKit.
- In fullscreen, honor `safeAreaInsets`. Claude's header and composer cover the view and aren't reported, so for Claude hosts VizMode keeps 72 px clear at the top and 80 px at the bottom, measured from iPad screenshots. Each view logs a "host …: safeAreaInsets … modes […]" line.

**Theming:** the host context's theme, falling back to `prefers-color-scheme`, re-rendered on `onhostcontextchanged`.

**Links out:** `app.openLink`. Share links use a query (`?share`), not a fragment, because a fragment doesn't survive sign-in.

**Pictures in a sandboxed view:**
- Claude's sandbox allows images only as `data:` URLs, not `blob:`, so the in-chat source turns asset bytes into `data:` URLs (`McpSource`).
- On the site's relay, a bug in `assetKey` refused every key with a dot in its first segment. Now bytes are transferred and drawn from `blob:` URLs.
- `scene_picture` accepts an MCP `ImageContent` object, since a model can't pass along a picture it was only shown.

**Payload size:**
- The page started at 8.3 MB, which was slow to reach an iPad, and was cut to 2.46 MB.
- Fonts and MathJax come as chunks, either from the site through `connectDomains`, or through a hidden tool in 96 KB gzipped pieces, each answer under 140,000 characters. Per the docs as recorded, claude.ai diverts tool results over about 150,000 characters to a file.
- On iOS, view requests carry Origin `{hash}.claudemcpcontent.com`.
- **Unverified:** whether claude.ai applies `connectDomains` for this connector.

**Differences between hosts:**
- **Desktop with a local server:** the view gets no network at all. Desktop starts two server processes (`claude-ai` and `local-agent-mode-vizmode`), so every view tool names its session, and any process serves any session from disk. Desktop caches the view from when the server started.
- **claude.ai keeps a conversation's `ui://` page from when it was first shown.** After every deploy, old views warned "updated", until the warning was limited to turns they truly can't draw.
- **Claude Code doesn't render MCP Apps.**
- **Detection** (`clientViews` in `tools.ts`): any `io.modelcontextprotocol/ui` capability counts, whether from `initialize` (2025) or from `_meta["io.modelcontextprotocol/clientCapabilities"]` on every request (2026). As a fallback, Claude's apps are recognized by name.
  - An incident: requiring an exact `mimeTypes` match cost views for a few hours.
  - Claude Code sessions started from claude.ai's web app come through claude.ai's proxy (user agent Claude-User, protocol 2026-07-28), name themselves `claude-code`, and advertise no MCP Apps. The user agent alone doesn't tell claude.ai's surfaces apart.
  - Every log line now ends with the client's advertised capabilities, verbatim (`advertised()` in `service.ts`). Log them before reasoning about clients.

**Testing:** end-to-end tests drive the view through ext-apps' AppBridge in a sandboxed iframe, with a CSP built from the resource's declaration.

## 3. Claude Code versus a chat

**Deciding whether to draw:** hosted, the Worker computes `rendersViews` per request and passes it to the story as a header, and `scene_show` and the view tools are registered only if it's true (`mcp-ops.ts`). Locally, this happens in `oninitialized`.

**A client without views:** the `storyLink` option gives `https://vizmode.ai/s/<id>`, and the readout adds `NO_VIEW`: "This client shows no view of the story, so the user watches it on the story's own page, which opens only for them…". The model is told to give the link once, in one sentence.

**The owner's live page** (`packages/site/src/pages/s/[id].astro`):
- **Who's looking:** it reads the `__Host-vizmode-session` cookie that the auth Worker sets on the apex, and the site asks auth over RPC whose it is (`site/src/session.ts`, `visitorOf` → `AUTH.siteVisitor`).
- **Who may see it:** signed out, it redirects to sign-in. Someone else's story is a 404, the same as a missing one, even after sharing. Responses are private and no-store.
- **What it plays:** it sends the owner to the story's page, where the player runs in a sandboxed frame and the page relays its calls over a MessagePort (`viewer/src/relay.ts`), playing beats live as they commit.

**Conversation identity** (hosting.md Step 3, `service.ts` `mcp()`):
- Claude Code sends no conversation id and shares one grant across conversations, and the 2026 protocol has no sessions. So every hosted tool takes an optional session, and every answer starts "session: <name>". Once, a rejected first beat named nothing, and the retry opened a second story.
- For view clients, a beat that names no session is refused, so it can't start a story that no view plays.
- 2025 clients get an `Mcp-Session-Id` minted by the Worker, and only well-formed minted ids are accepted.

## 4. Everything else that cost time

**Tool design:**
- The model sees 13 tools, plus `scene_show` where views render, with app-only view and share tools on top.
- A review found `scene_beat` had about 13 modes chosen by combinations of keys. The fix was one change-set interface (append, before, replace, remove, move, undo), not more tools. `scene_check`, `scene_remove_beat` and `scene_reset` were folded in, with no aliases.
- Drafts are beat states with ids (`"draft": true`, then `{"commit":"d…"}`). They replaced an implicit pointer that let a batch commit the wrong beat.
- The manual stays whole, about 45,000 characters, behind `scene_guide`, with BM25 search added. A summarized manual was measured in an eval, wasn't better, and was reverted. Models call what the manual names, so the manual names the search.
- **Errors for the model:**
  - Tool failures are answered in fixed words, with stacks to the log.
  - A readout that fails after a commit must never say "nothing was committed", or the model sends the beat again.
  - Readouts are built part by part, and each part is guarded.

**Connectors Directory review** (hosting.md, "Tool annotations…"):
- **Annotations:** every tool needs `annotations.title`, `readOnlyHint`, and `destructiveHint` where it isn't read-only. Tools that both read and write are rejected, and one was split.
- **Descriptions** may not order Claude to call tools.
- **Data leaving the computer:** a feedback tool may send data off the computer only when the user asks.
- **Text-to-speech is excluded,** so VizMode serves `/sandbox`: the same core and accounts, with no third-party calls. AsyncLocalStorage marks the request, and a guard wraps `fetch` (`src/sandbox/sandbox.ts`).
- **Don't advertise arguments the hosted service refuses.**
- **Checks and metadata:** `core/test/annotations.ts` holds every tool to a decided table, and `serverInfo` has a title, description, website, and icons served from the server's own origin.

**Long calls:** host-side timeouts aren't recorded. Server-side bounds:
- the engine's CPU limit is 30 seconds, and workerd doesn't enforce it locally;
- up to 16 picture fetches a call, at 10 seconds each;
- a voice wait of 20 seconds before asking again.

**Versions, SDK and transports:**
- **Versions:** `@modelcontextprotocol/server` 2.4.0, ext-apps 2.0.4, workers-oauth-provider 1.4.0, wrangler 4.171.0. ext-apps 2.x pairs with server v2, not SDK 1.x.
- **Hosted:** `createMcpHandler(..., {legacy: "stateless"})`, with `maxRequestBodySize` raised past the SDK's 4 MB for picture uploads.
- **Local:** stdio `maxBufferSize` raised past the SDK's 10 MB.
- **Closing stdio:** the SDK transport closes on end of input and fires `onclose`, but the server must stop its own resources (web server, sockets, child processes) in that handler, or every client waits out a 2-second grace and SIGTERM. Never call `process.exit`, which deadlocked on Node 26 (commit 186f7b47).
- **Tests** use wrangler's `createTestHarness` under node:test, since vitest-pool-workers pinned an older workerd. The test client must hand the SDK Node's own Response.

**Durable Objects:**
- **Layout:** one StoryDomain per story, and one StudioDomain per person, mapping conversation to story.
- **No held streams:** the MCP server is built per request with `listChanged` false. GET streams answer 405 and `subscriptions/listen` is refused, so no stream is held open and objects can hibernate.
- **Public reads must not go through a Durable Object.** The single PublicDomain became a writer that mirrors to D1.
- **Live viewer messages need sequence numbers kept in SQLite,** not memory, because objects are evicted with sockets still open.
- **A bare `setAlarm` overwrote sooner alarms.** Use one earliest-wins helper (`mcp/src/util/alarm.ts`).
- **An RPC result returned to a Durable Object and never disposed** blocked its eviction.
- **A single in-memory VoiceDomain** holds ElevenLabs' concurrency limit across all stories.

**Rate limits:**
- Per person, 300 MCP calls a minute, with view reads counted separately at 3,000.
- A JSON-RPC batch carries at most 10 messages, each counted, after batches once carried hundreds of calls.
- Bodies are at most 1 MB, and tool arguments at most 256 KB.
- Auth limits per address: `/authorize` 30 a minute, the token endpoint 60, and register 10.
- Every limit is per account, and accounts are free, so spend scales with how many accounts someone makes.

## If we did it again (where the record shows a reversal)

- Keep Durable Objects off public reads from day one.
- Give tools a session handle, and echo it in every answer from the first endpoint.
- Decide views from any MCP Apps capability plus known client names, and log what each client advertises, word for word, before reasoning about clients.
- Declare both `resourceUri` keys.
- Write annotations and imperative-free descriptions to the directory's criteria before submitting.
- Treat drafts and edits as states of one tool, not extra tools or key combinations.
- Check the OAuth library's refresh and grant-lifetime behavior rather than trusting its options.
