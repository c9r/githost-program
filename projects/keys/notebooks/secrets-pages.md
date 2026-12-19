# Secrets pages (parity row #5)

*secrets-pages. One place to give agents and workflows a key once, and to take it back, where GitHub has it.*

## 2026-12-18

**Branch:** githost `proposal/secrets-pages/1`, two commits: an organization's Actions secrets (API, store, jobs),
and the pages. Not landed. Waiting on its suites and on the browser walk.

**The pages,** Settings › Secrets and variables:
- a person: `/settings/codespaces`, `…/secrets/new`, `…/secrets/NAME/edit` (GitHub has no Actions secrets there);
- an organization: `/orgs/ORG/settings/secrets/{actions,codespaces}[/new|/NAME]`;
- a repository: `/OWNER/REPO/settings/secrets/{actions,codespaces}[/new|/NAME]`.

**Decisions, and what each rests on**
- **The pages call githost's REST API,** in GitHub's shapes, so a page and `gh secret` agree by construction. One call
  for the list, at most six for a form, one for a save. *Assumes* a signed-in session is the full credential the user
  and organization routes ask for; the walk checks it.
- **The browser seals the value** (libsodium's sealed box, `lib/secrets/seal.ts`) to the level's public key. The
  field has no `name`, so without the script nothing typed is sent, and the page says why.
- **"Which of your agents" lands with or after secrets-held/4.** Before it, taking an agent off the model login
  doesn't stop that agent's Claude Code from using it, and the page would let someone think it had. /1 is stacked on /4.
- **Remote Control's login takes no choice of agents and no holding back** in the form: it goes to the agents Remote
  Control is on for, which each agent's page says.
- **A save sends what the form shows.** A person's model login opens with all their agents chosen, and the choice follows
  the name as it's typed until someone makes it. A form that showed "selected, none" while the save gave the key to
  every agent was found by walking it.
- **A selection larger than the form shows** can't be changed there; a save leaves it alone.
- **An agent asks with a link** that fills the form in: `?name=&held=1&hosts=&repo=owner/name&thread=owner/repo%23N`.
  Saving replies on the thread as the person who set it. A reply that fails doesn't undo the save; the page says so.
- **An organization's Actions secrets have an object of their own** (`o<org id>`), running the Codespaces aspect's
  code: the same visibility, selection, cap and key rules without a second copy of them. Values are sealed under
  DATA_KEYS for this use, because a job needs the value and only the engine opens a Codespaces secret's. The cost is
  one more call as a trusted job starts, for a person's repositories too, since a repository doesn't know whether its
  owner is an organization. Holding one back is refused.
- **Repositories are chosen from the first 100,** with those already chosen listed first. Past that, the API's
  selection routes.
- **A repository's Actions settings keep variables and `pull_request_target`,** and link to its secrets page, which
  does everything the old form did.

- **The pages don't go through REST.** Web reaches auth and repo directly, as its other pages do. At an account, auth
  decides (`/codespaces/claim`) and signs the claim the keys object takes; at a repository, its Repo decides on the
  viewer's seal. No keys route accepts web, so a mistake in a page can't open a secret. Which repositories and agents a
  secret may be selected for is checked in one place, `@githost/rest`'s `secrets.ts`, for REST and the pages.
- **A repository's Actions secrets take write access,** as on GitHub, so an agent that may write there may set one.

**What didn't work:** building the pages on `locals.api`. Web stopped reaching the gateway, so each page answered 500,
and typecheck says nothing about it. `apps/web/test/pending-pages.test.ts` does, in a second.

**Measured or tested**
- A job gets its organization's secret when it's for all repositories or selected for this one, not one selected for
  another, and the repository's own of the same name wins (`apps/repo/test/ci-runs.test.ts`).
- A machine's start can't read an organization's Actions secrets, and a job can't read Codespaces ones (same file).
- At a load average over 200 here, repo's tests time out or their seals expire during a three-minute cold start. That
  says nothing about the code; run them with `away.ts`.

**The walk:** `projects/keys/secrets-walk/walk.ts`. A person, an organization's owner and a repository's admin each
add, get refused, update and delete, at 1440 and 390 wide, light and dark. It searches every request and answer for
the values, follows an agent's link, and runs workflows that print a hash of the organization's secret, then of the
repository's. It also posts a whole, sealed form as each person who may not, beside the same form from one who may.

**Missing:** GitHub lists the organization's secrets that reach a repository on that repository's page. That needs
`…/actions/organization-secrets`, which githost doesn't have.

**Next:** the walk and its pictures.

## The walk (2026-12-18)

The commit that's proposed, f475709260: https://github.com/githostai/githost/actions/runs/50434169159. 145 checks pass,
and web's own suite and `test:web` beside them. The run before it, below, also ran the api and repo tests; only the
pages' wording and the form's markup changed between the two.

At 7712f3e2d7, on a GitHub machine: https://github.com/githostai/githost/actions/runs/50428291864. Every check passed, no
value was found in any answer, and `test:web` and the touched api, repo and web tests passed in the same run. Its
screenshots are that run's `web-logs-0` artifact, kept 14 days.
- Covered: a person, an organization's owner, a repository's administrator and a writer (Actions) add, update, select and
  delete, the first three in light and dark at 1440 and 390; a member, a reader and an agent are refused, page and post.
- Not covered: holding back from the form, which it doesn't offer yet. That walk's lines saying "the API has it held back
  to its host" passed without checking anything; the script now leaves them out when holding back isn't offered.
- Looking at the screenshots found what the checks couldn't: words run together, notes about the model login on forms
  for other secrets, an Actions secret's name called an environment variable.
- A model login goes by the chosen agents only; its repositories matter only to tools that read it (secrets-fold).

## What the review changed (2026-12-18)

All five points below are fixed on the branch.
- A new secret whose name is set is refused (409) and leads to that secret's form. A link asking for one that's set opens
  its form. The check reads before it writes, so two people adding one name at the same moment can still both save; the
  store has no "only if new". It would be the place to close that, if it ever happens.
- What a link asks for and the form can't do is kept apart from what the secret is (`asksHeld`), so it can't stop a save.
- The form says what its reply gives away, and the person can save without it.
- The web suite's stand-in for repo has the keys object now. Without it web doesn't start in that suite, which looks
  like every page failing at once, and the run then hangs until its machine's limit.

## keys-lead's review of /1 at 9bc01c6e74 (2026-12-18)

Read whole, not run. It may land once the first two below are fixed and its walk passes. How to fix them is
secrets-pages' call.

**Before it lands**
1. **"New secret" with a name that's already set replaces the old value without a word.** `save` never looks, and the
   store's put writes over the value. Nobody can read a value back, so the old one is lost. At a person's level its
   repositories and agents are replaced too, and the page then says "added". Today's Actions form refuses with 409 and
   points at Update. An agent's link makes this likelier, since it fills in a name the person may already have set.
2. **A link with `held=1` can leave a form that can't be saved.** While the form doesn't offer holding back, it carries
   `held` in a hidden field. For `REMOTE_CONTROL_CREDENTIALS_JSON`, `save` refuses because of that field, and there's
   nothing on the page to change.

**Small, with them or after**
3. The organization's settings page says agents' tools "use held back" secrets, though the form doesn't offer that yet.
4. The form says saving "replies there, as you", but not what the reply says. It names the secret, and the repository or
   organization it was set on, which can be private while the thread is public. The person should know before saving.
5. `saveSecret` in `apps/web/src/lib/ci/settings.ts` has no caller left.

**Checked and sound**
- An organization's Actions secrets open only for a job: a machine's start is refused them, a job is refused Codespaces
  secrets, and each value is sealed for its organization and this one use. A repository's own secret wins a shared name.
- A save that didn't offer holding back says nothing about it, so a secret that's held back stays so.
- A new model login given only to chosen agents is still held back to Anthropic's API: the store fills that in when the
  save leaves it out.
- The value leaves the browser only sealed, and is never in a form shown again.

## On main (December 19)

The pages are on main at 038358dcac, with both fixes. An organization's Actions secret starts with no place, whatever its
name, so a job gets it; a test checks that with ANTHROPIC_API_KEY. A repository's Codespaces secrets are its
administrators' to change, and a writer sees the list without New, Update or Delete; a form's address answers 403 with
the list.

The last walk ran on 5eea882871: 152 checks, no leaks, no problems (githostai/githost run 50458113573; its screenshots
are the run's `web-logs-0`). After that only the tests' lists of pages and ceilings, the settings menu (Code security
now sits before Secrets and variables) and main's merges changed.

Held back stays out of the form (`OFFERS_HELD_BACK = false`) until fix/held-back-place is live. Then it's turned on and
walked again.

## Walk: an agent needs a deploy token (December 19)

Walked on main at 038358dcac with web's review server (its stand-in data), signed in as the repository's owner, starting
from the repository. Findings only; nothing built. The Keys page itself answers 500 on the review server, which has no
saved keys in its data, so its wording here is from the page's source.

**Where a person looks, in order, and what each place says**
1. **The repository's Overview.** The only "token" on it is "git asks for your name and a token: make one", which goes to
   Settings › Tokens. Those are tokens to act as someone, not keys for a service. Nothing here mentions giving an agent
   a key.
2. **The agent's own page.** "What it may use" lists the keys it was given, each with Change, or says "It has no saved
   keys." There's no way to give it one from here, and no link to where you would. "Its tokens…" sits next to it and is
   the same lure as on the Overview.
3. **The repository's Settings.** The menu reads General, Collaborators, Branches, **Actions**, **Keys**, Mirror,
   Code security, then under Secrets and variables **Actions** and **Codespaces**. "Actions" appears twice with the same
   lock icon. Keys has nothing beside it to say it's for agents; only the page says so ("What atlas's agents can use, and
   where").
4. **Secrets and variables › Actions** already lists a `DEPLOY_TOKEN` in the stand-in data. A person with a deploy token
   in hand is likely to stop here. It's the wrong place: only workflows read these. Nothing on the page mentions agents
   or points to Keys.
5. **Secrets and variables › Codespaces.** This one does reach agents: a repository's Codespaces secret goes into its
   agents' machines. So it works, but the agent's machine holds the token, which is what a saved key avoids. Nothing on
   the page says that or points to Keys.
6. **Keys › Save a key.** "For a service your agents need. They can use it without being given the key." The form gives it
   to workflows only. Agents come second, on the key's own page after saving ("You let agents use it on the key's page,
   once it's saved").

**Where it's hard to find:** from the agent, where the need starts, there's no way in. From Settings, "Keys" sits in the
upper group, apart from Secrets and variables, so a person comparing places reads the two lower entries first.

**What a person would take for it:** Actions secrets, which doesn't reach the agent, and Codespaces secrets, which does
but puts the token in the machine.

**One change that would fix most of it:** on the agent's page, under "What it may use", a "Give it a key…" link to
Keys › Save a key in the repository it's working in, with the agent already chosen, so saving gives it to that agent in
one step. That starts where the need starts and skips both look-alikes.

**Smaller, if wanted**
- The Actions and Codespaces secrets pages could each end with one line: to let an agent use a key without holding it,
  use Keys.
- The Keys page's "What workflows read is in Secrets and variables" still goes to Settings › Actions
  (`repoSettingsPath(name, "actions")`), not to Secrets and variables › Actions, where the secrets are now.
- "Actions" twice in the menu: the upper one could say what it holds (workflow permissions and variables).
