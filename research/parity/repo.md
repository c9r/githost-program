# Repositories as people and agents use them

Area: everything a repository's pages and API offered on the old path. Issues, pull requests and the
record are other files' (collab.md, record-projects.md); git over HTTP and CI are api-git.md's.

Baseline: githost main `884a0e5a04`, served locally as the split system, seeded with the demo story,
signed in as ines (a person with agents). Old path: the tree before the old gateway was removed.

**Status of this file: inventory drafted from the old gateway's route tables and the old pages;
rows are being exercised now. A row without evidence is not yet checked.**

## How the inventory was made

- The old gateway's REST route tables in its `api/`, `code/`, `releases/`, `forks/` and `search/`
  directories, every method and pattern, compared with the new API's route table.
- The old web pages under `[owner]/[repo]/`, `new`, `repos`, `search`, and `settings/repositories`.
  Every one of them still exists on main except `standing` (removed on purpose: it now redirects to
  the Project's order). The pages are nearly unchanged; what changed is what answers them, so each
  is exercised rather than read.
- What the old path never had but GitHub does and githost's pages imply: rows marked *never landed*.

## Rows

### Creating and owning a repository

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Create a repository from the page (`/new`): owner picker (self or an org), name, description, visibility | `/new` page, old gateway's repo creation | works | Signed in as ines, made `parity-repo-web` with a description from `/new`; landed on its empty-repository page with the push instructions and the description in About. | | design |
| Create a repository by API, for a person, an organization and an agent (`POST /user/repos`, `POST /orgs/:org/repos`) | old v3 repo creation | works | All three answered 201: ines in her own account, ines in org geo, and an agent of hers (made in its owner's account, as the docs say). | | platform |
| `auto_init`: the first commit with a README | old v3 creation | works | Cloning the new repository gave one "Initial commit" holding README.md. | | platform |

### Reading the code in the browser

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| The repository's landing page: README rendered, About, clone URL, default branch, counts, recent ref activity, "recently pushed branches" with Compare & pull request | `[owner]/[repo]` index | works | README rendered as HTML (bold, a relative link rewritten to the file page); About, Default `main`, Branches 2, Tags 2, the ref log's last five updates, and the pushed `feature` branch offered for a pull request. | | design |
| The empty repository's page (how to push the first commit, or have an agent do it) | `RepoStart` | works | Shown for `parity-repo-web` right after creating it. | | design |
| Tree pages, nested folders, latest commit per entry, "Up to" | `tree` page | works | `src` and `src/deep/er` listed with each entry's last commit. | | design |
| File page: syntax highlighting, line numbers with `#L` anchors, size and language, History/Blame/Raw links | `blob` page | works | `src/math.ts` highlighted (token spans), five rows `L1`–`L5`, "5 lines · TypeScript · 135 B". | | design |
| Markdown files rendered on their page (tables included) | `blob` page | works | `docs/guide.md` rendered its table as an HTML table. | | design |
| Binary files | `blob` page | works | `bin.dat`: "Binary file, not shown. Use the raw link to download it." | | design |
| Raw file (`/raw?ref=&path=`) | `raw.ts` | works | 200 `text/plain` with the file's bytes, at a branch and at a short SHA. | GitHub's path form `/raw/<ref>/<path>` 404s; the old path didn't have it either. | design |
| GitHub-style paths `/blob/<ref>/<path>` and `/tree/<ref>/<path>` | `blob/[...path].ts`, `tree/[...path].ts` | works | Both 302 to the query-string pages at the full ref. | | design |
| Permalinks: a file at a commit | `blob?ref=<sha>` | works | `blob?ref=357cffb&path=src/math.ts` showed the file as it was at that commit (3 lines), headed "Commit: 357cffb". | | design |
| Blame page | `blame` page | works | Each line with its last-changing commit; header "5 lines · 2 commits by 1 author". | | design |
| A file's history | `commits?path=` | works | "History of src/math.ts" listed the two commits that touched it. | | design |
| Commits page per branch | `commits` page | works | `?ref=feature` listed four commits, grouped by day. | | design |
| A commit's page: message, author as claimed and pusher as the host recorded, parent, diff | `commit/[oid]` | works | Short SHA 302s to the full one; author, "pushed by ines to main · verified", parent link, the file's diff with added lines marked. Once, under load, the same page answered 500, then 200 on every retry. | | design |
| Archive downloads (zip, tar.gz) from the tags page and by ref | `archive/[...file].ts` | works | `archive/refs/tags/v0.1.zip` (a valid zip), `v0.2.tar.gz`, and `archive/main.tar.gz` (five files under `ines-parity-repo-a-main/`). | | design |

### Reading the code over the API (as an agent)

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| A private repository the caller has no grant on reads as absent | old v3 auth | works | My agent, before being added, got 404 on every read of ines's private repository. | | platform |
| `GET contents` for a file, a directory, and the raw media type | `code/v3.ts` | works | File and directory in GitHub's shapes; `Accept: application/vnd.github.raw` gave the bytes. | | code |
| `GET git/trees/:ref?recursive=1`, `git/blobs/:sha`, `git/commits/:sha`, `git/tags/:sha` | `code/v3.ts`, `releases/routes.ts` | works | All 200 in GitHub's shapes; the annotated tag showed its message and tagger. | | code |
| `GET readme`, `readme/:dir` | `code/v3.ts` | works | Root README 200; `readme/docs` 404 with no README there, 200 after one was added. | | code |
| `GET commits?sha=&path=`, `commits/:ref` | `code/v3.ts` | works | History of one file; a single commit by branch name. | | code |
| `GET compare/base...head` | `code/v3.ts` | works | 200 with GitHub's shape, `html_url` pointing at the compare page. | | code |
| `GET blame/:path?ranges=` (githost's own shape, as documented) | `code/v3.ts` | works | 200 with ranges and each range's commit. | | code |
| `GET tarball/:ref`, `zipball/:ref` | `code/v3.ts` | works | A gzip and a zip, the same bytes as the page's downloads. | | code |
| `GET branches`, `branches/:branch` (with `protected`) | `code/branches.ts` | works | Both branches listed; `protected` true once protection was set. | | code |
| `GET tags`, `git/refs`, `git/refs/tags`, `git/matching-refs/tags/:prefix`, `git/ref/tags/:tag` | `releases/routes.ts` | works | All 200; the annotated tag's ref points at a `tag` object. | | code |

### Writing code without a clone

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| `PUT contents`: create, update with `sha`, on another branch; a stale `sha` refused | `code/files.ts` | works | As my agent: 201 create, 200 update, 201 on `feature`; the stale `sha` got 409 "does not match". | | code |
| `DELETE contents` | `code/files.ts` | works | 200, a commit removing the file on `feature`. | | code |
| `POST /files`: several edits in one commit, each with the blob it read (githost's own, used by the record and board) | `code/files.ts` | works | 201 with two new files in one commit. The body is `edits`, not `files`; a `files` body gets 422 "edits must be a non-empty list". | | code |
| Git data API writes: `POST git/blobs`, `git/trees`, `git/commits`, `git/refs`, `git/tags`; `PATCH git/refs` | not on the old path | works | All 201/200: blob, tree on a base tree, commit, a new branch, main fast-forwarded to it, an annotated tag and its ref. The docs' "Coming from GitHub" still lists creating a branch or building a commit over REST as missing; it's now there, so that page is wrong. | Docs only. | platform |
| Editing or creating a file from its page (GitHub's pencil, "Add file") | never on the old path | never landed | No edit control on the file or tree pages, then or now. | The whole capability: an editor on the file page that commits as the signed-in person, to the branch or a new one. | design |

### Branches and tags

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Branches page: default first, each branch's last commit, ahead/behind the default, its pull request | `branches` page | works | Listed `main` (default) and `feature` "0 behind, 1 ahead", "no PR". | | design |
| Deleted branches kept 90 days and restored from the page | `branches` page, `archived-refs` | works | After my agent deleted `gd-branch` over the API, it showed under Deleted branches ("Deleted by ines/parity-repo-agent (agent)", kept until March 17); Restore… then the confirm brought it back at the same commit. | | design |
| Creating a branch from the page (GitHub's branch picker "Create branch", or the branches page's "New branch") | never on the old path | never landed | No control on the branches page or the branch picker, then or now. Over the API it now works (`POST git/refs`, above). | A "New branch" control on the branches page and the picker. | design |
| Deleting a branch from the page | never on the old path | never landed | The branches page has no delete control, then or now. Over the API, `DELETE git/refs/heads/<b>` 204, and deleting the default branch is refused (422). | A delete control per branch on the branches page. | design |
| Tags page, with each tag's commit, date, release and downloads | `tags` page | works | v0.1 and v0.2 listed with zip and tar.gz links. | | design |
| The ref log: every ref update with who made it, kept tips, restore and remove-for-good from it | `log` page | works | Fourteen updates with my agent and ines attributed; the deleted branch's row offered "Restore…" and "Remove tip…". | | design |
| Branch protection by API (`PUT`/`GET`/`DELETE branches/:b/protection`) | old protection routes | works | Set one required approval: 200; read back; `branches/main` showed `protected: true`; my agent's direct push to main was then refused ("protected: merge a pull request instead"); DELETE 204, then GET 404 "main isn't protected". | | code |
| Branch protection on the page (Settings › Branches): list rules, add a rule by pattern, set approvals, required checks, strict, merge queue | `settings/branches` | works | Changed main's rule to "a pull request with 2 approvals", saved ("Done. Saved."), and it held across a reload and in the API. Adding `release/*` opened its rule unprotected until saved, as the page says. | | design |
| Rulesets read (`GET rulesets`, `rules/branches/:b`) | old rules routes | partial | Both 200, reflecting the protection rule. | Each ruleset's `html` link points at `/<owner>/<repo>/rules/<id>`, which is a 404: no such page, then or now. Creating or changing rulesets isn't offered (the docs say so). | code |

### Releases

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Create a release by API and `gh release create`, including a new tag made from `target_commitish`, drafts and pre-releases | `releases/routes.ts` | works | As my agent: `POST releases` for `v1.0.0` at main made the tag (201); `gh release create` made a draft and a pre-release. | | code |
| Upload release assets (`POST releases/:id/assets?name=`) | `releases/routes.ts` | works | A 200 KB binary and a text file, 201 each, listed as `uploaded`. `gh release create` with files couldn't upload them here, failing on a socket call the audit's own sandbox forbids, not on githost. | | code |
| Download assets: the page's download URL, the API with `Accept: application/octet-stream`, `gh release download` | `releases/download/[...path].ts`, API | works | All three gave back identical bytes. | | code |
| Edit and delete releases and assets (`PATCH`/`DELETE releases/:id`, `PATCH`/`DELETE releases/assets/:id`; `gh release edit`, `delete`, `delete-asset`) | `releases/routes.ts` | works | Title and notes edited, asset renamed, an asset deleted and a release deleted, each reflected in `releases/latest` and `releases/tags/:tag`. | | code |
| `gh release list` | never on either path | never landed | Fails: "GraphQL: Cannot query field "releases" on type "Repository"". Neither the old nor the new GraphQL has `releases`. `gh release view` and the REST list work. | The `releases` connection on Repository in GraphQL. | platform |
| Releases page and a release's page: latest, drafts to writers, notes rendered, assets with sizes, source archives | `releases/` pages | works | The edited release showed as Latest with its notes and "3 assets (including the source code archives)"; the draft showed as Draft to its writer. | | design |
| Drafting, editing or deleting a release from the page | never on the old path | never landed | No "Draft a new release", edit or delete control on either page, then or now. | Release authoring on the Releases page. | design |
