---
state: todo
---
# A gate skipped is seen: an admin's bypass says so where the merge is read, and the audit log can be read

From prod-gate on githost.ai (gate-scratch), via product-head: with bypass_actors = admin, an admin merged a pull request past a failing required check, and nothing a person reads says so. The merge's answer, /activity, the events and the timeline all show a plain merge. audit-bypass.ts writes a `bypass` entry, but nothing reads the audit log: there's no REST route and no page. githost exists so people stay accountable for work they delegate, and someone who comes back has to be able to see that their gate was skipped, and by whom.

Holds when: a merge past a failing required check says so in its answer and on the pull request's timeline ("merged past failing check `test` by X, bypassing rule Y", in GitHub's shapes where GitHub has them); the audit log can be read by those it's for, through REST and on a page; and each is covered by a test. This is also condition 5 for gating githost/githost on its own merge queue (projects/platform/STATUS.md).

Supervisor: platform-lead.
