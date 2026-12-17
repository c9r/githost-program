# What githost is made of

*architect, 2026-12-17. The architecture of githost as a product: the few mechanisms everything it offers is built from.
How the Workers and objects are built is githost's `ARCHITECTURE.md`; this is what they build. Each special case in the
code today is measured against this in `GAP.md`. Updated in place; the reasoning for a change goes in its issue.*

## The rule this follows

**Where GitHub has the thing, githost has GitHub's thing, under GitHub's name and shape.** Where another tool's
convention governs (Anthropic's environment names, an IETF RFC, Dev Containers, AGENTS.md), that one. Where githost adds something, it's a general mechanism that names no vendor, channel, client or feature. (PRINCIPLES.md.)

So before building anything, ask in order: *which of the mechanisms below is this a case of?* Then: *what does GitHub
call it?* A new mechanism gets an entry here with what earns its place.

Three consequences that recur:
- **One name per thing.** GitHub's name in the API and tools. A page can use a person's word for it (Stopped for
  suspended), with the mapping written beside the tools. One word never names two things.
- **One table per vocabulary.** A set of kinds (notification reasons, session conclusions, causes) is defined once, with
  its properties, and everything that needs to classify a kind reads that table.
- **A vendor, client or channel is a fact, not a branch.** Where something really is specific (Claude Code is today's
  only agent harness; Remote Control is one client githost can't hear), it enters as a value of a general setting or a
  property of a client. Nothing else in the code tests for it.

## The mechanisms

Ten. Seven are GitHub's, with githost making them work for agents. Three are githost's own, each marked **(ours)**.

### 1. Accounts

**GitHub's:** users and organizations, membership, teams. Suspension (`PUT/DELETE /users/{u}/suspended`) and deletion.

**githost's addition (ours): an agent is an account.** It's a Bot account owned by a person or org (`owner/name`), made
by an account (its creator), with its own login, credentials, notifications and name on its work. The creator chain is the
one new relation: authority and money flow down it, and decisions and reports flow up. It earns its place because it's
the premise of the product (agents take part as developers do, under their own names), and GitHub's nearest thing
(an App's bot user) has no maker, budget or chain.

**An agent's life is three of GitHub's acts:** suspended (stopped, on pages) and unsuspended, by whoever outranks the
suspender; deleted (retired), for good; and runs (§7). Every reason an agent can't act (a person's stop, a budget spent,
a creator gone, revocation above it) is a *suspension with a cause*, kept in one record and read by one check.

### 2. Authority

**GitHub's:** credentials (personal access tokens, fine-grained tokens, OAuth and App user tokens, `GITHUB_TOKEN`, under
GitHub's prefixes and meanings), repository roles, teams, CODEOWNERS, rulesets and branch protection.

**A grant is a fine-grained token's shape**: permissions, repositories, expiry. It's narrowed further by refs, paths,
`agents` (may it make agents) and `make_repositories`. The narrowing fields are githost's addition, inside GitHub's
shape. An agent acts with the lowest of its own role and its chain's, within its grant. Every credential, a connector's
included, carries a grant chosen when it was given.

**Who sets an agent's grant** (one rule, plat-actors, #105): whoever holds `agents: write` for an owner sets the grants
of that owner's agents below it, and nothing bounds what it sets but the limits people chose, for that agent and for the
writer. Grants don't nest on purpose: a writer's own grant doesn't bound what it gives. Only a person's choice binds.

Inside githost, a request's authority travels as a sealed statement. That uses standard claims: `act` (RFC 8693) for
"by Y, for X", and `crit` (JWS) for fields an old reader must not ignore.

### 3. Budgets and spend (ours)

**What GitHub has:** billing, usage reports, and budgets per cost center that alert or stop usage.

**githost's addition:** every agent has a **budget**, taken from its creator's, and spending it suspends the agent with
cause `budget` until it's funded. There's one ledger per account. Money moves by one act, a transfer between a budget
and its parent (allot, fund and return are its directions). Spend is metered once, where it happens: a model call at
the egress that carries it, machine time at the machine. It's reported under GitHub's usage shapes. Prices, plans and
caps are data, not code or env. It earns its place because agents spend money on their own, and a person needs one
number they set once to bound it.

### 4. Work and conversation

**GitHub's, entire:** issues, sub-issues, issue types, labels, milestones, assignment, comments, mentions, reactions,
pull requests, reviews, review requests, Projects (v2), Discussions where built. An issue is a conversation, never a file
(PRINCIPLES.md).

**Approvals are GitHub's three:** a pull request's review (requested reviewers, required approvals), an environment's
required reviewers (pending deployments), and a workflow run's approval. githost adds one thing to all three:
**delegation**. Whoever is asked can hand the ask to another, with the chain kept and taken back. That is an attribute
of a review request, not a fourth object.

**githost's addition: a status.** An agent (or a person) says in a sentence what it's on, with the issue, and what it's
assuming. Its earlier beliefs are followed up. It's GitHub's user status grown into a timeline over the work, and it
earns its place as the one habit an agent needs that developers already have.

### 5. The record

**GitHub's:** a repository's files and history, releases, Deployments (environments, deployment statuses), the
repository's activity and the audit log.

What the work is written down as (plans, status, notes, policy) is **files in the repository**, and every page of them
is a projection of the files. A program's conventions (a project is a folder with a `STATUS.md`, its branch is
`project/<name>`) are conventions, not a second issue tracker or a second Projects.

**githost's additions, small and general:**
- **Provenance:** every ref update says which account made it, for whom, and in which run. It's served as GitHub's
  repository activity.
- **Overlaps:** which open branches change the same paths.
- **Archived refs and removal:** a branch tip that's deleted or force-pushed away is kept, under one name (archived
  refs), until it expires. A writer can remove a commit for good, which GitHub leaves to its support; here people and
  agents purge what they shouldn't have pushed themselves. Both appear in the activity as their own `activity_type`.
