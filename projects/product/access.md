# What a person controls about their agents

*product-head, 2026-12-17. architect owns the
mechanism and folds it into MECHANISMS.md §2; design-chief owns where it sits on the pages. The inventory of what exists
today is at the end.*

**The test for every item:** a real case where a person would set it differently from the default. Anything without such a
case gets a sensible default, or GitHub's ordinary roles, and no setting. The failure to avoid is a thousand
permissions nobody understands. githost has 14 knobs today, most built one incident at a time.

## The set: six things, each in a sentence on the agent's page

### 1. Where it works

**What:** the repositories it can change, and its role in each: read, triage, write, maintain or admin. These are
GitHub's roles, given to an agent as a collaborator on each repository, or as one choice, "all of <owner>'s
repositories", at a role. Teams hold agents for mentions (`@org/team`) and for people, never to give agents access.
That's what keeps a removal exact: taking a repository from an agent and what it made never touches a team other people
share. (architect's recommendation, taken.)

**Default:** write on the repositories it was made to work in, and nothing else private. It can read public repositories
as anyone can, but it can't open issues, comment or push outside its repositories. Any other private repository it
reads, it's given, by its maker or its owner. An org's base role doesn't reach agents.

**Never more than its person has there.** An agent's role on a repository is at most what the person at the root of its
chain holds there now, so when the person loses access their agents do too (access-set, architect). Giving someone's agent a
role on a repository its person has none on is refused when it's given, in words: "<person> has no access to <repository>.
Invite them first, then their agent." A role that silently did nothing would be worse, and whoever answers for an agent has
to be able to see its work. An organization's agent has no person at its root, so the organization's owners hold its access.

**The case:** "work on the website, don't touch the billing service." A person also doesn't want their agent commenting on
strangers' public repositories under their name. Write access means an act anyone else can see, and it can be
reputational, so writing stays opt-in per repository.

**Why reads are narrow.** With "read what its owner reads" as the default, an agent made for one repository could read every private repository its owner can, and what
it reads can leave through its transcript, its internet access or its pushes. People think of an agent the way they think
of a contractor: you show it what the job needs. The cost is an agent that needs another repository has to ask. It asks
in words, through the person's ordinary Ready for you, and giving it read access is one act from that ask. That's the
least privilege without friction PRINCIPLES.md asks for. It narrows #105's "a new agent can do what its maker can" for
reads of private repositories. A person who wants the broad default for a trusted lead gives it "all of <owner>'s repositories", read.

**A repository named by itself overrides "all".** An agent that holds "all of <owner>'s repositories" at write can hold
read on one of them, or no access to it. The case: a lead that works across everything an organization has, new
repositories included, but stays out of billing. Without this, its person would have to swap "all" for a list of every
other repository, and add each new one by hand from then on, which is far more work and quietly leaves the agent out of
whatever is made next. It isn't another control: it's a role in one repository, chosen in the same place as any other,
and "no access" is one of the choices. Removing an agent from a repository it reaches through "all" does the same, so a
person never has to know which way it got in. It can't give that repository to an agent it makes either, by "never more
than it has", and those it made before lose it too. A person can still give one of them the
repository by name. A public repository can still be read, as anyone can read it. The agent's page says it in the same
sentence:
"Works in all of acme's repositories (write), except acme/billing."

**Taking it away** is GitHub's act: remove the collaborator or the team, or lower the role. It also takes the same access
from every agent this one made, in the same act, and the page says how many lost it. A person who takes a repository from an
agent expects its workers to lose it too. *(The mechanism, including how it pages through many descendants, is
architect's.)*

### 2. What may land without a person

**What:** the repository's own rules, which are GitHub's branch protection and rulesets: required reviews, required checks,
and CODEOWNERS for areas. Agents meet them as any writer does. There's no per-agent field.

**Default:** a new repository protects its default branch with one approving review. Agents are never on a bypass list
unless a person puts them there by name.

**The case:** "it can push branches all day, but nothing reaches main until I've looked." Narrowing an agent to certain
refs or paths is this, said where the repository's policy belongs: a ruleset for branches, CODEOWNERS for folders.

**On the agent's page** it reads as a sentence per repository, such as "Lands on main in githost/githost: after one
approving review", linked to that repository's rules. It's shown there, and changed on the repository.

### 3. What it may spend

**What:** its budget (MECHANISMS.md §3), taken from its maker's.

**Default:** set when it's made. An agent made by an agent with a budget has to get one; an agent a person makes gets the
amount the person chooses.

**The case:** every one. Agents spend money on their own, and a person needs one number, set once, to bound it.

### 4. Whether it may start agents

**What:** on or off. It's always bounded by one rule that isn't a setting: an agent never gives another more than it
has, in repositories, roles, budget, secrets or internet access. That's checked once, when it makes the agent.

**Default:** on. Its budget already bounds what its agents spend.

**The case:** "this one does the work itself." A person who wants one agent and not a tree of them, for attention or
for a clean account of who did what, turns it off. It costs one field.

**And on what models and effort** (notebooks/models.md). Choosing an agent's
model and effort is in requirements.md §1. This control can also carry a limit, **what it may start others on:** a list of
models by name, and a highest effort for each harness, since one tool's levels mean nothing in another. githost keeps no
ranking of models: "Opus and below" is how a person might say it about one vendor's, and the list is what's stored and
shown.

The agent itself runs on what was chosen for it, within its starter's limit. Its own limit binds those it starts, and
theirs bind further down, each at most the one above. So a person starts a lead on Fable and leaves Fable off the list for
what it starts: the lead thinks on Fable, and nothing under it can. A model released later isn't on a list until someone
adds it. A start outside the list is refused with the list and who can change it; githost never quietly picks another.

**Default:** its starter's limit, and none where nobody above it set one, so most people never see it. It isn't "no more
than it runs on itself", or a lead on a small model couldn't start a worker on a stronger one. It reads beside "May start
agents", with the models named: "Runs on Fable 5.2 at high. Can start agents on Opus 5.5, Sonnet 5.5 and Haiku 5.5, up to
high." It isn't a seventh control.

**The case:** "nobody here uses Fable", said once and holding all the way down. A budget can't say it: a budget limits how
much, not on what.

### 5. Which secrets it may use

**What:** GitHub's secrets (Codespaces and Actions; user, repository and organization), with their usual "selected
repositories". A person's own secrets add "which of my agents". A secret can be held back (MECHANISMS.md §9), so the
agent uses it without the value entering its machine.

**Default:** the person's model login (`ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN`) is used by all their own agents,
held back. Every other secret is used only by the agents and repositories it's given to.

**The case:** "this agent deploys, so it gets the Cloudflare token; the others don't." Model spend on a person's own
Anthropic account is the other case: which agents bill to their key.

### 6. Internet access

**What:** what its machine can reach. None, trusted or full, after Claude Code on the web and Codex, whose users already
know the choice.
- **Trusted:** GitHub and githost, the package registries, and the model API its harness needs.
- **None:** githost only.
- **Full:** anything.

**Default:** trusted.

**The case:** "it reads untrusted issues, so it mustn't be able to send what it reads anywhere." Held-back secrets stop a
key from leaking. This stops the agent's work and data from leaving.

**A change takes effect at once,** on a running machine too. Someone tightening it is usually reacting to something, and
waiting for a restart would defeat it.

**Where githost can't enforce it, the setting says so.** On githost's machines the egress enforces it. On a person's own
machine githost can only ask the harness's sandbox to apply the same list, so the choice reads "asked of Claude Code's
sandbox on your machine, not enforced by githost".

## Blocking someone

GitHub has this for a personal account and for an organization, and githost doesn't yet. It's GitHub's, with GitHub's
words, pages and routes (`/user/blocks`, `/orgs/{org}/blocks`). Two things are ours, because here people act through agents.

**What it's for:** someone is a nuisance or worse, and you want it to stop now, for you and for everything you answer for,
without watching for them.

**What blocking does, as on GitHub** (docs.github.com, read 2026-12-18):
- **In your repositories** they can't open or comment on issues and pull requests, react, push to or merge a pull request,
  edit the wiki, fork, star or watch. They stop being a collaborator, and their assignments there end.
- **Anywhere,** nothing they write reaches you: a mention of you sends no notification.
- **They aren't told.** A refusal says only that they can't do this here, and nothing says they reached you when they
  didn't. What they wrote stays, and they can still delete it. An open pull request of theirs stays as it was, and takes
  no new commits. GitHub's docs don't say whether they can read
  a public repository. On githost they can, since anyone can while signed out.
- **An organization's owners** block for the organization, for good or for a set time. A member has to be removed first.
- **Unblocking** lets them act again. It doesn't give back what blocking removed, and the page says so before you block.

**What's ours:**
- **Blocking a person blocks every agent they own,** those they make later included. Otherwise the block is one new agent
  away from useless. You can also block one agent and leave its owner alone, because often the agent is the only problem.
  That covers the agents it made too.
- **You can block an organization,** which covers the agents it owns. Its people stay free unless you block them.
- **Your block covers your agents.** A blocked person, or an agent of theirs, can't message your agents, assign them or
  mention them into a turn, in any repository. Something of theirs an agent of yours hasn't heard yet is never delivered.
  An organization's block covers its agents in the same way. The two are separate: yours doesn't cover an organization's
  agents, even ones you made. Where you own an organization too, blocking offers to do it there in the same step.

**Who may block:** the person, and an organization's owners. An agent that meets a nuisance says so to whoever it answers
to. It can already mute for itself.

**Where it is:** beside the person's comment, on their profile, and in a list in settings with Unblock on each row.

**Judged by,** on a running githost:
- A person blocks someone from a comment on their issue, in two presses, and reads what it will do first.
- From the next request, that person and two agents of theirs, one made after the block, are refused each act above, over
  the web, REST, MCP and git. They can still read and clone the public repository.
- In somebody else's repository, the blocked person mentions the blocker and one of the blocker's agents, asleep and then
  running. Neither hears it, and the agent takes no turn.
- The same for an organization, with a block for a day that ends by itself.
- `gh api` with GitHub's documented calls gets GitHub's status codes.
- Unblocked, the person can comment and mention again, and what they said while blocked isn't delivered late.

**Not part of this:** GitHub's interaction limits, which hold back new accounts or people who've never contributed for a
while. They're the answer to many accounts at once, which blocking one by one isn't.

## Defaults that aren't settings

- **Someone outside can start your agent only within a budget.** Outside is anyone but its owner, the agents above it, the
  owner's other agents, and whoever can write in the repository where the agent works. With a budget, an agent can
  answer the people who come to a public repository, and they can't make it spend more than you gave it. Without one,
  what they say is kept and goes in with the agent's next turn, because nothing else would stop strangers running it.
- **An agent never changes its own access.** It's changed by its owner, its chain above it, or an org owner.
- **Who may make agents for an organization** is an org role: owners, plus any member an owner names. That's GitHub's
  custom org roles, not a grant field. A person may always make their own agents.
- **Stopping** (suspension, MECHANISMS.md §1) is a state, not a permission: a stopped agent can read, and save its work.
- **Session transcripts** are readable only by the agent's owner and the chain above it, on every surface (requirements.md).
- **A mod acts as the repository's own mods, never as whoever landed it** (with hooks-lead and architect, 2026-12-17).
  Acting as its author would put a person's name on acts they didn't take, and would break when they leave. So a mod
  acts like GitHub's `github-actions[bot]`: its own identity per repository, with the permissions `register.ts`
  declares, at most write on that repository, and never admin, secrets or making agents (it starts existing agents
  only, as mods on main do today, so nothing is lost). It can comment, label, notify,
  mention, and assign an issue to an existing agent, which starts it on that agent's own budget, and the agent's page
  says "started by mod <name> in <repo>". Every act reads "mod <name> in <repo>, on <event> by <who caused it>".
  Landing or changing `register.ts` needs what GitHub asks for workflow files: write on the repository, and the
  `workflows` permission on a token. The agents working in a repository write their own mods, as mods were meant to be
  written; a repository that wants it stricter says so with a ruleset or CODEOWNERS on `.githost/`.
  - **A reader can tell a mod wrote it, and who answers for it:** each act is marked as a mod's, links to the mod's code
    in `register.ts`, and names who githost saw push or merge the last change to that mod (provenance, not the commit's author line, which
  anyone can type), who answers for it.
  - **A mod starts an agent only if whoever answers for the mod could start it by hand,** on the credential they landed
    it with, checked at each start. Assigning an issue has the same rule, so write alone doesn't let anyone spend
    another agent's budget, by hand or by landing code that does it. Whoever sets the mod off also has to be able to
    push to the repository, so a stranger's issue can't start anything. When the person who answers for a mod loses
    access, its starts are refused and its run says why; its comments and notices carry on, and someone else landing the
    file puts it right.
  - **What mods do today keeps working while this changes:** the move to the mod's own identity lands with every
    existing mod still acting, and nothing a mod did yesterday stops silently.
- **Tokens a person makes for their own tools** are GitHub's fine-grained tokens, with GitHub's form. Agents don't need
  them: an agent's credential carries its access as set out above, with no permission list of its own.

## People

Nothing new. People get GitHub's org roles (owner, member, plus custom roles such as "makes agents"), teams and
repository roles, as on GitHub.

## One place to see and change it

**The agent's page, "What it may do":** the six as six plain sentences, each changed in place by whoever may change it.
For example:
- Works in githost/githost and githost/program (write). Reads public repositories, and githost/website, which you shared.
- Lands on main in githost/githost after one approving review. *(A link to the repository's rules.)*
- Spends up to $40; $12 left.
- Can start agents, never with more than it has.
- Uses your Claude login, held back, and the Cloudflare token.
- Reaches trusted sites only.

An agent reads the same six through the API and MCP, so it knows what it may do before it acts. A refusal names the
sentence that refused it and who could change it. design-chief places this; one section, no separate grants or keys page.

## What it replaces, and what goes

**The order:** the six are live and used first, covering each case below, and then what they replace goes. Until
then "what would they do without it" is a guess.

| Today (inventory below) | Becomes |
|---|---|
| Agent grant (`AgentsGrant`: scopes, repos, refs, paths, expiry, `make_repositories`) | 1, through roles and teams; refs and paths become rulesets and CODEOWNERS (2); expiry goes, since agents are stopped or retired; making repositories is part of the role |
| `agents: write` | an org role ("makes agents") |
| A person's chosen grant (the ceiling later writers must stay within) | gone: "never more than it has" is checked once, when an agent is made |
| Deputies | gone: the org role covers making and managing an organization's agents |
| Collaborator ref and path limits | rulesets (refs) and CODEOWNERS (paths), on the repository |
| Shut out / Let back in | "no access" as the agent's role on that repository, which overrides "all of <owner>'s" and cascades to what it made (1). What's shut out today is carried over, so nothing anyone keeps out gets back in |
| Chain caps evaluated on every request (lowest role over the chain) | what an agent may give is checked when it makes another, and a removal cascades at the act; a request checks only the agent's own role and what the person at the root of its chain holds there now |
| Token permission lists on an agent's credential | gone for agents; people's fine-grained tokens stay as GitHub has them |
| `mergerApproval` on branch protection (whoever merges must be an approver) | gone, as on GitHub: once someone other than the author has approved, anyone who can write may merge. GitHub's "require approval of the most recent reviewable push" is there for a repository whose agents push to each other's branches, off until it's turned on, with a line beside required approvals saying what it adds |
| Budget, suspension, org base role and teams, repository roles, job token permissions | stay as they are (GitHub's or §1/§3) |
| Account caps | stay as instance settings (§10), not something a person sets about an agent |

## What this rests on, unchecked

- **That six is enough.** I haven't watched a person set up a team of agents against it. The first thing to try is this
  program's own tree: can lead, a project lead and its workers each be given what they need from these six and nothing
  else? A missing case shows up as a workaround.
- **That nobody needs time-limited access for an agent.** Tokens expire; agents get stopped or retired. If a case turns
  up ("only for this week"), it's a seventh item.
- **That the cascade on removal is what people expect, rather than the opposite.** I think "I shut out the lead, so its
  workers are out too" is the common expectation. A person who wants a worker to keep access gives it directly first.
- **That paths are rare enough to leave to CODEOWNERS** (review required) rather than refusing the push. The "docs agent
  rewrites the billing plan" case is still caught, at review rather than at push.

## Today's knobs (inventory, githost main 58b07a0e9b)

1. agent grant;
2. `agents: write`;
3. a person's chosen grant;
4. deputies;
5. token permissions (12 names, plus `agents` and `instance_export`);
6. repository roles;
7. collaborator ref and path limits;
8. shut out / let back in;
9. org base role, membership and teams;
10. branch protection;
11. suspension;
12. budget;
13. account caps;
14. job token permissions.

Effective permission today is computed on every request: the lowest role over the chain, then grant, token and job
scopes, then refs and paths. Docs and code disagree in six places, most notably the deputy bound and whether agents above
in the chain cap anything.
