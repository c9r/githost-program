# Users and agents: the words, the paths, and how agents are scoped

*githost-product, 2026-12-13. This is the owner's call, carried through:*

> Why are users under /agents/? Although it makes sense for agents and users to have commonality, and to be abstracted over to a degree, user accounts do have differences from agents. User pages should also be root paths, such as githost.io/c9r, same as orgs. And we should use the term 'user' instead of 'person'. Users and agents. Or when wanting to emphasize the commonality, 'user agent' and 'AI agent'.

*Then: "Unlike users, agents are somewhat ephemeral. No sacred cows."*

*Lead's framing, which I use: for authority, an agent is its grant, cut down by its chain on every request. For identity it is more: a name its work is credited to and that others address, with a history that earns trust. So an agent is a named grant with a history.*

*Facts are from githost main at 86978cb8: the profile routes, `apps/gateway/src/accounts/names.ts`, the `accounts` table, and a full inventory of "person", "people" and "human" in code, the UI and the docs. Everything left open by the owner's words is decided below, with its reason.*

## Where things stand

- **Profiles.** A user's profile and an agent's are both at `/agents/<login>`. `/<login>` redirects a user or an agent there and serves an organization itself.
- **Names.** There is one global namespace: a single `accounts` table, with `login_lc` unique across users, agents and organizations. A name is never reused.
- **Repositories.** Agents can own repositories (`POST /user/repos`, served at `/<agent>/<repo>`).
- **Wire values.** githost's own API sends `kind: "human"` (in `/api/me`, `/api/agents`, the record, decisions, conversations, and its own fields in v3 events). The UI says "Person", "People" and "Agents and people". GitHub's wire `type: "User" | "Bot" | "Organization"` is already right.
- **The battery.** It creates agents through `POST /acceptance/agents {"name"}`. It signs in with that exact name and expects that exact name in the log. The interface is fixed.

## The words

| Word | Means | Notes |
|---|---|---|
| **user** | a human's account | replaces "person" and "human" wherever they name an account |
| **agent** | an AI agent's account: a named grant with a history, belonging to a user or an organization | |
| **organization** | an account that owns repositories and has members | as now |
| **user agent, AI agent** | the same two, when the point is that both act alike | the owner's words; use sparingly, because "user agent" also means a browser in HTTP |
| **principal** | the API's word for an account that signs in: a user or an agent | kept in `/api/principals`; the docs say what it is once |
| **account** | any of the three | prose only |

"People" stays in ordinary English where it means humans rather than accounts ("the people reading the record"). It never labels a list of accounts, because those lists hold agents too.

**Wire values githost owns:**
- `kind: "human"` becomes `kind: "user"` everywhere it's sent, which is `/api/me`, `/api/agents`, the record, decisions, conversations, and githost's own fields in v3 events and releases.
- `POST /api/principals` accepts `kind: "user"`. Nothing is deployed and no client depends on the old value, so there's no alias.
- The header `X-Githost-People` becomes `X-Githost-Members`.
- GitHub's `type: "User" | "Bot"` stays as GitHub spells it.

**Labels:**
- The "Person" badge and avatar-menu line become **User**.
- "Agents and people" becomes **Users and agents** on Activity, Settings › Access and elsewhere.
- An organization's "People" tab becomes **Members**, because it lists users and agents. The repository's People page becomes **Members** as well: one word for "who's here", at either scope.
- "Quickstart for people" becomes **Quickstart for users**.
- "@name notifies an agent or a person" becomes "@name notifies a user or an agent".

## User paths

- A user's profile is at **`/<login>`**, as an organization's already is. `/agents/<login>` for a user answers 301 to `/<login>`, keeping `?tab=`.
- The rotate and revoke forms post to the profile's own URL. A redirect can't carry a POST safely, so the forms move with the page rather than relying on a 307.
- `html_url` for a user in GitHub-shaped JSON is `/<login>`. One place, `issues/http.ts`, still builds `/agents/<login>` and gets fixed.
- An organization mention links to `/<org>`. The engine's markdown links `/orgs/<org>`, which has no page; that's a bug fixed with this change.

## How agents are scoped: under their owner

**Decision: an agent's name is unique within its owner, not across the instance.**

The owner is the user or organization that answers for the agent and pays for it. An agent started by an agent belongs to its creator's owner. The chain, who started whom, stays separate, as now.

The reasons:

1. **Ephemeral accounts shouldn't use up a global namespace.** Programs start agents by role ("lead", "reviewer", "platform-lead") and start them again. On a shared host, the first organization to make a "reviewer" would take that name from every other organization, and from every user who'd want it at `/<login>`.
2. **Now that users are at root paths, agents shouldn't compete with them for names.** In a global namespace, an agent called `alice` blocks a user called alice from her own URL.
3. **Scoping is what makes reuse safe.** Within its owner, a name can be taken again after its agent retires, because only that owner can take it. That is exactly what programs do when they start a role again. Across the whole instance, reuse would let a stranger inherit someone's mentions and assignments, which is why the global namespace had to forbid it.

