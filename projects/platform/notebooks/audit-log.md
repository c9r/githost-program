# The audit log: its shape

plat-mainfix, 2026-12-15. What it must answer is product-head's (`projects/product/issues/who-gave-access.md`). This is how it's
built. The module and the Tenant's entries (roles, members, teams, the base role, invitations) are on `proposal/plat-mainfix/57`, not yet on
main. Everything else here isn't built. Tell me if something can't be said in an entry.

## In short

- **A log in each object that holds access,** written in the same transaction as the change. One shared format and one shared module,
  `@githost/lib/audit`.
- **Entries hold ids, never names.** Names sit in a table beside the log and can be removed without touching an entry.
- **Nothing edits or deletes an entry.** The table's own triggers refuse it.
- **An object that can be purged also sends its entries to the owner's Tenant,** and its purge waits until they've arrived.

## An entry

JSON text, stored once and never rewritten. Every key is always there; `null` means none.

```json
{
  "v": 1,
  "act": "5f0c…",
  "at": 1797350400000,
  "by": { "kind": "agent", "id": 4183, "owner": 12, "chain": [12, 4100] },
  "admin": false,
  "through": { "kind": "token", "id": "tok_…", "session": null },
  "from": null,
  "what": "role",
  "who": { "kind": "account", "id": 5120 },
  "on": { "kind": "repository", "id": 77 },
  "before": null,
  "after": { "role": "write", "refs": null, "paths": ["docs/"] }
}
```

| Key | Says |
|---|---|
| `act` | One press, one id. Everything it changed carries it, in whatever object. It travels with the work it causes |
| `at` | When, ms |
| `by` | Who, as the seal has it. `chain` is an agent's, creator first. `null`: nobody, for a date passing or what stood at the start |
| `admin` | They acted as a site administrator |
| `through` | The seal's `credential` (`signed-in`, `token`, `session`, `connector`), with the token's id and the agent's session. Never a token's value |
| `from` | `{"act", "why"}` when it followed from another act. `why` is a short fixed word (`AuditWhy` in audit.ts): `repository-purged`, `repository-transferred`, `key-deleted`, `revoked-above`. `{"act": null, "why": "already-there"}` for what stood when recording began |
| `what` | What kind of change: `role`, `shut-out`, `member`, `base-role`, `team-member`, `invitation`, and later `grant`, `token`, `key`, `key-use`, `rule`, `webhook`, `visibility`, `owner` |
| `who` | Whose access: `account`, `team`, or `everyone` in the organization. `null` when it's nobody's in particular (a rule) |
| `on` | To what: `repository`, `organization`, `team`, `key`, `computer` |
| `before`, `after` | The whole thing on each side, not the part that moved. `null` before: given. `null` after: taken away. What the access *is* goes in, though a person typed it (branches, folders, a key's hosts). Names go in the names table. Secrets and free text (what something is for) go nowhere |

## Writing one

`AuditSql.act(storage, {actor, now, …}, change)` runs `change` in one transaction, with `act` (who, how, why) in force. Two ways to make the entries
inside it:

- **A table that is the access itself gets triggers** that write the entry on insert, update and delete. Then no code path can miss
  one, including those written later. This is the one to use where a row is the grant (`access`, `members`, `team_grants`).
- **`AuditSql.entry(sql, {what, who, on, before, after})`** where a row doesn't map to one change.

Both refuse when no act is in force, so the change fails too: an entry is written with the change, or the change doesn't happen.

The tables are in `packages/lib/migrations/audit/0001-log.sql`: `audit_log`, `audit_act` (the act in force), `audit_out` (copies still
to send) and `audit_names`.

Lists are read by `who` and by `on`, from indexes on `json_extract(entry, …)`.

## Names

`audit_names` holds `account`, `repository`, `team`, `token` and `key` names, each with when it began and ended. An entry's `at` and an
id give the name as it was then. The person acting comes with their login in the seal, so that one is exact. For others, the Tenant
hears renames of the accounts it holds (itself and its agents). It reads other people's logins from the directory once a day, so their rename
is dated up to a day late.

**When a person deletes their account,** their names go and the entries stay. A Tenant isn't told about the deletion of a person it
doesn't hold, so for members and people given a repository directly, the daily read of logins finds it: the directory was asked for that
account before and no longer has it. The first read doesn't count, because a D1 copy can lag behind an account just made and a removed name never
comes back. **Missing, and needed before a page shows names:** anyone else named here, such as an administrator who acted without being
a member, or someone who left the organization before deleting their account.

A removed name leaves when and why (rev-authority), so a name somebody blanked doesn't pass for a deleted account.

## Objects that go away

A purged repository, its keys and a retired agent's object take their logs with them. So an entry written there is also put in that
object's outbox to the owner's Tenant, in the same transaction, and stored there with its `origin` and `origin_seq` (unique together, so
a repeat does nothing). The purge waits for the outbox to empty. Each copy keeps the Tenant it was written
for (`home`), so what came before a transfer goes to the old owner (keys-store). A repository's delete already waits that way for its events.

## Altered by whom

- **An owner or a site administrator:** no route edits or deletes an entry, and the table's triggers refuse it.
- **Us, with the database or a deploy:** we could drop the triggers, so the most we can promise is "you could tell", never "we
  can't" (rev-authority). Until the second step is built, not even that.

**The second step, not built:** a hash for each entry over the previous hash, `seq`, `origin`, `origin_seq` and the entry's stored text, so
entries can't be renumbered or a copy's origin changed. It's over the stored text, so nothing has to agree on how to order JSON
keys. It protects entries from when it's computed. A chain only we hold proves little (product-head), so the owner holds links of it: each copy they take
carries the newest entry's number and hash, and the same pair goes out regularly unasked, such as by email to an organization's
owners. R2's bucket locks can be removed by whoever runs our Cloudflare account (rev-authority, from Cloudflare's page), so
they guard against accidents only.

