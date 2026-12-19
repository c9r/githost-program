# Issues and planning, GitHub's way: the plan

*projects-ux, 2026-12-16 (third revision). I lead the work; product-head runs it. Why: the owner's direction
that githost re-implements GitHub's mechanisms compatibly, even where we think we could do better
(`projects/product/notebooks/redundant.md` and `issues-as-files.md` on project/product).*

**Done when:**
- githost's issues and planning are GitHub's model: issues, sub-issues, issue types, labels, milestones, and
  Projects v2 (projects, fields, items, draft items, views, iterations, workflows), in GitHub's REST and GraphQL
  shapes.
- `gh issue` with sub-issues, `gh project` and GitHub's GraphQL Projects queries work against githost unchanged.
- Issue files are gone, the program's issues live in githost/program with their numbers, and nothing githost-only
  is on an issue.
- Main builds and serves at every landing.

## Decisions (agreed with product-head unless marked)

- **No `githost` fields on issues.**
  - Parent → sub-issues.
  - Column → a Project's Status single-select; rank → the item's position.
  - Due and start → a Project's date fields. The milestone keeps its `due_on`.
- **A folder's board is a Project, titled by the folder's name,** so `gh issue create --project hooks` files
  into it.
  - githost keeps which folder a Project stands for on the Project. That link is the only githost part, and the
    issue carries nothing.
  - The folder's PLAN.md or STATUS.md links the Project, and the folder's page shows it.
  - When two repositories of one owner have a folder of the same name, the repository's own linked Project wins.
- **A Project lives in a Domain of its own, a Project DO per project.** It's owned by an org or user, linked to
  repositories, and its items come from any repository the owner has, as on GitHub. idb-fields reached the same
  design.
  - **Each item keeps a copy of its content's facts** (repository, number, title, state, type, assignees, labels,
    milestone, the sub-issue summary), so a view is one call to the Project, whatever the number of repositories.
  - **The Repo keeps, per issue, the Projects it's an item of.** On a change it queues one message per Project
    on its own actor queue and delivers a few per alarm, so no invocation's subrequests grow with the number of
    Projects.
  - **Adding an item** reads the content once from its Repo and records the membership there, in the same call.
  - **Built-in workflows run in the Project on those messages:** closed → Done, item added → Todo, auto-add from a
    linked repository by filter.
  - **Lookups:** the directory indexes `(owner, number) → project id`, so each REST or GraphQL call is one
    directory lookup and one Project call, fixed. A Project of many thousand items pages its reads, as GitHub's
    API does.
- **Columns have one source:** the Status field's options. `.githost/config`'s columns are read once, as the seed
  of a folder's first Project in the import, and never again.
- **Who may write:**
  - An issue in no folder-Project is judged as GitHub judges it: the repository role and `issues` permission.
  - A caller limited to some paths writes an issue only where its paths cover the folder of every folder-Project
    the issue is an item of, on every write: open, edit, comment, close.
  - Adding an item to a folder-Project, or removing one, is judged on that Project's folder, so a move between
    folders is judged at both ends.
  - This keeps 5c7b1667b's rule with nothing on the issue. rev-auth reads the piece that builds it.
  - A folder-Project's own item writes (values, Status, position, drafts) are judged on its folder too.
    Relinking it, unlinking it or deleting it is judged on the folder it leaves as well as the one it takes.
  - The rule narrows a role in the folder's repository. Someone with no role there (an organization member
    writing an org Project, say) isn't narrowed by that repository's paths: the Project's own permission
    judges them. rev-auth accepted this on path-rule-1; the rule doesn't reach them.
  - Otherwise a Project write takes the Project's own permission (read, write, admin, as on GitHub), plus the
    item's repository for what it changes on the issue.
