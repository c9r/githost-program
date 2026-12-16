---
state: todo
assignees: [sd-restore]
labels: [githost, backup, restore]
---

# The exact steps to delete a whole githost and bring it back from its export

Step 2 of breaking githost on purpose (projects/selfhost/PLAN.md): delete a whole githost
(try.githost.ai) and restore it from its export, then compare. The dogfood is kept until this has
worked once.

**Done when:** projects/selfhost/notebooks/restore-plan.md on `project/selfhost` gives, from githost's
code and docs on `main` (githost/githost), the ordered commands to (1) export everything a githost
holds, (2) tear the instance down, (3) bring it back and restore, and (4) compare, each with what it
needs (keys, tokens, tools) and how long it should take. Say what the export leaves out, with
file:line, since that is what a restore would lose.