## Where it stands (plat-mainfix, 2026-12-16)

On githost main: the Tenant's access (`57`, 98769c0c2); a repository made, made public, transferred, deleted or purged, with copies
to its owner's Tenant and the act sent on to its keys (`63`, 4dd057db8); protection rules and webhooks (`64`, 6f1135f6b).
A rule skipped is on main too (`69`, d5308259b; `72`, decfd9228): `what: "bypass"`, `who: null`, `before` the ref and its old tip, `after` the
ref, its new tip, `skipped` (GitHub's rule names: `pull_request` for a push can() let past, `non_fast_forward` for an admin's
force push where admins aren't held to the rule, a merge's blocker rules) and `pull` (null for a push). It's written in the
transaction that moved the ref, as the caller. An auto-merge never bypasses, so it writes none. A push (git or REST `PATCH
/git/refs`, which is a push with no pack) names its skips from `skippedRules`; a server-side commit, a restore and a release's
tag from can()'s `skipped`.

- A webhook is written by its host, events and settings, with a version that climbs: its path may be its receiver's secret.
- A rule's bypass teams are there by id, not by slug.
- **A repository made public when it's created isn't recorded.** Only a change is. Its construction doesn't say who made it.

- **A purge waits for its copies with no end, but for a Tenant that answers 404 for about a day.** A Tenant that answers 500 for good
  keeps the deleted repository's data until someone mends it. That's chosen: dropping audit copies over an error that may pass is
  worse than a purge that waits. Whoever runs githost should be told of a purge that has waited a day (not built). (rev-authority)
- A repository's log begins with its making: who made it, whose it is and who could see it. The roles its makers get in the
  owner's Tenant are part of the same act. One made before this has only "already there".

## Still to record

In the order I'd take them:

1. ~~Skipping a rule~~: done, above.
2. In auth: ~~tokens~~, ~~an agent revoked, retired or restored~~, ~~stops~~, ~~an agent made, its grant, its goal~~
   (done, below); still a token's end moved earlier by what gave it (ending-sql's moveLastEnd), connected apps, ways to
   sign in and an administrator's sign-in links, site administrators, runners.
3. CI secrets saved, changed and deleted, never their values. A `register.ts` that landed, since its hooks act as whoever landed it.

Keys write their own (keys-store). When an agent is revoked, keys aren't told: the revoke's entry says it, so a key's history reads both.

## In auth (plat-mainfix, 2026-12-16)

Landed at **ea1645adc** (`75`). Each account's own object keeps the log, from the same module and tables:
- a personal token, by triggers on `Token`: made (`before` null, `after` its id and everything it may reach: full, permissions,
  repositories, refs, paths, expiresAt, madeBy, agentsOrg) and revoked (the reverse). Never its value or its name (free text).
  Sessions aren't tokens here; a token's last use writes nothing. `who` and `on` are the account (`on.kind: "account"`, new);
- a rotation is one act, the new token and the old one's end;
- `what: "account"`: an agent revoked, retired or restored, `before` and `after` its `revokedAt` and `retiredAt`, with its
  tokens ended in the same act, and `admin` when an administrator did it;
- tokens ended because their maker left the organization: by nobody, `from.why: "maker-left"` (new).
Who acts is the seal's principal; a raw credential (the account's own) is the account itself, `through: signed-in`.
Live tokens are written once as already there.

Landed at **b957fe2a3** (`77`, with plat-retire's agent-acts-1): auth has one way to run an act,
`apps/auth/src/audit/audit-acts.ts` (`act`, `byCaller`, `following`, `actorOf`). Its home is the account's organization, so each
entry is also copied to that Tenant's log (POST /audit/copies, `origin` `a<account id>`), and that copy outlives the account.
Stops (`what: "stop"`, plat-retire's) write through it.

Landing as `78`: an agent made (`what: "agent"`, `on.kind: "agent"`, `after` its owner, creator, chain), its grant given
or changed (`what: "grant"`, `{grant}`, skipped when unchanged), an agent's end as `what: "agent"`, and a goal set
(`what: "goal"`: the session, its version and whether one is set; never the goal's text, nor briefs or whys, which are free
text).

## What I rejected

- **One table everything sends to.** Sent after the change, an entry can be lost, and no transaction spans two objects.
- **Using the event log.** It's read by webhooks, exports carry it, and it says that something changed, not what.
- **Columns for each field.** The hash would then need an agreed way to write a row as bytes. Text stored once has no such question.
- **A row for the act and rows for its entries.** A copy in another object would need both. Repeating who and how costs about
  200 bytes an entry.
- **Letting a change through with nobody named** when a code path forgot to say who. The gap would go unnoticed. Failing is loud,
  and tests find it.

## Open

- How long: for good, until someone decides otherwise. How someone takes it with them: not designed.
- When an organization itself is deleted, its Tenant's log goes with it.
