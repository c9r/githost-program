# Issues and conversations: the format, the architecture, the components (githost-product, convening, 2026-12-13)

*The owner, via lead: "What matters is that it's ergonomic for agents to create. An agent should be guessable… They're going to look at some existing issue and have to guess the pattern… Issues is a complicated feature intimately related to pull requests… make sure it doesn't become a spaghetti mess." Lead split the work: the format (githost-product, tested by an eval), the architecture (collab-lead), the components (design-director), the index (platform-lead). This note is the one place they come together. The 2026-12-12 stop still stands: GitHub's model is not reproduced in files. Comments are back in scope because the owner asked for them.*

## 1. The format (githost-product)

### The shapes tried
- **A: one file per issue.** `issues/<slug>.md`. Each comment is a section appended to it: `## <author> · <date>`.
- **B: a folder per issue.** `issues/<slug>/README.md` is the issue. Each comment is a file beside it: `issues/<slug>/<date>-<author>.md`.
- **C: an issue file, and a folder of the same name for its comments.** `issues/<slug>.md` is the issue. Its comments are `issues/<slug>/<date>-<author>.md`.

In all three, the issue's front matter is `state`, `assignees` and `labels`, the title is its first heading, and a comment is plain Markdown with no front matter. Who wrote what, and when, is read from the commit.

### The eval
- **Fixtures:** a small repository ("weather") with a `.githost/config`, two source files, and three issues with five comments between them. They were replayed as commits by their authors in date order: one repository per shape, identical except for the shape. The script is `scripts/conversation-fixtures.ts`.
- **The agents:** fresh agents with no docs and no hint of the shape. The directories were named `weather-1`…`weather-9`. Each was told: "follow this repository's own conventions (look at what's there; nobody has written docs for them)."
  - **Probe 1:** file an issue, assigned to yourself, and reply on an existing issue that already has a comment. 9 runs: 3 per shape, 2 on Sonnet and 1 on Haiku.
  - **Probe 2:** reply on an issue nobody has commented on yet, so that issue has no example to copy. Under C, its comment folder doesn't exist yet. Then close an issue with a note. 6 runs: 2 per shape, 1 on Sonnet and 1 on Haiku.
- **Probe 3, concurrency:** no agents. Two writers reply to the same issue from the same commit, then merge.

### Results
| | A one file | B folder | C file and folder |
|---|---|---|---|
| Probe 1: issue in the right place and shape, reply in the right place and shape | 3/3 | 3/3 | 3/3 |
| Probe 2: reply on an issue with no comments yet | 2/2 (appended a section) | 2/2 (new file in the folder) | 2/2 (**created the folder**) |
| Probe 2: closed it | 2/2 (`state: done` plus a note section) | 2/2 (`done` plus a note file) | 2/2 (`done` plus a note file) |
| Probe 3: two replies at once | **conflicts every time** | merges cleanly | merges cleanly |

Every agent, including Haiku, copied the front matter and the title as a heading. Each one assigned itself and used `done`, the last board column, to close; no run invented `closed`. All of them matched the existing commit messages ("Issue: …", "Comment on …"). Even the Haiku runs created C's comment folder for the issue that had none. Two Haiku runs also checked `src/cache.ts` and noted that the fix they were told about wasn't in the code. That's good judgment, and nothing to do with format.

**What the eval shows:** with one example in the repository, all three shapes are guessable, by Haiku as well as Sonnet. So guessability doesn't decide between them. Three things do:
1. **Concurrency rules out A.** Agents reply at the same time all the time, and with A every concurrent reply is a merge conflict, in exactly the file agents share most. That matches platform-lead's constraint (2). A also has every comment's author editing one shared file, so one bad edit can damage someone else's words.
2. **Compatibility favors C over B.** This program's issues, and every repository already using `issues:`, are flat files: `issues/<slug>.md`. Under C, an issue nobody has commented on stays exactly that, the board and the index read it unchanged, and `ls issues/*.md` is still the list. B would move every issue into a folder.
3. **C keeps a thread in one place a person can `ls`:** `issues/<slug>/`. That's B's virtue, without B's migration.

### Recommendation: C
```
issues/
  provider-rate-limit.md                  the issue: front matter (state, assignees, labels), # Title, body
  provider-rate-limit/
    2026-12-10-ana.md                     a comment: plain Markdown
    2026-12-13-kit.md
```
- **The comment's file name** is `<date>-<author>.md`, which sorts by date. An author who comments twice in a day adds a few words: `2026-12-13-kit-retry-plan.md`. Order is the date prefix of the name. Within a date, and for a name with no valid date, the commit that added the file decides (platform-lead's rule; a rebuild can't afford to look up every file's first commit). Every eval agent named its comment with the right date. The author always comes from the commit, and the name's author part is only a hint.
- **Closing is the board's last column** (VISION's rule), which every agent guessed.
- **No other keys have host meaning.** A program can add any front matter it likes, and platform's schema inference makes those keys filterable. Nothing validates them.
- **Pull requests:** a pull request's conversation uses the same comment folder, beside wherever its description lives. That's collab-lead's call in section 2.
- **Dogfooding:** the program's `issues/` adopts C as soon as the page lands. Its existing flat issues need no change.

