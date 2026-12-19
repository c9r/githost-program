# Organizations nobody can run (githost/githost#278)

**Where it stands (2026-12-18):** built, on `fix/orgs-without-owner` on our git server, not on main. Its tests
and a walk across an upgrade are queued on GitHub, and access-set reads it before it lands.
settings-pages makes the pages. The API and its limits are in `docs/api/accounts.md`, "Organizations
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

## Assumed, not checked
- That every organization's Tenant wakes within a day on githost.ai. It's from the code (`reach/logins`
  queues its own next run). The built-in `acceptance` organization is left out: it's the instance's own.
- An organization whose Tenant was never made would keep `complete` false for good. I know of none.

## Left to do
- Telling an organization's members that an administrator named an owner. access-set asked for it; it's a new
  notice to everyone there, so I've proposed an issue of its own.
