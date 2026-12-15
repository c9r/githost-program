# No router Worker: the fold (plat-md, 2026-12-14)

The design is platform-lead's (system-design.md, "No router Worker"). This note records how it was built and why it differs
from the brief in two places. Proposal: githost proposal/plat-md/no-router-2.

- **web's entry:** apps/web/src/entry, split in two:
  - `receive.ts` is pure, so the node tests run it.
  - `worker.ts` calls the adapter's `handle`.
  - In order, the entry: redirects www to the apex (301); sends GIT_PATH to `GitService.fetch(req)`
    unchanged; answers /healthz; hands everything else to Astro.
  - Astro's adapter 15 has no `workerEntryPoint`. Its default entry is `{ fetch: handle }` from
    `@astrojs/cloudflare/handler`, so web's cloudflare.config.ts names its own file.
- **config/workers.ts:**
  - The router role is gone. web holds the host and www and binds git.
  - No Worker binds anything only locally.
  - `WorkerSpec.local` holds api's and mcp's paths on the one local host (production gives them hostnames).
  - `localRoutes(spec)` is apex + local, each as `*<pattern>`.
- **Shed (differs from the brief):**
  - The brief said to move the router's raw-credential shed into lib, called at web, git, api and mcp.
    That was the old rule, which platform-lead had already replaced with "a credential earns its own
    bucket only once it verifies" (design/worker-config.md, "Decided on the way"). api and mcp each
    carried a copy of the new rule.
  - @githost/lib/shed is now that rule: `chargeAddress` and `chargeCredential`. api and mcp import it.
  - git now charges a cached seal's own bucket (CredentialLimiter), which only the router had
    covered, and keys addresses as every front does.
  - web sheds nothing at its entry. Pages carry cookies, which its AnonLimiter charges as it reads
    them, and git sheds the paths web hands it.
- **Local front (differs from the brief):**
  - It's Miniflare's own entry routing, not a Node proxy. scripts/workers.ts adds each Worker's
    localRoutes as fetch triggers. Miniflare 5 reads routes from `config.triggers`; its old top-level
    `routes` option is refused.
  - web, first, takes the rest, as the instance's host does.
  - That means no extra hop for git's streams and no proxy rewriting headers, and nothing in it deploys.
  - tests/system/start.test.ts pins each path's Worker with Miniflare's own `matchRoutes`.
  - Locally, every path under /acceptance/repos/ goes to api, so an acceptance repository named
    `agents` or `repos` would lose its pages on the local host only.
- **Checked:** a push through the folded serve reaches git, whose answer came back. On the
  project tip at the time, though, repo refused the acceptance writer ("repository not found"),
  with or without the fold. That's reported to plat-retire (the acceptance holder).

## Landed (plat-md, 2026-12-14)

- no-router-5 merged on githost project/platform (3dac8f240), with plat-git's repo-export-1. The
  router Worker is gone.
- **The writer refusal** was plat-retire's acceptance holder, which had no standing in org 1
  (fixed by auth-holder-owner-1). **The 503 on POST /acceptance/repos** happened because repo
  exported RepoService only as `default`. ctx.exports is keyed by export name, so the merged reads'
  `ctx.exports.RepoService` was undefined in production too, not just on the serve. It's now
  exported by name as well.
- **The 429 under the battery:** git probes anonymously before every credentialed command. A
  seal-cache miss was charged to the same address key as the probes, so 60 probes a minute from one
  address (the battery on 127.0.0.1, a CI box, a NAT) refused authenticated git. A credential that
  hasn't verified is now charged to `"verify:"+addressKey(ip)` (lib's chargeVerify), which probes
  don't drain. A shed probe answers a 401 challenge (plat-d1). Random passwords are still shed per
  address. plat-d1 verified it on serve:system: 80/80 sequential pushes in 114 s, past push 29,
  where the 429s used to begin. A full battery run is sys-battery's, after battery-git-1 lands.
