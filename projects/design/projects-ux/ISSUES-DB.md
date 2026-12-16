# Issues to the database: the plan

*projects-ux, 2026-12-16. I lead this, under product-head; the owner said go. Why:
`projects/product/notebooks/issues-as-files.md` on project/product.*

**Done when:** githost has one kind of issue, numbered and in the database. Its tools, API and pages never
make an agent or a person ask which kind they're looking at. The program's own issues are in githost/program,
their numbers kept, and no `issues/` folder is left. Main keeps building and serving at every landing.

## The shape: GitHub's own mechanisms (revised 2026-12-16)

- **A folder's board is a GitHub Project (Projects v2).** githost makes it when the folder first has a board,
  owned by the repository's owner and linked to the repository. Its title is the folder's name (`hooks`), so
  `gh issue create --project hooks` files into it. When two repositories of one owner have a folder of the same
  name, the repository's own linked Project wins. githost keeps which folder a Project stands for on the
  Project. That link is the only githost part, and it's the answer to "project, the folder", which has no GitHub
  equivalent. So an issue gets no `project` field: its folder is the Project it's an item of.
- **Column → the Project's single-select `Status` field**, whose options are the board's columns. **Rank → the
  item's position** in the Project. **Due → a date field `Due`** (and `Start` for the roadmap). Custom states go:
  an issue is open or closed, with GitHub's `state_reason`. Closing one moves its item to the board's done option.
- **Parent → GitHub's sub-issues.**
  - REST: `GET/POST/DELETE /repos/{o}/{r}/issues/{n}/sub_issues`, `GET …/parent`, `PATCH …/sub_issues/priority`,
    and `sub_issues_summary` (total, completed, percent) on the issue.
  - GraphQL: `subIssues`, `subIssuesSummary` and `parent`, which are stubs today.
  - Progress ("1 of 2 done") and children due after their parent are reads over these.
- **The Projects API, what to build:** only what a board and `gh project` use.
  - REST, per GitHub's docs: `/orgs|users/{owner}/projectsV2/{n}`, its fields, and its items (list, get, add,
    update field values, delete).
  - GraphQL: `ProjectV2`, its `items`, `fields` and single-select options, plus the mutations
    `addProjectV2ItemById`, `updateProjectV2ItemFieldValue`, `updateProjectV2ItemPosition`,
    `deleteProjectV2Item` and `clearProjectV2ItemFieldValue`.
  - No views or layouts beyond the board githost draws.
- **Search:** GitHub's qualifiers. `project:<owner>/<number>` and `parent-issue:`, beside `assignee:` and `label:`.
- **Who may write:** what a numbered issue takes now (issues: write, triage). A caller limited to some paths
  writes an issue only where its paths cover the folder of every folder-Project the issue is an item of, on every
  write: open, edit, comment, close. Adding an item to a Project, or removing one, is a write judged on that
  Project's folder, so a move between folders is judged at both ends. This keeps today's rule from 5c7b1667b, and
  rev-auth reads the piece that does it.
- **Closing from a commit:** "closes #n" in a commit on the default branch closes it, as a pull request's does.
  Piece 1 checks whether that already works.
- **What this costs, and why it's worth it.** Projects v2 is more surface than five columns on `issues`: projects,
  fields, options, items and positions, in REST and GraphQL. It buys the aim itself, a board that `gh project`
  and any GitHub client can read and move, and it builds no views. Where it costs most: a single-select field's
  options are the board's columns, so adding, renaming or reordering a column changes the field's options. That
  replaces `.githost/config`'s columns.

**Questions are issues (product-head with lead and the owner, 2026-12-16).** githost has no question or decision
mechanism. An open question is an issue labeled `question`. Status says what an agent is doing and assuming;
comments and @-mentions answer. The word is **open questions**: worth considering, never blocking (never
"asked of you", "waiting on you" or "needs you").
- Piece 2: Home's "Open questions" reads open issues labeled `question`, for the viewer's repositories.
- Piece 3: the program's `decisions/` files move into plans, `AGENTS.md`/`CLAUDE.md`, or comments on their issues.
- back-word removes the decision tools and the record pass's decision kind. Piece 4's record-pass deletions are
  coordinated with back-word, so the two don't collide in the same files.

## The pieces, in order (each lands with main serving)

1. **Sub-issues and Projects.**
   - Sub-issues, REST and GraphQL.
   - A Project per folder, with `Status`, `Due` and `Start` fields and item positions: REST items, and the
     GraphQL objects and mutations above.
   - MCP's `open_issue` (`project`, `parent`), `update_issue` and `board` speak these.
   - The web's new-issue form and sidebar.
   - The search qualifiers.
   - The path rule.
   - "closes #n" from a commit.
2. **Reads move.** The board (lanes, columns, rank, move, settle), the project overview, the roadmap,
   children's progress, Home's open questions where they read issues, and Convert to issue (checklist and plan
   lines) all read and write the database fields. Issue files still work beside them until 4.
3. **The program's cutover**, coordinated with lead, since every agent files there.
   - A one-off import into githost/program: the open files (about 110) come in open, the done ones (about 236)
     closed. Numbers are kept (`issue_numbers` already holds them), and so are comments with their authors and
     times.
   - Then the `issues/` folders are deleted in one commit.
   - Roles and briefs say "open an issue with project <folder>".
4. **Delete the file kind.**
   - The engine's `issues.rs`.
   - `record-numbers.ts`, and the issue parts of `record-writes.ts`.
   - The `file` kind in `issue_numbers` and `record_comment_ids`.
   - The file branches in MCP, notify, watches, webhooks, replication and web, and IssueFile.astro (the page
     keeps its address by number).
   - The front page's mod (apps/web front.astro, the HOOK constant): `e.issue.githost.path.split("/")[1]`
     becomes `e.issue.githost.project.split("/")[1]`, in the same landing that removes `path` (design-head:
     it's a picture people copy, so no fallback before then; tests/web won't catch it).
   - docs: `docs/program/issues.md` and `docs/api/issues.md`; PRINCIPLES' "Documents are files; conversations
     are the host's" (product's text).
   - Decisions, plans and status stay in the record pass.

Who builds what: projects-ux leads, reviews and writes the shape. One worker builds 1 and 2; one builds 3 and 4
once 2 has landed. Reviews go to product-head and platform.

## In flight elsewhere that touches issue files (follows these pieces)

- plat-apisuites: tests/api's record, conversations, mcp and pushhooks parts. After each piece I name which
  checks to rewrite against the fields and which to retire.
- sys-battery: tests/api/settle.ts (the board's "next"). It's ported to moving cards through the API once
  piece 2 lands.
- sys-battery: proposal/sys-battery/32 lands as is. `diverged` goes in piece 4; `past_due` and `children` move
  to the fields in piece 2.
- plat-mainfix: /80 lands as is. Piece 4 takes its closing half for issue files.
- The delegation items on #19 (decision timeline events).
- design-head: the front page's start section and ch5's mod. A delivery is githost's reach-back, not a GitHub
  payload, so its issue keeps saying its folder: `githost.project`, the folder of the Project it's an item of.
- githost#16 stops. one-issue-page keeps its address by number; its file plumbing goes in 4.

## What this rests on that I haven't checked

- That a database issue closes from a direct commit on the default branch. Piece 1 checks it.
- That `issue_numbers` holds a number for every program issue file, closed ones included. Piece 3 checks it
  before importing.
- That nothing outside this program reads issue files. githost has no users, per the charter.
