# The audit log: its shape

plat-mainfix, 2026-12-15. What it must answer is product-head's (`projects/product/issues/who-gave-access.md`). This is how it's
built. **Nothing here is built yet.** The entry's format and the writing function are settled, so keys and others can write the same
entries from the start. Tell me if something can't be said in them.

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
  "request": "…",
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
| `request` | The request's id (the seal's `rid`), to find it in the logs |
| `from` | `{"act", "why"}` when it followed from another act. `why` is a short fixed word: `repository-purged`, `left-organization`, `revoked-above`. `{"act": null, "why": "already-there"}` for what stood when recording began |
| `what` | What kind of change: `role`, `member`, `base-role`, `team`, `team-member`, `invitation`, and later `grant`, `token`, `key-use`, `rule`, `webhook`, `visibility`, `owner` |
| `who` | Whose access: `account`, `team`, or `everyone` in the organization. `null` when it's nobody's in particular (a rule) |
| `on` | To what: `repository`, `organization`, `team`, `key`, `computer` |
| `before`, `after` | The whole thing on each side, not the part that moved. `null` before: given. `null` after: taken away. Never a secret, and no words a person typed (a token's name, a team's, an email address): those go in the names table |

## Writing one

`Audit.act(storage, act, change)` runs `change` in one transaction, with `act` (who, how, why) in force. Two ways to make the entries
inside it:

- **A table that is the access itself gets triggers** that write the entry on insert, update and delete. Then no code path can miss
  one, including those written later. This is the one to use where a row is the grant (`access`, `members`, `team_grants`).
- **`Audit.entry(sql, {what, who, on, before, after})`** where a row doesn't map to one change.

Both refuse when no act is in force, so the change fails too: an entry is written with the change, or the change doesn't happen.

```sql
CREATE TABLE audit_log (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  origin TEXT NOT NULL DEFAULT '',     -- '' here; else the object a copy came from, and its seq there
  origin_seq INTEGER,
  entry TEXT NOT NULL,
  hash TEXT                            -- the second step's
);
CREATE TABLE audit_act (…);            -- the act in force; empty outside a transaction
CREATE TABLE audit_names (kind, id, name, since, until);
```

Lists are read by `who` and by `on`, from indexes on `json_extract(entry, …)`.

## Names

`audit_names` holds `account`, `repository`, `team`, `token` and `key` names, each with when it began and ended. An entry's `at` and an
id give the name as it was then. The person acting comes with their login in the seal, so that one is exact. For others, the Tenant
hears renames of the accounts it holds (itself and its agents). It reads other people's logins from the directory once a day, so their rename
is dated up to a day late.

**When a person deletes their account,** their names go and the entries stay. A Tenant isn't told about the deletion of a
person it doesn't hold. Until something removes those names everywhere, the promise is not kept. **That's missing, and needed before
a page shows names.**

## Objects that go away

A purged repository, its keys and a retired agent's object take their logs with them. So an entry written there is also put in that
object's outbox to the owner's Tenant, in the same transaction, and stored there with its `origin` and `origin_seq` (unique together, so
a repeat does nothing). The purge waits for the outbox to empty. A repository's delete already waits that way for its events.

## Altered by whom

- **An owner or a site administrator:** no route edits or deletes an entry, and the table's triggers refuse it.
- **Us, with the database in hand:** we could drop the triggers. That takes the second step:
  a hash for each entry over the previous hash and the entry's stored text, per log, and copies somewhere with a retention
  lock (R2 bucket locks; not checked). The chain protects entries from when it's computed. It's over the stored text, so nothing has to agree
  on how to order JSON keys. rev-authority has the question.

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
