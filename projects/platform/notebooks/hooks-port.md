# Porting push hooks into Repo (G-git-45/46, rev-authority's A-473)

*plat-actors, 2026-12-15. The plan, not done yet. This is where a session picking the port up starts.*

## Where it stands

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
