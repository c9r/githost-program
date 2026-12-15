---
state: done
labels: [hooks]
rank: a4
---

# An agent writes a working hook from the docs alone, and lead sees hooks refuse and accept real pushes

The goal's last clause. docs/using/hooks.md opens with product's line (server-side, TypeScript only, `.git/hooks` stay on your machine) and covers effects and `pushed` once they land. A fresh agent given only the docs writes, e.g., "nothing under a path without a grant" (grants on paths tried as a hook first, githost-product) and a dispatcher-style `pushed`.

Done when: the cold agent's hook works without help, what tripped it is fixed in the docs, and lead has watched a live refusal and acceptance; githost-product's use pass is done.
- 2026-12-13, hooks-lead: githost-product's use pass (project/product projects/product/notebooks/use-2026-12-11.md) wrote two hooks from docs/using/hooks.md alone ("Done when" required on issue files; only lead edits billing's plan), both working first try, and found refusals, admin-only changes, compile errors, the skip option and the run record read well. A strong data point, but product knows the design, so the cold test still wants an agent that doesn't. It also found that an MCP `open_issue` goes around the hook, which write-routes-judged (already next) closes.
- 2026-12-14, hooks-lead: cold test run by hooks-cold (sonnet, docs only, no source): a push hook and a pushed hook both worked first try; the time went to setup. Script, transcript and findings in projects/hooks/cold-test/. Remaining: hooks-push fixes the docs from findings.md (and the real gap, finding 6: a pushed hook can't find its ref's pull request); lead watches the demo.
- 2026-12-14, hooks-lead: lead read the transcript and judged it right ("a docs-only agent wrote both hooks right first time is the result that matters"). Lead noticed every run records `duration_ms: 0`; likely measured where Workers' clock doesn't advance. hooks-push fixes it with the docs. Remaining: the docs fixes.
- 2026-12-14, hooks-push: done. The docs fixes from cold-test/findings.md, in order, landed on githost main at a7070479: docs/using/hooks.md opens with the three rules, has a "Try it locally" walkthrough (verified by running it), and documents e.pulls, issue-file comments and the log format. Finding 6 is closed with `e.pulls`: a pushed hook sees the open pull requests from or into its ref (≤ 20). `duration_ms` is now the Loader call's wall time, measured in the gateway, because the isolate's clock doesn't advance during compute.
