---
state: todo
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
