# The hooks runtime: the target

*plat-md, 2026-12-14, revised for system-design.md's hooks leaf (platform-lead, 75efe41f). The
target, not today.*

A repository's push hooks are its own code (`.githost/hooks/*.ts`, registered by
`.githost/register.ts`), run in a sandbox: to judge a push before refs move (`push`), and to react
afterwards (`pushed`). Built-in hooks (keep-comments and the others) are ours and run in Repo.

## Which Worker, and why

**hooks**, a leaf Worker that holds nothing: no secret, no storage, no binding but the Worker
Loader (`HookLoader`). Hook code loaded beside it has no key or data within reach, and it can't
call out (`globalOutbound: null`). repo binds it (`HooksService`, repo → hooks) and calls it for
every ref update. Nothing else binds it. config/workers.ts has it as a leaf, and
`pnpm check:workers` asserts that.

The loaded Worker is our `runtime.ts` (RUNTIME_VERSION) plus the repository's compiled hooks,
built and cached by the Loader under `(repo, hooks blob ids, RUNTIME_VERSION)`. Its own env is
`{}`, and its limits are `cpuMs: 50`.

## Routes

These are on the hooks Worker's fetch, JSON in and out. They replace the three RPC methods
(register, push, pushed) of today's pushhooks/push.ts. HTTP lets an old runtime, cached under an
old RUNTIME_VERSION, and a new caller meet on tolerant JSON, where RPC's structured clone hides
the break.

| Route | Purpose | Accepts | Bound |
|---|---|---|---|
| `POST /register` | load a commit's hooks and describe them (names, triggers, errors) | repo's binding (no claim; see below) | 1 (the Loader) |
| `POST /push` | judge a push's ref changes: per-hook verdicts, lines, refusals | repo's binding | 1 |
| `POST /pushed` | react after refs move: per-hook reactions | repo's binding | 1 |

**No claims (a departure; platform-lead agreed, 2026-12-14).** The hooks Worker has no public route, holds
nothing, and is reachable only through repo's binding, the same reasoning plat-d1 gave for
queues. A repo service claim per call would cost a verify per ref update and protect nothing.

**Built (merged into project/platform, 198606c4).** Every route answers 200 with `{ ran: true, result, ms }` or
`{ ran: false, why: "off" | "timeout" | "threw", message, ms }`, and 400 for a body that isn't a
bundle. The loaded runtime speaks JSON over fetch too (its main module is a fetch handler with
the same three routes), not RPC. RUNTIME_VERSION fingerprints the whole main module.

Each body carries the repository, the hooks' sources by blob id, and the changes. The Loader is
given the sources and makes no call back. One push costs repo two subrequests (push, then
pushed), however many hooks it has.

## Typed client (`@githost/hooks/client`)

`register`, `judge` and `react`, in `@githost/hooks/client`, which repo imports. Each POSTs JSON
to `HooksService` and parses a named response type. A non-2xx response, or a runtime throw reported in the body, marks
the hook `errored` with the message, and the push decides by the hook's declared failure mode.
Its caller is Repo's push aspect.

## The instance's switch

`hooks` in the instance's githost.config.jsonc, on by default. With it off, the hooks Worker is
deployed without `HookLoader`, and its routes answer what the gateway does today:
- `/register` refuses, with `HOOKS_OFF` and how to turn hooks on;
- `/push` and `/pushed` mark every registered hook `skipped` with that reason, and the push goes
  on.

Built-ins still judge, in Repo. `pnpm check:workers` asserts HookLoader present exactly when
hooks are on.

## Queue, storage, secrets

The hooks Worker has none of these. Hook runs are recorded by Repo's push aspect, in its own
tables. The Loader's cache is Cloudflare's.

## What moves, and what's dropped

- **Moves:** `pushhooks/runtime.ts` and the Loader calls in `push.ts` and `pushed.ts` move into
  apps/hooks. Registration's bookkeeping and the verdicts' effects stay in Repo. HOOKS_OFF, the
  skip-with-reason path and its test carry over.
- **Dropped:** the RPC methods on the loaded Worker, and HookLoader in the Worker that holds the
  data (the gateway today; git in the first draft of the target).
