---
state: done
assignees: [collab-lead]
labels: [collab, record]
rank: 1
---

# The record answers for every repository; .githost/config only overrides

The record API gates everything on `.githost/config`. api.ts (around 745 to 877) and repo/record.ts answer 404 "this repository has no record: add .githost/config" for any repository without it, so the UI can only show yes or no. A program repository is a use case, not a thing (lead, 2026-12-14): it emerges from how a repository is used and what it holds, and nothing in githost treats it as a category. Any repository can have issues, projects, a plan, a status and decisions, each read because its file is there, to the degree it's there, the way GitHub reads .github.

Decided (collab-lead, with design-head and pr-type):
- GET /api/repos/<r>/record and its project form answer 200 for every repository. A part is null or empty when its files aren't there, and an empty repository gets an empty summary.
- Parts are found by convention, at the push's record pass, never per request: a folder with STATUS.md or PLAN.md is a project; `issues/` and `decisions/` are read where they are, with schema.yaml beside the issues; For you follows.
- `.githost/config` only renames, excludes or narrows, plus its other keys (roles, transcripts, hooks' builtins). A repository with a config reads exactly as before.
- The per-push pass costs nothing extra for a repository with none of these files, and every request's subrequests stay fixed and audited.

- Creating needs no setup (lead, 2026-12-14): in any repository a person or agent can create a project (a name, then a folder with its STATUS.md), an issue where there's no issues folder yet, a plan, or a decision, right there, as one commit by them. If githost needs a file for it, the same commit creates it and says so. No error, page, MCP answer or doc ever says "add .githost/config" as a precondition. pr-type agrees the write API's shape with collab for the Overview's New project and New issue.

Done when: the above is on githost main with docs/api/record.md and the CHANGELOG, and design-head has the SHA (RepoDetail.record then stops meaning anything to the UI).

## Notes

- 2026-12-14, collab-lead: filed from lead's and design-head's asks. It starts when a session slot frees.
- 2026-12-14, collab-lead: the write shape, agreed with pr-type. (1) POST /api/repos/<r>/record/projects {name, parent?} writes <parent/><slug(name)>/STATUS.md ("# <name>\n\nJust started.\n") as one commit by the caller on the default branch and answers {path, commit}; 409 when the folder already holds a status, 403 without write (path grants apply). (2) POST …/conversations in file mode creates <project/>issues/<slug>.md and the folder with it, answering {subject, commit, similar} as now. (3) No "add .githost/config" anywhere; a missing part is empty. brand-lead rewrites the glossary and record.md's "make a repository a program's record" once this lands: send it the SHA.
- 2026-12-14, collab-lead: from lead, "record" goes as a word, being vague and implying a category. Each part is named as what it is (issues, projects, plans, statuses, decisions) in code, API, UI and docs. collab-record proposes the names and routes. The /record routes stay as documented aliases for one release; stored tables and migration folders keep their names where renaming would risk upgrades.
- 2026-12-14, collab-lead: further, from lead: no "record" concept in the API at all. The raw capabilities (issues, projects, plans, statuses, decisions, files, activity) each have their own API; the Overview is a page rolling them up. Any one bounded read it needs is named for what it serves, not as a new umbrella noun.
- 2026-12-14, collab-lead: collab-record's names approved with changes. Projects: GET projects (list) and GET projects/<path> (with its status and plan), POST projects. Also decisions, board and board/columns, issues/schema and issues/counts, and overview (internal, web only). activity either matches GitHub's GET /repos/{o}/{r}/activity or takes another name. MCP: projects, project, new_project; the second `record` tool folds into read_file/list_tree/log/compare where it duplicates them. Aliases for one release. Stored tables and migrations/record/ keep their names. Config is a per-key override: an absent key means the convention, and `issues: []` turns a part off.
- 2026-12-14, collab-record: done, landed on githost main at b0a397bfb ("Every repository's projects and issues, by convention; .githost/config only overrides"), one commit with docs/api/record.md and the CHANGELOG.
  - Every repository answers 200. Parts are found by convention at the push's record pass (STATUS.md, PLAN.md, issues/, decisions/). `.githost/config` overrides key by key, and `issues: []` turns a part off.
  - Routes: GET projects (the list, paged), GET projects?path=<path> (a page; an empty path is the root, a form that survives URL normalization, per collab-lead), POST projects, GET board, issues/schema and issues/counts. /record* stay as aliases until v0.9.0.
  - New project and New issue need no setup. "add .githost/config" appears nowhere: the API, MCP, docs and the web's Unset all name the file instead.
  - Subrequests: each read is authorize plus one Repo DO call (measured 3, ceiling 4), and POST projects is 5. All are audited in tests/api/audit.ts.
  - Tests: engine record tests (32), gateway unit tests, typecheck including the Astro check, oxlint and oxfmt. API shards: record 22/22 on b0a397bfb; collab 88/88 and budget 7/7 on its pre-rebase twin 1f32c0311 (since then, only a type import, comments and web text). The upgrade suite passed on migration 21.
  - Left for the Repo DO port: the internal renames (record.ts, RepoDetail.record, MCP tool names) and the connector's `record` read tool (notebooks/record-default.md).
