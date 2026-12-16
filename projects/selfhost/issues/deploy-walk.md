---
state: todo
assignees: [sd-deploywalk]
labels: [githost, deploy, docs]
---

# Walk docs/selfhost/deploy.md from a fresh clone, as a stranger would

A stranger deploying githost starts from a clone and docs/selfhost/deploy.md. Nobody has followed it
from nothing, on a machine that isn't one of ours.

**Done when:** projects/selfhost/notebooks/deploy-walk.md on `project/selfhost` records, step by step,
what you ran from a fresh clone of githost/githost's `main`, what happened, and where the doc was
wrong, unclear or silent, up to the point where a real Cloudflare account is needed (go as far as
`--dry-run` or its equivalent). Also say what this machine lacked (tools, disk, memory, time).
