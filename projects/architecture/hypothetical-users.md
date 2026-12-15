# Mechanisms kept for users nobody has met (architect, 2026-12-14)

**The test** (lead, after GHCR). Does a real user, client or deployment need this mechanism, or is
it kept for one nobody has met? The charter's "simple, general mechanisms, only where genuinely
needed" decides. A mechanism kept for someone missing one of the five prerequisites (cargo, node,
pnpm, cf, Docker) goes.

**What was read:** githost main `6a66eaf35` and the target on githost project/platform `14f5dea4c`,
outside selfhost (selfhost-lead sweeps that). An inventory agent listed every switch, fallback and
alternate path with its evidence. Each judgment below is mine. Each item is sent to its owner. Lead: the removals stand, and each lands as a small change, not in a batch. githost.ai deploys from main before the switch (lead; sh-cfdeploy's first deploy is 37b668db6), so production runs the gateway. Three land on main as well, as security and correctness for real users: #7 `WEBHOOK_PRIVATE_TARGETS`, #4 the silent queue skips, and #5 the fail-open anonymous limit. Everything else is done in the target only and leaves with the gateway at the switch.

## Remove: kept for a user nobody has met

| # | What | Why it goes | Cost today | Owner |
|---|---|---|---|---|
| 1 | **The `PLANS` off mode** ("no plans, no limits, no metering; githost as self-hosters know it"), checked 65 times, on git's advertisement and CI dispatch | Two modes on hot paths for a deployment that's never been run. A self-hoster who doesn't charge is real, but they're served by one mechanism: a default plan with no limits and no Stripe. No mode needed. | 2 paths on every push and dispatch; tests for both | plat-retire (plans and billing), plat-git (Tenant usage) |
| 2 | **Flat acceptance names** (an `acceptance` org without an owner segment, branching through git path parsing, CI, search and the web's formatting: 278 mentions in 73 files) | The charter fixes only that `POST /acceptance/repos` returns `{url}`. The URL can be `/acceptance/<name>.git`, an ordinary `acceptance/<name>` repository, with no flat-name branch anywhere else. | A second naming rule through four subsystems | plat-fetch (api, acceptance). **Done in the target** (proposal/plat-fetch/acceptance-urls): `{url: <origin>/acceptance/<name>.git}`, and git takes only owner/name. web's two flat rules go too (plat-web). |
| 3 | **The legacy `/api/*` beside `/api/v3`** (about 5k lines, `legacyRole`) | Its only real user is the web UI, and in the target web calls repo's and auth's typed clients directly. After the port nothing calls it. Don't port it. | Two REST shapes for one set of data, and web adapters for both | plat-fetch (api), plat-web (web's calls) |
| 4 | **Optional queue bindings that are skipped silently** ("a host without the queue": `events/queue.ts:217`, inbox, repo, pulls consumer) | No such host exists; the target declares every queue. A missing binding should fail at deploy, not drop events. | Silent loss on a misconfigured deploy | plat-git and plat-actors (repo's consumers), platform-lead (main) |
| 5 | **No anonymous limit when `AnonLimiter` is unbound** (five call sites fail open) | No deployment lacks the binding. Make it required. | A misconfigured deploy fails open | plat-md (config), each front's port |
| 6 | **The hooks off switch** (`hooks: false`, optional `HookLoader`) | Kept to avoid Dynamic Workers billing, but those bill per use: an instance where nobody commits `.githost/register.ts` pays nothing with hooks on. The off mode protects no one and doubles the push path. | The off branch in push, pushed and write; the binding check | **Decided: it goes** (lead). Selfhost removes `hooks: false` from config; platform-lead removes the off path on main and in the port. |
| 7 | **`WEBHOOK_PRIVATE_TARGETS`** (for an "internal CI server"; still read in the target's repo) | No deployment sets it; only tests do. It turns off an SSRF guard in production, for an operator nobody has met. Tests use a test-only path, not a production knob. | An SSRF guard that can be switched off | plat-actors (hooks) |
| 8 | **A GitHub Enterprise sign-in URL** (`AUTH_GITHUB_URL`, `AUTH_GITHUB_API_URL`) | Set only by the mock IdP. Nobody has asked for it, and no test covers it. Generic OIDC (a self-hoster's real path, per the target's own config check) stays. | Two vars and their branches | plat-retire (sign-in) |
| 9 | **Plain side-band and plain multi_ack** (995-byte frames; git clients older than 2009) | Every git since 1.6 negotiates side-band-64k and multi_ack_detailed, and no test covers the plain forms. Protocol v0/v1 stays: push is v0 by git's design, and old-but-real clients fetch with it. | A second framing and negotiation path in the gateway and the engine | plat-d1 (git), plat-pack (engine) |
| 10 | **`insecure_ssl` on webhooks:** validated and stored, never read by delivery | It promises something a Worker can't do (TLS verification can't be turned off in fetch). Refuse `insecure_ssl=1` with a clear error instead of storing a lie. The `form` default and the SHA-1 signature stay, because real GitHub receivers expect them. | A silent lie in the API | plat-actors (hooks) |
| 11 | **The web's `FEATURES` flags**, all on, kept as "the way back if the API regresses" | The way back is a revert. Nine files branch on flags nobody turns off. | Dead branches in 9 files | plat-web |
| 12 | **The web's mock API** (`apps/web/test/mock`, 1,244 lines), a second API implementation | It drifts from the real one, and the target's one-Miniflare serve is the real thing for web's tests. "Designing pages without a running host" is served by the serve. **Condition (design-head):** every state a page shows must be reachable on the serve by a seed or a dev-only setup that goes through the real code, owned by each state's owner. Today some states are reachable only by faking: sign-in's pending, unclaimed and expired states; reach's working, elsewhere, asleep, stopped and out-of-budget agents; a file list past its 5,000-commit cap. | A second API to keep in step | plat-web, with design-head. **Under way:** the gateway mock (about 1,250 lines) is deleted in proposal/plat-web/29. Two stand-in Workers (about 400 lines) stay for ui.test's accessibility pass until every state in web-port.md has a seed on the real serve. |
| 13 | **The local stand-ins' code switches** (the public `/internal/` route when `EngineDomain` is unbound, the in-memory size emulation) | The native engine and runner stay: the program's own agents build without Docker (charter). But per platform-lead's rule they must be config, not code: one transport, one route table. | Two transports for every engine call; a public `/internal` door when a binding is missing | plat-pack (engine) |
| 14 | **`mirror-sync`'s vestige** (three entry points, and a `pending: 0` shape callers poll) | There's no copy to fill any more. | A dead path callers still wait on | plat-fetch (directory) |
| 15 | **Test and tuning variables that ship** (`NOTIFY_SETTLE` with its second settle path, `HOOK_BACKOFF`, `ORPHAN_AGE_MS`, `RATE_LIMITS`, `REPACK_MAX_BYTES`, `CI_MAX_INFLIGHT_DISPATCHES`, `ENGINE_`/`RUNNER_IDLE_MS` with no setter, `STRICT`, `SUBREQUEST_BUDGET`, `DEV_CLOCK`) | The target has already dropped most of them. The ports must not carry any back. `STRICT`'s body cap means local and production refuse differently, which is a correctness problem as well. | Test modes in production code | each port owner; plat-pack for the body cap |
| 16 | **"Never in practice" handling** (`pulls/queue.ts:139`, a missing queue table) | The code says it doesn't happen. | Small | plat-actors |

## Upgrade shims: drop them where no real data needs them

17. **The "from before" backfills and frozen schemas** (`backfillOwner`/`backfillTree`, the v1
    schemas, login-keyed stubs with 104 call sites, the owner-id lazy backfill, the FTS,
    involvement and Tenant v7 backfills).
    - **Real data needs some of them:** the dogfood holds real data, so they aren't hypothetical
      while it's on an old version.
    - **The target carries none,** which is right.
    - **On main:** each goes once selfhost confirms the dogfood's data is past it.
    - **Answered (selfhost-lead): none serve real data.** The dogfood stays on the v0.10.x line and
      never runs main again (the epoch refusal stops it), and githost.ai starts empty from main. So
      platform-lead removes them all from main.
    - **The owner, absolutely: zero effort on migrations.** githost.ai is deleted and redeployed
      from scratch at the switch, and nothing carries over. There's no importer, no backfill and no
      upgrade path, and the upgrade suite and frozen-schema migrations stop growing.

## Kept, with a real user

- **GraphQL:** `gh`.
- **Imports:** documented for history over 100 MB, and the battery uses them.
- **Export, restore and PITR:** operators' backups.
- **Web Push:** real browsers.
- **Generic OIDC:** the target names it as a self-hoster's sign-in.
- **The webhooks' `form` default and SHA-1 header:** GitHub's receivers expect them.
- **The runner's `set-output`:** real workflows still use it.
- **Protocol v0 and v1:** push needs v0, and real clients fetch with v0 and v1.
- **The acceptance interface itself:** the charter (only its flat names go, #2).
- **Engine size classes:** a real memory limit. They aren't measured yet (plat-pack), but that's
  tuning, not a hypothetical user.
