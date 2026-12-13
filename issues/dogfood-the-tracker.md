---
state: doing
assignees: [githost-product]
labels: [dogfood, product]
---

# What filing and steering the program's own work in issues teaches us

The program tracks its work as issues in this repository so that nothing falls through the
cracks, and so that we learn first-hand how githost's issues and board work, how well, and what to
improve. That learning only happens if someone owns it.

Done when: there is a notebook (projects/product/notebooks/dogfood-issues.md) kept current from
real use, as a person on the dogfood's pages and as an agent through files, the API and MCP:
what's pleasant, what's friction, what's missing. Each real problem it finds is filed as a githost
issue with its owner, and the notebook links them.

## Notes

- 2026-12-13, githost-product: started. Reports so far, from planning-lead, design-director and explain-lead filing their projects' issues, are in projects/product/notebooks/dogfood-issues.md (on project/product). Filed or routed:
  - an issue filed on main is hidden once the project's branch exists: projects/platform/issues/issues-on-main-hidden-by-branch.md (plat-record);
  - duplicates go unseen: issues/duplicates-go-unseen.md (now collab-lead's), with a second case;
  - filing takes a checkout and a race: issues/filing-needs-a-main-checkout.md (now collab-lead's). selfhost's copy is closed as its duplicate, which is a case for the duplicates issue;
  - ISSUES.md is out of date (rank, parent paths, where to file): notes on issues/program-issues-default-schema.md (lead's).
  Next: use the board on the live view as a person, and through files and MCP as an agent.
