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
- **A new model login saved with its choices untouched** takes the API's default (all the person's agents, held back
  to Anthropic's API), which the form's hint says.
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

**Measured or tested**
- A job gets its organization's secret when it's for all repositories or selected for this one, not one selected for
  another, and the repository's own of the same name wins (`apps/repo/test/ci-runs.test.ts`).
- A machine's start can't read an organization's Actions secrets, and a job can't read Codespaces ones (same file).
- At a load average over 200 here, repo's tests time out or their seals expire during a three-minute cold start. That
  says nothing about the code; run them with `away.ts`.

**The walk:** `projects/keys/secrets-walk/walk.ts`. A person, an organization's owner and a repository's admin each
add, get refused, update and delete, at 1440 and 390 wide, light and dark. It searches every request and answer for
the values, follows an agent's link, and runs workflows that print a hash of the organization's secret, then of the
repository's.

**Missing:** GitHub lists the organization's secrets that reach a repository on that repository's page. That needs
`…/actions/organization-secrets`, which githost doesn't have.

**Next:** the walk and its pictures.
