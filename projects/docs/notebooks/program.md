# Running a program: notebook

*docs-program, from 2026-12-12. Current: round 3 landed on githost main: 18749f60 (api/index.md overview; selfhost/ as an operator's path, troubleshooting.md new; script messages and CHANGELOG repointed) and fc8c3cd9 (imports in api/repositories.md and the overview). Program links to api/ came with docs-build's move (224a9273); using/ links resolve since docs-use's 7822c221. Next: whatever readers on main raise.*.md links once docs-use lands.*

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

## Round 3 (2026-12-13): links, API overview, the operator's path

Goal: on main, docs/program/ links to api/ and using/; docs/api/index.md an overview; docs/selfhost/
an operator's path, read by selfhost-lead. All on githost proposal/docs-program/2 (on docs-build's
docs/move 55428853; main's docs/program/ checked out onto it, since merging main conflicted in
tests/api/overlap.ts, not mine). Waiting for the move to land, then rebase.

- **Program links:** Provenance, record summary, delegation → api/record.md; agents that make
  agents → api/accounts.md (headings verbatim, so anchors hold).
- **api/index.md:** kept all of docs-build's (conventions, acceptance note, page list, dev clock);
  added "which interface for what" (git, /api/v3, GraphQL, GitHost's own, MCP: one API
  underneath, same route, check and cost), authentication, limits and costs (rate limits as
  GitHub's; 16-subrequest budget per request, x-githost-subrequests, GraphQL's plan). Avoided
  "agents can do everything a person can" (unverified) and "no interface can do more" (MCP has
  fewer tools); said instead none lets anyone exceed role and grant.
- **selfhost/:** path = index (what you need, install, run; opens with the 7 steps) → signin →
  upgrading → backup → retention → troubleshooting (new) → deploy (reference, last). Moved index's
  Sign-in, Upgrades (+ If an upgrade goes wrong) and Troubleshooting sections; upgrading.md's
  storage reference nested under "How storage changes" for contributors (anchors unchanged).
  Every page opens with whom it's for and ends with **Next:**. Repointed operator messages in
  scripts/selfhost/{migrate,stops,prune}.ts and four CHANGELOG citations (selfhost-lead agreed;
  operators follow those mid-upgrade). `pnpm test:selfhost` all passed.
- **To do at rebase:** selfhost-lead's "Logins a release reserves" (main 23869a69, in SELFHOST
  Upgrades after "You don't need to keep track yourself…") goes to upgrading.md in the same spot;
  repoint its CHANGELOG Unreleased entry and docs-build's `docs` Action entry.

### Round 3, landed (2026-12-13)

- selfhost-lead read as an operator; taken: releases exist (their 23869a69 wording), Install checks
  out the newest tag *before* `pnpm install` (else main's lockfile runs the release), the
  INTERNAL_SECRET callout left to CHANGELOG, setup's four refusals open troubleshooting.md, the CI
  sandbox line corrected to main (container is the boundary where bubblewrap can't start: docs/CI.md,
  crates/runner), Node and pnpm split.
- Rebases: onto the landed move (its redo already repointed docs/program links; kept main's); over
  brand-lead's lowercase sweep (ab3662f4; then `GitHost`→`githost` in my lines, not `-GitHost`
  wire values); over docs-use's 7822c221 (carried its three link changes into signin.md and
  troubleshooting.md, where those sections now live).
- Ran: paths, fmt, tsc and selfhost (script message strings changed) on the rebased branch; after the
  last two rebases (docs-only, then SVG/CSS-only) paths, fmt, tsc. An ad hoc relative-link + anchor
  check over docs/ ($TMPDIR, not committed): clean but docs-build's generated shots (to come) and
  one API.md anchor my slugger misreads (`<branch>` in backticks).
- Imports (docs-lead, via docs-use): the API existed (apps/gateway/src/imports.ts) with no reference
  page; added "Imports" to api/repositories.md from the code, and a row and page-list mention in the
  overview.
- Landing practice changed (lead): no sign-off rounds; land when true and main builds; run what the
  change could break; LANDING rows optional.

### Projects are directories (2026-12-13), landed eb901195

- The rule (engine 4b9dce1d, api/record.md): any directory holding a `status:` or `plan:` file is a
  project, at any depth, root included; `branch: project/{name}` default; `projects: {include,
  exclude}` globs narrow; the list form is ignored with a warning. Glob rules read from
  crates/engine/src/record.rs `glob`/`detect`: matched against the directory's path from the root,
  `*` within a segment, `**` any segments incl. zero (`archive/**` matches `archive`), the root
  (`""`) matches only a pattern like `**`, dot-directories always skipped.
