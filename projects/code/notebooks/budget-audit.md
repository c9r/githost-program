# Code stream: subrequest audit

## 2026-12-10, code-browse: the audit (githost code/budget-audit; tests/api/code-budget.mjs)

code-lead asked, per lead, for a worst-case subrequest audit of every code-stream route in tests/api, modelled on ci-gateway's (program project/ci gateway.md, efcd075). It covers the git transport, the code routes in /api and v3, releases and assets, and forks.

### How it's measured

- **The counter:** each count is read from `x-githost-subrequests`, the gateway's counter (apps/gateway/src/budget.ts, set in index.ts). A response without it fails.
- **Git requests** are made by real git. The headers come from `GIT_TRACE_CURL`, and a request with no header fails there too.
- **Ceilings:** the most seen per route is held to a fixed ceiling in `CEILINGS`, and a route with no ceiling fails, so a new route has to be audited.
- **Routes are keyed** by method plus normalized path: `{git}`, `{api}` = /api/repos/:repo, `{v3}` = /api/v3/repos/:owner/:repo, and `{n}`/`{x}` for ids and paths. A case within a route takes a suffix, e.g. "(refs only)".
- **Not counted by the header:** a streamed clone's R2 reads happen while the body streams, after the header is set (index.ts: "Subrequests made while a streamed body is read are counted … but come after this header"). They are bounded by construction: `streamPacks` reads at most MAX_STREAM_PACKS = 8 packs, one ranged get each (packstore.ts `readPack`: one get whatever the size). `enginePack` is one get plus one batched delete. The test checks that both of upload-pack's paths ran, from `x-githost-path`.
- **Engine-driven calls:** `/internal/packs` multipart parts, for pushes over 64 MiB, are separate invocations the engine drives, one bounded call each. They are not seen by this test.

### Worst cases driven

- **Git:**
  - 2000 refs (1000 branches, 1000 tags) in one push;
  - a 40 MiB incompressible push;
  - 11 pushes, so packs pile up and repack;
  - a repository with exactly 8 packs (the clone streams);
  - full clones (v2 and v0), a shallow clone, a fetch with haves, and ls-remote v2 and v0;
  - one review ref, 20 review refs (open 20), 21 (refused whole, nothing opened);
  - ref-only pushes of 1 and 50 refs.
- **Code reads:**
  - a 3000-file tree (1000 entries in one directory, 2000 nested 5 deep), read recursively;
  - a 1.5 MiB blob (raw and v3 raw);
  - .ts files at and over the 128 KiB highlight cap;
  - a 400-link, 400-image README;
  - h.txt changed in 300 commits (history, blame cold and cached);
  - a sparse path history;
  - a compare 300 commits and 400 files ahead (past 250 and 300), with hl=1, and page 2;
  - archives built by the engine, then stored.
- **Releases:**
  - 1000 tags;
  - a release filled to MAX_ASSETS = 1000 (the 1001st refused);
  - a 3-part multipart asset;
  - list, latest, by tag, download through the API and browser_download_url;
  - patch, then delete the release with ~1000 assets.
- **Forks:** 20 forks of one parent (listed); merge-upstream adopting 300 commits; up to date.

### Table (measured at githost code/budget-audit b654316, on main 7aacabc plus #22)

The **counts** are measured. The **why** column says, for each row, whether the reason was read in the code or inferred from the counts and the route's shape. "Auth 3" is `authorize()`'s 3 parallel DO calls (Registry, Account, Repo grants), per plat-accounts at 6177a10. Read in api.ts and v3mount for the code routes; inferred for releases and forks.

