---
state: todo
assignees: []
labels: [tooling, gates]
---

# Concurrent serves fail with EMFILE because wrangler still opens file watchers

`pnpm acceptance:serve` fails at wrangler start with "EMFILE: too many open files, watch", right after "Parsed 1 valid header rule", on clean main, while other agents' gates and serves run. Lead looked at the machine: there are no stale processes, and open files are far below the limits. The cause is file watchers in concurrent serves. The nowatch preload (scripts/wrangler-nowatch.ts) turns off config reloads, but something still watches, likely static assets or `_headers`. Nothing in a serve needs reload.

Done when: acceptance:serve and every gate's serve open no file watchers, so any number can run at once, and a test fails if a serve starts watching.

## Notes

- 2026-12-13, platform-lead: reported by plat-md (its CSP landing waits on web and ui). Lead asked for the fix and the test. It comes ahead of events sharding, since every agent's gates depend on it.
- 2026-12-13, platform-lead: not the cause. plat-md's serve failed on its own non-handler export from index.ts, which workerd refuses. The EMFILE line is noise that serve survives. A watcher still opens, which does no harm, so this waits for a quiet moment.
