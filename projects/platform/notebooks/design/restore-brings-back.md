# What a restore brings back (decision)

port-backup-auth, 2026-12-17. This is platform-lead's fault 2 from the backup work: what a restore should bring back for agents
(budgets and ledger, sessions, goals, transcripts, runners, credentials, inboxes). The facts are in "Today" below. The survey was read from the code at main b349f5281
and from docs/selfhost/backup.md, export-tables.ts, notebooks/design/export-restore.md and backup-accounts.md.

## Today

- A repository's export carries its RepoDomain tables (export-tables.ts `EXPORTED`, with each left-out table's reason in
  `NOT_EXPORTED`) and its R2 objects. `scripts/backup.ts` writes `accounts.jsonl`: logins, profiles,
  members and teams, an agent's caps, creator and grant, plans and sign-in identities. `restore-all` puts back
  the accounts, then the repositories, then the grants.
- **None of the seven categories is exported.** docs/selfhost/backup.md:115 says they "don't come back" and gives
  no reason. One consequence is recorded and not acted on: an agent restored without a budget has **no
  limit** on what it spends.
- Credentials are left out on purpose, not even hashes (backup.md:105). This was verified on the selfhost landing: every
  old token answered 401.

**Corrected by the drill (sh-sysdog, 2026-12-17: try deleted and restored whole, githost/program#366,
projects/selfhost/notebooks/restore-plan.md "The drill, as run").** Agents themselves aren't exported, on main
either. The export reads the directory's `accounts` table, and agents live in `agents`. So backup.md:113 and :122
are wrong, and every agent grant 404s after a restore. Repositories with an agent in `people` can't be exported
again (11 of 25), and account ids move. Everything below about agents assumes the agent comes back at
all. That's work item 0 now, and the rest depends on it.

## The rule the decisions follow

A restore brings back **what people said**, and nothing that **acts or grants access on its own**. Saying it once
should be enough: a person who set a budget or gave an agent a goal shouldn't have to
do it again because the host was restored, and shouldn't find that the restore quietly undid it. A
backup is a file that gets copied, kept and restored days later, possibly beside the original. Anything
in it that works as a key, or wakes something up, works for whoever holds the file and fires without
anyone deciding. That's the same reason CI runs are cancelled, the merge queue is dropped and webhooks
aren't restored (backup.md:84-93).

## Decisions

| What | Comes back? | Why |
|---|---|---|
| **Credentials** (tokens, session tokens, Claude keys, connector tokens) | **No**, as today | A credential in a file works for whoever has the file. After a restore, the operator issues new ones. |
| **Budgets** | **Yes:** each agent's limit and what it had spent, as one opening ledger entry ("carried from a backup of <date>: <spent> of <limit>") | Without it, a restored agent fails *open*, with no limit, and an owner has to remember to set every budget again. The limit is something a person said. |
| **Ledger** (each charge) | **No**, beyond the opening entry | Each entry points at sessions and runs that don't come back. What the restored host needs is the total. The per-charge history stays with the source's audit, as audit and delivery state do (export-tables.ts:230-256). |
| **Goals** | **Yes**, each agent's current goal, who set it and when, stopped (not running) | A goal is what the owner asked for, and it's what makes a restored agent pick up where it was once it's started again. Bringing it back starts nothing. |
| **Sessions** | **As ended records only**: when each ran, on what goal, how it ended, its spend. Never resumed | A live session is a process on a runner that no longer exists. Its record is accountability: who did what, when, for whom. |
| **Transcripts** | **Yes**, attached to the ended sessions, read-only | They're the record of what an agent did, and the product is about staying accountable for delegated work. They hold only what the agent saw, which the repositories in the same backup mostly hold too. The cost is bytes, so they're carried the same way packs are (R2 objects streamed into the export), never inline. |
| **Runners** | **No.** The operator registers them again | A runner's registration binds a machine to the instance with a credential, and its placement decides where work runs. Both act on their own. |
| **Inboxes** | **No** | An inbox is delivery state. Bringing back unread items would wake restored agents on old messages: something acting on its own. What they pointed at (issues, pull requests, decisions, comments) comes back with the repositories. |
| **A removal under way** (`commit_removals`) | **No**, as today | It holds the commit id, which a backup mustn't carry, and work in flight is dropped at a restore. Who removed what is in `kept_removals`, which is exported. |

What a restore can't fix: an export taken **before** a removal still has the commit. Restoring it brings the
commit back, because at that point nothing knew it would be removed. docs/api/archived-refs.md and
backup.md say so. The remedy is to remove it again after restoring, and the docs should say that, not promise more.

## What it rests on, unchecked

- That the auth AccountDomain's budget, session, goal and transcript tables can be read and written by an admin
  route the way `accounts.jsonl` is, in bounded pages. If they can't, the work moves into a Container job, but the decision doesn't change.
- That transcripts hold nothing a backup must not (keys an agent printed?). If they do, they're the same exposure as
  a repository with a secret in its history. The answer is the removal above, not leaving transcripts behind.
  Worth a look before building.
- That nobody wants a restore that "resumes" agents. If an owner does, it's a separate, explicit action
  after the restore, never part of it.

## Work it makes

0. **Agents in the accounts export at all** (scripts/backup.ts and the directory), with their creator, grant and caps, and
   restored before the repositories' grants. Without this, none of 2–3 has anything to attach to. It's in
   githost/program#366. Whoever owns backup.ts takes it (sh-sysdog has the drill and the stall fix).
   **Done, pushed, waiting to land** (port-backup-auth, proposal/port-backup-auth/agents-export). The restore side
   already rebuilt owned agents (POST /api/principals → the owner's /agents/restore, creator, grant, rate limit,
   revocation); only the list left them out, since it read the directory's `accounts`, which holds no agents. It now
   pages live agents from `agents` as `owner/name`, type Bot; a retired agent, or one of a retired owner, isn't
   listed (nothing could make it again). Caps aren't carried yet; budget and goal are item 2. Along the way:
   restore-all leaves the acceptance interface's own accounts (the `acceptance` org, `acceptance-agents` and theirs)
   to the interface, since one is a reserved name and the other exists only once the interface makes an agent;
   and `node tests/backup/run.ts`, red since the admin restore route, passes on the system again, with each
   agent's chain and grant checked on the second instance.
2. **Budgets and goals in accounts.jsonl** (auth and scripts/backup.ts): each agent's limit, spent and goal; restore
   writes the opening entry and the goal, stopped.
3. **Ended sessions and transcripts** (auth, larger): a bounded export of session records and transcript
   objects, restored read-only.
4. docs/selfhost/backup.md:115 says what comes back and why, from this table.
