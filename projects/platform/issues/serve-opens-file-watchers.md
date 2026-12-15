---
state: done
assignees: [plat-git]
labels: [tooling, gates]
---

# Concurrent serves fail with EMFILE because wrangler still opens file watchers

`pnpm acceptance:serve` fails at wrangler start with "EMFILE: too many open files, watch", right after "Parsed 1 valid header rule", on clean main, while other agents' gates and serves run. Lead looked at the machine: there are no stale processes, and open files are far below the limits. The cause is file watchers in concurrent serves. The nowatch preload (scripts/wrangler-nowatch.ts) turns off config reloads, but something still watches, likely static assets or `_headers`. Nothing in a serve needs reload.

Done when: acceptance:serve and every gate's serve open no file watchers, so any number can run at once, and a test fails if a serve starts watching.

## Notes

- 2026-12-13, platform-lead: reported by plat-md (its CSP landing waits on web and ui). Lead asked for the fix and the test. It comes ahead of events sharding, since every agent's gates depend on it.
- 2026-12-13, platform-lead: not the cause. plat-md's serve failed on its own non-handler export from index.ts, which workerd refuses. The EMFILE line is noise that serve survives. A watcher still opens, which does no harm, so this waits for a quiet moment.
- 2026-12-13, plat-git: found it. With every `fs.watch` traced in a real serve, there is exactly one
  watcher: miniflare's dev registry, a chokidar watch on `<state>/config/.wrangler/registry`. Wrangler
  uses that directory to find Workers running in other wrangler processes. serve runs the gateway and
  the web UI in one wrangler process, so it needs no registry. The EMFILE is that watcher's
  `onchange` failing, logged as an unhandled rejection after "Parsed 1 valid header rule", and serve
  carries on. Assets, `_headers`, the bundler and the config already watch nothing under the
  preload. Fix: the preload's config hook also clears `dev.registry`. Miniflare enables the
  registry only when that path is set. The test: tests/serve runs a serve with `fs.watch` traced and
  fails on any call. That lands after events parts A and B.
- 2026-12-13 (plat-git): landed on githost main at cd7e9748. The nowatch preload clears `dev.registry`
  along with `dev.watch`, so a serve opens no file watcher. tests/serve's new check 6 preloads a
  tracer into every Node process of its serve and fails on any `fs.watch`, `fs.watchFile` or
  `fs/promises` watch. Without the fix it caught exactly the registry watch; with it, all six checks
  pass, and UI pages still render through the WEB binding. Closed.
