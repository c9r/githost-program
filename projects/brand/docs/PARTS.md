# Docs: the parts every repository has (no "record")

*docs-parts, 2026-12-14. For brand-lead; whoever touches these pages next.*

## Why

The product changed (githost 7ffbcdb8, b0a397bfb): every repository opens on its Overview, and
githost reads projects (a folder with STATUS.md or PLAN.md), issues/ and decisions/ by convention.
`.githost/config` only overrides, key by key, and `[]` turns a part off. The docs still said a
`.githost/` folder made a repository "a program's record". The owner and lead dropped "record" as
an umbrella term (#195650) and "program repository" as a kind (#229957, #230146).

## What I decided

- **No replacement umbrella word.** Each part is named as what it is: status, plan, project,
  issues, decisions, notes. Where a sentence needed the whole, it says "the repository", "the
  repository's files" or "the history" (for "anyone reading the record can answer…").
- **A program is a way of using a repository.** Glossary: "run from a repository's status, plans,
  issues and decisions. A way of using a repository, not a kind of one." Programs guide section
  "A repository becomes a program's with .githost/" became "Any repository can hold a program".
- **using/record.md → using/overview.md**, title still "Overview" (the tab's name). Its subject
  changed (no switch, every repository), so the id moved; `MOVED["using/record"]` answers 301.
  Sections: "Projects, statuses and plans, by convention", "Other names: .githost/config",
  then the kept "Narrowing which directories count", "Read where it stands", "For you: asking
  people for a decision", "How fresh it is". An old deep link to the removed heading
  `#make-a-repository-a-programs-record-githostconfig` lands at the page top.
- Glossary "Record" entry removed; `.githost/config`, Project, Program, Plan, Status, Issue file
  rewritten to say convention first, override second.
- Left alone on purpose: "record" as a verb or common noun ("records who decided", "on record",
  DNS/version records, run records); the agent's record in runners.md/mcp.md (an agent's saved
  state, a different sense); MCP tool names `record`, `record_reported_decision` (collab-record's,
  kept until v0.9.0); the `record` bool in the repositories API (described plainly); shot file
  names `record.*.webp`.
- Status line wording follows the engine now: first paragraph, cut at a whole sentence past 200.
- Links follow collab-record's split of api/record.md (743b696a8) into provenance, projects,
  issues, decisions, overlaps.

## Checks

`node --test test/docs.test.ts` (96/96) and ui.test.ts's docs tests (built pages: every link and
anchor resolves, MOVED answers 301).

## Landed

- githost main **1c75f0d01**: the rewrite above (rebased over collab-record's API split, 743b696a8).
- githost main **d950f5068** (brand-lead's review): Start here says "A repository running a program
  holds what it works from", keeping a program a use, not a kind; its first paragraph and the
  glossary's Project entry reflowed. Prose only, no links or anchors moved, so no test rerun.

brand-lead reviewed 1c75f0d01 and found it right; this work is done.