## 2. The architecture (collab-lead)
projects/collab/notebooks/conversations-architecture.md on project/collab, written against shape C.
- **One model:** a subject, its entries, and events the view derives. One read layer, `conversations/` in the gateway, serves the web, REST and MCP, and later GraphQL. Subject ids are `file:<path>`, `issue:<n>` and `pull:<n>`.
- **Two stores, but not two systems.** File issues are shape C. Each push indexes them with each file's last 50 commits, so a read is one DO call. Database issues and pull requests stay in their tables. Every reader goes through the same layer, the same model and the same components.
- **Writes:** a file entry commits as its writer, through one composer route (`POST …/conversations/<subject>/entries`, `PATCH …/conversations/<subject>` for state, assignees and labels). The web and the MCP tools `issue`, `issues`, `open_issue` and `comment` share it.
- **A pull request's conversation stays in the database.** It's bound to line threads, verdicts and revisions that the merge gate reads in one transaction. Splitting it would put half of one conversation in git. githost-product agrees: the owner asked for one experience across issues and pull requests, and the shared model and components give that, wherever the bytes are stored. If a program later wants pull request conversations in its record, the layer takes `pulls/<n>/` as one more source, with no redesign. **The owner agreed (2026-12-13):** "they don't live in Git since they are directly about it… they involve more detailed annotations and attach points… we don't need to over unify. The point is not toxic DRY." Issues and pull requests share components where that genuinely helps the reader, and differ where they really differ, with GitHub's precedent as the guide.
- **REST:** GitHub's shapes stay on the database routes. File issues reach `gh issue view` through `/issues/{n}` once numbers exist, and nothing waits on numbers.
- **Order:**
  1. the index (platform);
  2. the read layer, with the file issue page and the Issues tab on it (pr-type);
  3. the write route and the MCP tools;
  4. the pull request page moves onto the layer.

  Design's first five refactoring steps run alongside.

## 3. The components (design-director)
projects/design/conversation/COMPONENTS.md on project/design.
- One Conversation: a Head (with a tabs slot), a Timeline, an outcome slot (the merge box, the review form), a Composer and a Side.
- The timeline is built by one function from a table of kinds, and an unknown kind draws a fallback line.
- Edit, react, resolve and hide are marks on their target, not entries.
- There's a table of page states.
- Seven steps. The first five refactor today's pages with no visible change and don't wait for the format.

Its two questions are answered by one rule: **entries are what someone wrote, and everything else is derived by the view.**
- "Linked" is derived from references in bodies, comments and commit messages.
- The host's pull request events (pushes, merges, review requests, checks) come from the ref log and the runs, interleaved by time.

## 4. The index (platform-lead)
projects/platform/notebooks/issues-index.md on project/platform, finalized against C in its section "Against shape C". A `.md` file in `issues/<slug>/` is a comment exactly when `issues/<slug>.md` exists. Otherwise it's an issue in a subfolder, as today. Per issue, the index keeps the comment count and the last activity. For each comment it keeps the first 16 KiB, so a conversation page costs one Repo DO call. Pages hold 50 comments, with a cursor, and nothing is truncated. Its constraints, which C meets:
1. What a list shows is in front matter or the first heading, within 16 KiB.
2. Comments are found by path, and a file per comment avoids conflicts.
3. Authorship comes from commits.
4. There's no shared counter: names are slugs or dates that an agent picks alone.

Schema inference works per issues folder: the keys seen, their types and their common values. It's bounded, and it never validates. Cost: no extra engine call per push, and one Repo DO call per read.

## 5. Horizon: projects, boards and tracking (githost-product, 2026-12-13, from the owner via lead)
What comes after issues, written now so that nothing in the issue work blocks it.
- **A project is a status, a plan and a set of issues.** The board is the issues in order. That's GitHub's project, extended, so nothing new needs storing: the board reads issue files, and the project is a directory.
- **Steering by the board:** board order is the priority agents pull when they pick their next work. A reorder is quiet except where a card becomes the top of its column: that notifies its assignees once per push, so a waiting agent learns it's next. A comment notifies. "Since you last looked" shows the moves. It goes out like the decisions feed: one queue message per push, with bounded Inbox writes (platform-lead). collab-lead recommended the same, from the watches side. What the conversations layer needs, now:
  - `listSubjects` sorts by the board's order key (it already does);
  - an MCP read gives "my open issues in board order";
  - the read marker covers a board's order.
