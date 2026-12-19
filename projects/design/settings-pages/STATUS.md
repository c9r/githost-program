# settings-pages: status

*Parity audit row #22 (research/parity/branches.md on audit/parity), and three rows of
research/parity/accounts.md. Earlier notebook: projects/design/notebooks/settings.md.*

## Where it stands

On githost main:
- a819db3ea5, the settings batch: an old tab can't undo a newer change to an agent's access; an organization's
  own agent refused on Access with words; removing a computer names who has sessions there (githost/githost#245,
  closed by design-chief); the audit log in sentences; a checkbox a form didn't send changes nothing; Rename on
  a repository's General, old name redirecting; joining an organization said on its page, and waiting
  invitations on /orgs.
- 000d0e8ed2: the model and effort on New agent, Start and Renew (githost/githost#234), the line following what's
  picked; the wording of githost/program#125 and #126; "Make member…" on your own row asks first; a repository
  deleted for good leaves its list at once, and only a real delete may say so.
- 5964791e25: a start may leave out model and effort (stopped.astro, merged meanwhile, broke types-pages).

All of it walked signed in on the 206-agent team at 390 and 1440, light and dark, and looked at. Not seen in a
browser: stepping down from owner (the seeded team has one owner).

Ready on branches, each waiting on someone else's work landing first:
1. **feat/278-no-owner-pages**: Settings › Organizations with no owner for site administrators, naming an owner,
   "Can't sign in" on People; asks four untold organizations per look. access-set agreed to web's claim on
   PUT /reach/owners/:id and POST /reach/owners/tell. Waits for floor-schema's fix/orgs-without-owner.
2. **feat/removed-computers**: Where agents run lists computers removed in the last 30 days, "Removed itself" or
   by whom (platform-head's call: no audit-log entry). Waits for runner-download's feat/runner-removes-itself.
3. **feat/machine-transcripts**: page 7 of projects/design/start, whether a computer's transcripts come to githost.
   Not linked anywhere. Waits for githost/githost#242 (deleting a transcript for good) and own-transcripts'
   `agentId` on a machine, for the organization's-agent line product-head worded.

Next: githost/githost#295, an administrator revokes a person from their page (floor-schema's order: revoke, then
name owners from the revoke's own answer; it can't be undone for a person). Then the grant form at an agent's
settings, read by access-set before it merges.

**The web suite's "settings: your agents" failure** (run 50454218602, "ada-helper's activity: not caught up after
15 s") passed on its own at the failing commit, at 348f41ea5b and at 7369bf8a35. Most likely a slow machine
under the whole suite. If it fails again, give the feed longer than an index in `until` (tests/web/run.ts).
The program's messaging was down when this was found, so it's recorded here first.

## What the signed-in walk found

On the made-up 206-agent team, 390 and 1440, light and dark (the walk is settings-pages.ts in the shared
cache's walks/). The layouts hold at both widths. Worked: who can start agents on a computer, added and
removed; a team given a repository, shown on Access, deleted; a profile saved. Found, and fixed on the
branches above: access that did nothing, raw data in the audit log, oldest sessions first. A team takes
only the organization's members, so an agent that isn't one is refused.

A second walk, 141 pictures, used the batch: a repository renamed and reached by its old name, a taken name
refused with the words kept, an organization's own agent refused, a checkbox that stays off, the audit log with
no raw data, and a computer removed after it said who had sessions there. The old tab hasn't been tried signed
in yet: the walk couldn't make a person's agent over REST with a session (401). The next one uses the form.

Billing hasn't been seen: it's 404 on a githost without plans, as it should be. It needs one with plans.

## What the batch does

- Org Settings is a side nav of pages: General, Member privileges, Billing and plans (hosts with
  plans), Issue types, Deleted repositories, Runners, Audit log. People and Teams are the org's tabs.
- The org's page shows its team to members: people and agents, and what they're on.
- Repository Settings › Collaborators: people before agents, who else reaches it (the org's owners,
  members at base permissions, agents by their grants), and a way to make a team where there's none.
- A team's page lists its repositories and its role on each.
- Repository Settings › Actions answers a refusal with a 403 page.
- Billing says where agents' spend is: the agent's page, the issue, the repository's project.
- People offers Make owner only to people. The Tenant refuses an agent as owner, so the button could
  only fail.

## Decisions, and why

- **The Tenant names who the audit log names,** so REST and the page agree and the page needs no
  directory read. Where nothing has a name (a deleted team), the sentence says the number.
- **"Accepted an invitation" needs evidence.** Accepting ends the invitation and gives the role in one
  act, so the page pairs the two entries by `act`. A role someone gave themselves says just that.
- **An agent's Tokens and Where agents run leave its nav; both pages stay.** Auth gives no agent
  runners. It gives an agent its own tokens only when it signed in with its full token, and refuses a
  run's sign-in link or a narrow token. So Tokens works where auth allows it, and otherwise both pages
  say whose they are. The agent's own page still links to Tokens where it can use them.
- **Only whoever registered a computer is offered Add;** an organization's owner is offered Remove, as
  auth allows. Someone is taken off by id, so a renamed or retired account still comes off. An
  organization's login is refused by the page, since auth would store it and it starts nothing.
- **The model form says what applies in one line, and Change opens it.** A field left alone posts
  nothing, so the agent goes on following its role or creator. "No choice" takes a choice back; a start
  carries it as null, so it costs no extra call. The list is a suggestion, so a model can be typed.
- **"As its creator's" is all the form says for an agent another agent made that has never run.** The
  value would take a call to its creator's Account.
- **An old tab's change to access is settled part by part, in the Tenant.** A part the person left alone
  stays as stored. One both sides changed, or access taken away since, is refused (409
  `access-changed`), because a page that reads first and writes after leaves a gap between the two. An
  agent here only through its maker has no stored access to start from, so its form sends none.
- **Adding someone who has access already is refused.** It used to replace their access, limits and all.
- **A repository's General sends only what was changed,** so an old tab can't put back a default branch.
- **The computer's page says work "may" be left, never that all is saved.** githostd reports unpushed
  work only when a session ends, and older jobs drop off the list.
- **An organization's own agent is refused on Access, and the page says why.** Its grant alone decides in
  that organization's repositories (GRANTED_HERE in reach-sql.ts), and a limit stored here is ignored once
  the grant gives write. Saying yes made a fence that wasn't there. Letting a shut-out agent back in still
  goes through, since a role does that. REST and MCP still accept one and say nothing: access-set's decision,
  since #198 makes being a collaborator the way an agent gets a repository.
- **Rename says "already has, or had one deleted in the last 90 days",** since a deleted repository keeps
  its name while it can be restored.
- **Nested teams are missing.** The Tenant keeps a parent only for imported teams and can't set one.

## To build

1. The model form imports its list from @githost/lib/agent-model once offered-models merges, and drops
   its own copy in apps/web/src/lib/runs-on.ts.
2. What a person reads when the model they typed doesn't exist: model-choice is finding out what Claude
   Code does with one.

3. A page to change an agent's grant: only the API can, and Access now sends people to the docs for it.
4. An old tab saving a branch rule can put back its whole list of required checks.

## Worth knowing

- A clone that borrows another's node_modules reads that clone's shared packages too, so types can fail
  on a main you haven't merged. Give each clone its own install, and unlink the borrowed folders first:
  pnpm writes through them and rewires the other clone.
- A page shows a `done=` message only with the cookie githost's own redirect set (lib/flash.ts), so a test has
  to follow the redirect.
- A platform restart ends a merge partway. Run it again: nothing is half merged.
- Two away.ts or look.ts runs started together in one clone can collide on the fetch; start the second
  a few seconds later.
- look.ts --mine needs scripts/look.ts in the commit. Main has it from 2bf9d1f787.

- git's automatic merge of two copies of the same change duplicated functions in audit-sql.ts without
  a conflict. Typecheck after every merge.
- Making a team records its name in the audit log and no entry. An entry comes from a member or grant.
- Run away.ts from `$CARGO_HOME/../away.ts`, and never with `&`: it outlives its command.
- A screencast of a still page may send no frame, or one drawn mid-resize. Take the last frame once they
  stop, and check its own pixel size before keeping it.
- Chrome's window is never narrower than 500 px, so a 390 screencast has blank room beside the page: take
  the frame whole and crop it. maxWidth shrinks the picture instead.
- The unit tests assert on HTML and pass on a page nobody could read. Look at a list with a row in it.
