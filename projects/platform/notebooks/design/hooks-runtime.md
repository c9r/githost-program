# The hooks runtime: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today.*

A repository's push hooks are its own code (`.githost/hooks/*.ts`), run in a sandbox to judge a
push before refs move (`push`) and to react after (`pushed`). Built-in hooks (keep-comments and the
others) are ours and run in-process.

## Which Worker defines it, and why

**repo**, because the Repo Domain decides a push and is the hooks' only caller. repo binds the
Worker Loader (`HookLoader`, `bindings.workerLoader()`). The loaded Worker is the runtime: our
`runtime.ts` (RUNTIME_VERSION) plus the repository's compiled hooks. It's built and cached by the
Loader under `(repo, hooks blob ids, RUNTIME_VERSION)`.

Nothing else binds a Loader. git and api reach hooks only through Repo's push path.

## Isolation

The loaded Worker gets `env: {}` and `globalOutbound: null`: no bindings, no network, no secrets.
Its inputs come in the request body, and its only output is the response. Per-load limits are
`cpuMs: 50`, and a request carries the push's changes, bounded by what the push itself is.

## Routes (on the loaded runtime's fetch, JSON in and out)

They replace the three RPC methods (register, push, pushed) in today's pushhooks/push.ts. HTTP is
used for the same reason as between our Workers: an old runtime cached under an old
RUNTIME_VERSION and a new caller have to agree on shapes, and JSON with tolerant readers does that
where RPC's structured clone hides it.

| Route | Purpose | Accepts | Bound |
|---|---|---|---|
| `POST /register` | load and describe the hooks a commit declares (names, triggers, errors) | only the Loader's caller: there is no other path to it | 0 |
| `POST /push` | judge a push's ref changes; returns per-hook verdicts, lines, refusals | same | 0 |
| `POST /pushed` | react after refs move; returns per-hook reactions | same | 0 |

There are no claims: the loaded Worker is reachable only through the stub repo holds, and it has
nothing to protect. Its subrequest bound is 0 by construction (`globalOutbound: null`). On repo's
side, one push costs one Loader call for `push` and one for `pushed` (2 subrequests), whatever the
number of hooks.

## Typed client (`hooks-client.ts` in repo)

`register(loader, repo, commit)`, `judge(loader, repo, changes)` and `react(loader, repo, moved)`.
Each gets the stub with `loader.get(key, load)`, POSTs JSON and parses a named response type. On a
non-2xx response, or a runtime throw, the hook is recorded as `errored` with the message, and the
push decides by the hook's declared failure mode. Caller: Repo's push aspect only.

## The instance's switch

`hooks` in the instance's githost.config.jsonc, on by default (lead's decision: hooks are part of
githost). With hooks off, repo has no `HookLoader`, and:
- registering a hook is refused with the reason (`HOOKS_OFF`, and how to turn them on);
- registered hooks are recorded as `skipped` with that reason and the push goes on;
- built-ins still judge.

The binding parity check builds the config with hooks off and asserts HookLoader absent. This is
landed on the gateway as of today.

## Queue and storage

No messages of its own. Hook runs are recorded by Repo's push aspect, in its own tables (the
runs, verdicts and reactions). The Loader's cache is Cloudflare's, keyed as above, and holds no
state of ours.

## Secrets its own code reads

None. The runtime has `env: {}`, and repo's push path reads none for hooks.

## What moves, and what's dropped

- **Moves:** `pushhooks/push.ts`, `pushed.ts` and `runtime.ts` move into repo's push aspect and
  the runtime module. HOOKS_OFF, the skip-with-reason path, and the parity case carry over as they
  are.
- **Dropped:** the three RPC methods (`WorkerEntrypoint` methods on the loaded Worker), replaced by
  the routes above, with RUNTIME_VERSION kept in the cache key.

## Open questions

None that need the lead. When the routes land is the split's call: they're built with the Worker
split, not before (platform-lead).
