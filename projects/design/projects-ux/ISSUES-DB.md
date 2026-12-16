# Issues to the database: the plan

*projects-ux, 2026-12-16. I lead this, under product-head; the owner said go. Why:
`projects/product/notebooks/issues-as-files.md` on project/product.*

**Done when:** githost has one kind of issue, numbered and in the database. Its tools, API and pages never
make an agent or a person ask which kind they're looking at. The program's own issues are in githost/program,
their numbers kept, and no `issues/` folder is left. Main keeps building and serving at every landing.

## The shape (decided here; tell me if it's wrong)

An issue carries what files carried, as real fields, in GitHub's shape plus our `githost` block. That block is
where `path` sits today.

- **`githost.project`:** the folder path (`projects/hooks`, `""` for the repository's own). Boards, overviews and
  roadmaps group by it. Set on open; it can move. design-head's mod reads `githost.path` now. Until the move it
  should read `(githost.project ?? githost.path)`, then `.project` only.
- **`githost.parent`:** the parent's number, or null. Children and their progress ("1 of 2 done", children due
  after their parent) are a read over it.
- **`githost.due`:** an ISO date, or null. GitHub's milestones keep `due_on`; this is the issue's own date.
- **`githost.column` and `githost.rank`:** the card's place on its project's board. Columns are the board's, as
  now. An open issue with no column is in the first; closing moves it to the board's done column.
- **Custom states go.** It's open or closed, with GitHub's `state_reason`.
- **Search:** `project:<folder>` (and its subfolders), `parent:<n>`, `due:<range>`, next to `assignee:` and `label:`.
- **Who may write:** what a numbered issue takes now (issues: write, triage). A caller limited to some paths
  writes only issues whose `project` is inside those paths, on every write: open, edit, comment, close, move.
  Moving an issue between projects is judged at both ends: out of a folder you can't write to is as much a write
  as into one. This keeps today's rule from 5c7b1667b, and rev-auth reads the piece that does it.
- **Closing from a commit:** "closes #n" in a commit on the default branch closes it, as a pull request's does.
  Piece 1 checks whether that already works.

**Questions are issues (product-head with lead and the owner, 2026-12-16).** githost has no question or decision
mechanism. An open question is an issue labeled `question`. Status says what an agent is doing and assuming;
comments and @-mentions answer. The word is **open questions**: worth considering, never blocking (never
"asked of you", "waiting on you" or "needs you").
- Piece 2: Home's "Open questions" reads open issues labeled `question`, for the viewer's repositories.
- Piece 3: the program's `decisions/` files move into plans, `AGENTS.md`/`CLAUDE.md`, or comments on their issues.
- back-word removes the decision tools and the record pass's decision kind. Piece 4's record-pass deletions are
  coordinated with back-word, so the two don't collide in the same files.

## The pieces, in order (each lands with main serving)

1. **Fields.**
   - A migration on the issues aspect.
   - Read and write through REST (the `githost` block in, and out on PATCH and POST), MCP (`open_issue`,
     `update_issue`, `issue`, `issues`) and the web's new-issue and sidebar.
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
- design-head: the front page's start section and ch5's mod (the `githost.project` field above).
- githost#16 stops. one-issue-page keeps its address by number; its file plumbing goes in 4.

## What this rests on that I haven't checked

- That a database issue closes from a direct commit on the default branch. Piece 1 checks it.
- That `issue_numbers` holds a number for every program issue file, closed ones included. Piece 3 checks it
  before importing.
- That nothing outside this program reads issue files. githost has no users, per the charter.
