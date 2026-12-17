# Anonymous git's 429: where git shows it, and whether git retries it

plat-fetch, 2026-12-15. Asked by platform-lead after sh-cfdeploy's check on githost.ai: anonymous git's 429 worked, but nobody saw its words.

## What git does with a 429 (measured with git 2.50.1, protocol v2)

A local server answered 429 `text/plain` with `Retry-After: 1`:

- **On `GET info/refs`**, git prints the body:
  ```
  remote: This host serves at most 200 anonymous git requests in 10 s from one address.
  fatal: unable to access 'http://…/o/r.git/': The requested URL returned error: 429
  ```
- **On the `POST git-upload-pack`** after it, git prints only the status:
  ```
  error: RPC failed; HTTP 429 curl 22 The requested URL returned error: 429
  fatal: expected flush after ref listing
  ```

So a refusal's words reach a person only on the GET.

## Does git retry a 429 by itself?

Yes, since **git 2.54** (April 2026; the RelNotes say "The HTTP transport learned to react to '429 Too Many Requests'"). From git's `Documentation/config/http.adoc` on master:

- **`http.maxRetries`** defaults to **0, which is off**. Set it, for example `git config --global http.maxRetries 3`, or `GIT_HTTP_MAX_RETRIES`.
- **`http.retryStatusCodes`** defaults to `429`.
- **What retries:** GETs and read-only smart-HTTP POSTs (upload-pack, upload-archive). **receive-pack (push) never retries.**
- **Retry-After:** git honors it when present. If it exceeds `http.maxRetryTime` (default 300 s), git fails at once rather than waiting. It needs libcurl 7.66 or later; older libcurl falls back to `http.retryAfter` (default 10 s, doubling).
- **A bug in the first version:** the original commit retried N−1 times for `http.maxRetries=N`, so `maxRetries=1` did nothing. A fix was proposed upstream (gitgitgadget PR 2287). Recommend 3.

Our Retry-After is at most 10 s, so a CI box with `http.maxRetries` set rides out a refusal by itself. It needs no change on our side.

## What changed (both halves)

Anonymous git now has two buckets per address, so the refusal comes where git prints it:

| bucket | counts | limit | refusal |
|---|---|---|---|
| `GitStartLimiter` | each `GET info/refs`: a clone, fetch or ls-remote begun | 100 / 10 s | "This host begins at most 100 anonymous git clones, fetches or ls-remotes in 10 s from one address. Try again in N s, or sign in." |
| `GitLimiter` | the POSTs that follow | 300 / 10 s (3 a conversation) | "This host serves at most 300 anonymous git requests in 10 s from one address." |

- An ordinary client (ls-remote: 1 GET + 1 POST; clone: 1 GET + 2 POSTs; fetch: 1 GET + 2–3 POSTs) meets the GET limit first.
- The POST limit stops only a client that POSTs without beginning a conversation. That client gets 300 POSTs instead of 200 requests, a 1.5× looser bound on the expensive request. I chose it to keep ordinary capacity: 100 clones per 10 s, against about 66 under the old shared 200.
- Each request still makes exactly one limiter call.
- An authenticated client's anonymous probe (git tries without credentials first) is a GET, so it now spends the 100 bucket, not the 200 one.

Proposals:
- **main:** githost `proposal/plat-fetch/git-talk-main-1`.
  - `apps/gateway/resources.ts` gains GitStartLimiter at namespace 1002, so selfhost's N, N+1, N+2.
  - It also touches `auth/client.ts`, `auth/authorize.ts chargeDeferred(env, start)`, `meter.ts GitLimited(start)`, h4-limits, `docs/selfhost/deploy.md` and index.md.
  - The legacy `wrangler*.jsonc` files are untouched (resources.ts is the source).
  - A deploy needs namespace 1002 unused in the account.
- **system:** githost-ci `proposal/plat-fetch/git-start-1`.
  - `config/resources.ts gitStartLimiter` at 1004, since 1002 is CredentialLimiter there.
  - Also `@githost/lib/shed chargeGitStart`, `apps/git` serve and deps, and G-15's how.

## Not done

- No in-protocol `ERR` packet on a refused POST. git would print it ("remote error: …"), but only with a 200 status, which loses the 429 that git's retry keys on. The GET-first split gets the words seen without giving up the retry.
