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
The test is the owner's example. A hook in a test repository refuses deleting any `issues/**.md` with "delete the content and set deleted: true in the front matter instead". A plain `git push` is refused with that message, any edit passes, a hook that throws refuses with its name, and a non-admin's change to the hook is refused.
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

## Revised: one register file, mods-style (lead's call, 2026-12-12); supersedes "Design" where they differ
**Shape (lead's).** `.githost/register.ts` exports `register(on)`. `on(event, matcher?, hook)`, and every hook is `($, e, next)`: `next(e)` resolves to the result of the hooks beneath, and returning `{refuse: "message"}` answers for itself. `.catch(hook)` handles throws; by default a throw fails closed, naming the hook. Events: `push` (before the ref moves) and `pushed` (after). Matcher: `{ref?, paths?: globs, content?: true}`.

**Platform's decisions:**
1. **Registering.** register.ts comes from the default branch's tip, never from the pushed commits. When a push changes `.githost/` on the default branch, the host compiles it (type strip, no npm dependencies at first) and runs `register` once in the Loader, before that push's CAS. A compile or register error refuses that push with the message. The matchers go into Repo DO SQL; the bundle is stored by oid; the Loader id is `<repo>:<bundle oid>`. Such a push costs ≤2 Loader calls (today's hooks, if matched, plus register).
2. **Matching costs nothing when nothing matches.** The matchers ride on the policy call the push already makes to the Repo DO. The engine gets the content globs with the receive call and returns paths and status for every change, plus old and new text only for paths a `content: true` matcher covers (caps as in "Reading content"). The DO matches the change list. With no match there is no Loader call. With any match, one Loader call runs every matched hook in registration order.
3. **Built-ins can be wrapped, never bypassed.** Built-ins (keep-comments, protection, no-secrets) sit beneath the program's hooks, and the host always runs them itself, natively, whether or not a program hook matched. `next(e)` resolves to their result, computed before the Loader call and passed in. A program hook can see that result, reword its message, or add refusals of its own. It cannot turn a built-in's refusal into a pass: the host refuses whenever a built-in refused. The reason: register.ts is code an admin commits, and protection must not be silently disabled by a hook that forgets to call next. Turning a built-in off belongs in its settings, where it's visible. Host invariants (the merge queue's refs, acceptance) sit outside the chain entirely.
4. **`$` starts minimal:** `$.log` (lines on `remote:`), with no reads, no network and no bindings. Reading a file at the tip (`$.read(path)`, ≤8 reads of ≤64 KiB, each one RPC counted in the push ceiling) is a later step, when a real hook needs it.
5. **`pushed`** runs from the outbox's queue consumer after the CAS, matched the same way, and never on the push path. Its effects (`$.commit`, `$.notify`) are their own design. It isn't in the first landing.
6. **Limits:** `cpuMs: 50` per Loader call, `subRequests: 0`, `globalOutbound: null`, and a gateway wall-clock timeout. Budget: +1 Loader call on a matched push, +1 R2 read on a cold isolate. Held in budget.mjs.

**Smallest first landing:** register.ts with `push`, a paths matcher, content on match, `.catch`, and the keep-comments built-in registered beneath. The tests:
- deleting `issues/**.md` is refused with the pointer to `deleted: true`, and any edit passes;
- a push touching no matched path makes no Loader call (asserted with a counter);
- a program hook with `content: true` sees old and new text, and one without it sees none;
- a throwing hook refuses, naming itself;
- a program hook that skips next can't pass a built-in's refusal;
- a non-admin's change to `.githost/` is refused;
- a broken register.ts refuses the push that brings it.
Current: design (revised to register.ts); gate: n/a; next: build after the live view.

## Built-ins are switched by a file (lead, 2026-12-12)
- **The file:** `.githost/config` lists which built-ins are on, with their options. It changes by commit, admin-only like the rest of `.githost/`. The settings page is a view of it and an editor that commits to it.
- **New repositories:** githost commits a config with keep-comments on, so it's on by default and still visibly opt-out.
- **Which config applies:** the default branch's tip, like register.ts. A push that turns keep-comments off and deletes a comment in one go is still refused; the deletion has to come in a later push.
- **Parsing:** the host parses config when `.githost/` changes, in the same step as register, and stores the result in the Repo DO. A bad config refuses the push that brings it.
- **Protection** today is host state set through branch settings (collab's). Moving its switch into `.githost/config` is collab's piece, after the first landing. The first landing switches keep-comments only.
Current: design; gate: n/a; next: build after the live view.

## A repository with .githost/ is a program repository (owner, via lead, 2026-12-12)
- **What makes one:** a repository is a program repository when its default branch has `.githost/`. Without it, a repository is plain git hosting with no hooks, no places and no built-ins.
- **One materialization.** When a push changes `.githost/` on the default branch, the host does all of this in one step before that push's CAS, and any error refuses the push:
  - parses `config`: the places (e.g. `issues: [issues/]`) and the built-ins' switches;
  - compiles register.ts and runs it once in the Loader, collecting the matchers;
  - stores the result in the Repo DO as one row keyed by the `.githost/` tree oid.
- **Reads:** the push policy call and the views read that row, at no extra cost. The keep-comments matcher's paths come from config's places, not from a literal `issues/`.
- **plat-record's summary** reads the record's places from that row once it exists. Until then it uses defaults, and nothing else is special.
Current: design; gate: n/a; next: build after the live view.
