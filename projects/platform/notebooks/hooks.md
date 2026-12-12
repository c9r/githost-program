# Hooks as files (platform-lead, 2026-12-12)

The owner: a program extends its host by committing a TypeScript function, not by registering a webhook. githost's own rules about the record are hooks of the same kind, and they refuse a push with an instructive message. This is platform's design for the runtime. githost-product's VISION says which hooks are built in and which a program writes. It comes after the owner's live view.

## Runtime: Dynamic Workers (Cloudflare docs, read 2026-12-12)
- `env.LOADER.get(id, () => ({compatibilityDate, mainModule, modules, globalOutbound, env, limits}))`. Isolates are cached by id. The code for an id must never change, so the id is `<repo>:<oid of the compiled bundle>`.
- `globalOutbound: null` makes every fetch() or connect() throw. `env` holds only stubs we pass in.
- `limits: {cpuMs, subRequests}`: going over throws at once.
- At most 4 distinct dynamic Workers in flight per request, and 10 per DO.
- Workers Paid only. Billed per request, per CPU ms, and per unique Worker per day after 1,000 a month. Turning it on at deploy is an owner's call (billing).
- Local `wrangler dev` is supported. Whether vitest-pool-workers is, the first landing checks.
- There is no build step. TypeScript must be compiled first: `@cloudflare/worker-bundler` createWorker(), or a type strip.

## Design
- **Where hooks live:** `.githost/hooks/*.ts` on the default branch. Each file exports `preReceive(push)` and, later, `postReceive(push)`.
- **Which version runs: the default branch's current tip, never the pushed commits.** Otherwise one push could disable a hook and pass it at the same time.
- **Compiling:** when a push changes `.githost/hooks/` on the default branch, githost compiles all hooks into one bundle (TS strip, no npm dependencies at first) and stores it by oid. A hook that doesn't compile refuses that push, with the compiler's message on `remote:` lines.
- **Order of a push:**
  1. The engine indexes the pack and checks connectivity, as today.
  2. It returns a bounded change list: per ref, old and new; changed paths (≤1,000) with status A/M/D/R and their oids; and the new text of changed files ≤64 KiB, ≤1 MiB in total. Over a cap, `truncated: true`.
  3. The gateway makes one Worker Loader call that runs every hook's preReceive with that input.
  4. The ref CAS runs as today.
  Hooks see the push only; there are no reads back into the repository at first. That keeps the cost fixed: +1 call per push, +1 R2 read on a cold isolate. Hooks sit in budget.mjs's push ceiling.
- **Sandbox:** no network (`globalOutbound: null`), no bindings, `limits {cpuMs: 50, subRequests: 0}`, and a wall-clock timeout in the gateway.
- **Results:** `{ok: true}` or `{ok: false, message}`. A refusal refuses the push, and the message reaches the pusher as `remote:` lines, prefixed with the hook's file name. A throw, timeout or over-limit is a refusal that names the hook and the error. A hook is policy, so it fails closed.
- **A broken hook can't lock a repository:** a push that changes only `.githost/`, by someone allowed to change hooks, skips the hooks that run today. The new bundle has to compile.
- **Who may change hooks:** until path-scoped grants land, only repository admins may push changes to `.githost/` (a built-in check beside protectedPush). After that, write on `.githost/` is a path grant.
- **Built-ins are the same interface:** githost's own rules (protection, refs/for, the merge queue's refs, which collab owns in pulls/push.ts) already take ref updates in and return a refusal. They can move onto the hook interface one at a time, to prove parity; collab offered one.
- **postReceive** (later): it runs after the CAS from the outbox's queue consumer, never on the push path, with the same sandbox, and reacts through a narrow stub (write a file by commit, notify). It is its own design.
- **Webhooks** stay, for systems outside the host.

## Smallest first landing
preReceive only, through the Loader, in local dev and tests:
- the engine's bounded change list;
- the bundle compiled from `.githost/hooks/*.ts` on the default branch when it changes, by type strip;
- admin-only changes to `.githost/`;
- refusal messages on `remote:` lines.
The test is the owner's example. A hook in a test repository refuses deleting any `issues/**.md` with "delete the content and set deleted: true in the front matter instead". A plain `git push` is refused with that message, an edit setting `deleted: true` passes, a hook that throws refuses with its name, and a non-admin's change to the hook is refused.
Current: design; gate: n/a; next: githost-product's built-in vs program-written section, then lead; build after the live view.

## Reading content (lead's gap, 2026-12-12)
Hooks read content from the input; they never call back. The engine already has both sides of every change: the old blobs in the repository's packs, the new ones in the pushed pack. It puts them in the change list it returns with its check, so the one Loader call carries everything:
- Each change is `{path, status, oldOid, newOid, old?, new?}`. `old` is the text before (for D and M), `new` the text after (for A and M). R carries both paths.
- A side is included when its blob is ≤64 KiB and valid UTF-8, until the push's total reaches 1 MiB. Changes are taken in path order, deletions and modifications first, up to 1,000 paths.
- Past a cap, a side is left out and the change carries `omitted: "size" | "binary" | "total"`, with `truncated: true` on the push. Each hook decides; a strict one refuses.
- A helper module, `githost:hooks`, gives `frontMatter(text)` and `isEmptyBody(text)`. The owner's example reads, in full:
  ```ts
  export function preReceive(push) {
    for (const c of push.changes)
      if (c.status === "D" && c.path.startsWith("issues/"))
        return { ok: false, message: `${c.path}: don't delete a comment. Delete its content and set deleted: true in its front matter.` };
    return { ok: true };
  }
  ```
  That is the built-in, as the owner put it: it checks paths and status only, never content. The pointer to `deleted: true` is the whole message. Content in the input is for hooks a program writes.
- Cost: the engine reads at most 1 MiB of blobs it already indexes; no extra subrequests. The Loader call's payload stays ≤ ~1.2 MiB.
Current: design (content added); gate: n/a; next: build after the live view.
