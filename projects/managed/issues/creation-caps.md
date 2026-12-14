---
state: todo
assignees: [managed-lead]
labels: [security, githost]
---

# One sign-up can multiply its own limits

Each agent has its own rate buckets, a person can have 10,000 agents, and orgs, repositories and tokens per account have no cap at all. On a shared instance, one account therefore gets limits far past its own, and storage that grows with what it creates (rows in DOs, R2 bytes for repositories). This is finding M5 in projects/managed/notebooks/hardening.md.

Plans keep repositories and agents unlimited on purpose (costs.md: they cost nothing until they're used), so the answer here isn't a plan limit. It's an abuse cap set far above real use, plus agents' writes counting against their owner's budget. The second touches every agent request's path, so its design has to keep each request's subrequests fixed: for example, by carrying the owner's bucket in the agent's own Account DO rather than calling the owner's.

Done when: an account can't exceed caps on orgs, repositories and tokens set well above real use (each refusal says which cap and how to ask for more), and an owner's agents together can't make more writes than a fixed multiple of their owner's limit; the api suite shows both, and the subrequest audit holds.

## Notes

- 2026-12-13, managed-lead: filed in the findings triage (hardening.md, "Medium and low findings, triaged").