| Route | Count (ceiling) | Why it's fixed |
|---|---|---|
| `GET {git}/info/refs` (both services) | 4 | Auth 3, then Repo state 1 (every ref is in it, so the count is flat in refs: 4 at 2000). Read in git.ts `infoRefs`. A credential-less first request (401 challenge) is 1. |
| `POST {git}/git-upload-pack` | 5 | Auth 3, Repo `packList` or `state` 1, engine 1 (shallow clones, haves, and the v2 ls-refs and fetch). A full clone of ≤ 8 clean packs is 4 in the header plus ≤ 8 R2 gets while it streams, by construction. Read in git.ts. |
| `POST {git}/git-receive-pack` (with a pack) | 7 | Auth 3, Repo state 1, engine receive 1, Repo update 1, engine commit of the stored pack 1. Flat in refs (2000) and bytes (40 MiB). Read in git.ts `receivePack`. |
| `POST {git}/git-receive-pack` (refs only) | 6 | The same without the engine commit: 6 for 1 ref and for 50. |
| `POST {git}/git-receive-pack` (1 or 20 refs/for refs) | 10 (12) | **This audit found it growing**: 8 + 3 per refs/for ref (11, 14, 17; the 4th review was refused past 16). collab-engine's #40 (7aacabc) fixed it: titles in one engine call, every review in one Repo DO transaction, at most 20 refs/for refs. Now 10 for 1 and for 20. The ceiling is 12, collab's contract. |
| `POST {git}/git-receive-pack` (21 refs/for refs) | 5 (12) | Refused whole before the engine; nothing opens. |
| `GET {api}/tree`, `blob`, `raw`, `highlight`, `readme`, `blame` | 5 | Auth 3, Repo state 1 (ref to oid), engine 1. A blob over 1 MiB is read capped (INLINE + 1 bytes), and raw streams the engine's body. Read in code/routes.ts. |
| `GET {api}/commits` (ref or path), `GET {api}/compare` | 6 | As above, plus Repo 1 for `pushedBy` on the listed commits (one call for the page). Path history and compare are one engine call each, capped in the engine (history scans bounded per page; compare ≤ 250 commits a page and ≤ 300 files). Read. |
| `GET {api}/archive/{ref}.tar.gz` / `.zip` | 6 | Auth 3, state 1, then a stored archive is one R2 get. A new one is one engine build (the engine writes R2) and one get. Read in code/archive.ts. |
| v3 `contents`, `git/trees`, `git/blobs`, `blame` | 5 | As /api: auth 3, state 1, engine 1. Read in code/v3.ts. |
| v3 `commits`, `commits/{sha}`, `compare/{basehead}` | 6 | Plus Repo 1 for `pushed_by`. Read. |
| v3 `tarball`, `zipball` | 6 | As /api archives. Read. |
| v3 `readme` | 7 | The /api readme's 5, plus the `links()` and owner lookup for html_url and the API URLs. Inferred from the counts. |
| v3 `tags`, `git/refs/tags`, `git/matching-refs/tags/…` | 4 | Auth 3, Repo 1 (refs in the DO). Flat at 1000 tags. Inferred. |
| v3 releases: list, latest, by tag, one, assets list | 4 | Auth 3, Repo 1; lists are one SQL page. Inferred. |
| `POST releases`, `PATCH releases/{n}` | 6 | Auth 3, Repo 1, plus a tag write and event (create) or event (patch). Inferred. |
| `DELETE releases/{n}` (with ~1000 assets) | 5 | Auth 3, Repo 1, one batched R2 delete of ≤ MAX_ASSETS = 1000 keys. Read in releases/routes.ts `deleteRelease`. |
| asset upload `POST releases/{n}/assets` | 6 | Auth 3, Repo reserve 1, R2 put 1, Repo finish 1. The 1001st is refused within this. Inferred. |
| multipart: start / part / complete | 6 / 5 / 7 | Start creates the R2 upload; a part is one R2 part; complete is R2 complete plus Repo. Inferred. |
| asset get, patch, delete; browser download | 5 | Auth 3, Repo 1, one R2 call (get, delete) or Repo write. Inferred. |
| `POST {v3}/forks` | 8 | No engine and no R2: the fork shares the parent's packs. Registry and Account writes, Repo DOs. Inferred. |
| `GET {v3}/forks` | 4 | One index read. Flat at 20 forks. Inferred. |
| `POST {v3}/merge-upstream` (adopting 300 commits) | 11 | One engine `adopt` call, whatever the commit count; Repo updates. forks.mjs already held it at ≤ 11. Inferred from the count. |

### Gaps and notes

- **Fixed:** the refs/for growth, by #40.
- **Not driven:**
  - pushes over 64 MiB, whose multipart parts are engine-driven `/internal/packs` calls; each is one R2 call by design (packstore.ts);
  - forks' repack and collection (forks-gc.mjs, its own host).
- **Run time:** the audit adds about 2 minutes to test:api. Most of it is the 600 local commits and the 40 MiB push.

Current: code/budget-audit@b654316 (audit on #22 on 7aacabc); gate: gate:quick running; next: green, then append the entry to `exclusive:`; land after #22, rebased onto it.

## 2026-12-10, code-browse: branches, blame accounts, and authors that name accounts (code/subnav-scroll f226760, on #44)

The audit's history used to have one author email, `t@x`, which names no account. So no route made its commitPeople Registry lookup. Half of the h.txt commits and all of wide-change are now authored as `<alice>@githost`, which names an account. That made the lookups happen and gave these new readings:

| Route | Ceiling | Why |
|---|---|---|
| `GET {api}/blame` | 6 (was 5) | Plus Registry 1: each commit's `account`. Measured 6. |
| `GET {api}/branches` (new) | 7 | Auth 3, Repo state 1, engine `branches` 1 (one page of at most 100 branches: each tip's author and ahead/behind against the default, each count stopping at 1000), Repo `pulls` 1 (the 100 most recently updated open pull requests, matched by head), Registry 1 (tip authors' accounts). Measured 7 at 1000+ branches, on pages 1, 5 and 11, with an open pull from a branch 300 commits ahead. |
| v3 `commits` | 7 (was 6) | Already there, but never triggered before: auth 3, state 1, engine 1, pushedBy 1, Registry 1 (GitHub's `author`/`committer` accounts). A fixed cost. v3 `commits/{sha}` and `compare` measured 6 even with these authors. |

Current: code/subnav-scroll@f226760 (on #44's 9bacec2); gate: gate:quick running; next: green, then the LANDING row, appended after #44.
