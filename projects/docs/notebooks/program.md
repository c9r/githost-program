# Running a program: notebook

*docs-program, from 2026-12-12. Current: landed on githost main ce16f455 (docs/program/ index, status-and-plans,
decisions, evals), read for truth by githost-product and read by docs-lead. Next: rewrite
`../API.md#…` links when the API split lands; check using/*.md links once docs-use lands.*

## What's on githost main, checked 2026-12-12 (main 48741be5)

What the pages may describe as built, and where each rests:
- `.githost/` makes a repository a program's; `.githost/config` parsed by crates/engine/src/config.rs
  (known keys status, projects, issues; others kept with a warning; `plan` is read by the record
  summary). Record summary + Record tab (`/<owner>/<repo>/record`): status, projects with status
  line/plan/branch ahead-behind, notes, activity, For you (admins only). API.md "The record summary".
- Grants: repository roles, optionally ref patterns (`PUT /api/repos/:repo/grants/:name`
  `{"role","refs"}`; `:repo` is owner%2Fname). Agents that make agents with a grant at most their
  own (`POST /api/v3/user/agents`). **No path grants.**
- Provenance: pushed_by, on_behalf_of, chain (API), sessions via `Agent-Session:` trailer, push
  option or API. Commit page shows pusher, for whom, session (not the chain).
- Ref log `GET /api/repos/:repo/log` and the log page; events feed with `wait=` long poll;
  webhooks (public targets only).
- Delegation `/decisions` (approve, feedback, delegate) for merge/review/run approval/ask.

Not on main, so "planned" in the pages: hooks (`register.ts`), path grants, `decisions:` place
and any view of `issues:`, CI `on: schedule` (accepted, never triggers), githost-started runs.

## Decisions (and why)

- **Four pages:** index (what a program is, `.githost/config`, what GitHost holds and doesn't,
  what's planned), status-and-plans, decisions, evals. Status and plans share a page because a
  project keeps them side by side and the Record tab shows them together. No separate "agents and
  grants" or "hooks" page: the evaluator's grant is told in evals.md and the mechanics are
  docs-use's using/agents.md and access.md; hooks aren't on main.
- **The evaluator's write is `refs/heads/evals/**`:** the only narrowing main offers (ref
  patterns). Read everything, write only its own branches; the lead merges judgments. Path grants
  will make "write projects/docs/evals/**" possible; the page says so. Asked githost-product.
- **Worked eval example is illustrative, built from real material:** this program has no
  githost-run eval. The real history used: lessons/*.md (hand-kept judgments, few links to acts),
  and agent-programs' first eval of 2026-12-12 (owner-side/convergence notes/handover.md: couldn't
  read the bare repositories; couldn't tell whether a mid-turn message was read). The rubric is the
  docs plan's own goal turned into checkable lines; the judgment includes a "can't tell" finding
  about the record, which is the point. SHAs shown as `<landing-sha>` placeholders, said so.
- **Links:** to docs-use's settled paths (using/record.md, agents.md, access.md,
  notifications.md); to API.md anchors until docs-build splits API.md (headings stay verbatim, so
  only the file part changes). Using pages aren't on main yet: land after docs-use's, or check the
  docs build's link check at land time.

## Open

- githost-product's read (asked: implied-but-absent things; the evals/** shape; decisions' two kinds).
- Rewrite `../API.md#…` links when the split lands.

## Round 2 (2026-12-13): reads and landing

- githost-product's read: truthful; fixes taken: events route is `GET /api/events?repo=&wait=`
  (per-repo path exists too, but this is the documented long poll); Record tab shows ahead only,
  not behind; decisions' planned list gains the decision file with options in front matter and
  the person's tap as their own commit (VISION V10a, decided not built). `refs/heads/evals/**`
  confirmed as the shape to show before path grants.
- docs-lead's read: four parts listed as four; the example judgment's first finding swapped
  for a timeless one (the "behind" mistake product caught — a real finding of the kind an eval
  would make).
- Landed ce16f455 after waiting out two locks (critters, collab/own-overlaps). Ran paths, fmt,
  tsc only: docs-only, new files.