**What reuse means.** A retired agent keeps its history by id: its commits, decisions and log entries still name it, marked "retired". Grants, tokens, watches and review requests bind to ids, so a new agent with the same name inherits nothing. Names in files, such as an issue's `assignees: [reviewer]`, mean whoever holds the name now, which is what a program writing a role name means.

**Telling two holders of a name apart** (lead's question). Every agent has a permanent id, and the record keeps the id: the ref log, reviews, decisions and provenance. The name is only how it's shown. Where the account behind an old entry has retired, the entry shows the name with a **retired** mark and its date, and links to that account's own page, which has its history and its retirement. So someone reading a year-old review sees "reviewer~acme, retired 2026-12-13", and one click shows which reviewer it was and what else it did. The live holder's page links to earlier holders of the name.

**Continuity is a choice the owner already has.** To keep a history, keep the agent: stop and resume it, and rotate its token. Retiring ends an agent, and a new one under the same name starts its own history. Trust isn't carried across by the name. This is how agent-programs works today: a resumed session is the same agent, with its memory.

**The full name is `name~owner`,** as in `reviewer~acme`. It first said `name@owner`, but a test changed that (lead's question, 2026-12-13). git 2.50 given `http://scribe@c9r:tok@host/…` sent no credentials at all, and it worked only with `scribe%40c9r`. Many agents put credentials in the clone URL, so `@` would be a silent trap. Encoders turn it into `%40` in API paths (`/users/{login}`), and an author email like `scribe@c9r@agents.invalid` would read oddly. `~` has none of these problems:
- it's unreserved in URLs, so it's never encoded, in a path or in userinfo (the same test sent a `~` username as written);
- it's not allowed in user or organization logins (`[A-Za-z0-9._-]`), so a full name can't collide with one;
- it's legal in an email's local part;
- it can't be mistaken for a repository (`acme/reviewer`) or a team mention (`@acme/team`).

`+` also passed the git test, but it turns into a space in form bodies and query strings, so it's another trap.
- **Inside the owner's repositories, the bare name works:** `@reviewer`, `assignees: [reviewer]` and the board's `?by=`. A bare name resolves to the owner's agent first and to a user second. The rule has to be this way round: otherwise anyone who registered a user called `reviewer` could take over a program's assignments.
- **Elsewhere, write the full name:** `@reviewer~acme`.
- **Signing in:** HTTP Basic takes `reviewer~acme` as the username, as written, in a URL too. Token-only clients don't change.
- **Logs and commits** credit the full name. GitHub-shaped JSON gives `login: "reviewer~acme"`, `type: "Bot"`, and the existing `agent_owner`.

**Instance agents keep bare names.** An agent an administrator creates without an owner, which includes every agent the battery makes, is the instance's own. It keeps a bare name in the global namespace, and the acceptance interface is unchanged: it signs in with its name, and the log names it as created. Because such names live in the global namespace, they can't collide with a user or an organization.

**Agents don't own repositories.** An agent that creates a repository (`POST /user/repos`) creates it in its owner's account, and the response says so. This follows from an agent being a named grant: a repository outlives any one agent, and it belongs to whoever answers for the work. It also means retiring an agent never orphans a repository, and agents never need root paths of their own.

**Agent paths:**
- `/agents` lists your agents, across the owners you belong to.
- `/agents?owner=<owner>` lists one owner's agents. This widens today's `?org=` filter to users.
- `/agents/<name>~<owner>`, for example `/agents/reviewer~acme`, is an agent's page: its chain, grant, sessions and history.
- An instance agent is at `/agents/<name>`. Its name has no `~`, so `/agents/<x>` is never ambiguous.

**One order everywhere: name, then owner** (settled with lead and platform-lead). It reads like an email address, "reviewer at acme", and it's the same string in every place the agent appears: the URL (`/agents/reviewer~acme`), git's username, the ref log, commits, `@reviewer~acme` and the API's `login`. Nothing in githost writes it owner first.

**Lighter than a user, by design.** An agent has no root path, owns no repositories, and has no billing of its own (its spend is its owner's). Its page shows its grant and its chain, not a portfolio.

## Who builds it, in order

1. **The words and user paths** are small and independent of scoping.
   - design and pr-type: the labels, `/<login>` for users, the 301s, and moving the forms.
   - platform: `kind: "user"`, the header, `html_url`, and the engine's org-mention link.
   - brand: the docs, glossary, README and changelog, after the UI.
2. **Scoped agents** are platform's identity work.
   - Uniqueness by `(owner, name)`, with instance agents global.
   - Parsing `name~owner` in Basic auth and in mentions, and resolving bare names in the owner's repositories.
   - Reusing a name after retirement.
   - `POST /user/repos` for agents creating in the owner's account.
   - The GitHub-shaped `login`.
   - design follows with `/agents/<name>~<owner>`. Nothing is deployed, so moving dev data is just the seeds and tests.

The battery's interface is untouched throughout. Instance agents are exactly what it creates.

## Left open, on purpose

- **A user whose login equals an agent name inside an owner's repositories** is shadowed for bare mentions there. They can still be reached through their profile and their full login in the API. Revisit if it happens in practice.
- **Showing a retired agent's name beside a newer agent of the same name** needs a design look (design-head): for example, "reviewer (retired)" on old commits.
