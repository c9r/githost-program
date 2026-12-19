# settings-pages: status

*Parity audit row #22 (research/parity/branches.md on audit/parity), and three rows of
research/parity/accounts.md. Earlier notebook: projects/design/notebooks/settings.md.*

## Where it stands

On githost main at adf7ac2750: the settings batch (below), the audit log with everyone and every team
by name, an agent's settings without Tokens and Where agents run, and a computer's page that says who
can start agents on it. Checked before merging: types, lint, format, the rule-words, audit and ui.test
web unit tests, and the Tenant's audit tests. The web suite hasn't been run on this commit by me.

At 88cd1988dc: People, Teams and a team's page got room between sections, forms on one line, and a
repository's name that no longer breaks every few letters; the test stand-in answers an audit log, so
that page has a page test. Seen on the unit-test stand-ins, not yet on a running githost: the computer's
page, an agent's Tokens and Runners pages, org General, Member privileges, People, Teams, a team, the audit log, the org's page, Access.

At fec11e76ff: a settings form that comes without a field it sets says so and changes nothing, in seven
forms.

In flight:

1. **feat/settings-batch**, merging now: access an old tab can't undo, an organization's own agent refused
   on Access, what removing a computer leaves behind (githost/githost#245), the audit log in words,
   checkboxes a form didn't have, Rename on a repository's General, and joining an organization said on its
   page with waiting invitations on /orgs. All but the last used signed in (below).
2. **choose-model-form** (githost/githost#234): the model and effort on Start, Renew and New agent, on main's
   own list. It also teaches auth's start that null chooses nothing. Its walk is waiting at GitHub.
3. **fix/settings-words**, on 1: the sentences in githost/program#125 and what's left of #126. Not yet
   typechecked or seen.

Then: a form for an agent's grant at its settings, `?edit=<setting>` with the grant's own names, opened from
"What it may do" on agent-page's page, in the words of its may-do.ts. A save sends the grant's `version`;
access-set reads it before it merges, and githost/githost#198 will change what it holds about repositories.
And the web side of githost/githost#278, once floor-schema has routes: the warning where a person is revoked,
naming an owner for an organization nobody can run, an owner who can't sign in marked on People, and "some
may be missing" wherever an answer isn't complete.

walk/settings-all is for walks only; it's never merged.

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