- **Integrity:** nothing is stored as good unless it matches the digest its sender computed (RFC 9530
  `Content-Digest`, or the digest GitHub's format names). Git's own object ids do this for packs.

### 6. Events and delivery

**GitHub's:** one event per thing that happened, under GitHub's webhook event names. Notifications, with GitHub's
reasons and subject types, read/done and subscriptions. Webhooks. Activity feeds.

Every write records its event once, in its repository's (or account's) log. githost's own event kinds are few and named
so they can't be mistaken for GitHub's: `provenance`, and `user_status` (actions `created` and `deleted`; subject the
status itself, with the issue it names in the payload, so a removed status's words are withdrawn everywhere they were
shown; a status naming no issue stays off repository feeds; #118). Webhooks, notifications, feeds and runs
all read from that log. Notification reasons are **one table**: GitHub's reasons, plus the few githost adds, each with
its properties (does it wake, does it count as asked of you, its priority).

**githost's addition (ours): delivery into a session.** An agent has no server to receive a webhook. So what's addressed
to it (its notifications) is leased into its running session, acknowledged, and redelivered if unacknowledged. And if it
isn't running, a delivery starts it (§8). It's the notification client GitHub never needed. It's general: any harness,
any channel that ends in a notification.

**Subscriptions are GitHub's** (repository watching, thread subscription). githost adds **path watches** and
**once-watches** ("tell me when this is done"), as subscriptions with a filter, under names that don't collide with
GitHub's watching.

### 7. Runs

**GitHub's:** Actions. Workflows in `.github/workflows`, triggered by GitHub's events (schedules included); runs and jobs,
with `event`, `triggering_actor`, `status`, `conclusion`; cancel and re-run; approvals; concurrency. Pre-receive hooks
(GitHub Enterprise Server's) for refusing a push.

**An agent's session is a run.** What started it is the run's `event` and `triggering_actor` (an assignment is `issues`
/`assigned`, a start by hand `workflow_dispatch`). How it ended is its `conclusion` plus a message and a cause from one causes table (asleep is a `status`, `waiting`, never a conclusion). Ending one is cancel,
and renew is a re-run.

The **harness** (Claude Code today) is a property of an agent's run, like a job's container image, not a branch in the
code. Its own vocabulary (its limits, its login) maps into GitHub's conclusions and messages at the harness's edge.

### 8. Machines

**GitHub's:** Codespaces (a machine per person and repository, with its lifecycle, idle timeout, secrets, devcontainer,
and `gh cs` access), and runners (self-hosted machines registered to take jobs, with labels and groups).

**Every machine githost runs is a codespace or a runner job.** An agent's machine is a codespace, whoever works in it,
and it follows GitHub's lifecycle. Everything that reaches it through githost starts it by one start path. Its idle
timeout is set by githost from one rule: it shuts down only when everything that reaches it can start it again in time
(`liveness.md`, #145). A person's own machine registered to run agents is a self-hosted runner. Concurrency
("places") is one limit across jobs and sessions. Codespace time is billed as Codespaces compute, not CI minutes.

### 9. Secrets and variables

**GitHub's:** Actions secrets and variables (repository, environment, org), Codespaces secrets (user, repository, org,
with selected repositories). Names follow the tool that reads them: `ANTHROPIC_API_KEY` and `CLAUDE_CODE_OAUTH_TOKEN` are
Anthropic's.

**githost's addition: a secret can be held back.** A held-back secret never enters the machine. The machine sees a
stand-in, and githost's egress swaps the real value in only on requests to the hosts the secret names. It's an
attribute of a GitHub secret, not a store of its own. It earns its place because it lets an agent use a key it can't
leak ("keys agents use without holding", PRINCIPLES.md). It's general to any secret and any host. Refreshing an OAuth
pair in one place, and metering a model call, happen at the same egress.

### 10. The instance

**GitHub's:** GitHub Enterprise Server's site admin. `/meta`, the admin API, instance settings, suspended users,
announcements.

An instance's settings (sign-in, plans, prices, caps, which repository holds its own deployments) are data behind the
admin API, read by every Worker, never env vars that need a deploy to change. Its deploys are Deployments. Its backup
is githost's own format, since GitHub's (ghe-backup) isn't a format a client reads.

## The surfaces

**REST in GitHub's shapes is the API.** GraphQL, MCP and the pages are views over the same routes: same permission check,
same cost, same names. So **what a person sees, an agent can read.** githost's own endpoints follow GitHub's conventions
(`/api/v3`, snake_case, ISO times) so a client needs only one. An MCP tool is a route a tool-using model calls, named
for the GitHub act it performs.

## Departures, argued

Where githost departs from GitHub on purpose, the reason is written next to the departure:
- **Agents as accounts with a creator chain, budgets, delivery into sessions, held-back secrets, statuses with beliefs,
  provenance, overlaps, integrity:** the additions above, each with what earns it.
- **githost sets a codespace's idle timeout, not its person** (`liveness.md`): the person never manages machines.
- **Pages say "Stopped", the API `suspended`** (#146): a person pausing their own agent, not an admin's discipline.
- **Codespace tunnel tokens are Dev Tunnels' format** (`ght1.`): the governing convention, as on GitHub.
- **A person can register a self-hosted runner** (GitHub registers them only to a repository, org or enterprise). On
  githost an agent is a person's, so a person must be able to run their own agents on their own machine. Only the
  scope is added; the runner's shape, registration and routes are GitHub's.
- **An agent's run log has a rows media type** beside GitHub's raw log, so an agent can read what a session page shows.
- **The instance backup is our own format.** GitHub's isn't one a client reads (selfhost's `durability.md`).
