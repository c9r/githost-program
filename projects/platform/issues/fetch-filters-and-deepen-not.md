---
state: doing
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
