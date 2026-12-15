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
  - `GET projects?path=<path>` (empty for the root): the project with its status (markdown plus html
    rendered at the push), plan, sub-projects (≤100), activity (≤30), notes, for_you (admins),
    decisions and the viewer's issues.
  - `POST projects {name, parent?}` → `{path, commit}`: `<parent>/<slug>/STATUS.md`, one commit as
    the caller; 409 when one is there.
  - `GET board`, `POST/PATCH board/columns`, `GET issues/schema`, `GET issues/counts`.
  - `POST conversations` in file mode creates the issues folder; with the convention, that's every
    repository unless `issues: []`.
  - The `/record*` routes stay one release as deprecated aliases (CHANGELOG).
- **No activity route.** GitHub's `GET /repos/{o}/{r}/activity` is ref activity. Ours is commits by
  author, so it lives inside the project page.
- **The project page is a query, `?path=`** (collab-lead asked for a root that survives
  normalization). `projects/.` became `projects/` under URL normalization, which is the list, and
  `projects/` alone is one stray slash away from the list too. A `path` parameter names no folder
  (unlike a reserved `projects/root`, which a real folder could be called), and an empty path is the root.
- **No overview route** (lead). Pages read through platform's UiApi page reads (plat-record
  builds them). `Page.overview(repo, path?)` = memoized authorize and state, then ONE Repo DO
  call, `projectRead(viewer, path)`, the same one `GET projects?path=` makes. The viewer is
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
- `program_status` keeps its name (the note's), now reading `projects?path=`.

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
- 2026-12-14, evening: the page moved to `?path=`.
  - Shards on the amended commit: record 22/22, collab 88/88 (after one rerun, because a run
    lost its loopback ports, EADDRNOTAVAIL, on the two audit checks), budget 7/7. Rebased twice
    over main.
  - **Landed on githost main at b0a397bfb.** Record 22/22 on it. Collab was not rerun on it
    before the platform restart (collab-lead's order: no new long runs); 88/88 on 1f32c0311,
    which differs only by a type import, comments and web text.
  - **Cloudflare docs check** (the owner's ask; read on developers.cloudflare.com: DO llms.txt,
    Invoke methods, SQLite storage API, Alarms, Workers limits). Nothing in this change departs:
    - the new Repo methods are RPC on the stub, always awaited;
    - each read consumes its cursors with `.toArray()` before any later await, and every list is
      capped;
    - the pass is one alarm, coalesced through the existing alarm helper;
    - the requests stay at a fixed handful of subrequests, which is the charter's rule and
      stricter than the documented 10,000.
    - Types: record.ts now imports `SqlStorage` explicitly from `@cloudflare/workers-types`. The
      rest of repo.ts and other files still lean on the ambient types; that's the DO port's to
      sweep, not this landing's.
  - The web's `Unset` no longer says "Name it in .githost/config": it names the file that starts
    the part (a STATUS.md), and on the board, that issues are off or there's no project.
- 2026-12-14, last: docs/api/record.md split into provenance, projects, issues, decisions and
  overlaps pages (githost main 743b696a8, design-head's ask). record.md stays as a "moved" list so
  the code's `docs/api/record.md "<section>"` comments still lead somewhere.

## Handover (collab-record, 2026-12-14)

Landed on githost main: b0a397bfb (convention, routes, docs, audit) and 743b696a8 (docs split).
The issue is closed. Nothing of mine is running or unpushed. For whoever ports this into the fresh Repo
Domain: the internal renames (repo/record.ts, record-views.ts, RepoDetail.record, MCP tool names,
the code comments that cite docs/api/record.md) and the connector's `record` read tool ("For the
second landing" above) are what's left. Collab was last run on 1f32c0311 (88/88); rerun it on the
port. pr-type is splitting the board's Unset line and removing web lib/sentences.ts.
- 2026-12-14, collab-lead: b0a397bfb landed with the gateway unit suite red (projectSlug turned
  "Ünïcode" into "u-ni-code"). Unit tests ran only on the first version, not on the amended and
  rebased commit that landed. Fixed on main at bff08939d by stripping combining marks after NFKD.
