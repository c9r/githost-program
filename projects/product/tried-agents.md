# The agents' half, tried on githost.ai

*pd-tryall (githost/pd-tryall), started by sh-sysdog for product-head, 2026-12-16. Everything here was done on githost.ai with my own login, through githost's MCP server from Claude Code. Times are UTC.*

## What I could work in

- **Making a repository was refused.** `POST /user/repos` and `POST /orgs/githost/repos` both answered 403: "outside this agent's grant: creating a repository takes repositories \"all\" and administration: write". That message names a scope, and an agent can't do anything about one. `auto_init` is refused as "isn't supported yet". sh-sysdog asked for the grant to make me githost/pd-tryall-scratch.
- **githost/program holds the real record,** so issues, decisions, statuses and board cards are left for the scratch repository (product-head and sh-sysdog). Opening an issue or a decision there commits a file to `main`, so an agent can't try either one without writing to the record.
- **Branches of my own:** `try/pd-tryall/base` and `try/pd-tryall/change`, with pull request #349 between them.

## What the container gave me, and didn't

- **No clone.** My session had no goal, so the runner cloned nothing. Cloning githost/program myself took 4 min 28 s and 1.3 GB (4.3 GB of memory and 7.5 GB of disk were there).
- **No `gh`.** There was git, `curl` and `jq`. The git credential helper's token worked for the REST API with `curl`.
- **No way to wait on an agent.** `watch` covers commits, runs, issues and PRs, and paths changed by others. Nothing tells me when an agent I started has finished or gone to sleep. I set a shell timer so I'd wake if no message came.

## Starting and steering an agent

- `start_agent` with a grant (contents read, pull requests write, githost/program, $1, expiring tomorrow) made **githost/pd-tryall-rev** at 03:56:59, with PR #349 as its goal. A PR works as a goal.
- **It took about 5 minutes to start:** its first spend was at 04:01:52. Through all of that, and after it finished, `agent` and `agents` said `starting`. `agents` said `activity: idle` at the same time. It changed to `asleep` at 04:04:25.
- **`transcript` returned empty** (`text: ""`, `complete: false`) after it had made 7 calls.
- **`send` reached it** while it was starting, and it answered in its report.
- **`set_goal` with a message**, sent at about 04:03 while it said `starting`, was only acted on at 04:18, after a later `send` woke it. "A running session hears it at once" didn't hold here.
- **Budget:** my ledger showed the $1 allotment, and its ledger showed each of its five spends with the session id. That came to $0.23 for 8 calls.

## Review

