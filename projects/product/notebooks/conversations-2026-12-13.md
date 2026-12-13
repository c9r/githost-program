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

## Issue schemas and the board (settled with collab-lead, 2026-12-13; supersedes this file's two earlier sections on an inferred schema and the board)

*Lead decided: no inferred schema. An inferred schema is hidden behavior that shifts as the work moves, so it can't be the source of truth, and editing a short schema file is easy, explicit and reviewable, especially for agents. That gives the adaptability inference was meant to give. One source of truth in the repository, with projections over it.*

1. **Without a file, the documented default applies.** Its keys:
   - `state`: todo, doing, done, with the last value closed;
   - `rank`: a number, lower first;
   - `assignees`: a list of logins;
   - `labels`: a list.

   The default is a real file in docs/api/record.md, not prose. "Write it out" (UI or API) commits exactly those bytes as YAML with a `$schema` line, and the route returns the same bytes, so an agent can start from what it read.
2. **The file is `<issues folder>/schema.yaml`,** with `schema.yml` or `schema.json` also accepted. It's plain JSON Schema (draft 2020-12) either way; YAML is the friendlier way to write it. If a folder holds more than one, the page flags it and the first in the order `schema.yaml`, `schema.yml`, `schema.json` wins. `.yaml` wins because it's what githost writes, and `.yml` is accepted because people type it, and a file silently ignored over one letter is the worst kind of surprise. None of these is `.md`, so the index never reads one as an issue.
3. **Inheritance follows the project tree.** A project's issues use its own file. Without one, they use the parent project's, and so on up to the root's. Without any file, they use the default. The nearest file wins whole, with no merging, and `$ref` to other files waits until someone asks. Subfolders inside an issues folder use their project's schema.
4. **Which key is which:** `state` and `rank` by convention. A program that uses other names says so once, at the top of the file: `x-githost: { state: status, rank: priority }`. JSON Schema ignores `x-` keywords, so the file stays plain.
5. **Loose.** Extra keys and values outside the schema are never errors. Pages and tools surface them as suggestions: "4 issues use `blocked`; add it to the schema?" Accepting one commits the schema. A repository that wants refusal writes a hook.
6. **The board is the issues grouped by the state key, in the schema's enum order** (default or file), with no reconciliation:
   - an enum value no issue has is an empty column;
   - issues with no state, or a value outside the enum, sit in a first "No state" column with the suggestion above;
   - the enum's last value is closed;
   - cards are ordered by `rank`, compared numerically, with non-numeric or missing ranks after the numbered ones, by path. Board drags write decimal midpoints (1.5, or 0.5 at the top), because `rank: 3` is what someone writes by hand, and a fractional-index string ("ai") isn't guessable;
   - "Add a column" or a rename commits the schema file, writing the default out first if there's none. A rename moves the issues in that column in the same commit.
7. **New issue and `open_issue`:** with no `state` given, a new issue takes the schema's first state value.
8. **Routes:**
   - the schema route returns `{ schema, source: "<path>" | "default" }`;
   - value counts per key are a separate index projection, kept by the invertible fold from each push's diff, and they feed the suggestions (values or keys in use but not in the schema);
   - the counts aren't called a schema anywhere.
9. **Old `.githost/config` `board:` blocks** keep reading for one release, only where no schema file exists: `columns` serves as the state enum, and `column` and `order` name the keys. A config warning points at writing the schema out, and the CHANGELOG names the release that removes it.
10. **Docs:** whoever lands the reader change rewrites the board and schema sections of AGENTS.md and docs/api/record.md: "columns are your schema's state values".
