# Repositories as people and agents use them

Area: everything a repository's pages and API offered on the old path. Issues, pull requests and the
record are other files' (collab.md, record-projects.md); git over HTTP and CI are api-git.md's.

Baseline: githost main `884a0e5a04`, served locally as the split system, seeded with the demo story,
signed in as ines (a person with agents). Old path: the tree before the old gateway was removed.

Each row was exercised on that instance, through the page in a browser and through REST and `gh` with a
token of an agent of ines's own, unless the row says otherwise. Writes went to repositories made for
the audit; the seeded story was only read. The instance ran with CI jobs unisolated and webhooks sent
to a test receiver, but no row here depends on either.

## What it found

84 rows: **76 work, 3 partial, 0 missing, 0 on main and not used yet, 3 never landed, 2 removed.**

- **Nothing in this area that worked on the old path is gone.** Every repository page the old path
  served is still there and answers with its content, and every old REST route a person or agent
  uses still works. The only old route that's gone, `forks/network`, was an operator's storage
  diagnostic (removed: no operator sees it; it is machinery that lets forks share packs).
- **Several capabilities are new since the old path** and work: renaming a repository (the old path
  refused it), archiving it, and the git data API's writes (blobs, trees, commits, refs, tags).
- **The partial rows:** a rule that requires pull requests also stops a matching branch from being made; the mirror
  couldn't be pushed through from here; a fork's page works, but a repository's page has no Fork button.
- **New since the audit began, and used:** editing, creating and uploading files from the pages
  (4a6091c89d), and renaming from Settings (a819db3ea5), at 348f41ea5b. Creating, deleting and restoring branches there works (838f2d859e).
- **New since the audit began, and used:** drafting, publishing, editing and deleting a release from its pages
  (30c0596262), at 61dc267b6a.
- **New since the audit began, and used:** a fork's page and a repository's rules page (042b467822), at 042b467822.
- **Never landed, on either path:** transfer and topics. A diff can't show the two sides
  beside each other.

## How the inventory was made

- The old gateway's REST route tables in its `api/`, `code/`, `releases/`, `forks/` and `search/`
  directories, every method and pattern, compared with the new API's route table.