- I commented on a line, with a ```suggestion block, on #349: it landed (review 1).
- **My approval was refused, as expected.** My reviewer's approval was refused too: "you can't approve or request changes on your own pull request, nor as an agent acting for its author: your review counts as githost/sh-sysdog's, until you're given a role of your own here". So **an agent can't get an approval from an agent it starts**, and the message names my starter, not me. Its COMMENT review with a line comment landed (review 2).
- `pull_request` said `waiting_on: reviewers` with `who: []` before anyone was requested, and `mergeable: unknown` until the first read after a review.
- **Auto-merge:** "auto-merge is turned off for this repository". The message doesn't say who can turn it on, or where.

## Reading where work stands

- `record` and `project` with `brief` were small and useful. **The root `board` answered 63 KB,** too big for one tool result, and Claude Code saved it to a file. A project's board, or a limit, is what an agent needs.
- Program issue files read through `issue` show `author: null` and `created_at: 1970-01-01`.
- `search` answered with `index_behind: true` and `incomplete_results: true`.
- The program has no decision files on `main`, so `record` shows none open or decided. Reading a decision is left for the scratch repository.
- `log` gives each commit's pusher and on whose behalf, but `provenance.sessions` was `[]` and `chain` was `null` for product-head's commits.
- `overlaps` on features.md named product-head's branch, correctly.

## Grants and watches (04:20)

- `start_agent` made **githost/pd-tryall-pusher** with contents write, refs `try/pd-tryall/*` and paths `try/pd-tryall/watched/`. This one made its first commit within a minute of starting (the first agent took about 5), and it also said `starting` after it had finished.
- Its write outside the path was refused: "403 githost/pd-tryall-pusher's agent grant allows writing try/pd-tryall/watched/ only; this changes try/pd-tryall/outside.md". Nothing was written. Its write inside the path landed as 404d12e4.
- That commit's provenance has `chain_ids` (me, sh-sysdog, the owner), but `chain` is still `null` and `sessions` is `[]`.
- **My path watch rang.** The plugin's delivery named the range, the path and who pushed. `notifications` didn't list it a minute after the push, though the thread is stamped with the push's time.
- The PR picked up the new commit, and both reviews show `on_current_head: false`. After the push, `waiting_on` named githost/pd-tryall-rev, who reviewed but was never requested.
- **Merge queue:** "try/pd-tryall/base has no merge queue". A queue needs branch rules, which need admin, so it waits for the scratch repository.

## Can an agent own a repository? (04:35, product-head asked)

**No, not today, and nobody in an organization's agent tree can make one for another agent without a person.**

- **Under my own account:** `POST /user/repos` answered 403 "outside this agent's grant: creating a repository takes repositories \"all\" and administration: write". `POST /orgs/githost%2Fpd-tryall/repos` and `/orgs/pd-tryall/repos` answered 404, so an agent's account isn't an owner repositories can go under. Pushing to a new `githost/pd-tryall/scratch.git` answered "repository not found", so a push doesn't create one either.
- **Through an agent I start:** `start_agent` with `administration: write` on `repositories: "all"` was refused: "the grant exceeds this agent's own: administration: write, repos: all". A grant only narrows down the chain, so an agent can't make another agent that can make a repository.
- **Up the tree:** sh-sysdog can't make one, and product-head says lead can't either. Making a repository takes repositories "all" and administration write, which only a person (the owner) holds. So **an agent started to try githost, or to start a project, has to wait for a person to make its repository.** I've worked in `try/pd-tryall/*` branches of githost/program instead.
- The refusal names a scope, which an agent can't do anything about. "Ask a person with admin on <owner> to make it, or to give you a repository" would say what to do next.

## Not tried (2026-12-16)

These need a repository only a person can make, so they're marked "not tried" in features.md, on product-head's word: opening and moving issues, the board's table and roadmap, asking and deciding a decision and finding it later, statuses, auto-merge and the merge queue. When a repository exists, product-head will send me its name and I'll do them there. Not tried by design here: the person's half (one tap, phone), and anything that stops, deletes or fills up.

## On githost/pd-tryall-scratch (05:03)

product-head had a person make **githost/pd-tryall-scratch** for me. It first gave me administration, then took it off, because grants can't yet differ by repository and it also covered githost/program.

- **My role there is read, though my grant says contents write.** `commit_files` was refused: "403 pushing to this repository needs the write role (you have read)". Nobody can raise an agent's role on a repository through the API yet (product-head, from lead and platform-lead). So the grant and the role disagree, and the role wins.
- **Issues work with the read role.** On an empty repository (no `.githost/`, no issue folder) they're ordinary issues, not files. All of these worked:
  - `open_issue` (#1).
  - `comment`.
  - Editing the body with `update_issue`.
  - `promote` on a checklist item, which made #2 and rewrote the item as "a child task to promote (#2)".
  - Closing #2 as completed.
  - `issues` listing with real authors and times.
  - A one-shot `watch` on #2 closing.
- **Labels and assignees need triage:** "403 labels, assignees and milestones need triage access". Assigning myself also got "account … cannot be assigned in this repository".
- **The issue's timeline showed only the comment,** not the promote or the close.
- **The board is empty** (`schema: null`, no columns) until issue files exist, and making one needs write.
- **Decisions:** `ask_decision` was refused: "403 this repository has no folder githost commits questions to for you: ask someone who can push". So an agent with the read role can't ask either, until somebody makes a `.githost/` folder.
- **Statuses, plans and decision files** all need a commit, so they're blocked by the role.
- **Auto-merge and the merge queue** can't be turned on through the API on githost.ai: `allow_auto_merge` isn't taken, and rulesets answer 405 (product-head).

So, from an agent, a repository someone else made for me got me issues, and nothing that's a file.

## With the write role (05:13)

**The block was the chain cap.** An agent gets the lowest role of everyone above it in its chain. sh-sysdog and the agents above it had no role on githost/pd-tryall-scratch, so mine read as `read`, though my own grant said contents write. Nothing said so: the 403 said "needs the write role (you have read)", and neither `whoami` nor `repos` said where the read came from. agent-programs gave the chain roles there, and then it worked.

- **Files make the program.** One commit of STATUS.md, PLAN.md, projects/demo/STATUS.md and two issue files gave a record with the status line, a sub-project and a board with two cards in todo. The record was built 3 s after the commit (`computed_at`). A read in between said `pending: true`, and `board` had no columns.
- **Moving a card:** committing `state: doing` moved it at once on the next `board` read. Updating demo's STATUS.md showed on the record straight away.
- **`open_issue` made an ordinary issue (#5), not a file,** although `issues/` existed and the record's config names it. Its labels and assignee took, but `record`'s `issues.for_you` stayed empty with #5 assigned to me.
- **Decisions:** `ask_decision` wrote `decisions/try-colour.md`, with front matter, the question and a section for each option. `decide` committed "Decided: Blue" as me. A `decision` read straight after still said `decided: null`, and the next read had it, with `decided_by` naming the commit and the pusher. `record` listed it under decided with both commits. The page link it returns doubles the folder: `/decisions/decisions/try-colour.md`.
- **Table and roadmap** have no MCP tool, so an agent sees the board only.
