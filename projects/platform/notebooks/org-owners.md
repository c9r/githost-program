# Organizations nobody can run (githost/githost#278)

**Where it stands (2026-12-19):** on githost main at b6f540a05b, landed with `land.ts --away` (access-set
read it). Not yet deployed to githost.ai; once it is, it's tried there on the owners page and the last
owner's refusal before #278 closes. settings-pages makes the pages, on a branch that rebases onto it. The API and its limits are in `docs/api/accounts.md`, "Organizations
with no owner".

## What was wrong
An organization's last owner can't leave or be demoted, but the count looked only at member rows. An owner
whose account was revoked still counted, so the last one who could act could go, and revoking a person
said nothing about what it left behind.

## What was decided, and why
- **The Tenant asks whether an owner can act, and keeps no copy.** auth holds who is revoked, and marks
  the shared directory before a revoke answers. A copy in each Tenant would need a feed to every
  organization a person owns, and a pass over the ones already stranded. Asking is one query, and only when
  an owner's role is being taken.
- **The directory has a copy of each organization's owners** (`org_owners`), because "which
  organizations would this leave?" and "which have none?" can't be asked of every Tenant with a fixed
  number of calls. It's only for those lists: nothing that lets someone in is decided from it.
- **It fills in by itself.** A Tenant tells when it wakes, and one with members wakes daily for its logins.
  An administrator's read asks four more. Answers say `complete: false` until all have told.
- **A revoke is never refused.** A stolen account has to be shut at once, whatever it owns.
- **The owner an administrator names owns it at once.** An invitation could go unanswered, with nobody there
  to send another.

## Races
- **Two owners who leave at once:** the directory is asked before the transaction, and inside it one of
  those it said can act must still be an owner. So only one of them gets out.
- **Two owners revoked at once:** each marks the directory, then reads it on the primary. The later read sees
  both, so at least one answer names the organization.
- **One owner leaves in the instant another is revoked:** neither may be told. Accepted, since the list shows
  it. Closing it would need a call to every organization the person owns.
- **Two administrators naming an owner at once:** the write refuses unless the owners are exactly those asked
  about.

## What an organization's owners cost
Each use reads at most 100 owners (`OwnersSql.selectOwnerIds`, lowest id first: `MAX_LOOKUP`, as many as
the directory judges at once), so no use grows with an organization's owners. The rows gate wanted them
declared, and with a whole read there was no number to declare. Measured with 150 owners
(tenant-domain.test, "reads and writes no more rows for an organization with many owners"):

| Use | Read | Written | Declared |
|---|---|---|---|
| `PUT /reach/owners/:accountId` | 246 | 29 | 250 / 30 |
| `POST /reach/owners/tell` | 112 | 1 | 115 / 2 |
| message `reach/owners` | 111 | 2 | 115 / 2 |

What it moves, only with more than 100 owners (the comment beside the limit says the same):
- Leaving or demotion may be refused as "last owner" while an owner past the 100th can act. That refuses,
  so it's safe.
- An administrator's naming is judged by those 100, as the directory already judged.
- The directory's copy lists 100, so a revoke of an owner past them doesn't name that organization.
  An organization with that many owners is never left with one.

## Landing it
- The first try failed on the rows gate above, and on main's own collab fixture (`reacted`, work-pages'),
  which they fixed on main too. The two copies then met as a duplicate key, and mine went.
- Then main moved through eight tries of land.ts, and then conflicted on auth's grant imports and two
  parity line numbers. Merged by hand (both imports kept; main's line numbers, which land.ts repoints).

## Assumed, not checked
- That every organization's Tenant wakes within a day on githost.ai. It's from the code (`reach/logins`
  queues its own next run). The built-in `acceptance` organization is left out: it's the instance's own.
- An organization whose Tenant was never made would keep `complete` false for good. I know of none.

## Left to do
- Try it on githost.ai once deployed: the owners page, and the refusal when the last owner would leave.
  Then close #278.
- Telling an organization's members that an administrator named an owner: githost/githost#296.