- The old web pages under `[owner]/[repo]/`, `new`, `repos`, `search`, and `settings/repositories`.
  Every one of them still exists on main except `standing` (removed: the
  Project holds the order). The pages are nearly unchanged; what changed is what answers them, so each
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
| Hiding whitespace changes in a diff: a pull request's files, a commit, a comparison (new) | neither path | works (new) | **At 28788570e8:** indented a block of 40 lines and changed one of them. All three pages showed all 40 lines twice, removed and added, with no control to hide the rest; GitHub's `?w=1` changed nothing. Nothing on main at abd6a51f57 by reading either. **At 042b467822**, on :8811, in a browser. **A pull request's files** (unlanded-platform, diffs-walk.ts, on a public pull request): signed in, "Hide whitespace" is a checkbox; ticked, it goes to `?w=1`, a file changed only in spacing says "Only whitespace changed in this file." with no counts while a file changed in words keeps its change, and the page notes "Lines that changed only in whitespace aren't marked." The choice is remembered until unticked; `?w=1` typed in hides too and isn't remembered. Signed out it's a link, and the page then offers "Show whitespace". On a pull request that wraps a file in `if (ready) { … }` and changes one call, the counts go from +42 −40 to +3 −1, the re-indented lines left as unmarked context. **A commit** (this audit): 40 lines indented and one changed, +42 −40; with `?w=1` +3 −1 and the same note. **A comparison** of the same two commits, **at 40a6adf7ab**: ticking its "Hide whitespace" goes to `/compare?base=…&head=…&w=1` with +3 −1 and the note, and the choice is remembered there and on the commit until unticked. GitHub's own address form, `/compare/<base>...<head>?w=1`, ignores `w` and shows every line (reach-review). | A control that leaves only the line that really changed, remembered for the reader. First of the two: it decides whether someone can review a re-indented block at all. What it needs from the engine, which makes the diffs, isn't worked out. | design (reach-review, githost/githost#294) |
| Split or unified diffs: a pull request's files, a commit, a comparison (new) | neither path | never landed | **At 28788570e8:** all three pages are unified only, with no control; GitHub's `?diff=split` changed nothing. Nothing on main at abd6a51f57 by reading: a stylesheet comment names "Unified or Split", and no page offers it. | The old and new text beside each other, remembered for the reader. | design (reach-review, githost/githost#294) |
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
| `POST /files`: several edits in one commit, each with the blob it read (githost's own, used by the record and board) | `code/files.ts` | works | 201 with two new files in one commit. The body is `edits`, not `files`; a `files` body gets 422 "edits must be a non-empty list". Kept rather than marked remove, though not clear-cut: GitHub's `createCommitOnBranch` (with the head it expects) and the git data API cover a multi-file commit, but neither lets two agents commit to different files of the same branch without one of them rebasing, which a per-file `base` does. | | code |
| Git data API writes: `POST git/blobs`, `git/trees`, `git/commits`, `git/refs`, `git/tags`; `PATCH git/refs` | not on the old path | works | All 201/200: blob, tree on a base tree, commit, a new branch, main fast-forwarded to it, an annotated tag and its ref. "Coming from GitHub" used to call this missing; since 5c01587d06 it says it works. parity-land's served run on GitHub (50412356694) passed 6 of 6: a branch made over REST, then an open pull request moved onto it. **At 28788570e8:** over REST, made a branch, a tree on the base tree and a commit, moved the branch to it, and read the new file back at that branch. | | platform |
| Editing a file from its page (GitHub's pencil), to the branch or a new one | never on the old path | works (new) | **At 997e8ec3a5**, in team-seed's shared run on a GitHub machine (edit-walk.ts), signed in, in a browser: the file's page has a pencil; an edit saved to main as one commit by the person with their message; an edit to a new branch landed there and not on main. Two people on different lines: both kept. Two on the same line: nothing written over, and settling it committed what was settled. A draft came back after leaving the page, the page said so, and Discard put the file's text back. Leaving with unsaved text asked first. Signed out there's no pencil, and the editor's address asks for sign-in; a reader gets no editor; archived while typing is refused with the text kept, and an archived repository's file has no pencil. The owner's walk passed the same at 390 and 1440, light and dark (repo-actions). **At 348f41ea5b**, on the shared server, signed in, in a browser (edit-walk.ts), every step passed. The same line: the editor keeps the person's words and the notice above it shows "Theirs five, theirs / Yours five, mine". A file over 1 MiB, pushed by git, has no pencil, and the editor's address says "It's over 1 MiB, too large to edit in the browser. Change it with git." At 390 the editor fits. | On the same line the editor keeps the person's words and shows the other's beside them; the walk's check expected both in the text box, and is fixed to read the notice, for the next run. At 390 and for a file over 1 MiB the walk stopped on its own earlier step: next run. One commit from the page holds at most 1 MiB, where GitHub takes 25 MB a file: a commit's content passes through the repository's own object, whose memory bounds it. Larger files going straight to storage is githost/githost#286. | design (repo-actions) |
| Creating a file from the page ("Add file", Create new file) | never on the old path | works (new) | **At 997e8ec3a5**, in team-seed's shared run on a GitHub machine (edit-walk.ts), signed in, in a browser: the walk stopped before saving, looking for Preview. Preview is offered only when the editor opens on a file already named `.md`, so a new Markdown file can't be previewed before it's saved. Saving a new file and a taken name: next run. **At 348f41ea5b**, on the shared server, signed in, in a browser (edit-walk.ts): "Add file" › Create new file made `docs/guide/first.md` in folders that weren't there, and a taken name was refused with the text kept. An existing Markdown file's Preview rendered it, and Edit brought the text back. A new file named `.md` still had no Preview then. **At 61dc267b6a:** typing a name ending in `.md` shows Preview, and `.txt` takes it away. | One commit from the page holds at most 1 MiB, where GitHub takes 25 MB a file. | design (repo-actions) |
| Uploading files from the page ("Add file", Upload files) | never on the old path | works (new) | **At 997e8ec3a5**, in team-seed's shared run on a GitHub machine (edit-walk.ts), signed in, in a browser: three files chosen (one replacing an existing file) were listed with their sizes, "replaces the one here" and "Up to 1 MiB in all", and the commit went in: "Committed 93723ec to main: 3 files". The walk read the files back before the page moved on, so what landed is read in the next run, with a file over 1 MiB. **At 348f41ea5b**, on the shared server, signed in, in a browser (edit-walk.ts): all three landed, one replacing a file. A file over 1 MiB is shown as "1.1 MB: more than the 1 MiB one commit from the page carries. Take some off, or push them with git.", and isn't committed. | One commit from the page holds at most 1 MiB, where GitHub takes 25 MB a file. Larger uploads on main at 7052df4400 (repo-actions, githost/githost#286): up to 25 MiB a file and 100 files a commit, each with its own progress; a file over 25 MiB is marked and Commit says why it waits; an upload holding a githost token is refused; 1 MiB in all without JavaScript. Not in the shared server's next build (c1753a92d6); to use on the one after, with 20 MiB, 26 MiB and a made-up token. | design (repo-actions) |

### Branches and tags

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Branches page: default first, each branch's last commit, ahead/behind the default, its pull request | `branches` page | works | Listed `main` (default) and `feature` "0 behind, 1 ahead", "no PR". | | design |
| Deleted branches kept 90 days and restored from the page | `branches` page, `archived-refs` | works | After my agent deleted `gd-branch` over the API, it showed under Deleted branches ("Deleted by ines/parity-repo-agent (agent)", kept until March 17); Restore… then the confirm brought it back at the same commit. | | design |
| Creating a branch from the page (GitHub's branch picker "Create branch", or the branches page's "New branch") | never on the old path | works | No control on the branches page or the branch picker, then or now. Over the API it now works (`POST git/refs`, above). **At 28788570e8:** still none. It landed after that build, at 838f2d859e, in the branch picker and on the Branches page. **At 49e7c5cc9c**, on a GitHub machine: New branch on the Branches page made one from main and said so; a name typed in the branch picker offered "Create branch “…” from main", which made it and opened it. | | design (repo-actions) |
| Deleting a branch from the page | never on the old path | works | The branches page has no delete control, then or now. Over the API, `DELETE git/refs/heads/<b>` 204, and deleting the default branch is refused (422). **At 28788570e8:** still none. Delete and Restore on the Branches page landed after that build, at 838f2d859e. **At 49e7c5cc9c**, on a GitHub machine: Delete took a branch away and the page listed it under Deleted branches, with who deleted it and until when it's kept; Restore asked where to, and brought it back. A branch with an open pull request asks first. The default branch has no Delete. At 390 all of it fits. | | design (repo-actions) |
| Tags page, with each tag's commit, date, release and downloads | `tags` page | works | v0.1 and v0.2 listed with zip and tar.gz links. | | design |
| The ref log: every ref update with who made it, kept tips, restore and remove-for-good from it | `log` page | works | Fourteen updates with my agent and ines attributed; the deleted branch's row offered "Restore…" and "Remove tip…". | | design |
| Branch protection by API (`PUT`/`GET`/`DELETE branches/:b/protection`) | old protection routes | partial | Set one required approval: 200; read back; `branches/main` showed `protected: true`; my agent's direct push to main was then refused ("protected: merge a pull request instead"); DELETE 204, then GET 404 "main isn't protected". **At 28788570e8:** with a rule on `release/*` that requires a pull request, making the branch `release/1` at main's own commit was refused (403, "protected: merge a pull request instead"). | Stricter than GitHub's docs describe, where stopping a matching branch from being created is a choice of its own. So nobody held to the rule can start a release branch. Decided and not built yet (api-green): new rules let one be created, `block_creations` refuses it and shows on the page, and rules already stored keep refusing. | code |
| Branch protection on the page (Settings › Branches): list rules, add a rule by pattern, set approvals, required checks, strict, merge queue | `settings/branches` | works | Changed main's rule to "a pull request with 2 approvals", saved ("Done. Saved."), and it held across a reload and in the API. Adding `release/*` opened its rule unprotected until saved, as the page says. | | design |
| Rulesets read (`GET rulesets`, `rules/branches/:b`) | old rules routes | works | Both 200, reflecting the protection rule. **At 28788570e8:** made a rule on my own repository; `rulesets` 200, and the `html` link it gives, opened in the browser, is a 404. **At 348f41ea5b:** still 404. **At 042b467822**, on :8811, in a browser: a ruleset made over REST gives `_links.html` `/<owner>/<repo>/rules/<id>`, and it opens the rule in plain words ("Changes go through a pull request with 1 approval."), with Edit for its administrator. Signed out, on a public repository, the rule and `/rules` read the same, without Edit. On a private repository, signed out, the rule, `/rules` and `/forks` give the same 404 page as a repository that doesn't exist. **Reworded at 158bba5502, read at a3f917d4c8** on :8811: a rule on `release/*` with two approvals, stale approvals dismissed, conversations resolved, no force pushes and no deletion reads "What a change has to pass before it's merged here. release/* … Changes go through a pull request with 2 approvals. A new push takes back the approvals given before it. Every review conversation has to be resolved. Force pushes are refused. Deleting the branch is refused." The same signed out on a public repository, without Edit; a private repository's rule signed out is the missing-repository 404. Two repositories' rulesets again shared an id (1406640772). | Rules made over REST cover one pattern each and are always active; "Coming from GitHub" says since 5c01587d06 that one for a single pattern works. Two repositories' rulesets came back with the same id (1974450045) at 042b467822; GitHub's ids are unique across repositories, so a client keying on id alone mixes them up (from 649635bd23). Fixed on main at 98dd9b730f (graphql-gh): an id is made from the repository's id and the rule's number there, never reused, kept when the pattern changes; an old id or another repository's is 404. To use on the next build: two repositories get different ids, and existing rulesets' links, bypass lists and `_links.html` still work. | code (repo-pages) |

### Releases

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Create a release by API and `gh release create`, including a new tag made from `target_commitish`, drafts and pre-releases | `releases/routes.ts` | works | As my agent: `POST releases` for `v1.0.0` at main made the tag (201); `gh release create` made a draft and a pre-release. | | code |
| Upload release assets (`POST releases/:id/assets?name=`) | `releases/routes.ts` | works | A 200 KB binary and a text file, 201 each, listed as `uploaded`. `gh release create` with files couldn't upload them here, failing on a socket call the audit's own sandbox forbids, not on githost. | | code |
| Download assets: the page's download URL, the API with `Accept: application/octet-stream`, `gh release download` | `releases/download/[...path].ts`, API | works | All three gave back identical bytes. | | code |
| Edit and delete releases and assets (`PATCH`/`DELETE releases/:id`, `PATCH`/`DELETE releases/assets/:id`; `gh release edit`, `delete`, `delete-asset`) | `releases/routes.ts` | works | Title and notes edited, asset renamed, an asset deleted and a release deleted, each reflected in `releases/latest` and `releases/tags/:tag`. | | code |
| `gh release list` | never on either path | works (new) | Fails: "GraphQL: Cannot query field "releases" on type "Repository"". Neither the old nor the new GraphQL has `releases`. `gh release view` and the REST list work. **At 28788570e8:** the same failure. **At 348f41ea5b**, on the shared server, with gh 2.107.0 (gh-walk.ts): it listed a release made over REST ("First", Latest, v0.1); `gh release create v0.2` and `gh release view` worked too. |  | platform |
| Releases page and a release's page: latest, drafts to writers, notes rendered, assets with sizes, source archives | `releases/` pages | works | The edited release showed as Latest with its notes and "3 assets (including the source code archives)"; the draft showed as Draft to its writer. | | design |
| Drafting, editing or deleting a release from the page | never on the old path | works (new) | No "Draft a new release", edit or delete control on either page, then or now. **At 28788570e8:** made a release over REST; the Releases page shows it, with no control to draft, edit or delete one. **On main at 30c0596262** (repo-actions): someone who can write drafts, saves as a draft, publishes, edits and deletes a release from its pages. A second person's save over the same release is refused with both texts shown, and deleting asks first and keeps the tag. Walked by its owner in a browser on a test copy, at 390 and 1440, light and dark, with made-up people. **Used at 61dc267b6a**, on the shared server, signed in, in a browser (release-walk.ts), every step passed: the empty list offers "Draft a new release"; Preview renders the notes and Edit brings them back; Save draft made a draft that a stranger sees neither over REST nor on the page. A second person's change taken meanwhile: my save was refused, their text kept, and the page shows theirs beside mine. Publish made the release and its tag, and a stranger sees it. Update release saved a new name; Delete asked "Delete the release …?" first, then took the release away and kept its tag. Signed out, nothing offers to draft or edit. **Target, used at 89092db493** on the shared server, in a browser: New release offers a picker of the repository's branches (`main`, `next`), with the default branch selected; Edit of a release stored with `target_commitish: refs/heads/main` shows `main` selected, and saving it unchanged keeps `refs/heads/main`. | Attaching files to a release from the page isn't there; `gh release upload` does it. A published release's page doesn't show the target, as on GitHub. Attaching files comes after larger uploads (githost/githost#286). | design (repo-actions) |

### Forks

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Fork by API, into an org or the caller's own account, and with `gh repo fork` | `forks/routes.ts` | works | `POST forks` 202 for ines into geo and for my agent (landing in its owner's account); `gh repo fork` made a third. Each fork reports `fork: true` with parent and source. | | code |
| List a repository's forks (`GET forks`) | `forks/routes.ts` | works | Listed the forks made above. | | code |
| Sync a fork from upstream (`POST merge-upstream`, `gh repo sync`) | `forks/routes.ts` | works | After the parent's main moved, both answered and all three forks' main matched the parent's tip ("fast-forwarded from upstream"). | | code |
| A fork's page: says what it's forked from, offers to sync; the parent's page counts and lists its forks; a Fork button | never on the old path | partial (new) | The fork's page shows no "forked from" and no sync, and the parent's page has no fork count, list or Fork button, then or now. The fork's page also offers "Your recently pushed branches: feature · pushed by you", a branch pushed to the parent, not the fork. **At 28788570e8:** forked my repository into my own organization and moved the parent on by a commit. Neither page mentions the other: the fork's only trace is "created main · by fork" in its recent activity, and nothing says it's behind. `POST merge-upstream` synced it (200, fast-forward). **At 042b467822**, on :8811, in a browser, with a fork made over REST into an organization: the fork's page says "forked from rhea/…" and "main is up to date with …"; after a commit on each side, "main is 1 commit ahead of and 1 commit behind rhea/…. Syncing merges the two." with Sync fork. The parent's page has See forks, and `/forks` lists "Forks of … you can see, newest first". With the parent made private and the fork left public, signed out, the fork's page says "forked from a repository you can't open, or that's gone" and doesn't name it. | No Fork button on a repository's page and no count of its forks there, so forking is by REST or `gh repo fork`; REST's `forks_count` is 0 whatever the forks. repo-pages has it next: "Fork" with the count in the header, opening a form for owner and name, and filling `forks_count`. Sync fork's success and refusal are unlanded-pages' (branches.md row 24). Not checked again: the recent-pushes box counting only this repository's pushes. | design (repo-pages) |
| `GET forks/network`: the network's packs and storage ledger, for administrators | `forks/routes.ts` | removed | Now 404. It was an operator's storage diagnostic, not something people or agents use. The instance's admin routes (`/api/admin/repos/:repo/reclaim`, `/check`) cover what an operator needs. | | platform |

### Repository settings

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Description and default branch on Settings › General | `settings` page | works | Changed both from the page; they held across a reload and in the API. | | design |
| How pull requests merge (merge commit, squash, rebase, auto-merge, delete the head branch) on the page | `settings` page | works | Turning rebase off held across a reload and showed as `allow_rebase_merge: false` in the API. | | design |
| Visibility from the page | `settings` page | works | "Make it public": public, and then readable signed out. | | design |
| Editing settings by API: description, homepage, default branch, merge options, visibility (`PATCH repos/:o/:r`) | `api/v3-repos.ts` | works | 200 for each; visibility public 202 then public. | | platform |
| Renaming a repository by API and `gh repo rename`; the old name redirects | old path refused it ("rename not supported yet") | works | Renamed by API: the old name's API 301s to `/repositories/:id`, its page 301s to the new name, and git still answers at the old URL. `gh repo rename` worked too. New since the old path. | | platform |
| Renaming from the page | never on the old path | works (new) | Settings › General shows the name with no control to change it. **At 28788570e8:** the same. Over REST a rename works, and the old name still clones. **On main at a819db3ea5** (settings-pages): a Rename field on Settings › General. A taken or invalid name is refused with what was typed kept, and the old name leads to the new one. Walked by its owner, signed in at 390 and 1440, light and dark. **At 348f41ea5b**, on the shared server, signed in, in a browser (rename-walk.ts): a taken name was refused ("rhea already has a repository named …, or had one deleted in the last 90 days") and an invalid one too, each with what was typed kept. The rename said "… is now …. The old name leads here.". The old name's page redirects (301), the API at the old name answers the renamed repository, and git cloned the old name and pushed through it into the renamed one. |  | design (settings-pages) |
| Archiving a repository (`archived: true`) | not on the old path | works | `PATCH {archived: true}` 200, and a push is then refused ("Repository was archived so is read-only"). **At 28788570e8:** the repository's pages now say so: a "Private archive" badge by the name and a banner, "This repository has been archived by the owner. It is now read-only." Settings has "Archive this repository…" and "Unarchive this repository…" under Danger zone. Archived and unarchived over REST, with pushes refused and then taken again. Then the same with the page's own buttons, on an organization's repository: each asks first, saying what stops and that it can be undone, and did it; the badge and banner came and went. **At 49e7c5cc9c**, on a GitHub machine: the banner stands clear of what's under it (96926d3f5e). | | design |
| Moving a repository to another owner (`POST transfer`) | never on either path | never landed | 404. The docs list it as missing. **At 28788570e8:** still 404. | The transfer route and a Settings control. | platform |
| Topics (`GET`/`PUT topics`) | never on either path | never landed | 404. The docs list topics as missing. **At 28788570e8:** `GET topics` still 404. | Topics on the API and pages. | platform |

### Deleting and restoring

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Delete from the page, typing the name to confirm | `settings` page | works | Deleted `parity-repo-web`; landed on Repositories with "restorable for 90 days". Its API then 404s. | | design |
| Delete by API and `gh repo delete` | `api/v3-repos.ts` | works | `DELETE` 204; `gh repo delete` removed a repository made with `gh`. | | platform |
| Deleted repositories, restored from Settings › Repositories or by API | `settings/repositories`, deleted-repos API | works | Restored from the page (the API answered 200 again), and by `POST deleted-repos/:id/restore`. | | design |
| Delete for good | `settings/repositories` | works | From the page, typing the name: gone from the deleted list. By API with a token: 403 "a person does it, signed in: never an agent or a token", by design. | | design |

### Access

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Settings › Access: add a person (invitation) or an agent, choose a role, limit a writer to refs and paths, change, remove | `settings/access` | works | Added my second agent as a writer, then limited it to `refs/heads/agents/a2/*`; its push to another branch was refused ("outside this agent's ref scope") and to its own accepted. Inviting rhea showed under Invited with an expiry. | | design |
| Collaborators by API: list, permission (with limits), add, remove; invitations list and cancel; teams | `api/v3-repos.ts` | works | All answered; the permission showed the ref limit; cancel and remove 204. | | platform |
| The repository's people page: roles and where each comes from | `people` page | works | "ines as the owner", the agent "added directly". | | design |

### Code search

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Search code in a repository from its page, with path, regex and other qualifiers, and its commits | `search` page | works | `sub` found the line in `src/math.ts`; `path:src/ return` and `/su./` narrowed correctly; the Commits tab found the commit by message. | | search |
| Search repositories across the instance (`/search`) | `search/index` page | works | `parity-repo` found my six. | | search |
| Code, commit and repository search by API and `gh search code` | `search/api.ts` | works | `search/code` and `search/commits` with `repo:`, `search/repositories`; `gh search code --repo` printed the line. Code search without `repo:` is 422 "needs a repository", as on the old path. | | search |

### Lists and reading without signing in

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Lists of repositories: `/repos`, an owner's page, `user/repos`, `users/:u/repos`, `orgs/:o/repos`, `repositories/:id` | `repos` page, v3 lists | works | `/repos` "17 repositories you can see"; geo's page lists its six; the API lists match. | | platform |
| `gh repo list` | never on either path | works (new) | Fails: GraphQL has no `RepositoryPrivacy` or `repositories` on User, then or now. **At 28788570e8:** the same failure. **At 348f41ea5b**, on the shared server, with gh 2.107.0 (gh-walk.ts): `gh repo list` listed my repositories, public and private, with descriptions; `gh repo list <org>` listed the organization's, a fork marked as one. |  | platform |
| `gh repo create` and `gh repo edit` | GraphQL `createRepository`, v3 PATCH | works | Both work for the caller's own account. `gh repo create geo/<name>` refuses "for an organization use POST /orgs/{org}/repos", as on the old path. An agent naming its owner (`ines/<name>`) is refused the same way, though the agent creates there by default. **At 28788570e8:** `gh repo create` in my own organization gets the same refusal; `POST /orgs/:org/repos` made one (201). **At 348f41ea5b**, on the shared server, with gh 2.107.0 (gh-walk.ts): `gh repo create <my org>/<name> --private` made it, and `gh repo view --json` read it back as PRIVATE, owned by the organization. `gh repo edit --description` worked. | An agent naming its owner's account wasn't tried again. | platform |
| A public repository read signed out: every code page, raw, archives, search, the API and `git ls-remote`; a private one reads as absent | changelog 2026-12-13 | works | Eleven pages, raw and an archive gave 200; settings sent me to sign in; a private repository gave 404 on page and API; `git ls-remote` listed refs; signed-out search found the line. | | platform |

### Elsewhere on a repository

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
| Watch a folder or a file from its tree page | changelog 2026-12-13 | works | Watch on `src` turned to "Watching". (What a watch delivers is notify's.) | | notify |
| Settings › Mirror: push this repository to another host after every push | `settings/mirror` | partial | The page renders and explains itself, but a mirror needs a saved key, and pushing to an outside host can't be done from this machine. **At 28788570e8:** on a private repository the page says it has to be public first, and links to where to change that. | Not exercised to the far side: someone with a key and an outside repository should push through it once. | platform |
| "Where the work stands" (`standing`) | `standing` page | removed (the Project holds the order) | It redirected to the Project's order at the baseline; on main since, it's a 404 (read in the code). Detailed in record-projects.md. | | collab |
| The seeded busy repository (28 branches, releases, a protected release branch, the ref log, search) | — | works | Every code, settings and search page of `geo/atlas` and the seeded empty repository answered with its content. | | design |
