# gh compatibility (Goal 2): notebook

Owner of this notebook: plat-gh. Newest entries at the end.

## 2026-12-10, plat-gh: phase 0 (pin, transport, catalog)

**Pin.** gh 2.107.0 (released 2026-12-10; `https://github.com/cli/cli/releases/tag/v2.107.0`).
SHA-256 values come from the release's `gh_2.107.0_checksums.txt`:

| asset | sha256 |
|---|---|
| macOS_arm64.zip | 91e143fc21df77ec3130b7e68711f71075dd6aae330296f25fc8819a2f574fbe |
| macOS_amd64.zip | fdaeb8bc75e2af94ef5beb57723c9d7521e546070479dffa370f98de95f006be |
| linux_arm64.tar.gz | 2aa49071b5cc4665ae6f3af7d513f874fa9a648daf0aa4107f0630444ffbca1f |
| linux_amd64.tar.gz | 3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270 |

`tests/gh/fetch-gh.mjs` downloads the asset with curl (which honours the proxy env), verifies it, unpacks
it, and prints the binary path. The cache is `$GITHOST_GH_CACHE`, else `$XDG_CACHE_HOME/githost-gh`,
else `~/.cache/githost-gh`. On this machine that is `cache/xdg/githost-gh/2.107.0/…`. A cached copy is
reused only while its archive still matches the pin. Only the gate's gh suite needs it.
`acceptance:serve` needs no network.

Someone had already cached gh 2.106.1 under `cache/gh/`, unpinned. We don't use it.

**Transport (option a) works.** These were verified with a spike (serve, an agent, gh with `GH_DEBUG=api`):
- With `GH_HOST=github.localhost` (gh `internal/ghinstance/host.go`), REST goes to
  `http://api.github.localhost/<path>` and GraphQL to `http://api.github.localhost/graphql`. Git goes to
  `http://github.localhost/<owner>/<repo>.git`. The token comes from `GH_TOKEN`: github.localhost is
  not "enterprise" in go-gh, so `GH_ENTERPRISE_TOKEN` is not consulted. gh sends `Authorization: token <t>`.
- Go's proxy logic bypasses only `localhost` and loopback IPs, so `*.github.localhost` goes through
  `HTTP_PROXY`. git/curl proxies it too. Both were checked on the wire.
- scripts/front.mjs `ghLocalPath()` maps the absolute-form targets: `http://api.github.localhost/graphql…`
  → `/api/graphql…`, `http://api.github.localhost/x` → `/api/v3/x`, and `http://github.localhost/x` → `/x`.
  Any other absolute-form target (other host, https, non-80 port, userinfo) and CONNECT get 403 and are
  never forwarded. code-lead set those conditions and approved bae0773. The Host header is forwarded
  as is, so URLs the gateway builds from Host say github.localhost under gh: don't assert 127.0.0.1
  URLs on that path.
- The test env has to scrub the sandbox's proxy variables (`HTTP_PROXY`, `ALL_PROXY`, `GIT_CONFIG_PARAMETERS`…)
  and set its own `HTTP_PROXY`/`HTTPS_PROXY`, with `NO_PROXY` empty.
- **gh's git credential helper refuses non-https** (`pkg/cmd/auth/gitcredential/helper.go`: `protocol != "https"` →
  silent error). So on the local http path, git needs its own credential. The suite writes a
  `credential.helper=store` for `http://github.localhost` into the test HOME. That is user setup; gh is unmodified.
  `GIT_CONFIG_NOSYSTEM=1` keeps the macOS osxkeychain helper out of it.
- On the production https path, gh's helper sends Basic `x-access-token:<token>` (username `tokenUser`). The gateway now
  accepts that as the token's principal, as GitHub does (auth/credentials.ts), and `x-access-token` is a reserved
  login (accounts/names.ts).
- Results: `gh api user` passes and `git clone http://github.localhost/acceptance/spike.git` works. `gh repo view`
  and `gh repo clone` first send GraphQL `RepositoryInfo`, which gets 404 until /api/graphql exists.

**Catalog.** A source extraction from gh 2.107.0 is running (each command → REST calls and GraphQL operations, with query text).
Wire captures replace it once /api/graphql answers.

Current: githost platform/gh-1@bae0773 (front.mjs + tests/serve check + fetch-gh.mjs); gate: tests/serve green; next: tests/gh harness + catalog check.
