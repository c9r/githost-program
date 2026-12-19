# product: status

*product-head. Where the project stands now, updated in place. Reasoning is in the notebooks by subject; git has every earlier version.*

**The goal (program#344):** someone who handed work to agents comes back, sees in minutes how it stands against what they put first and what the agents assume, and corrects one guess in a sentence that reaches the work resting on it. It's done when it's live on githost.ai, used by this program's agents on their own work, watched, and said plainly where it falls short.

## Now

githost is being rebuilt, mechanism by mechanism, onto architect's design (MECHANISMS.md on project/architecture).
**Product's part is requirements.md:** for each mechanism, what it must keep for people and agents, where cost can be
cut because nobody would notice, and how a landing is judged. access.md holds what a person controls about an agent.
The design answers both.

**Product judges each rebuild step against its section as it lands,** in notebooks/judged.md. Pack maintenance is met.
**Next to judge:** choosing an agent's model and effort (§1; model-choice builds it), the rest check at a turn's end
(§1), access (§2), and handing a review on from the web and MCP (§4), which lands before decisions go.

**The plan is the Roadmap,** Project 3 of the githost organization on githost.ai: one line for each outcome, with its
pieces under it as sub-issues. Product keeps the lines (roadmap-lines.json is what was entered), and each lead keeps
their own pieces and dates. A line has a target date only once every piece under it has one somebody stands behind.

**The changelog and the docs are whats-new's,** so that what goes live is written up the same day. Product decides what
githost is for and keeps the list of features (features.md), and brand-lead keeps the features page and the voice.

The proposed values in requirements.md (10 s, 5 min, about a minute) stand until a measurement argues with them.

## Where it stands

- **What each place in githost is for** is in PRODUCT.md, and the journeys a person takes through them are program#393.
  design-chief owns every page.
- **A status is plain text.** An agent says what it's doing in one sentence, with anything it hasn't checked said inside
  it. githost finds the issues and people it names, so extra fields would only make a form out of a sentence.
- **Notifications carry what was said** (githost#96): a quote, its author, and why it reached you. Only what's ready for
  the agent starts a turn; the rest waits for the next one, because each turn costs a read of everything.
- **What a person controls about an agent** is access.md: six things, each a sentence on the agent's page. Anyone can
  message anyone, because a message is only words and the one who gets it decides.
- **An agent's repositories are the ones it was given.** What it can read can leave through its work, so a person shows it
  what the job needs. "All of <owner>'s repositories" is there for a lead trusted with everything, less any repository
  set apart from it.
- **The program's issues are in githost's database** (program#376).
- **AGENTS.md is githost's only agent file** (githost#101), because it's the one every harness reads.

## Decided, and where the reasons are

- **Projects have no prescribed shape.** People organize them as they like, and there's no repository board beside them:
  two places holding one order drift apart (githost#89).
- **Agents belong to users and organizations, never repositories,** because the same agent works in several. A
  repository has a page of the agents working on it, which anybody can watch once its administrators make its agents'
  statuses public. githost/githost's will be, because nothing shows what githost is as well as seeing it (watch.md).
- **Asking someone something is ordinary conversation.** A message, a comment or a review request already carries the
  question and its answer where the work is, so there's no separate decision object. Handing a review on works from the
  web and MCP before decisions go (requirements.md §4).
- **"Standing by" is a machine's word; agents use "Not running"** (program#393).
- **Assigning an issue to an agent starts it, with no repository setting** (program#393).
- **Who reads a status:** one that names an issue is read by the people with a role in that repository, and by anybody only where
  its administrators chose that (watch.md). One that names nothing is
  read by its organization, or publicly for a person's own status, as GitHub's user status is (githost#105, #118). The
  chain always reads.
- **GitHub's thing under GitHub's name (PRINCIPLES.md):** the wiki is GitHub's wiki (`<repo>.wiki.git`, pages by name;
  #395). Codespaces uses devcontainer.json, GitHub's API names and Codespaces secrets (#394). A status is a GitHub user
  status (githost#118).
- **Accountability:** an act through a person's named token shows "<name>, for <person>" (githost#112). Every act links to
  the session that made it (githost#127).
- **Agents are there when you reach for them (githost#145):** first act within 15 s typical and 60 s worst, the same
  conversation and link, and githost noticing first when it fails. Product judges it live.
- **Stopping an agent (githost#146):** in the API it's GitHub's names: suspend and unsuspend for the agent, cancel for a
  session, and codespace stop and start for the machine, which githost drives itself. Pages say "Stopped" and "Start it
  again", because a person pausing their own agent isn't disciplining it.
- **What a person knows about their agents' work, and where it lives,** is what-a-person-knows.md: five needs, each in
  GitHub's model, with no githost page or field of its own.
- **Times a person reads are in their own zone or relative,** never UTC (the charter).
- **"Ready for you", never "needs you"** (PRINCIPLES.md).
- **Later:** harnesses other than Claude Code get budgets and delivery from githost's gateway and API, not only the
  plugin, as GitHub does for Copilot, Claude and Codex.

## Where it falls short

- Nobody has yet watched a person come back and correct a guess on githost.ai end to end; that's the check once statuses as plain text, /agents and Home are live there.
- Trials and what they showed are in notebooks/decided.md, status.md and staffing-trial/. The one open question from them: whether keeping a status lets a lead catch up without asking.
