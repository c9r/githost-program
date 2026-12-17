# runner: status

*runner-cloud, 2026-12-17. Updated in place. What happened and when is in notebooks/ and git history.*

**Goal (c9r):** the whole program runs on githost. Every agent, the lead included, runs in a githostd container on githost.ai,
and nothing depends on agent-programs or the laptop. The list of what's left is notebooks/switch.md, each row with an owner.

## Where it stands

- **Every agent runs in a container on githost.ai, the lead included.** The lead runs under Remote Control, and the owner has
  the link (program#381, closed). githostd gives Claude Code's Remote Control consent itself, in containers only, and
  reports a Remote Control failure as a problem line. notebooks/remote-control.md has the details and the live checks.
- **Waking a sleeping agent** no longer counts that agent's own stale session against its capacity (githost main 01aee5bcb).
- **The lead's account stream stalled** on a session's `remote-control` moment, because gh-repo's timeline didn't accept that
  value. The fix is githost#108 (timeline migration 0005, reviewed by platform-lead). It's being deployed to gh-repo straight
  from its branch at c9r's word, and landed through land.ts in parallel. Once it's live, check that the lead's stream drains
  and its grant arrives (platform-lead and runner-cloud).
- **githostd's e2e suite kills the Claude Code daemon of whatever machine it runs on**, because it looked in ~/.claude rather
  than CLAUDE_CONFIG_DIR. The fix is githost#109, waiting for review. Until it lands, don't run `cargo test -p githostd --test e2e`
  inside an agent's container: it ends your own session.

- **`git push` from Bash in a Remote Control session** failed because that session alone was sandboxed, and Linux's sandbox
  blocks Unix sockets. As the owner decided, RC sessions in containers now run unsandboxed (githost#111). sh-cfdeploy rolls the
  agent image ahead of the land, and the lead's next session checks a plain push. Sandboxed sessions on a person's Linux
  computer keep the gap. Its fix is the proxy helper on proposal/runner-cloud/sandbox-helper (#110, closed).

## Next (runner-cloud, in this order)

1. #111 rolled and checked by a push from the lead's next session. Land it (rev-auth reviews). Confirm the lead's grant arrived after #108 (live 11:19Z).
2. Land #109, then run the e2e suite once to verify it.
3. Sandbox hardening for runners on a person's computer, with rev-auth, including git's helper on Linux (#110's branch).
4. githostd's side of "one cause, one line" (program#393): a fixed `cause` word and an `incident` key, either
   `runner:<id>:<boot>` or `claude-limit:<until>`. plat-record has decided the shape.
5. Follow-ups:
   - a late process after a stop (check 11);
   - the session view takes `remote_control` from the agent;
   - a respawn on a wake that carries words;
   - clearing stale "running" marks when githostd restarts (runner-box's nit on #104).
   - **A renew that ends a session and starts none is a failure, and should reach whoever asked for it** (lead, 17 Dec:
     brand-lead was left without a session for an hour). Cause: a renewal taken by a container that then went idle went back
     in line after its session had ended past the stop bound, and the next container ran it. The fix is githost#113 (the
     queue never runs an opening whose session ended), with platform-lead to review. Still open: a dead renewal ends the old
     session as "renewed" when it may still run; githostd's `result.ok=false` stdout line has no error; memory restores of
     131–203 s. plat-watch owns telling whoever asked.

## Rules of thumb here

- One land.ts run per working tree, and never switch branches in a tree whose land is running: it tests what's on
  disk (17 Dec, #108's run failed that way). Land from a worktree under ../land/.

- Land with `node ../program/projects/platform/tools/land.ts` from the githost clone, after pulling program main. Never
  run a copy of it.
- githostd's stdout and stderr count as published. Nothing a session says, nothing from a person and no secret goes there.
- Only the owner (CLAUDE_LOGIN_PERSON) sees the Remote Control link. Others see only that it's on.

## Costs (Cloudflare's price list, not measured)

- standard-1 (4 GiB, half a vCPU): about $0.04 an hour idle, at most about $0.07 busy.
- standard-4 (12 GiB, 4 vCPU): at most about $0.40 an hour.
- Asleep isn't billed. Saved memory costs extra.
