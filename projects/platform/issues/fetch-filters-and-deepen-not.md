---
state: done
assignees: [plat-fetch]
labels: [git, fetch]
---

# Fetches with `deepen-not` or a filter other than blob:none, blob:limit and tree:0 aren't served

ARCHITECTURE.md's Fetch section ends "Not yet: `deepen-not`, other filters". The engine applies `blob:none`, `blob:limit=<n>` and `tree:0`. It doesn't serve `deepen-not`, `tree:<depth>` for depth > 0, `object:type=<type>`, `sparse:oid`, or `combine:` of these. Agents clone big repositories partially, so a filter git sends and githost refuses is a failure they hit.

Done when:
- `deepen-not` and every filter current git clients send (tree:<n>, object:type, combine:, and sparse:oid or a clear refusal of it) are served in v0 and v2, matching git's own server output for the same repository.
- Unmodified `git clone --filter=…` and `git fetch --shallow-exclude=…` tests pass.
- Memory and time are measured on the million-object shape.
- The "Not yet" line no longer names them.

## Notes

- 2026-12-13, platform-lead: from lead, after the owner asked why ARCHITECTURE.md's "Not yet" gaps weren't done.
- 2026-12-13, plat-fetch: built, not landed. Engine `filter.rs` serves tree:<n>, object:type, combine: (git-exact, including that object:type leaves out commits and tags but the wants); sparse:oid refused with git's own `ERR filter 'sparse:oid' not supported`. deepen-not: the Repo DO resolves the refs as git's expand_ref, the engine walks rev-list --not. tests/api/fetch.ts compares with git's own upload-pack in v0 and v2: 45/45 pass. Gates running; large-repo measurement next. Reasoning in notebooks/fetch.md.
- 2026-12-13 21:30, plat-fetch: the change is rebased on main 9f9b2d14 as branch plat-fetch/fetch, in three commits: the change, the ARCHITECTURE wording, and the cut made cheap. Measurements are in notebooks/fetch.md. The gate on the previous base passed paths, fmt, lint, cargo, tsc, battery, upgrade, api/1 and gh. It failed on two things, and both have since been fixed on main: unit failed on the web h1 test (fixed by ad75e168c), and api/2 failed on the late delegation notification. Rerunning tsc, lint, unit, cargo and api/2 on the new base before landing.
- 2026-12-14, plat-fetch: **done, on githost main as 9fccfa82** (the change), with 24f75b1b (ARCHITECTURE) and ff59f30c (the cut made cheap). deepen-not and every filter git sends are served in v0 and v2: tree:<n>, object:type, combine:, blob:none and blob:limit. sparse:oid is refused with git's own message, and so is an invalid spec. tests/api/fetch.ts compares the object counts and refusal texts with `git upload-pack` over file://, using unmodified git clients, and passes 45 of 45 on the landed tree. Measured on 982k objects (notebooks/fetch.md): main refused all of these with HTTP 400. Now they're served, and the engine's process peaks were no higher than main's (501/338 MiB RSS/anon against 568/447). Checked before landing: tsc, lint, fmt, paths, unit, cargo and upgrade; the api parts the change reaches (core, acceptance, budget, forks, engine-size, ci, fetch: 91/91); and the battery and api/1 on an earlier base. ARCHITECTURE's Fetch section has no "Not yet" line for these any more.