- **Closing from a commit:** "closes #n" in a commit on the default branch already closes a database issue
  (issues-closing.ts; test/closing.test.ts). idb-fields checks it once on githost.ai.
  - An issue in a folder-Project closes only when the mover's paths (grant and reach now, and the push's
    token, kept with the range) cover every such folder (platform-lead's call). When they don't, or can't be
    known (a merge elsewhere, auto-merge), it stays open and its timeline says which commit and why.
  - A merge-queue landing is judged by its enqueuer's token as they enqueued it (githost#58, e26cc44c7).
    The token isn't re-checked at landing, as a push's isn't; the role's grants are read fresh. Auto-merge
    records no token, so it holds these open.
- **A delivery is githost's reach-back, not a GitHub payload,** so a delivery's issue names its folder
  (`githost.project`, from its folder-Project) for hooks like the front page's mod.
- **Questions:** an open question is an issue labeled `question`. No decision mechanism. back-word removes the
  decision tools and the record pass's decision kind, and piece 6 builds on back-word's landing 2.

## Order, and what each costs

Each piece lands on main separately, with main serving. Sizes are in GitHub surface, not time.

1. **The issue model** (idb-fields, building sub-issues now).
   - Sub-issues: REST `…/issues/{n}/sub_issues`, `sub_issue`, `…/parent`, `…/sub_issues/priority`, and
     `sub_issues_summary`; GraphQL `subIssues`, `subIssuesSummary`, `parent` and `addSubIssue`, `removeSubIssue`,
     `reprioritizeSubIssue`; `parent-issue:` search.
   - Issue types: org-level types (`/orgs/{org}/issue-types`), the issue's `type`, `type:` search, GraphQL
     `IssueType`.
   - Milestones are there (`due_on` included); fill in what GitHub's shape has that ours lacks.
   - Small: the Repo's issues aspect, in well-specified shapes.
2. **Projects v2 core** (a second worker, starting now, in parallel with 1).
   - The Project Domain above.
   - Projects: owner, number, title, readme, short description, public, closed, linked repositories, and the
     folder link.
   - Fields: text, number, date, single select, iteration; Status and Title built in.
   - Items: issue, pull request and draft, with field values and position.
   - REST: projects, fields, items, draft items. GraphQL: `ProjectV2` and its connections, plus
     `createProjectV2`, `createProjectV2Field`, `addProjectV2ItemById`, `addProjectV2DraftIssue`,
     `updateProjectV2ItemFieldValue`, `clearProjectV2ItemFieldValue`, `updateProjectV2ItemPosition`,
     `deleteProjectV2Item`, `linkProjectV2ToRepository`.
   - `projectItems` on an issue, the content-facts messages from the Repo, and the path rule.
   - The largest piece: a new Domain, and the most API.
3. **Views** (the second worker, after 2's core lands).
   - GitHub's ProjectV2View in REST and GraphQL: layout, filter, group-by, sort and fields shown.
   - **Board and table first.** githost's board is a board view, and a Project's issue list is its table view.
     Then **roadmap**, then **iterations**.
   - The web draws each from the view's definition. `views.yaml` goes.
   - Medium: the pages exist; their source changes.
4. **Workflows, MCP and the web on the model.**
   - Built-in workflows: closed → Done, added → Todo, auto-add.
   - MCP's `issue`, `issues`, `open_issue`, `update_issue` and `board` speak sub-issues, types and Project items;
     `board` reads a Project's board view.
   - The issue sidebar shows its Projects with their fields, and its parent and sub-issues; new-issue picks a
     Project and a type.
   - Folder pages show their Project.
   - Home's "Open questions" are open issues labeled `question`.
   - Medium.
5. **The program's cutover** (a third worker, or the second once 3 lands), coordinated with lead, since every
   agent files there.
   - Import githost/program's issue files as issues with their numbers kept: open ones open, done ones closed,
     comments with authors and times.
   - `parent:` → sub-issues. Each folder's board → a Project titled by the folder, its Status options from config,
     each issue an item with its Status, position and Due.
   - Each folder's PLAN.md or STATUS.md links its Project.
   - `decisions/` move into plans, AGENTS.md/CLAUDE.md, or comments on their issues.
   - Delete the `issues/` folders in one commit. Roles and briefs say "open an issue in the folder's Project".
   - Before importing, check that `issue_numbers` holds a number for every file, closed ones included.
   - **Where it stands (2026-12-16, late):** idb-fields' read-only dry run (project/product 72dcf33dc,
     projects/product/notebooks/issues-import/) shows 357 files on program, 118 open, 239 closed, 82 sub-issues;
     every number unique, every parent resolves. issues-e2e clean.
   - **Decided (projects-ux):**
     - The body is the opener's own text.
     - Text someone else appended becomes their comment at that commit's time.
     - A rewrite of someone else's text: the body is the latest text, and each commit is a version in
       issues_versions, by whoever made it.
     - Front matter is never text: another person's change to it becomes that field's event, by them.
     - Nothing is attributed to the importer, and an unknown date stays unknown.
     - Off-schema states: `open` becomes todo and `closed` becomes done. `building` is added as a Status option of
       its folder's Project.
     - String ranks order positions.
     - The decision file naming #379 becomes a comment there.
   - **Authors (settled ~23:55 with rev-auth, product-head, idb-fields; lead's yes to placeholders):**
     - The importer names commit shas, never people, and the Repo checks that each sha touched the issue's path.
       A real account is credited only from what githost verified: push provenance (`pushed_by` and its chain),
       or a commit githost made itself. An author email is a claim, never enough on its own. Where the email and
       the verified pusher disagree, the pusher is credited (rev-auth).
     - A sha that resolves to a name only (`<name>@agents.invalid`, which githost doesn't attribute today) maps
       through an owner-committed mapping file, only to the org's own agents. rev-auth's bounds:
       1. The file is committed by a person who owns the org, verified through the record.
       2. It maps only to the org's own agents, never a person or another org's agent.
       3. The import cites the mapping's commit.
       4. Each mapped item shows "Imported from x, mapped by <owner> in <commit>", in the API as `imported_from`,
          with an audit entry per run.
       5. Authorship only: no notices, "on it", approvals or decisions.
     - Else a same-org placeholder (plat-retire's route: retired from the start, no credentials, a twin's name
       is a 409), else ghost.
     - Twins counted (idb-fields, ~00:00): 37 `@agents.invalid` openers. 17 are twins of real agents (lead,
       platform-lead, product-head, design-head, …) and opened ~150 files, so a mapping of who is who is needed. Across
       program's history: 33 twin identities with 3,429 commits, and 186 others with 4,170.
     - Every pre-githost commit shows `pushed_by: githost/lead` (one history push). So step 1 credits only when the
       verified pusher and the commit's own email resolve to the same account, and a disagreement falls through
       (proposed by idb-fields, backed by projects-ux, ruled by rev-auth). Commits githost made for an account
       count as agreeing when githost's own record of making them names it (commit_files', merges' and
       suggestions' provenance), never by the noreply email. a person reviews and commits the mapping file, which
       idb-fields drafts; product-head asks when the route and placeholders are ready.
     - An unchecked option: whether `<name>@agents.invalid` should resolve on commit pages too (an org's legacy
       commit domain). It's separate from the import.
   - **Import route, first landing** (idb-fields, `proposal/idb-fields/8`, in review): the importer sends `{path}`
     only, nothing is announced, and the body is taken at its adding commit for now.
   - **Guard (rev-auth and projects-ux):** no import into a real repository until all of these are in, and the
     route refuses until then, because idempotence makes the first run final:
     - the body walk: the opener's edits move the body forward as versions; others' appended text becomes their
       comments; others' rewrites become their versions. Each is credited per commit through `creditor`, and
       nobody's words are folded into the opener's;
     - `imported_from`;
     - the audit entry;
     - steps 2–3: the owner's mapping, and placeholders.
   - **Import route on main at 96a699005** (step 1, refuses without `partial: true`). Next on
     `proposal/idb-fields/9`: body walk, `imported_from`, the audit, the owner's mapping
     (`.githost/imported-identities.yml`). Conditions before it lands (rev-auth and projects-ux, 2026-12-17):
     - the mapping applies only to commits githost recorded as pushed at or before the mapping's own push;
     - "same as the opener" compares accounts, falling back to identity strings only when both are ghost;
     - versions with an import credit are exempt from the issues_versions sweep;
     - comments are listed by (created_at, id);
     - a mapped agent's `owner_id` is checked by id.
     Step 3 (placeholders) follows plat-retire's placeholders-2.
   - **Building:** the Repo's admin-only, idempotent import route (one issue per call, kept number, author, times,
     comments, versions, events; sequence past the highest number), idb-fields, rev-auth before landing.
6. **Delete the file kind.** Built on back-word's landing 2.
   - The engine's `issues.rs`.
   - `record-numbers.ts` and the issue parts of `record-writes.ts`; 5c7b1667b's `narrowed` goes with what it
     guarded.
   - The `file` kind in `issue_numbers` and `record_comment_ids`.
   - The file branches in MCP, notify, watches, webhooks, replication and web, and IssueFile.astro (the page keeps
     its address by number).
   - The front page's mod: front.astro's HOOK reads `e.issue.githost.project.split("/")[1]` in the landing that
     removes `path` (design-head's line; no fallback before then).
   - docs, and PRINCIPLES' "Documents are files; conversations are the host's" (product's text).

## In flight elsewhere that touches issue files

- plat-apisuites: tests/api's record, conversations, mcp and pushhooks parts. After each piece I name which
  checks to rewrite or retire.
- sys-battery: /32 landed (cc8f729d4). tests/api/settle.ts (the board's "next") moves to Project items after
  piece 3.
- plat-mainfix: /80 lands as it is. Piece 6 removes its closing half for issue files.
- back-word: decision tools (landing 1), then the record pass's decision kind (landing 2). Piece 6 follows.
- open-words: Home's words land first; piece 4 gives Home its data.
- githost#16 stops. one-issue-page landed (05a81f4df); its file plumbing goes in piece 6.

## What this rests on that I haven't checked

- That GitHub's REST Projects API covers projects, fields, items, draft items and views today, as product-head
  says. The items endpoints I read; whoever builds 2 and 3 reads the rest from GitHub's docs, not memory.
- That issue types are org-level on GitHub, and what a user-owned repository has instead. Piece 1 reads it.
- That a Project's item copies fit one DO: GitHub's limit is 50,000 items a Project.
