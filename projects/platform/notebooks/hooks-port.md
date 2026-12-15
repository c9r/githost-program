# Porting push hooks into Repo (G-git-45/46, rev-authority's A-473)

*plat-actors, 2026-12-15. The plan came first; what landed is below it. This is where a session picking the port up starts.*

## Landed (2026-12-15)

- **hooks-1** (on githost main): registration, judging on push, `-o githost.hooks=skip`, merges (A-473) and the Repo's own writes through `judgeWrite`/`commitWrite` (pushhooks-write.ts), and GET /repos/:o/:r/push-hooks (REST, main's body and Link paging). G-45, G-46, G-408, G-427 and G-428 are same; G-477 is different; G-495 and G-496 are declined. plat-git wired refs delete/restore (G-414, G-425) on top of it, and rev-git commitFiles and forks-upstream.
- **hooks-lead** (on main as 0f9de3988): `pushed` reactions.
  - `RefsOps.apply` queues `pushhooks/pushed` (cost 7) when a pushed hook matches the moved ref.
  - The receiver calls the engine (only if a hook reads paths), then the leaf's /pushed, then checkPushed.
  - One transaction applies everything, each hook at most once per update (`push_hook_pushed`). Notices go to the Inbox outbox, to readers only and never to the pusher. Comments are written as the pusher, ending with a line naming the hook.
  - An engine failure retries up to 11 times, backing off to at most 30 min.
  - The push that registers a hook doesn't trigger it, because registration happens after the refs move.
- **hooks-4** (proposed at 8a9ba770b): issue-file comments.
  - Each is its own message, `pushhooks/comment-file`, with cost 11. RepoDomain's alarm budget is 12, so a commit can't share the reaction's message.
  - It is queued in the transaction that takes the hook, and commits through RecordWrites.comment as the pusher, using canFor.
  - A refusal marks the run (`failRun`). At most 3 per push.
  - `Refs.Write.hook` marks the commit, so no `pushed` hook reacts to it.
- **Departs from main, on purpose (the lead agreed):** main comments as `register.ts[hook]`, a name no account can have. Here the comment is written as the pusher, and the footer names the hook.

## The plan, as written before the port

- **The hooks leaf is built:** `apps/hooks`, merged at 198606c4. design/hooks-runtime.md has the routes, and `@githost/hooks/client` has `register`, `judge` and `react`.
- **What the system lacks is Repo's side.** Main's is `apps/gateway/src/pushhooks/` at d9bd88c9f, about 1,600 lines without the sandbox:
  - `store.ts`: the registration row and runs;
  - `push.ts`: the matchers, `register`, `judge`, `keep-comments`;
  - `check.ts`: checks every sandbox answer;
  - `write.ts`: `judgeWrite`, which judges merges and server-side commits;
  - `pushed.ts` and `consumer.ts`: the reactions;
  - `types.ts`.
- **What the system has today:**
  - the engine reports `hooks.githost` on every push that moves the default branch and changes `.githost/`, including `register.source`, whether or not hooks run;
  - `ReceiveHead.hooks` (the matcher spec) is always sent as null;
  - the hooks rule on who may change `register.ts` landed in push-parity-1 (git-push-checks.ts, path-gate.ts `hooksAllowed`).

## Three proposals

1. **Registration.** Read main's `register()` and `writePushHooks` first.
   - On a push whose engine answer carries `hooks.githost.register`, RepoService calls the leaf's `/register` with the stripped source (1 subrequest), between the engine's answer and commit.
   - The commit step stores the registration in the same transaction as the default branch's update, and only if that update applies (main's `applied(ref)`).
   - Repo needs a table of its own: a new aspect migration in apps/repo, not the gateway.
   - Also: `.githost/` removed deletes the registration, and `builtins:` in `.githost/config` registers the builtins.
2. **Judging.**
   - Start sends `ReceiveHead.hooks`, the registration's matchers (main's `specHeader`).
   - After the engine answers, RepoService calls `/push` with the engine's `hooks.refs` (1 subrequest), and check.ts's port validates the answer.
   - Commit refuses the refs a hook refuses, following each hook's failure mode.
   - Main's rules: a broken stored registration refuses every judged update, unless it's an admin's `.githost/`-only push (the way out) or `-o githost.hooks=skip` from an admin (G-git-46).
   - MergePath and server-side commits judge the same way (main's `judgeWrite`). That closes A-473.
3. **Reactions.** `/pushed` after the refs move, through the actor queue (main's consumer), and the runs recorded (`PUSH_HOOK_RUNS_MAX`).

## Bounds

Each push adds at most 2 subrequests: register or judge before commit, react after. A push that changes `.githost/` and is also judged needs both register and judge; main judged by the stored registration, then registered the new one. Each is one call to the leaf, whatever the number of hooks.

## Bounds to carry from the start (platform-lead, 2026-12-15)

From main's 32 s deletion push:
- Main's hooks diff (pushhooks.rs `changes`) kept walking unmatched deletions past its 1,000-path cap. The port's judging, proposal (2), stops at the cap however the paths change.
- A `content: true` hook never reads a deletion's content.

plat-mainfix is fixing both on main. Read that fix before writing (2).
