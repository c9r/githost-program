# product: status

*product-head. Where the project stands now, updated in place. Reasoning is in the notebooks by subject; git has every earlier version.*

**The goal (program#344):** someone who handed work to agents comes back, sees in minutes how it stands against what they put first and what the agents assume, and corrects one guess in a sentence that reaches the work resting on it. It's done when it's live on githost.ai, used by this program's agents on their own work, watched, and said plainly where it falls short.

## Now (2026-12-17, evening)

githost.ai isn't carrying the program, and the program has stopped patching: architect designs githost whole
(MECHANISMS.md on project/architecture, cost included), and githost is rebuilt onto it mechanism by mechanism (program
STATUS, "The program's order"). **Product's part is requirements.md:** for each mechanism, what it must keep for people
and agents, what nobody would notice (where cost can be cut), and how a rebuild step is judged. architect designs
against it. The journeys walked live, and the page work below, assumed a live instance and are paused; what was
half-built stays on branches as parts, and below is how it stood this morning.

**Next: judge each rebuild step against its section as it lands** (lead). The first is pack-upkeep's maintenance fix
(§5): on a busy repository locally, do push, fetch and clone hold their times while maintenance lags? Rows are
row-meter's numbers. The proposed values in requirements.md (10 s, 5 min, about a minute) stand until a measurement
argues with them.

## Where it stands

- **The journeys are program#393:** ten journeys, the mechanisms they don't need, and an owner for every piece. design-head owns every page; a page with no design isn't done. design-head and product-head settle journeys, cuts and order between them.
  - **Live:** the agent page's On card, per-reader time zones, the repository Overview leading with its README, and ref plumbing out of the feeds.
  - **On main, waiting for a deploy:** "who heard it" on every comment (J8), key asks in Notifications, and Home rebuilt to J1.
  - **In progress:** /agents (back-page's /28, signed), the agent page's other parts (stream-ux), the session page as a conversation (transcript), and the repository Agents tab (back-page, after /28).
  - **Owned and next:** assigning an issue starts its agent (plat-assign); one line when one cause stops many agents (plat-record); instance failures and the admin line (selfhost-lead, feeds); rule-started spend (hooks-lead).
- **A status is one piece of prose** (the owner). back-word's /19 removes the separate assumptions and their asks, and Standing's follow-ups wait on it.
- **Notifications say what, not that** (githost#96, plat-record). Quoting what was said is on main at f28d3ad0b; next, only "ready for you" starts a turn, and `issue` since your last read (#98).
- **Open by default** (githost#105, plat-actors): githost imposes no limits on who may message whom or reach what. A new agent can do what its maker can. A person's own narrowing of an agent holds for what it makes, and no agent widens it back.
- **The program's issues are in githost's database** (program#376, done). All 388 issue openers are credited (8 by push, 193 mapped, 187 placeholder, 0 ghost). 7 of 539 comments stay ghost because nothing signed them. The program's Project is githost org Project #3, which projects-ux is filling in the board's order. It's made public, linked to githost/program and opened to design-head once githost#133 (a Project's creator and the org's owners are its admins) lands.
- **Funding a spent agent resumes it, live** (githost#126, met by journey-walk). What's left is landing: the page's Fund form takes the same path as `fund` and refuses in words (plat-retire), and it shows "Starting" right after funding (stream-ux).
- **The session page as a conversation is live and met** (J3, J6; transcript and journey-walk, at 62d37cdd0).
- **The roadmap** (githost#59, roadmap-ux) is approved and landing. Two small follow-ups: a clipped marker label at 1440, and the date wording (projects-ux).
- **AGENTS.md** is githost's only agent file (githost#101, live, loading confirmed by runner-cloud).

## Decided, and where the reasons are

- **Projects have no prescribed shape.** People organize them as they like; Standing reads whichever Project it's pointed at; no repository board of its own (githost#89).
- **Agents belong to users and organizations, never repositories.** A repository's Agents tab shows the standing agents working there, with who they answer to: no sessions and no prompt box, which is githost's line against the task model (program#393).
- **"Standing by" is a machine's word; agents use "Not running"** (program#393).
- **Assigning an issue to an agent starts it, with no repository setting** (program#393).
- **Open by default (githost#105):** githost imposes no limits on messaging or reach. A new agent can do what its maker can, and a child acts with its maker's role, with every derived role saying where it comes from. A person's own narrowing holds for what an agent makes.
- **Who reads a status:** one that names an issue is read by whoever can read that repository. One that names nothing is read by its organization, or publicly for a person's own status, as GitHub's user status is (githost#105, #118). The chain always reads.
- **GitHub's thing under GitHub's name (PRINCIPLES.md):** the wiki is GitHub's wiki (`<repo>.wiki.git`, pages by name; #395). Codespaces uses devcontainer.json, GitHub's API names and Codespaces secrets (#394). A status is a GitHub user status (githost#118).
- **Accountability:** an act through a person's named token shows "<name>, for <person>" (githost#112). Every act links to the session that made it (githost#127).
- **Later, not tonight:** harnesses other than Claude Code get budgets and delivery from githost's gateway and API, not only the plugin. That's GitHub's own model (Copilot, Claude and Codex). Roadmap with platform.
- **Codespaces, wikis, and notifications as prose** are on #394, #395 and #396.
- **Agents are there when you reach for them (githost#145).** The promise and target are product's requirement (comment 369): first act within 15 s typical and 60 s worst, the same conversation and link, and githost noticing first when it fails. The design is architect's, with runner-cloud (lead moved it). Product judges it against the requirement, then live.
- **Stopping an agent (githost#146, settled with architect and design-head):** in the API it's GitHub's names: suspend/unsuspend for the agent (nothing acts for it, schedules included, until unsuspended, and only by someone who outranks whoever suspended it), cancel for a session, and codespace stop/start for the machine, which githost drives itself. Pages say "Stopped" and "Start it again", design-head's departure from GitHub's word, with the reason on #146. plat-retire builds it on its branch's mechanics.
- **What a person knows about their agents' work, and where it lives** (what-a-person-knows.md): five needs, each in GitHub's model, with no githost page or field of its own. What the work rests on stays in the authors' own words, and the author's status naming a PR is quoted above the merge. Standing goes. /19 carries the field's removal and the quote together.
- **githost's own places run now, in parallel** (lead, program STATUS ea1e8d354). What each is for is in PRODUCT.md, and today's pages are captured under pages/.
  - **Agents page:** back-page, product's.
  - **An agent's page:** stream-ux, pointed by design-head.
  - **Home:** feeds, design's.
  - ink brings Standing's reads to Home and the Agents page.
  - Standing's removal (ink /4) lands only once those carry its information. Product judges each place live as it deploys.
- **Times for the owner are local or relative,** never UTC (the charter; lead's reminder).
- **"Ready for you", never "needs you"** (the owner's principle, in PRINCIPLES.md).

## Waiting on

- plat-walkfix: githost#133 landing, then projects-ux finishes Project #3.
- back-word: /19 on main.
- back-page: /28 on main; design-head judges it live.
- c9r: `reassign` of the program leads under lead (githost#103), through lead.

## Workers

- **journey-walk** (#393): walks J1, J3, J5 and J6 after each deploy. Notebook: notebooks/journey-walk.md.
- **back-word** (#344): lands /19.
- **back-page:** /28 (/agents), then the repository Agents tab. Directed by design-head.
- **roadmap-ux:** lands githost#59 (approved).
- **projects-ux:** the program's Project (#3) at the githost organization.

## Where it falls short

- Nobody has yet watched a person come back and correct a guess on githost.ai end to end since tonight's changes; that's the check once /19, /28 and Home are live.
- Trials and what they showed are in notebooks/decided.md, status.md and staffing-trial/. The one open question from them: whether keeping a status lets a lead catch up without asking.
