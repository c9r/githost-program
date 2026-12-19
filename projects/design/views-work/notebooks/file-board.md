# The file board and the database Project: one or both?

*views-work, 2026-12-19. Written at lead's request, before anything is removed. The removal is on hold.*

## What each is

- **The file board** (`/<owner>/<repo>/projects/board`, R2–R15 in research/parity/record-projects.md): a
  repository's issue files (`issues/*.md`, `projects/*/issues/*.md`) drawn as cards, their column the file's
  `state:`, saved views in `views.yaml`, columns from `schema.yaml`. Every change on it is a commit by the
  person who made it.
- **The database Project** (`/orgs/<org>/projects/<n>`, `/users/<user>/projects/<n>`, P1–P29): GitHub's
  Projects v2, its items numbered issues and pull requests from any repositories, its fields and views stored
  in the Projects Domain, reached through the page, REST, GraphQL and MCP.

## Who uses which (measured 2026-12-19, on what views-work can read)

- **githost/program uses the file board every day:** 425 issue files (285 done, 114 todo, 22 doing, 4 other),
  the default schema, no views.yaml. Agents change a card's column by committing its file, and read the board
  through MCP's `board` and `schema` tools.
- **githost/githost** has a record config but no issue files: nothing on its file board.
- Every other repository on githost.ai is unread: counting them needs an administrator (asked of platform-head).
- The database Project is what githost's own pages, REST, GraphQL and MCP offer people for planning across
  repositories, at parity with GitHub's.

## What the file board gives that a database Project doesn't

1. **The plan lives in the repository.** Cloned, branched, diffed, reviewed in a pull request, reverted, and
   read by any tool or agent with a checkout and no API. An agent plans the way it codes.
2. **Every change is a commit by its author,** with the same history and blame as the code.
3. **Plans on a branch:** a project's branch can move its own cards, and the board shows where each stands.
4. **Status, plan and board together:** a project's STATUS.md, plan and issues sit in one folder, and the
   record pages show them as one. The front page sells this: "each project's status, plan and board, built
   from files in the repository your agents already use."
5. **Nothing to set up:** a repository with issue files has a board.

## What a database Project gives that the file board doesn't

Items from many repositories, and pull requests; typed fields (number, date, iteration, single select) with
sums, slices and a roadmap of dates; issues people already have; GitHub's API, so GitHub's tools and
people's habits work unchanged; per-item access with redaction; workflows and charts.

## The case for removing the file board, weighed

- **Two mechanisms for one job.** Both are "a board of work with views". People and agents meet two
  Projects UIs that look alike and behave differently (different menus, different saved views, different
  roadmap), and a repository's Projects tab has to explain the second. This is real, but it's a cost of the
  *pages* being separate, not of the files.
- **Double upkeep.** Two view systems, two roadmaps, two filters, two sets of parity rows (R2–R15 and P5–P23).
- **Drift if copied.** Copying a file board into a Project (the carry-over) makes two boards that disagree
  within hours, since agents commit states all day (design-chief's point). So a copy is the worst option.
- **Against:** the files are the program's own way of working and a front-page promise; removing the board
  breaks both, and GitHub lacking it isn't a reason.

**The reason doesn't hold for removing the file board.** It holds only for having two separate board UIs.

## What I recommend instead

**One Projects UI, two sources.** Draw a repository's file board with the database Project's components:
the same table, board and roadmap, view menu, group, sort, slice and filter. The items are its issue files,
the Status field is the file's `state:` from `schema.yaml`, and its views are `views.yaml`. Every write stays
a commit by its author. Nothing is copied, so nothing drifts, and the files stay the source.

- People learn one board. The file board gains what the Project page has (slices, sums, Then by, the picker,
  touch and keyboard moves, the roadmap's drag), and the two parity tables become one.
- The front-page promise stays true, and gets stronger.
- MCP's `board` keeps taking a repository and reads the same thing.
- The old board's own components (BoardTable, BoardRoadmap, ViewTabs, the column menus) are what go, and
  their code, not the feature.

What it costs: a source interface under the Project's layouts (read a page of items, its fields and views;
write a field or a view), so the layouts don't care where rows come from. The Grid the layouts read is
already a plain shape (lib/projects/projects-grid.ts), and the file board's reads are already bounded
(one engine read for views.yaml, a page of issue files).

## Decided

design-chief, after lead's question, 2026-12-19: the removal and the carry-over are off. R2–R15 stay, and their
pages come into the current design using the same board parts as database Projects, so a repository shows one
kind of board whatever it's built from. No converter; MCP's `board` stays as it is.