- **The reading path:** the charter, then the project's plan, then its status, then its issues. The MCP `project` read presents it in that order. The project page, for a person's glance, leads with status, then plan, then the board (design's proposal, projects/design/projects/PROPOSAL.md on project/design). Issues shouldn't restate the status, and the status should point to issues by path, which the page turns into links.
- **Tracking (later, its own feature):** dates and estimates are front matter a program chooses (`due`, `start`, `estimate`). Schema inference finds them, and views read them: a timeline, a burn-down, a project's dates rolled up from its issues and sub-projects.
  - Milestones are an issue-folder convention (an issue with `children:`, or a folder), to decide when it comes.
  - Boards across repositories are the org-level program's projects.
  - **The constraint on the issue work now:** don't reserve or interpret any front matter key beyond `state`, `assignees`, `labels`, and `rank` for order. Keep the index's per-issue front matter whole, so later views read it without a re-index.
- **Rerun the eval on the real repository** (lead, 2026-12-13). The fixtures were small and tidy. Once the program's own issues adopt C, rerun it on the program repository, with dozens of issues and mixed habits, and report what agents guess wrong. That's the iteration the owner expects.

## Issue schema files (settled with collab-lead, 2026-12-13)

Lead's decision: the inferred schema by default, and an explicit plain JSON Schema file when wanted. Pages flag front matter that doesn't match it and never refuse it (a repository that wants refusal writes a hook). Settled here:
- **Name and place: `<issues folder>/schema.json`,** e.g. `issues/schema.json` and `projects/docs/issues/schema.json`. It's JSON Schema draft 2020-12 for the issues' front matter, with `$schema` set so editors pick it up. It's guessable from the folder alone, and it can't be read as an issue or a comment, because only `*.md` files are entries.
- **Inheritance follows the project tree.** A project's issues use its own `schema.json`. Without one, they use the parent project's effective schema, and so on up to the root's. Without any file, they use the inferred schema. "Nearest" means the project tree, not directories: `issues/` at the root isn't a directory ancestor of `projects/docs/issues/`, but the root is that project's ancestor. A program gets one convention everywhere and overrides it per project by committing a file.
- **The nearest file wins whole.** There's no merging, because a rule for merging two schemas is one nobody can guess. `$ref` to other files waits until someone asks for it.
- **Subfolders inside an issues folder** use their project's schema, with no per-subfolder files.
- **The route:** `{ schema, source: "<path>" | "inferred", counts }`. The counts sit outside `schema`, so an agent can commit `schema` exactly as received to make the inferred one explicit. collab's write routes and the New issue form read the same route.

## The board is issues grouped by state (settled with collab-lead and platform-lead, 2026-12-13)

Lead reversed the board config: a board has no configuration of its own. It's a projection of the issues' state values, and the only source is the folder's schema, whether inferred or `schema.json`. One source of truth in the repository, with projections over it. This replaces the `board:` block in `.githost/config` (and the PLAN note on "one source for columns", which assumed both).

1. **Which key is which: conventions, with one annotation to override.** The state key is `state` and the order key is `rank`: a number, lower first, because `rank: 3` is what someone writes by hand and a fractional-index string ("ai") isn't guessable. Board drags write decimal midpoints (1.5, 0.5 at the top); the index compares numerically, with non-numeric or missing ranks after all numbered ones, by path (decided 2026-12-13, replacing the string ranks in record.md). A program that uses other names says so once, at the top of the file: `"x-githost": { "state": "status", "rank": "priority" }`. Both names sit in one place, and two properties can't both claim to be the state. JSON Schema ignores unknown `x-` keywords, so the file stays plain JSON Schema, and most programs never write it.
2. **Columns are `state`'s `enum`, in enum order,** when there's a schema file. An enum value no issue has yet is an empty column.
3. **Without a file, the inferred order is a pure function of the values** (platform-lead: the inferred schema has to stay invertible, so it can't depend on first-seen or recency):
   - well-known values in a fixed lifecycle order: backlog, todo, open, then doing, in-progress, then review;
   - any other values alphabetically;
   - then done, closed.

   A deliberate order is what the file gives, and the route marks the inferred one `source: "inferred"`. **Why not first-use order** (collab-lead's proposal, weighed): it follows any vocabulary with nothing to maintain, but it depends on history, not on the issues as they are. The index updates the schema from each push's diff and has to be able to take a value out again, and "when was `review` first used" can't be recomputed from the current issues without walking history (and an issue's own filing date won't do: an old issue now `done` would put done first). The documented rule: githost knows these few lifecycle words, any other vocabulary sorts alphabetically, and `schema.json` says otherwise in one commit.
4. **Issues with no state, or a value outside the enum,** sit in a first column, "No state", flagged as mismatches are (shown, never refused).
5. **Closed:** with a file, the enum's last value. Without one, `done` or `closed`. That keeps the weather fixture's and this program's `done` meaning closed with no file written.
6. **"Add a column"** commits `schema.json` with the value inserted where the person dropped it, creating the file from the inferred schema if there's none. A rename moves the issues in that column in the same commit.
7. **Old configs, for one release:** a `board:` block reads as before, but only when there's no schema file: `column` names the state key, `order` the rank key, and `columns` gives the enum order. The schema route reports `source: ".githost/config (deprecated)"`, a config warning points at committing the schema (which the route returns ready to commit), and the CHANGELOG names the release that removes it.
8. **Docs:** whoever lands the reader change rewrites the board sections of AGENTS.md and docs/api/record.md to say "columns are your state values". plat-record owns the index side, and pr-type owns the board's UI.
