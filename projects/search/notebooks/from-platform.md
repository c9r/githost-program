# From platform: changes platform made in search's code

Lead lets platform change search's code when platform's work requires it. Each entry records what changed, why, and what search may want to decide.

## 2026-12-11, plat-d1: code results labeled by repository (githost proposal/plat-d1/reds dfd2da75)

**Symptom.** The web suite's axe check `landmark-unique` failed on `/search?q=toolkit&type=code`: two regions both named "Matches in README.md", the first inside `article[aria-label="atlas: README.md"]`. It failed only under load.

**What it was.** It wasn't a stale index entry. The two results were `acceptance/atlas` and its fork `critic/atlas-fork`, created by an earlier web check, with the same blob at the same commit. I confirmed it by waiting for the fork's index in the suite and dumping `/api/v3/search/code?q=toolkit`, which then returns both. The fork is indexed `INDEX_DELAY_S` (10 s) after its `repository created` event. At low load the suite reaches the search check before then, so only atlas is listed. Under load the suite runs slower, the fork is in the results, and the regions collide. The manifests, segments and the engine's shadowing were correct, and nothing needed deduping. Two results for the same (repo, path) never appeared.

**Change.**
- `apps/web/src/pages/search/index.astro`: each code result's article is labeled `${full_name}: ${path}`, and its region `Matches in ${full_name}/${path}`. Before, they were `${name}` and the path alone, which also collide for two repositories with the same name under different owners.
- `tests/web/run.mjs`: the code-search check also waits for `critic/atlas-fork`'s index, so it always sees both results, and checks both labels.

**For search to decide.** GitHub's code search, as I understand it, leaves forks out unless asked (`fork:true`), and githost's includes them. That's a product call I left alone.

## 2026-12-11, plat-retain: search moves into each repository (githost proposal/plat-retain/search-1)

**Why.** The owner's principle (PRODUCT.md "What githost holds globally"; reads.md "Amendment: what githost holds globally"): hold globally only what's global and small per entry. A repository's code, commits, issues and pull requests stay with the repository. The singleton Search DO's tables (every commit and every issue of every repository) were the instance's largest unbounded store and a hot spot on every search.

**What changed (step 1 of 5; the plan is projects/platform/notebooks/search.md).**
- **Issue and pull request text** is external-content FTS5 in the Repo DO (`issues_fts` over `issues`, `comments_fts` over `comments`), kept in step by triggers. Nothing is queued: a change is searchable as it's written. Rows from before the upgrade are indexed by the Repo DO's alarm, 2,000 a pass, below a watermark the triggers respect (migrations/search/0001-repo.sql). The issue walk (`issues/search.ts`, `issue_walk`, the `issues` queue kind) is gone.
- **Commits**: `commit_index` (oid, lowercased signatures, dates, parent count) plus a contentless `commits_fts` in the Repo DO, ~0.3 KB a commit. The commit walk is the same algorithm (#102 frontier walk), with its state in the Repo DO. Result pages read messages and signatures from git through one new engine op, `POST /repos/<any>/search/commits {repos:[{repo, packs, oids}]}` (≤5 repositories, ≤100 commits).
- **Code**: the manifest (`code_index`, one row) and `code_garbage` are in the Repo DO; segments stay in R2 under `search/<key>/`. For one release, a repository's first index here adopts its old Search DO manifest as the base, so nothing is rebuilt from scratch.
- **The API**: code, commits and issues need `repo:` (≤5). Without it the answer is 422 Validation Failed `{resource: "Search", field: "q", code: "missing", message: <hint>}`. Each `repo:` is one Repo DO call (`Repo.search`), which checks access itself (`subjectHere` in auth/authorize.ts), so a search costs verify + ≤5 + ≤1 engine = ≤7. Forks named by `repo:` are searched; `fork:only` keeps just them. This settles the fork question above.
- **Repository search** still reads the Search DO in this step; step 2 moves it to DB_ACCOUNTS `repos_fts`. Step 4 removes the Search DO from every path; its class goes one release later.

## 2026-12-12, plat-retain: the rest of search moves out of the Search DO (S2, S4, S3; author-owner)

Steps 2–4 of the plan (projects/platform/notebooks/search.md has the design, the measurements and the dead ends). Step 5, an OrgIndex DO for `org:`, was dropped by platform-lead: the tenant build keeps `org:` metadata in each org's Tenant DO (reads.md "Tenants: complete isolation").
- **S2, repository search (fa021792):** from DB_ACCOUNTS `repos_fts`, over the Registry's `repo_facts` (name, description, default branch, pushed_at in hour steps), mirrored by the Registry from Repo DO state messages. The tenant build has since moved it to the caller's home Tenant DO (plat-tenant, Tenant v5).
- **S4, the Search DO on no path (118f01b5):** no adoption of old manifests (a repository without one gets a full build in the engine), and a deleted repository's index goes with its Repo DO. The class, its migrations and the SEARCH binding stay for one release; then a `deleted_classes` migration removes it (search.md "Removing the Search DO").
- **S3, involvement search (118f01b5):** `/search/issues` without `repo:` answers when every person qualifier (author, assignee, mentions, commenter, review-requested, involves) is `@me`, the caller, or one of the caller's agents. It's served from the caller's own Inbox DO (`involved` and `involved_fts`, inbox/3), which the notify consumer fills from the item's snapshot on each event. Snapshots go to everyone the item involves and to the owners of the agents among them. A snapshot goes out only when a field the index uses changes, or once an hour of activity, so `updated` and `comments` are accurate to the hour. Words match titles only. Cost: 3 subrequests, 4 when an agent is named. Anything else without `repo:` is 422 with a hint naming `repo:` and `involves:@me`.
- **author-owner (2fba858b):** search items, issues and pull requests name an agent author's owner (`agent_owner`), kept at write; older issues show none. Search items now say `type: Bot` for agents (before, every author showed as User).
