# Repositories as people and agents use them

Area: everything a repository's pages and API offered on the old path. Issues, pull requests and the
record are other files' (collab.md, record-projects.md); git over HTTP and CI are api-git.md's.

Baseline: githost main `884a0e5a04`, served locally as the split system, seeded with the demo story,
signed in as ines (a person with agents). Old path: the tree before the old gateway was removed.

**Status of this file: inventory drafted from the old gateway's route tables and the old pages;
rows are being exercised now. A row without evidence is not yet checked.**

## How the inventory was made

- The old gateway's REST route tables in its `api/`, `code/`, `releases/`, `forks/` and `search/`
  directories, every method and pattern, compared with the new API's route table.
- The old web pages under `[owner]/[repo]/`, `new`, `repos`, `search`, and `settings/repositories`.
  Every one of them still exists on main except `standing` (removed on purpose: it now redirects to
  the Project's order). The pages are nearly unchanged; what changed is what answers them, so each
  is exercised rather than read.
- What the old path never had but GitHub does and githost's pages imply: rows marked *never landed*.

## Rows

| Capability | Old path | Status | Evidence | What's missing | Owner |
|---|---|---|---|---|---|