- Brought program/index, status-and-plans, decisions, using/record (docs-use told) and api/record in
  line. Unknown config keys now warn ("ignored"), so the `decisions:` lines changed too.
- Found on the way: the program repo's own .githost/config still has `projects: [projects/]`
  (told docs-lead, for lead).

### Editor's pass: criteria (set 2026-12-13, to run once /docs is served on main)

Read every page in the browser, light and dark, 1440 and 390: nav order per section from
`order`; descriptions that read well in nav and search; no page repeating another (one links the
other); every page ending onward; gaps filled or named to docs-lead. Plus the owner's voice rule
(via lead): plain language, clear and direct, in the words people already use; no coinages of ours
where a common word exists, no borrowed phrasing for its own sake, no talking down. Candidates to
check from my own pages: "places", "the record", "witnessed", "acts", "rollups", "operator's path".

### Editor's pass, round 1 (docs-program, 2026-12-13)

Read in the browser (headless Chrome over CDP, screencast frames) against a local
`acceptance:serve`: all 45 pages answer 200 at 1440 and 390, light and dark; nothing overflows
sideways at 390; tables wrap cleanly; nav order follows `order` in every section.

What the site does that changed the criteria:
- **Every page already ends onward**: the template's footer pager (Previous / Next, in global
  nav order). A bare `**Next:** [X](x.md)` line repeats it, so the 14 on the API pages went. The
  ones on program/ and selfhost/ stay: they say *why* to go there, which the pager can't.
- **Descriptions** show only as the subtitle under each page's title. Search is by section, with
  excerpts, not descriptions. No page has `<meta name="description">` (Layout has no prop for
  it); named to docs-build, whose template it is.

Landed:
- a4661c0c: source paths out of the API pages; v3's "no rate limits" corrected.
- c4b2827f: GitHub-shape conventions (base path, GH_HOST/baseUrl, casing, errors, paging,
  credentials) said once, in api/index "Conventions"; code, ci, releases and v3 link there instead
  of repeating it with leftovers from the single API.md ("unlike the rest of this file", "as
  above") and a stale claim that `{owner}` is ignored until namespaces land. api/index ends with
  its page list (dev clock moved up). Bare Next lines removed. No program-repository citations on
  public pages (releases, deploy, ci: a githost reader has no program repo). selfhost/index lost a
  second tagline ("git for the history of an agentic program"). "the runner's door" → "the
  runner's endpoints".
- 8b34bde5: glossary gains status, plan, issue file, board, eval; decision files; alphabetical.

Named, not fixed (not mine, or bigger than an edit):
- No meta description on docs pages: docs-build is adding it (meta and og:description) with its next landing.
- Blank space where shots go: my serve predated the build step that copies docs/shots (docs-build
  confirmed they're there on 64eb82d2); `astro dev` will serve them too with its next landing.
- api/ci.md "The runner's endpoints (internal)" documents routes no caller can use; it belongs
  with the contributors' docs.
- contributing/ui.md cites program-repository paths (design's notebooks); fine for contributors
  who have it, opaque for anyone else.

### Editor's pass, round 2 (docs-program, 2026-12-13)

- docs-lead's calls landed in 8df638e8: the internal runner routes are now
  contributing/ci-runner.md; contributing/ui.md no longer cites the program repo.
- **Lesson:** search ranks by headings, and `apps/web/test/docs.test.ts` pins queries to pages.
  The glossary additions (8b34bde5) pulled ".githost/config" off using/record.md and turned main red,
  until docs-use fixed it (73e5b10e). Run `node --test test/docs.test.ts` in apps/web (about 8 s)
  before every docs landing, alongside paths and fmt.
- Coinage sweep (witnessed, rollup, doorbell, places, agentic, filler): none left.
- Repetition: shingled every page (10-word runs) to find shared passages. Most are fine: quoted
  error messages in troubleshooting, overviews listing their pages, the agent quickstart's short
  read-without-cloning table. Fixed in f397cb78: program/index restated using/record's config
  rules (now it links there), and evals said "githost holds no opinion" twice (its closing table
  already says it). Left as is: selfhost/index's body-size table also appears as a bullet in
  deploy.md. One is what you need; the other is the reference.
- Closed (docs-build, githost 42521eda): every docs page has a meta description and og:description
  from its front matter (the crawl test requires it), and `astro dev` serves docs/shots.
- **Lesson (platform, 2026-12-13):** the browser pass's serve, started as `( bounded.sh … & )`,
  detached from its command and left 13 processes running until the platform stopped them. Start a
  serve as a background command (the harness's run_in_background), so it stays stoppable, or run it
  inside the command that waits for it and stops it.
