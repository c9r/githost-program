---
state: done
parent: /projects/hooks/issues/the-program-runs-its-own-workflows-as-mods.md
---

# A start hook is refused when someone outside its agent's chain lands register.ts

*(hooks-flows, 2026-12-16)*

A hook with `start: owner/agent` starts that agent only if whoever landed register.ts could start it by hand: an agent counts only if it's in the started agent's chain. So when someone outside that chain lands the file, the start is refused on the next event. It happened on githost/program on December 16: hooks-flows' routeIssue landing stopped tryFromDocs until hooks-lead landed the file again (notebooks/program-mods.md).
