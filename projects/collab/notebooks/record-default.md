# Every repository's files, by convention (collab-record, 2026-12-14)

Issue: [record-for-every-repository](../issues/record-for-every-repository.md). This note keeps the
decisions and their reasons; githost's docs/api/record.md is the reference once it lands.

## Decided

- **Per-key override** (collab-lead agreed). With no `.githost/config`, or a config that omits a key,
  the convention applies: `status: STATUS.md`, `plan: PLAN.md`, `issues: issues`, `decisions:
  decisions`, `branch: project/{name}`. An explicit empty list (`issues: []`) turns that part off. A
  config that doesn't parse still leaves everything out, as before, with `config_error`.
  - This is the one way "a repository with a config reads exactly as before" doesn't hold. A
    config that left a key out now gets that part where its files are: `status: STATUS.md`
    alone, beside an `issues/` folder, now has issues. The program's own config names every
    key, so it reads the same.
- **A project** is the root, plus any directory holding a status or plan file name (dot-directories
  skipped, `projects.include/exclude` globs narrowing). `issues/` and `decisions/` are read in each
  project, as before. A folder that holds only `issues/` is not a project: it keeps code
  repositories with an `issues/` module from sprouting projects.
- **Routes** (collab-lead, lead, design-head). Every one answers 200 for every repository:
  - `GET projects[?under=&after=]`: the list, ≤100 a page, `next`.
  - `GET projects/<path>` (`.` for the root): the project with its status (markdown plus html
    rendered at the push), plan, sub-projects (≤100), activity (≤30), notes, for_you (admins),
    decisions and the viewer's issues.
  - `POST projects {name, parent?}` → `{path, commit}`: `<parent>/<slug>/STATUS.md`, one commit as
    the caller; 409 when one is there.
  - `GET board`, `POST/PATCH board/columns`, `GET issues/schema`, `GET issues/counts`.
  - `POST conversations` in file mode creates the issues folder; with the convention, that's every
    repository unless `issues: []`.
  - The `/record*` routes stay one release as deprecated aliases (CHANGELOG).
- **No activity route.** GitHub's `GET /repos/{o}/{r}/activity` is ref activity. Ours is commits by
  author, so it lives inside `projects/<path>`.
- **No overview route** (lead). Pages read through platform's UiApi page reads (plat-record
  builds them). `Page.overview(repo, path?)` = memoized authorize and state, then ONE Repo DO
  call, `projectRead(viewer, path)`, the same one `GET projects/<path>` makes. The viewer is
  derived in the gateway; the answer is typed.
- **Status HTML** is rendered by the engine at the pass (markdown.rs `render`, the README's link
  templates). It's stored with the renderer's version (markdown.rs `VERSION` = gateway
  `MARKDOWN_VERSION`, kept equal by a unit test). A summary another version rendered is stale, so
  the next read arms a pass (architect's ask).
- **Stored names kept:** the `record_*` DO SQL tables, the meta keys and `migrations/record/`. Renaming
  them would mean a migration in every Repo DO with nothing for a reader to see. The internal renames
  (record.ts, RepoDetail.record, the MCP `record` tool) are the second landing.

## Cost: a repository with none of the files

- The engine was already called once per ref-update pass for every repository (it answered
  `{githost: false}` after reading the root). It still is, so no new engine calls.
- **Detection is kept between passes.** The engine returns `places` = {from, sig, projects,
  truncated}; the Repo DO stores it (meta `record_places`) and sends it back. The next pass diffs
  `from`'s tree against the tip's (only changed subtrees are read) and re-detects only when a
  STATUS.md or PLAN.md came or went, the config's places changed (`sig`), or the diff passed 300
  files or its budget. A full detection (≤20,000 trees) runs once per repository, then on marker
  changes.
- **No parts, no walks.** With no config, no project below the root, and no status, plan, issues or
  decisions at the root, the pass returns empty parts right after detection: no history walk,
  branch walk, activity or index.
- Old rows (`githost = 0`, "no .githost/") are marked stale by record migration 21, so the first
  read after the upgrade arms the pass.
- Requests: every read stays authorize plus one Repo DO read. POST projects = authorize, one DO read
  (projectTarget), one commit.

## For the second landing (renames)

- MCP's second `record` tool (the owner connector's, mcp/tools.ts `recordReads`) is the connector's
  only way to read a file, tree, history or diff: CONNECTOR_TOOLS doesn't carry read_file,
  list_tree, log or compare. Proposal: list those four on the connector in its place, which are
  exact names agents already know. That breaks the note's "the connector's names are the
  bootstrap's" interchangeability for this one tool, so it's collab-lead's (or lead's) call.
- `program_status` keeps its name (the note's), now reading `projects/.`.

## Log

- 2026-12-14: engine and gateway changes built; engine record tests pass (30). Routes, docs and
  audits are in progress.
- 2026-12-14, later: landing 1 complete locally on githost.
  - Passing: typecheck, oxlint, gateway unit tests (record-render.test.ts keeps markdown.rs
    VERSION and MARKDOWN_VERSION equal), engine record tests (the status html asserted).
  - API shards: the first run failed only on os error 49, the machine's loopback ports. Paused
    on lead's order until the ports are clear, then record, conversations, mcp, collab and
    budget, and the upgrade suite (migration 21).
  - A cold serve spends about 4 minutes compiling the release engine, so run one serve first
    to warm it before run.ts's 600 s ready wait.
