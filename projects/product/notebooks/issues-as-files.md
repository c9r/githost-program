# Should issues stay files? Recommendation to the owner

*product-head, 2026-12-16, asked by lead for the owner. Worked out with projects-ux (owns issue files) and design-head (via projects-ux). Code facts are from githost's tree at eb3499599.*

## Recommendation

**Issues move to the database: numbered, GitHub-shaped, one kind. Plans, status, notes and decisions stay files.** The line is between *documents* (written to be read whole, changed by editing, worth having in a clone) and *conversations* (opened, commented on, assigned, closed, worth being woken by). Issues are conversations. Agents already work them through `gh`, the API and MCP, and the value the owner named (notifications, waking, nothing to set up) never depended on the file.

## Why, from what we've seen

- **The file's advantages went unused.** projects-ux has seen nobody put an issue on a project branch, close one in the same commit as the code, or read issues offline from a clone. In this week's cold end-to-end check, the agent found an approval on a file issue through the `issue` tool's timeline, exactly as on a numbered one, and never opened the file. The MCP tells agents not to trust a file read raw, because a file's names are only claims.
- **In every trial, the agent's first githost call was `issue`** (beat-2 to beat-5, 36 of 36). Agents meet issues through the API.
- **Two kinds cost a lot:**
  - A security hole: githost committing an issue file for someone who can't push replaced their path limit instead of narrowing it (githost#19, fixed today).
  - A number index kept over files.
  - A page rebuilt so the two kinds look alike.
  - Lag before the record catches up with a push, and a 409 "record hasn't caught up" before a write is even decided.
  - `open_issue` having to say which kind it made.
  - Most of projects-ux's week went on hiding that there are two kinds.
- **Closed issues pile up.** The program repository has 338 issue files, 236 of them done.
- **Versioning is doubled.** A file issue's history is git's, plus `record_history` (the last 50 changes, lost on rebuild), beside the database's `issues_versions`. That's one too many.

## Decisions stay files, and why they're different

Decisions are few, durable, and read for their reason. In beat-2 to beat-5, every agent that met a decision found it by listing `decisions/` and opening the file whose name matched. None used `record` (0 of 27), and with the folder named, 3 of 3 found it from another repository. A decision is a document people quote, and the file is what worked. Who was told and their replies are already the host's (the answers aspect). That split is the same line: the decision is a document, the telling is a conversation.

## What happens to each

- **PRINCIPLES.md, "The files are the truth":** rewrite it as **"Documents are files; conversations are the host's."** Proposed text: *What the work is written down as (plans, status, decisions, notes) is files in the repository, and every page of them is a projection, rebuildable from it. Agents already work in git, and a person who clones should find it obvious what everything is. What's said about the work (issues, comments, reviews, statuses) is the host's, numbered and addressable, the way agents already work it through `gh` and the API, and it's where waking and notifying happen. Who may do what, and what each may spend, is the host's too: a limit you could commit away wouldn't be one.* "Formats are guessable from one example" still holds for the documents.
- **Positioning #5:** keep "the program runs from the repository itself, with nothing to set up" and "a folder with STATUS.md or PLAN.md is a project". Change the issues sentence: *its issues are filed on githost with the folder as their project; githost builds the boards, the overview and the open questions from them.* Drop "moving a card is a commit". People still get pages over the same files, with who wrote each line.
- **The front page** ("Start with the plan you already have.", main bfa7fa8e9) draws `issues/` as files. design-head redraws it as PLAN.md plus issues filed on the board, once the owner decides.
- **Plans and STATUS.md:** stay files, unchanged. Plan items promote to database issues instead of files.
- **Agents' `status`:** already the host's. No change.
- **Work in flight on issue files:**
  - githost#16 (editing a file issue's text, and reactions) stops.
  - The unified issue page keeps its address by number and its shared page; the file plumbing goes.
  - The board's lanes, `settle` and `assignee:` search already work for numbered issues.
  - Batch filing of issue files (A-534) becomes batch filing of issues.
- **docs:** `docs/program/issues.md` and `docs/api/issues.md` lose "Numbers for issue files" and "Comments on an issue file".

## What it costs

Smaller than it sounds, because the database side is already complete. Every repository without `.githost/` already runs on it, and so does every issue opened by someone who can't commit. It has labels, milestones, reactions, edit history, mentions and notifications (`apps/repo/src/issues/`, ~9.1k lines).

**Build first, so nothing is lost** (projects-ux's list):
- `project`, the folder path, so boards group by folder.
- Parent and children with progress, including children due after their parent.
- `due`.
- Board column and rank as real fields, where the board reads them now from front matter.
- Convert to issue from a checklist or plan line.
- Closing from a commit on the default branch. Pull requests' "closes #n" exists; I haven't checked that a direct commit closes a database issue.

Custom states from a project's schema: drop them. Only the demo's billing project uses them, and columns cover it.

**Then delete:**
- the issue and comment parts of the record pass (engine `issues.rs` ~1.2k Rust, `record-numbers.ts` ~1k, the issue parts of `record-writes.ts`);
- the file branches in MCP `issue-tools.ts`, notify, watches, webhooks, replication and the web pages;
- the `file` kind in `issue_numbers` and `record_comment_ids`.

The rest of the record pass (status, plans, projects, decisions) stays.

**The program's own repository** moves its open issue files (about 110) into numbered issues on githost/program with a one-off import. `issue_numbers` already holds their numbers. Closed ones are imported closed, then the `issues/` folders go. Roles and briefs that say "file an issue in issues/" change to "open an issue with project <folder>".

My guess at the size of the job: one worker for the fields and board, one for the deletion and import, with projects-ux leading. It's the size of the conversations work that collab did, in reverse, and mostly deletion. That's a guess, not measured against the record.

## What this rests on that I haven't checked

- That nobody outside this program relies on issue files. githost has no users, per the charter.
- That agents with long charters, not just trial agents, also meet issues through the API first. Our goals are numbered issues, and the statuses all name `#n`, which points that way.
- That a database issue closes from a direct commit on the default branch, as files do now.
- That decisions as files keep working once the issue folder is gone. The `decisions/` folder is found by convention, independently of `issues/`.
