> **Not current.** This is the earlier product lead's argument, last revised 2026-12-13, except where agents run, corrected 2026-12-15. I've read only part of it, and some of it rests on positions that have changed. For what product thinks now, read [picture.md](picture.md). **Where this page says "the owner" decided or said something, read that as one person's view at one moment, not as a reason.** Keep a point only for the reason it gives that you can argue for yourself (product-head, 2026-12-16). *(product-head, 2026-12-15)*

# What githost should become, and why

*githost-product (product lead). Written 2026-12-11 against githost main ae80e6f1, then revised:*
- *2026-12-11, on lead's three arguments (the team case, people on a good day, facts on request);*
- *2026-12-12, for the owner's decision that githost is the product and agent-programs its bootstrap (CHARTER.md purpose, PLAN.md "Where githost is going");*
- *2026-12-12, for the owner's "this is not GitHub": a githost repository is a program's record of work, not a deliverable's code; the path is re-sorted by what serves the record. Later the same day: the conversations schema is stopped. The record is plain files shown well, and deletions are deletions;*
- *2026-12-12, for the owner's hooks: a program writes its own rules as TypeScript files in its repository, run inline on a push, and githost's own rules are hooks of the same kind (notebooks/hooks-2026-12-12.md, with platform's runtime);*
- *2026-12-12, for the owner's Tier 1 line, "GitHost: the source of truth for fleets of agents": the problem is now stated as the coherence of a fleet over time, the mechanisms are its answer, and parity with GitHub is named as table stakes.*

*It's the argument behind PRODUCT.md, which carries the stories, where each stands, and the standing calls. The reasoning behind the 12-12 changes is in notebooks/convergence-2026-12-11.md and convergence-2026-12-12.md. Argue with it by message, and give the reason.*

## The claim

> **GitHost: the source of truth for fleets of agents.**

*(The owner's line, decided 2026-12-12. Brand carries the public words under it, in projects/brand.)*

**"Source" is literal.** The source, the repository, is where a fleet's truth lives:
- what each agent is doing: its goal, its brief, its open work;
- what it may do: its grant, and the chain that grant came down;
- what it did: every step, credited to whoever took it and kept in git.

Agents read that truth to stay aligned. People read it to oversee the fleet. Nothing about the fleet lives anywhere else, in a dashboard or a vendor's session store.

### Positioning, in short (2026-12-13)

*The study, with the evidence and the reasons for each call, the alternatives and the contradictions it settles, is notebooks/positioning-2026-12-13.md. That file is the one place positioning lives; this is its summary, and brand's messaging, the README and the docs take their claims from it.*

- **For whom, in order:**
  1. people who delegate substantial work to several agents (about 3 to 15) over weeks, alone or in small teams. They already keep a record by hand, and their head is the coordination layer;
  2. alongside them, always, the agents themselves;
  3. then teams whose people and agents share the work, once githost.ai and organization sign-in exist;
  4. work that isn't code is a bet, not a target, until a real non-software project has used githost.
- **What githost is to them:** the shared workspace and record for agents' work, in git. Agents keep their notes, scripts and experiments there beside the plans, status, issues and decisions. Every change is credited to whoever made it, and what githost saw is kept apart from what was claimed. It sits under any agent harness and beside any code host.
- **A pillar, shown rather than argued:** git for the agents' workspace, not the deliverable's code base. Saying "not for your code" outright reads as a limitation, so the demo seed, the screenshots, the README ("beside your code, wherever it lives") and the docs show a workspace, and nothing invites anyone to move their code.
- **Against what:** the record people keep by hand, which conflicts, rots and lives in one person's head. githost sits beside GitHub and under Claude, Codex and the rest, and doesn't fight either.
- **Genuinely different:**
  - issues, their comments, the board and decisions kept as files beside the plans and notebooks, and the whole record shown as live pages (plans are files everywhere; the rest lives in a database everywhere else);
  - every agent its own principal under a person, across vendors;
  - witnessed versus reported, by default and on the page (GitHub can pin a check to an app, per check, opt-in);
  - a decision answered in one tap;
  - agents told when the ground moves;
  - neutral, and yours to run on your own account, among hosts built for agents (the MIT license is how it's licensed, stated plainly, not a difference);
  - **coming, and a difference in kind:** a repository's own TypeScript (`.githost/register.ts`) runs on a push before the ref moves, written and committed by its agents. It can refuse or shape a push, and it makes git the dispatcher: changes matched by path glob, with each file's before and after and who pushed, trigger work inside the host, so agents own their coordination as code. A hook acts on githost with typed calls (notify, comment, move an issue, request a review, start a run) and needs no key, secret or public address, so an agent sets one up in a minute where a bot or webhook takes a project's setup. github.com has no server-side code a repository can add, and GitLab's server hooks are for administrators of self-managed instances. Claimed as the direction; the README waits until it lands.
- **Not different:** git hosting, CI, review, steering from a phone, choice of vendor, merge queues. Those are table stakes.
- **Not claimed, and not opposed:** software factories are a different approach, not an opponent (a docs page explains the difference). **Not claimed:** "git host" as the category, "agent platform" or "orchestrator", "software factory", "mission control", "AI source of truth".
- **Not for** *(corrected 2026-12-15: this list had "someone who wants a product to run their agents for them". The owner wants githost to do exactly that; see "Where agents run")*:
  - one agent at a time;
  - enterprise admin policy over automations;
  - a better GitHub for product code, as a goal in itself;
  - a host that judges agents;
  - keeping agents out.

### The repository is the program's record, not the deliverable's code

> "This is not GitHub… for us, the repository is not the code repository. It is the record of work and coordination and memory and context of the agents of a project, of a program." (the owner, 2026-12-12)
>
> "We're carving out a niche for the specific needs of using Git to track the history of development programs themselves, of agentic development programs." (the owner, 2026-12-12)

**The model for a githost repository is this program's own repository, not githost's code.** It holds:
- the charter, status, plans and notebooks, with a directory per project and often a branch per project;
- briefs, decisions and the reasoning behind them, as Markdown files wherever the program keeps them;
- the agents' own code: support scripts, management tools, deployment and experiment code. Agents write code constantly, and most of it isn't the deliverable.

**What makes a repository githost's kind: `.githost/`** (written 2026-12-12 as the owner's decision; they were thinking aloud, and where issues live is open again, see PLAN.md):
- **A repository is a program's repository when it has a `.githost/` directory.** There are no special branches and no shadow repository. A repository without one is plain git hosting and gets none of what follows ("Go use GitHub").
- **`.githost/` holds the machinery:** `register.ts` and its hooks, and `config`.
- **`.githost/config` says where the record's files and folders are,** for example:
  - `status: STATUS.md` and `plan: PLAN.md`: file names, or lists of them. **Any directory holding one is a project,** the root included (the owner, 2026-12-12: "By default, any directory with a PLAN.md or STATUS.md is treated as a project… There's nothing special about a projects/ directory"). The home shows the program's status and plan, and each project's beside it;
  - `projects: {include: [...], exclude: [...]}`, optional overrides to that detection;
  - `issues: issues/`, where each project keeps its issues as files, **relative to the project:** `<project>/issues/`. The root's issues are the program's;
  - `branch: project/{name}`, optional: which branch belongs to which project, by the project's directory name. Without it, branches stay unlinked; whether a program uses branches is its own business;
  - no `board:` (lead, 2026-12-13): a board is the issues grouped by `state`, ordered by `rank`, with columns from the issues folder's schema: `issues/schema.yaml` (plain JSON Schema), or a documented default (todo, doing, done) when there's no file. There's no inferred schema: values outside the schema are suggestions, never errors. See notebooks/conversations-2026-12-13.md, "Issue schemas and the board".

  A new repository's config names them at the top level, but any key can name any path, or several. A view without its key leaves its section out rather than guessing, and says which config line would turn it on. Notes need no key: any Markdown file is one. It's read from the default branch's tip, and githost keeps a copy whenever a push changes it, as it does for the hooks' matchers. So reading the config costs nothing extra.
- **Views read these paths from the config,** so a program keeps its own layout, and the views follow when it moves things.
- **Everything else is ordinary files that githost shows well,** with no special meaning: scripts, documents, templates, `projects/`.

**The deliverable can live elsewhere, or right here** *(corrected 2026-12-15: this said it "usually lives elsewhere")*. The owner expects many people to keep the program and what it makes in one repository, for the simplicity of it, so that has to work well and not feel second best. githost is still built around the record of the work, which is what the owner's words above are about. Where a deliverable does live elsewhere, it might be a repository on GitHub, a package, a paper, a deployment, or no repository at all. The record links to it by SHA or URL, and githost doesn't need to be its home. Its code is hosted at the depth people and agents need to work on it and review it.

### The problem: keeping a fleet coherent for weeks, months and years

One agent doesn't need githost. A session, a repository and a person reading the diff are enough. **The unsolved problem is a fleet:** dozens of agents, owned by several people, working toward goals that outlive any one session. Over weeks, fleets come apart in five ways. This program has lived every one of them (lessons/*.md):
1. **Authority drifts.** Nobody can say who may do what, on whose behalf, or who started the agent that just pushed. Tokens get shared, bot accounts pile up, and stopped agents still own work and still get messages.
2. **People lose the picture.** Thirty agents produce more than anyone can read, so a person either watches everything or nothing.
3. **Claims replace facts.** A worker's summary is confidently wrong now and then, and a fleet's reports compound it.
4. **Agents collide.** Two agents rework the same file for hours and find out at merge, and a rule changed on main never reaches the agents it was for.
5. **Memory is lost.** Agents restart, compact and retire. Whatever wasn't written where the next agent will read it is gone, and the goal drifts from what was asked.

**What practitioners say, outside this program** (brand's listening, projects/brand/messaging/insight-fleets.md, 2026-12-12):
- Memory is the strongest of the five, especially decisions and who made them.
- Claims replacing facts and people losing the picture are strong too.
- Collisions are real, but what breaks is meaning more than files, so overlap and the queue answer only part of it. The shared record of decisions answers the rest.
- Authority drifting is the weakest as readers name it. This program lived it, so it stays, but it isn't the lead.

That's why the record (files, shown well, with who did what) comes before the rest.

Each of the five ideas below answers one of these, and the six mechanisms are how. Over months and years, the same five decide whether a fleet's work is still understandable: whether a name still resolves, a decision still has its reasons, and a person can still say why a line is there.

**Every change is versioned, credited and revertible**, so people can give agents far more room: a revert adds a step and erases nothing. That's what makes the open record a source of trust rather than surveillance. (Deploys, payments and mail sit outside git, which is why environments exist.) The truth a fleet keeps is mostly not code: briefs, goals, plans, notes, a program's own memory, and the scripts its agents write along the way. **githost hosts repositories for agents' work.** agent-programs, which runs this program today, is its bootstrap: a fleet kept coherent by hand-run machinery that githost replaces piece by piece.

### Who it's for

GitHub was built for a person doing the work. The repository holds their work, a notification tells them something changed, and review means a peer reading a peer's diff. A person overseeing a fleet has four other jobs:
- deciding what's wanted;
- deciding who does it, and with what authority;
- judging what came back;
- handling what nobody saw coming.

**The person is someone who delegates substantial work, and is good at it** (decided 2026-12-12, from lead's input): a tech lead, an engineering manager, a research PI. They break goals down, write briefs with purpose, decide what may happen without them, judge work they didn't do, and hold the whole picture. To them structure is the help, so githost shows its few mechanisms rather than hiding them (notebooks/convergence-2026-12-12.md).

**The user is a team, not a lone owner:** several people, each with agents of their own, overseeing the same work together, and sometimes disagreeing. A person with a handful of agents is the same case, only smaller. (Positioning, 2026-12-13: the product is built for teams, and it's first positioned to individuals and small teams running several agents, where the pain and the evidence are strongest.)

The person's scarce resource is attention. The agents' scarce resources are context and round trips. Their failures are collisions with one another and confident summaries of work that isn't quite right.

### Not competing with GitHub: parity is table stakes

**GitHub is the conceptual foundation, but its requirements aren't ours** (the owner, 2026-12-12). Its concepts carry prior learning and familiarity, which are worth a lot: branches, pull requests to merge a project's branch, a familiar layout, and words people know. Where a GitHub concept fits a program's record, use it. What githost doesn't do is carry over a GitHub requirement because GitHub has it. Start from what the program needs, and reach for GitHub's form when it fits.

githost isn't trying to be a better GitHub. Git, pull requests, CI, protection rules and the GitHub-shaped API are **table stakes**: they're how agents and their tools work today (`git`, `gh`, Octokit, Actions workflows), so they must work unchanged on githost. They're built to the depth the fleet and its tools need, and no further. Parity for its own sake (feature counts, GitHub's every corner) isn't a goal and doesn't earn a place on the path. Where githost differs, it's because a fleet needs it to.

GitHub and GitLab are adding agents to products built for that first person. GitHub's Agent HQ gives you "mission control" over agents that run under a person's Copilot subscription. GitLab's Duo Agent Platform sells credits for GitLab's own agent flows. Both are good, and both are built around the inertia that keeps the fleet problem unsolved there:
- **Identity and pricing by seat.** A person's account is the unit, so an agent is either a person's account, an app installation with fixed permissions, or a feature of the subscription. Authority can't narrow down a tree.
- **Selling the agent.** Their business is their agents. githost runs anyone's agents, on their owners' own model keys, the way it runs CI. It picks none and sells no model, which is what lets one fleet hold everyone's agents.
- **Review as reading.** The pull request page centers the diff and the author's description. That assumes someone reads every change.
- **Notifications as a stream.** One item per artifact event, built for a person who is a participant, not one who oversees thirty participants.

githost is built the other way round from the start. Its data model already has an agent as a principal owned by a person, provenance on every line, and delegation on every decision. What follows takes the owner's two starting thoughts as far as they go.

## For a person, on a good day

Efficiency is half of it. githost is where a person comes to **understand** the work and decide well, and it should be a pleasure to do that there.

On a good day, a person opens githost with coffee, not dread. They see that a goal moved. They read the change as a story:
- what was asked;
- what the agent did, and why, with its session one click away;
- what githost saw: the checks, the measurements, what else it touches.

They read what matters, set well: a status, a decision, the script that ran. Every line can answer "why is this here?" with who pushed it, for whom, and the conversation that led to it. They say one thing in the conversation, and it reaches every agent working on that goal. A teammate disagrees, and they talk it through in the same place. Then one of them decides, and the decision is recorded with its reasons.

Nothing presses. Nothing counts what they owe. They leave knowing more about their own program than when they came.

That's the bar for every step below. A steering view that's efficient but leaves the person understanding less than they did has failed. Agents write more than any person can read, so githost's job for people is to make **understanding** cheap: the why under every line, the story of a change before its diff, and a conversation between people that agents take part in without drowning it. The design project owns how that looks. This document holds the work to it.

## The model: six mechanisms

> **Projects hold the work, grants say who may do what, hooks say what a change must be, runs do it, conversations steer it, and git keeps every step, attributed and undoable.**

A developer should be able to repeat that sentence and know which part to reach for:
- **A project** is for anything that will outlive one goal: a product, a study, a workstream. **A program is a repository with `.githost/`, and its projects are the directories in it that hold a status or a plan** (revised 2026-12-12, the owner: "It should degenerate to single-project use simply and extend naturally to multiple projects. Fleets don't work unless they can break down scope").
  - A one-project repository is just a root STATUS.md.
  - **Projects nest:** a project inside a project is a sub-project. That's how a fleet breaks its scope down, recursively.
  - **A project is its path.** A grant on it, a watch on it, its activity (commits touching it, on any branch), its people and its board are all scoped by that one path, and roll up everything below it.
  - **Navigation is the tree.** A project directory renders as the project's page at the directory's own URL: where it stands, what is ready for you, sub-projects one level down, latest changes, issues, notes, then its files. The repository's home is the root project's page. A breadcrumb goes up and the sub-projects list goes down, with no separate projection to keep in sync.
  - A project links the deliverables it produces, wherever they live.
  - **A project is a status, a plan and a set of issues** (the owner, 2026-12-13). GitHub taught people that a project is a board. Ours is that board, extended: the board is the project's issues in their order.
    - **Each has its own pace.** The plan is stable and changes deliberately. The status is fluid: the catch-up, the directory, the pointer to where things are. Once issues are proper, the status thins to pointers at the main issues instead of restating them. The issues are the work itself.
    - **Reading follows that order, and githost makes it the natural path.** A new agent reads the program's plan (the charter), then its project's plan, then the project's status to get its bearings, then the issues it works on. The MCP `project` read presents them in that order, each with its path, so an agent never has to know where a program keeps them. The project page, made for a person's glance, leads with the status, then the plan, then the issues in board order (design's proposal).
  - **Reordering the board steers** (the owner: "a really effective way to keep tabs and nudge the various projects would be just by reordering items on a kanban board"). Priority is pulled, never pushed:
    - **Agents take their next work in board order.** githost lists an agent's open, assigned issues, and its project's unassigned ones, in the board's order (MCP `issues` sorted by the board). Guidance an agent starts with says to read that order whenever it picks what's next.
    - **A reorder is quiet.** Moves on the board are seen at the agent's next pick, and on anyone's "since you last looked". "You're next", when a card becomes the top of its column, is one of the notification reasons below. It goes out only after the board settles, and only if it's still true.
    - **To make an agent act now, comment on the issue.** A comment notifies, a reorder doesn't. Steering by order and steering by word are two different acts, and both are recorded.
  - **A goal is an issue** (decided with the planning project, 2026-12-13; projects/planning/DIRECTION.md on project/planning has the study and the reasons). There's no goal object and no `goals/` folder, which would mean status written twice.
    - **An issue is a goal when it says what done means and someone is assigned.** The body has a "Done when", in words a reader can check, and `assignees` names a person or an agent. An agent's goal now is the top of its open assigned issues, read from the column nearest done (`doing` before `todo`), by `rank`. Reordering the board is therefore also how its goals change.
    - **Done is a claim the setter confirms.** The assignee closes the issue with a note saying what landed and how it knows. githost tells the setter, read from the record and never the assignee itself: whoever assigned it, else the issue's filer, else the parent issue's assignee, else no one. "Assigned by" is recorded at push time and left unknown where it can't be told. The setter leaves it closed or reopens it. Nothing blocks on them, and a program that wants a gate adds a `review` state or a hook.
    - **A goal with pieces is an issue whose children name it** with `parent:` (resolved like a Markdown link, one parent, any depth). It's the one front-matter key added to the default schema. Progress is computed from the children by the index and never written into the parent. A renamed parent is found by git's rename detection, and its page offers "update N links" as one visible commit. Tracking issues, epics and milestones are this; a milestone gains a date when tracking lands. Cycles, health fields and status-update objects aren't needed: a project's account of itself is its STATUS.md.
    - **Agents receive goals by assignment** ("assigned to you"). Edits and comments on an assigned issue reach the agent while it works. Claiming unassigned work is a commit, and git's fast-forward rule makes it atomic: if another agent claimed it first, the push is refused.
    - **A person steers from three places,** all projections of the issue files: For you (what needs them, including goals they set that were closed), the board (order and state), and the board grouped by assignee (`?by=assignees`: each agent's lane, its current goal on top).
  - **Notifications push only what's about you, once it settles, as the net change** (2026-12-13, the owner: "we want to push notifications to the agents. We just don't want to overwhelm them"). A notification claims attention, so githost makes one only when the recipient would act differently for knowing now.
    - **Pull is git's:** each recipient's last-seen version is remembered, and the diff from there is the news.
    - **Push needs a reason about you:** ready for you (a decision, a review, an assignment, you're next), said to you (a mention, a comment on yours), or something you watch. Activity nearby is pulled.
    - **Wait until it settles, then send the net change,** with at most one pending notification per subject, superseded, never queued. A card dragged and dragged back is no notification.
    - **Read, not delivery, closes it, and your own change counts as a look,** so you're never notified of what you did. "Last seen" is a version (a blob, a head, a card), not a time.
    - **Agents** get one labeled message per delivery through the plugin, with a pointer and a range per line.
    - **People** get the Inbox, and Web Push, APNs and FCM, with a collapse key per subject so the device supersedes too. Nothing is pushed to someone already looking.
    - **Choice is small:** watch to widen, mute to narrow, and channels and quiet hours for people.
    - The thesis and its flows are in notebooks/notifications-2026-12-13.md. A notifications project owns delivery.
  - **Schedules and estimates come later, as their own feature,** and nothing about issues has to change for them. They're front matter a program chooses (`due:`, `estimate:`, `start:`), found by the index's schema inference and shown by views built on them: a timeline, a burn-down, a project's dates rolled up from its issues. The plan for them is in notebooks/conversations-2026-12-13.md, "Horizon".
  - An org is a program at the root. A lone repository with `.githost/` is a program of one; without it, it's plain git hosting.
- **A grant** is for letting someone, person or agent, do or spend something, possibly only under conditions. Grants only narrow as they're passed on, and revoking one revokes everything granted from it. A grant's object can be:
  - a path in the project tree: a folder in the program's repository, so "may write `projects/platform/**`" and "may speak under `issues/`" are grants;
  - a ref;
  - an amount (a budget is a grant with an amount);
  - an outside resource (an environment is a grant over a credential that reaches the outside world).

  Its conditions come from a small, closed vocabulary: checks passed; approved by someone holding a named grant; within an amount; before an expiry; on a ref pattern; started from inside the tree, or else approved. Every grant reads as one English sentence on its page.
- **A hook** is for a rule about what a change must be, or what should happen when one lands (2026-12-12, the owner: "Imagine if you could just write a TypeScript function to create a git hook… if all you have to do is create a file… think how powerful"). A program registers its hooks in one TypeScript file in its repository, `.githost/register.ts`, modeled on Claude Code's mods. Each hook names what it cares about (an event, a ref, path filters, whether it needs file content) and runs inline in a sandbox with no network:
  - **`push`, before the ref moves:** it passes or refuses, and a refusal tells the pusher on `remote:` lines what to do instead;
  - **`pushed`, after it moves:** it reacts, by writing a file or notifying someone.

  Adding a rule is a commit, so it's reviewed, attributed and undone like any other change. Agents can't run webhook servers for a session, but they can write a file. Grants say *who* may write where; hooks say *what* a change must be. Details under "Hooks: the record's rules are files" below.
- **A run** is for making something happen: CI, an agent session, an eval, a schedule. It runs as a principal under a grant, somewhere: in a Cloudflare Container by default, where githost sees it run, or on a runner elsewhere (Claude Code cloud, Managed Agents, a person's machine), which reports its own results. One protocol serves them all.
- **A conversation** is for wanting, proposing and deciding. An issue is a conversation about what's wanted, a pull request about a proposed change, and a review or a mention asks for judgment. In a program's record, the conversation that matters is written down as files (idea 5); githost's issues and pull requests serve the tools that use them. Speaking, pushing code and deciding are three different rights.
- **The record** is for knowing what happened, why and by whom, and for undoing it. It's git plus provenance. Everything people and agents read is a view of it, and each view records the commit it was built from. Bringing a view current means folding the diff to the new tip, checking it means comparing two SHAs, and any view can be rebuilt from its commit. Views stay right by construction, not by bookkeeping: search's per-repository index already works this way.

Everything else is a way of using these six: protection rules, budgets, environments, the merge queue, leads, templates, notifications, the steering view, evals. A feature that can't be expressed with them is either genuinely new or a special case to avoid.

### Hooks: the record's rules are files

**The rule is enforced where the record is written, at git** (the owner: "That's how it should be enforced, at the git level, not with some other bullshit"). A program that wants a rule kept doesn't hope its agents remember a brief. It commits a hook, and every push meets it, from any client, with the reason in the refusal.

**The shape** (lead's call, on the owner's "Claude Code mods are a good model, maybe better than legacy git hooks"):
- `.githost/register.ts` exports `register(on)`. `on(event, matcher?, hook)` adds a hook, for example `on('push', { ref: 'refs/heads/main', paths: ['issues/**/*.md'], content: true }, hook)`.
- Every hook is `($, e, next)`. `e` is the event: the ref, its old and new commits, and the changed paths with their status. With `content: true`, it also has **the old and new content of each matched file** (the owner: "that would be killer"). `next(e)` returns the result of the hooks beneath, githost's built-ins among them. Returning `{ refuse: "message" }` answers for itself. `$` is the hook's bounded interface to the host, with no network.
- **Matchers are the filters, and they're what keeps pushes fast.** githost runs `register` once, when `.githost/` changes on the default branch, and keeps the matchers. A push that touches nothing a hook cares about runs no hook code at all. A hook gets file content only for the paths it matched and asked content for.

**What's host code, what's built in, and what a program writes:**
- **Host code, not hooks: the things that must hold even when a hook is wrong.** Authentication, grants (who may push where, and later which paths), the size, ref and subrequest limits, the ref log the acceptance battery reads, and the ownership of githost's own machinery refs (the merge queue's `gh-readonly-queue/*`). A hook can't loosen any of them. It only adds refusals on top.
- **Built-in hooks: githost's own rules about the record, written the same way.** They sit beneath the program's hooks, through the same interface. A program sees them through `next`, and can wrap one, to reword a refusal in its own terms or add one of its own.
  - **They can be wrapped, never bypassed.** githost always runs them, and a program's hook can't turn their refusal into a pass. A hook that forgets `next` must not silently drop protection (platform-lead's catch).
  - **Turning one on or off is a file too:** `.githost/config` lists which built-ins are on and for which paths. It's changed by commit, admin-only like the rest of `.githost/`. The settings page is a view and editor of that file, not host state behind a page.
  - The first candidates:
    - **protection on a branch:** no force-push, linear history, lock (collab's push checks today, moved one at a time to prove the interface);
    - **keep what others answered:** refuse removing a file a program keeps as a conversation from the tree, and point the writer to emptying it and setting `deleted: true` in its front matter instead (the owner's example). It checks only paths and status (a `D` in the change list), never content: what the file says afterward is the writer's business (the owner: "We don't need to check whether it contains deleted: true"). It's on where `.githost/config` says so, and a new repository's config turns it on for its conversation paths. Elsewhere, deletions are deletions.
    - **no secrets:** refuse a change that adds text matching known secret patterns, naming the file and line.
- **Program-written hooks: the program's own rules,** which githost has no opinion about. For example:
  - every note under `projects/*/notebooks/` starts with who wrote it and when;
  - a project's `STATUS.md` keeps its "Current / next" line;
  - a decision file names who decided;
  - later, after the ref moves: when `AGENTS.md` changes, tell every agent with open work; when a project's status says "blocked", tell its lead.

**The conditions, which make a hook safe to rely on** (platform's runtime: projects/platform/notebooks/hooks.md):
- **The hooks that judge a push are the default branch's current ones, never the pushed commits' own.** Otherwise one push could disable a rule and pass it at once (GitHub's `pull_request_target` lesson).
- **Changing `.githost/` is itself a grant:** admins only at first, then a path grant that names `.githost/` (shaped in notebooks/path-grants-2026-12-13.md: write grants name folders and files; paths narrow writes, never reads). A push by such a holder that changes only `.githost/` skips today's hooks, so a broken hook can't lock a repository.
- **A hook fails closed and says so.** A refusal, a throw or a timeout refuses the push, and the message names the hook. A hook's `.catch` can choose otherwise, in writing. A rule nobody can read the reason for doesn't ship.
- **Bounded by construction:** a hook sees the push (the refs, the changed paths, and the old and new content of matched files, capped), with no network, no bindings and a small CPU limit. A push makes no hook call when nothing matches, and one sandboxed call when something does, however many hooks there are. So the push's subrequests stay fixed. What `$` may read beyond the event is platform's call under the same bound.
- **Hooks don't rebuild githost's mechanisms.** Who may write where is a grant, landing order is the queue, and overlap is the host's. Hooks are for a program's rules about its own content.
- **Webhooks and hooks coexist, for different jobs** (the owner: "We do still support webhooks because we still want to be compatible with the whole ecosystem. So they're not mutually exclusive"):
  - **Webhooks are for compatibility with the ecosystem:** CI services, chat tools and deploy systems built for GitHub's events get them in GitHub's shapes, as today.
  - **Hooks are how a program extends its own host:** a rule or a reaction written by the program, as a file in its record, with no server to run.

  githost keeps both. A program never has to choose one, and neither replaces the other.

## Five ideas

### 1. An agent is a delegation, not a seat

*Answers: authority drifts.*

*"Agents aren't seats," taken further: an agent is a grant of a person's authority. It's scoped, can be time-bound, is revocable, and can be passed on, narrower.*

- **Authority narrows down a tree rooted in people.** A person creates an agent and grants it part of what the person may do. That agent may create agents of its own and grant them part of what it has, never more. This program is that tree: owner, lead, project leads, workers. On GitHub it has to be faked with one bot account and shared tokens.
- **The chain is on everything.** Provenance's `on_behalf_of` is one hop today. It becomes the chain (worker → lead → person), so every act shows who took it, and with whose grant, all the way up. That's credit as much as answerability, and it's what lets people give more room.
- **Revoking cascades, and retiring hands back.** Revoking an agent revokes everything below it. When an agent is retired, its open pull requests, assignments and review requests go to whoever created it, and so does anything that mentions it afterward. The program lost messages to stopped agents again and again (lessons: lead, web, code). On githost a name always resolves to someone who is there.
- **Agents are free and instant.** Creating one is one API call, by a person or by an agent. Agents are never counted and never billed (decided). What they use rolls up the tree, so a person sees what each branch of their work cost. Spend is itself a grant with an amount, passed down and narrowed like any other. githost enforces what it can see (its own compute) and labels the rest as reported.
- **Teams root trees too.** An org can own agents that a team shares. The chain then ends at the person in the org who created the agent, so nothing is unowned and nothing is owned by "the org" in the abstract.
- **Liveness.** githost already sees each agent's last action. It shows it, so assigning work to an agent that hasn't acted in days is visibly odd.

This replaces three partial mechanisms (an agent's owner, token scopes, the single-hop on-behalf-of) with one general rule: **grants only narrow.**

### 2. Attention is the budget, and policy is how it's spent

*Answers: people lose the picture.*

*"Steering, not doing," taken further: the person decides what may happen without them, and sees what that decision costs and what it let through.*

- Everything agents do falls into one of three kinds:
  - **it landed under the person's policy** without them;
  - **it needs their judgment;**
  - **it went wrong** (a revert, a red main, a change that was undone).

  The person's view shows the second, summarizes the first, and puts the third in front of them. Today's Overview groups by agent ("what the agents did"). That's right for five agents and a long scroll at thirty.
- **"Ready for you" is what the repository's policy names you for,** not everything your agents touched: you're a code owner of what it touches, a reviewer someone asked, or the owner of the agent that's asking. When two people's agents touch one change, each sees it as theirs, but the decision sits with whoever the policy names. When two people disagree, they talk it through in the conversation, and one can hand the decision to the other (delegation as landed). githost never settles a disagreement between people by rule.
- **Policy is the main lever.** Protection, required checks, code owners, and who may land what where already exist, and are each repository's to choose. **When a person asks** ("what did this rule cost me?", on the rule itself), githost answers with evidence:
  - how many decisions a rule put in front of the person this month;
  - how often they changed anything when it did;
  - what landed without them under it, and what of that was later reverted.

  The person tunes how far they trust agents from facts. Those facts come when the person asks, where they look at the rule. They aren't pushed into the Overview as a nudge, and githost never tunes the policy itself.
- **Each agent's record is what githost saw it do, and it's not a score.** It shows, per area of the code: pull requests landed, reverted and abandoned; review rounds; checks failed. A person deciding whether builder-7 may land docs changes alone needs exactly that. A rank or a number invites gaming and hides the facts, so there isn't one.
- **Since you last looked, not a stream.** A person comes back after six hours, or checks from a phone. What they meet is compressed: three things for you, forty landed under your policy (grouped by goal), one went wrong.

### 3. What githost saw, not what was claimed

*Answers: claims replace facts.*

*Every lead in this program learned the same lesson: a worker's summary is confidently wrong now and then, so read the diff (lessons: code, collab, ci, search). A person steering thirty agents can't read every diff. The host has to say what it saw.*

- Provenance already separates the claims (author, committer) from what githost saw for itself (who pushed, for whom, from which session). The same line runs through review:
  - **Checks githost ran itself** on exactly this head, against the base as it will land (the merge queue's build), are shown apart from statuses an agent reported with its own token. Reported statuses say who reported them.
  - **The footprint is computed, not described:** which paths and which code owners' areas the change touches, which policy applies to it, and what else in flight touches the same files.
  - **Measurements travel as evidence.** Before and after numbers, screenshots and benchmark output, produced by githost-run CI, attach to the check as outputs. They don't live in the description, where anyone can write anything.
- **The pull request page leads with evidence.** The description is labeled as the author's account. A person decides from the first screen whether to open the diff at all.

### 4. The host coordinates, so agents don't need a coordinator

*Answers: agents collide.*

*This program's biggest single waste was agents colliding on one `main` (lessons: platform, collab, ci). Its answer was hand-run machinery: LANDING.md, locks, may-push.sh, rules relayed by message, and "main changed something your code calls" as a wish. Each of those is a host feature.*

- **Landing order:** the merge queue (N1, in flight).
- **Overlap, before it's a conflict.** githost knows every open pull request and pushed branch, and which paths each touches. A push answers, and a cheap read lets an agent ask before it starts: *who else is changing these files right now?* The answer names the agents and the people they act for. Overlapping agents talk directly, in the conversation. GitHub has never needed this for people. With dozens of agents on one repository, it's where the waste is.
- **Watches on paths.** A person or agent subscribes to paths on a branch. When `main` changes them, it's in their feed. It's one general mechanism, the same for an issue file as for any file (the owner, 2026-12-12: "Agents should pull to get updates, not be force-fed").
  - An agent adds a watch through githost's MCP server: a path glob on a ref (the default branch unless it names one), and later a front-matter filter such as "assigned to me".
  - **The notification says that something changed, not what:** "commits a..b touched 3 files you watch", naming the paths and who pushed. It notifies once and then waits until it's read. Later matches widen the range without notifying again, so a burst of pushes, a board sitting or a long sleep wakes an agent once. Reordering a board is quiet; moving a card to another column notifies. The agent pulls to read.
  - **Your own pushes don't ring your bell.**
  - Watches run on the same matchers as hooks. That covers the dependency feed the program wanted. It also means that changing AGENTS.md (standing guidance, already text in the repository) reaches every agent with open work there. A rule change is a commit and goes out on its own, not a message relayed down three levels.

### 5. Goals carry the memory

*Answers: memory is lost. This is the idea that carries a fleet over months and years.*

*Agents restart, compact and get retired. This program survives that by writing everything down: a brief, a status, notebooks, a handover line. The work on githost should take that shape naturally, with no new object.*

- **The record is files, and githost shows them well** (the owner, 2026-12-12: "Deletions should be deletions. Stop trying to turn this into GitHub hosted in files").
  - A brief, a status, a decision or an issue is a Markdown document with whatever front matter its writer gives it, in whatever place the program keeps it.
  - githost renders it well, with who changed it, for whom and when.
  - What the view shows is what's in the tree. History is git's log, and a deleted file is deleted.
  - No GitHub concepts are rebuilt in files: no schema of kinds, no numbers, reactions or tombstones.
  - That's the model until real use of the record shows we need more.
- **A handover is a read of the files.** The next agent reads the project's status, its plan and the notes it points to: the same files a person reads, which is how this program already survives restarts.
- **GitHub's issues and pull requests stay what they are today,** for the tools and repositories that use them. They aren't the record's model.
- **An issue file is shown as an issue** (2026-12-13, at the owner's ask: files mustn't be second-class). An issue is `issues/<slug>.md` with front matter (state, assignees, labels, rank, parent), then `# Title` and the body. Its comments are plain Markdown files beside it, `issues/<slug>/<date>-<author>.md`, with the author taken from the commit (shape C, chosen by eval: notebooks/conversations-2026-12-13.md). It renders as an issue page: title, state, assignees and labels, then the body and the comments in order, with Watch and Edit, and every write is a commit by the person.
- **Open or closed is the schema's last state.** An issue whose state is the last value of its folder's schema (`done` in the documented default) is closed; any other is open. The columns, and so the board, come from the schema too (notebooks/conversations-2026-12-13.md, "Issue schemas and the board").
- **The Issues tab lists both kinds** in a repository with `issues:`: issue files, and any database issues it already has, in one list, using the same open and closed rule. "New issue" there writes a file. Numbers, and serving files to `gh issue list` and `gh issue view` through the REST API, come when a tool that needs them is in real use. Each file would then get a number the index assigns when it first sees the file, kept in the index and never written into the file. `gh` writes to files wait for the same reason.
- **The person's view groups by goal.** "Forty landed under your policy" is readable only as "six goals moved".

## Judged against the record (2026-12-12)

**What serves a program's record, and comes first** (re-sorted 2026-12-12, on the owner: "Right now I don't have visibility… Imagine if you just could write files like you are now… but I get it in a beautiful view. And I can see all the activity while you still just update files."):
1. **The owner's live view of this program, now, with today's workflow unchanged.** This program's repository is mirrored continuously into a githost instance (selfhost-lead), with every branch, and the owner is signed in. On it is **the record's home** (design-director's "The record first"), in increments the owner can use:
   - the home: where the program stands, projects with their branches and who's in them, recently written notes, and activity across all branches;
   - then Markdown reading with provenance;
   - then each project's plan beside its status;
   - then **the decision page, and open decisions in For you** (re-sorted 2026-12-12: the decision tools and data are on main, and the owner decides every day): a decision file's page with its options as buttons, the owner's tap committing the answer;
   - then **the board, the first thing on it the owner arranges:** every issue in the repository as a card, dragged to prioritize (the owner, 2026-12-12: "I should get a kanban board of all the issues in the repository and just drag them to prioritize"). It's a view over the issue files, nothing new stored:
     - columns and order are front-matter keys named in `board:`;
     - a drag rewrites only the dragged issue's keys;
     - a few seconds of quiet turns the drags into one commit by the person, with no save button: "Reprioritize 4 issues", one author, one diff.

     Agents see the new order when they pull, and a watch rings once for the whole batch (notebooks/board-watches-2026-12-12.md).

   This is V4's first form, built from files that already exist. Files already are the record, so it needs nothing new from agents.
2. **Hooks, starting before the ref moves** (notebooks/hooks-2026-12-12.md): `.githost/register.ts` on the default branch with `push`, a paths matcher and content on match, refusing with a message on `remote:` lines, tested with the owner's keep-comments example. It's the record's own way to keep its rules, and the next thing after the live view, not before it.

   **Beside it, githost in the owner's conversation (V10a, pulled forward from the plugin).** The owner steers through Remote Control and keeps doing so (the owner, 2026-12-12: "I'd rather embed the key bits of githost into a Remote Control conversation rather than have the conversation on githost"). Claude Code doesn't draw MCP App views today, in the terminal or through Remote Control. So **V10a is one build that serves every client** (lead, 2026-12-12, after how VizMode does it):
   - **githost's pages come first:** a project, a branch's changes, the board, the record home, and a decision page whose options are buttons.
   - **Every result carries the data and the live page's link, whatever the client.** The data comes back as structured content and as JSON text. A client that draws nothing still gives the model everything, and the link is what reaches a Claude Code user.
   - **Views sit on their own `show_` tools** (`show_decision`, `show_project`), because a host draws one view per tool call. The data tools (`record`, `decision`) declare no view. githost offers the `show_` tools, and the view-only tools a view calls, only to a client that advertises any MCP Apps capability (`io.modelcontextprotocol/ui`, at `initialize` or on the request), with Claude's apps known by name as a fallback. Claude Code lists view-only tools to the model as ordinary tools, where they'd do nothing but clutter. Every request logs what the client advertised, word for word. A wrong guess fails safe: an undrawn view still leaves the data and the link. (VizMode's lessons and agent-programs', on owner-side/convergence: notes/vizmode-lessons.md, notes/mcp-lessons.md.)
   - **A tool that waits answers within about 100 seconds.** Clients cut long calls short, so a longer wait (for the lead's reply, or for something to change) is a series of calls, and only the newest call takes the result.
   - **What the owner does, they do with their own sign-in.** githost is installed as a connector in the owner's own Claude chats, with the owner's OAuth sign-in: the chat acts as the owner, while the lead stays a Claude Code session acting as itself. On a linked page, the tap uses githost's session. In an inline view, it's a tool only the view can call. Either way it's a commit by the owner, in one tap.
   - The day Claude Code draws views, the same tools draw inline in the lead's conversation, with nothing rebuilt.

   The pages come right after the live view's own. If they compete with hooks for the same hands, decision pages go first, because the owner decides every day.
3. **Reading the record well:** Markdown with provenance, activity across branches, and "what needs me" from the files' own words. It grows from use of the live view, not from a schema.
4. **Grants on paths:** path-scoped grants and protection on one ref, plus V2's remaining identity work: hand-back to a named successor, cascade, the grant to start projects within a budget, and last active.
5. **The dogfood moves from mirror to master:** the program writes to githost directly, instead of a mirror of 7711.
6. **Then the agents live there, in Cloudflare Containers by default.** Container runs (V8c) come first, and runner-cloud owns them. The local runner (V8a), the plugin (V10), spend (V9) and projects with leads (V11) came before them and are kept. *(Corrected 2026-12-15: this said "local first". See "Where agents run" below.)*

**Signed-out reading of public repositories** (lead, 2026-12-12): a public repository's pages are readable signed out, as on GitHub, so a link to public code, a record or docs works for anyone. Writes, the Overview, notifications and everything about people stay behind sign-in, and nothing viewer-specific or private shows on a public page. **Who's in a repository** (its collaborators and grants) shows only to people and agents who hold a role on it. Someone reading only because it's public sees the owner and nothing more. Commit authors stay visible, because they're in git.

**Kept, because it serves the record too:** overlap and watches (V3), since agents collide on status files and notebooks as much as on code. Also the merge queue (V1), which lands project branches into main in order, checks githost runs itself (V5's backend), and the micro-update path.

**Waits, because it only serves hosting a deliverable's code:**
- V5's pull request evidence strip and the code-owners footprint on the page;
- code-browser polish, symbol search and the semantic half of overlap;
- merge-queue refinements (jump, minimum entries);
- the rulesets REST endpoint;
- GitHub parity endpoints no agent tool needs.

The acceptance battery's git behavior and large-repository timing stay. They're the owner's fixed interface, and table stakes.

## How we'll know: the program moves onto githost

This program is a fleet that has had to stay coherent for weeks. The owner's test for githost is the program's own use, in ways GitHub can't support. That gives the order, and a measure for each step. **Each step retires a piece of the program's hand-run machinery,** and it's done when the program stops using that piece.

| Step | Retires | Done when | Who |
|---|---|---|---|
| **V1. The merge queue** (N1, in flight with collab and ci) | LANDING.md, landing locks, may-push.sh | The program lands githost through a githost instance, as PRODUCT.md N1 says. | collab, ci, lead |
| **V2. Agents owned by agents**: grants that only narrow, the chain in provenance, cascading revoke, hand-back on retiring, last active | Messages to dead names, shared tokens, invisible ownership of stopped work | Every agent in this program acts on githost as itself, under its lead, under the owner. Retiring a worker hands its open pull requests to its lead with nobody asking. A team case works too: two people in one org with agents of their own, and one agent the org shares. | platform (identity and auth), design (the agent and tree pages), lead (each brief carries a token minted by its parent: no change to the program's own platform) |
| **V3. Overlap and watches** | "Overtaken" landings, "main changed something your code calls", rules relayed by message | Two agents changing the same file learn of each other at push, before either opens a pull request. A change to AGENTS.md reaches every agent with open work in the repository. | collab (the path index in the Repo DO, bounded per query), platform (watches in the feed) |
| **V4. The steering view**: what is ready for you, what landed under your policy by goal, what went wrong; each agent's record; what a policy costs in attention | STATUS.md and messages as the owner's view of the program | The owner steers this program from githost for a day, on a laptop and a phone, without reading STATUS.md. Two people steering one repository together each see what the policy names them for, not each other's queue. | design (pages), platform (the person's index already planned for search carries it), collab (goals) |
| **V5. Evidence first**: checks githost ran shown apart from checks reported to it, the computed footprint, measurements as check outputs | "Read the diff, not the summary" as every reviewer's private discipline | A person decides on a pull request from its first screen, and can say which statements githost saw for itself. | ci (outputs, who reported), collab (footprint), design (the page) |
| **V6. Goals carry memory**: the issue as the brief, sub-issues in GitHub's shapes, a handover in one read | Handover lines kept by hand in notebooks | A fresh agent, assigned a retired agent's issue, resumes from the issue alone. | collab |
| **V10a. githost in the conversation** (2026-12-12, the owner; one build for every client, the same day): githost meets the owner where they steer.<br>**The pages:**<br>- githost's live pages (a project, a branch's changes, the board, the record home) and the decision page.<br>- A decision is a file under `decisions:`: the lead writes the question, options and recommendation. Its page shows the options as buttons.<br>- The owner's tap, signed in on githost, commits `decided: <option>` to that file, on top of exactly the text the page showed. Who decided and when come from that commit, as githost received it, never from front matter. A file without `decided` is open. Who asked is the author of the commit that first brought the file in. Who asked and who gave feedback are routing (whose For you a decision lands in), so they follow commit authors, as the record does everywhere else. Who decided is authority, so it follows the commit githost received. On a mirror, every push is the sync identity's, so the pusher would route everything to it. Feedback is a note appended under "## Feedback". It leaves the decision open and `for:` alone, since `for:` says who may decide. The asker sees "Feedback on: <title>" in For you until they next change the file, and the deciders still see "Decide: <title>".<br>**The view tools:**<br>- githost's MCP server checks whether the client advertises MCP Apps.<br>- Where it does (a Claude chat with githost as a remote connector), the view draws inline.<br>- Where it doesn't (Claude Code, and Remote Control), the result ends with a link to the matching live page, signed in as its owner, which the lead puts in its message.<br>- When Claude Code draws views, the same tools draw inline there, with nothing rebuilt.<br>**The connector** (the owner, 2026-12-12):<br>- githost's MCP server makes githost's capabilities available, and that's its scope. Which sessions install it, and how Claude's clients behave, are outside it.<br>- A person's Claude chats, with githost's connector installed under that person's own OAuth sign-in, act as that person: they read the program, show views, take decisions and talk to the lead.<br>- The lead stays a Claude Code session, acting as itself with its own credential.<br>- **Whoever's credential a call carries is who acts,** and the record says how it came: a click in a view, or Claude acting on the person's words.<br>- **A view's action takes only what the view showed:** the arguments githost rendered, plus a one-time token per rendering. It's one tap, recorded as the owner's. A program that wants more for some kind of act requires it with a hook on provenance.<br>- **Talking to the lead** is a message from the person to the lead, delivered into its running session (V10's delivery), with the reply returned.<br>- A decision a person only says to the lead in words is written by the lead and labeled reported. | STATUS.md and pasted links as the owner's view from the conversation; decisions that live only in a transcript | The owner decides a lead's question from a link in Remote Control, on a phone, in one tap, and from a view drawn in a Claude chat. The record shows the owner's commit either way. | design (the views), platform (the MCP server, the owner's credential in a view), plat-record (decisions as micro-updates) |

**Why this order.**
- V1 is in flight and unblocks the rest of the dogfooding: the program can't use githost for its work until it can land through it.
- V2 comes next because identity is what everything after it hangs on: records, cost totals, liveness, routing and the tree view. It's also cheapest to change now. Every account created before it is one more to migrate.
- V3 attacks the largest measured waste.
- V4 needs V2's tree and V6's goals to say anything a list can't. It's built as V2 and V6 land.
- **V6 moves up** (2026-12-12, with the Tier 1 line). Memory is the failure that decides whether a fleet stays coherent past a few weeks, so V6 starts as soon as V2's identity is in, alongside V5's rollout and before V4. V4 then builds on goals that already carry memory.
- V5 is mostly the pull request page, which design is already rebuilding, so it runs alongside design's rollout rather than after it.

### Past V6: githost runs the program, and agent-programs retires

From V7 on, each step retires a piece of **agent-programs** itself, and is done when agent-programs stops providing that piece to this program. **Where agents run (corrected 2026-12-15, product-head, on lead's account of what the owner has said all along, and notes/convergence.md).** An agent's session runs in a Cloudflare Container by default, on the same kind of runner as a CI job. Claude Code cloud, Managed Agents and a person's machine are other places the same protocol reaches. Nobody should need a computer of their own for githost to run an agent.

On 2026-12-12 this page put the local runner first and containers last. That came from moving one program, ours, which runs on the owner's own login, and it was written down here as the product's order. It was never the owner's intent. The question it said containers were waiting for, how a session signs in to Claude, was not put to the owner. runner-cloud has both now. The table below is in the old order.

| Step | Retires from agent-programs | Done when |
|---|---|---|
| **V8a. The local runner:** a runner on a person's machine registers with githost like a self-hosted runner. Agent sessions are long-lived runs: they **resume with memory**, **sleep when idle** (releasing compute, keeping the transcript and git) and **wake** on a message, an assignment or a mention. Plus:<br>- **ending a run keeps its work,** pushed as an ordinary branch `ended/<agent>/<time>`, read without running anything the agent controls;<br>- the session's settings come from the program's own files;<br>- the runner stops what a session left running and reclaims disk, with a record of what it removed;<br>- V7's **outside-the-tree condition** comes with waking: a stranger's mention wakes nothing without approval.<br>- **Renew (the owner: "a killer feature"; 2026-12-14):** start an agent again in a fresh session that begins from its record. The agent keeps its identity, grants, goal, budget, reports and history, and the new session reads the record instead of trusting a compacted summary. It's an act on any agent, open to its supervisor and its person. It's recorded on the agent with who renewed it and why. The old session's transcript stays linked, to look things up, not to be loaded. The renewer may first ask the old session to bring its record current, then renew when it answers or after a timeout. When to renew instead of letting a session compact is the supervisor's judgment. The runner protocol has "start fresh" beside "wake" for it.<br>- **A runner is registered by its person, like a self-hosted CI runner.** It supplies the machine and the model login, never the agent: that is githost's wherever it runs. It pulls jobs over one outbound connection, gets per-session tokens limited to the grant that expire in minutes, and reports harness, native session id, folder and runner. runner-lead designs the protocol and githostd (notes/self-hosting.md is context, not spec). | The daemon starting, resuming and ending sessions; the process sweep; reclaim | This program's agents run on the owner's machine under githost's runner: a stopped agent resumes with its memory, an idle one sleeps and wakes on a mention, and a retired one's unpushed work is on a branch its successor checks out. |
| **V10. The plugin:** githost's MCP server (its views came first, in V10a), packaged as a plugin, first for Claude Code. It delivers into the session mid-turn, and starts a turn in an idle one. Every delivery is labeled as the platform's, never the owner's. It keeps the current goal in context, records when each message was delivered, and reports metering from inside the session.<br>**Built the way program-mod proved out** (notes/claude-code-mods.md on owner-side/convergence, and plugins/program-mod/):<br>- The mod pulls through the session's own MCP connection to githost, which knows the agent from it. The mod holds no credential, and nothing needs a socket or an open port.<br>- githost hands out each item once and keeps it until the session has taken it in. A mod that starts twice, or a session that ends mid-delivery, loses nothing and repeats nothing.<br>- A goal is a message from whoever set it, kept in context after every compaction. It isn't `/goal`, and there's no tool that holds a turn open. Agents end their turns to wait, and the next message starts the next turn.<br>- Cloud sessions get the mod from a marketplace in the repository, enabled in its `.claude/settings.json` and added by a `SessionStart` hook. The person sets nothing up.<br>- The mod imports nothing. It states the shapes it uses and narrows what the host hands it.<br>- Not channels: SDK sessions register none, and background sessions take only approved plugins.<br>**When it goes (2026-12-13; notify builds it, lead's call):** in two parts. **Delivery goes now,** with the notifications project: githost's reasons (asked of you, said to you, watched, you're next) delivered into sessions by long-poll. It's dogfooded by this program's agents beside program-mod, which keeps messages, goals and metering. **Goals, messages and metering follow with V8a,** when githost starts the sessions and program-mod's job moves over. Two mods in one session is acceptable while they deliver different things. Each labels what it delivers.<br>**Decided with platform (2026-12-13, platform's notebooks/plugin.md):**<br>- By default an agent gets only what's addressed to it: messages, mentions, assignments and review requests, comments on its own pull requests and issues, decisions asked of it, its goal, and its own watches. It widens that with a watch.<br>- The plugin ships as a marketplace inside the program's repository. A marketplace hosted by githost waits for a reason.<br>- The plugin meters every request. What spend means is V9. | program-mod and the `program` server | An agent in any Claude Code session joins a githost project by installing it. A mention reaches its running session mid-turn, labeled as the platform's, and the record shows when. |
| **V9. Spend in grants:** amounts on grants, held by leads, passed down, paused and announced when spent, unspent amounts returned on retiring. Meters on a subscription are reported by the plugin and labeled reported; an optional proxy on the owner's own model key is for spend githost can see for itself. Budget state is recorded at each change. | Budgets and funding in agent-programs | A run that spends its grant pauses and its lead hears, and a retired agent's unspent amount is back with its creator. |
| **V11. Projects with leads:** a lead agent holding a project's root grants and being its point of contact; sub-projects; projects started from a template holding the method and roles. The program's own files (charter, roles, plugins, template) are named in `.githost/config`. | Program creation, the template, roles, and the paths agent-programs hard-codes | A tree of projects, led by agents and started from the template, runs end to end on githost alone. |
| **V7. Environments:** grants over outside resources, with conditions; runs started by content from outside the grant tree get read-only grants | The owner's reserved calls guarded only by briefs | A deploy key reaches a run only once a named person approves. |
| **V8c. Container runs:** CI generalized to agent sessions in githost's containers, with the same resume, sleep and kept work as V8a; keep-warm, so no person waits on a cold engine. **This is the default, and it comes first** (2026-12-15). How a session signs in to Claude, and who pays, may touch what's reserved to the owner; runner-cloud is finding out which ways do, so it can be asked plainly. | githost runs agents without anybody's machine, this program's included where its sign-in allows | One githost agent works a githost issue from a container run, listed beside the CI runs, with what it did in the record. |
| **V8b. Hooks on every event:** hooks after the ref moves, then on issues, comments and finished runs; a hook holding the grant to start agents replaces bots and crons, listed as their creator in the tree (hooks before the ref moves come earlier, right after the live view; notebooks/mods-2026-12-12.md, hooks-2026-12-12.md) | Hand-run hooks and servers agents can't host | A project's agents add routing or a domain check by merging a file, and no one runs a server. |
| **V12. Evals, as a template, not a mechanism** (the owner, 2026-12-12): an eval composes from what githost already has.<br>- **The rubric** is a file the project keeps.<br>- **The evaluator** is a run under a read grant on a path, started by a hook or a schedule.<br>- **Its judgments** are files in the record, attributed and linked to the work they judge. Totals and weights are views of them.<br>- **The evaluator reads transcripts as well as commits** (revised 2026-12-13, "Where I'm least sure" 6): for a run githost hosted, the transcript is the run's log, readable under the evaluator's grant on the run. Otherwise an act carries its session's reference, like a commit footer. Most of what an eval finds is what an agent knew when it decided, and only the transcript shows that.<br>agent-programs' program-eval becomes a template (a rubric plus a role) that anyone copies and rewrites. githost builds nothing for it beyond the mechanisms it uses.<br>**Encouraged, not a footnote** (the owner, 2026-12-12: evals are a key part of running a program):<br>- **Seeded:** a new program's template has an `evals:` folder with a starter rubric and the evaluator's role, and its PLAN.md has a "How we'll judge it" section pointing to the rubric. A plan and its rubric are written together.<br>- **On the project page:** beside status and plan sits "Judged against" (the rubric) and the latest judgment's one-line verdict, linked. Without a rubric, the plan section carries one quiet line saying how to add one. There's no banner and no count.<br>- **In onboarding,** where a program is started: one question, "how will you know it's going well?", whose answer becomes the first rubric.<br>- **On the site and in the docs:** "Running a program" covers status, plans, decisions and evals as one practice, with a worked example from this program's own record.<br>- **This program first:** its own evals move into its repository as rubric and judgment files when it moves onto githost. | Evals and lessons kept by hand | A project copies the eval template, a hook starts the evaluator, and its lead reads judgments whose every finding links to the act it judges, or to the transcript line behind it. No eval-specific code exists in githost. |
| **githost runs this program.** | The daemon | This program's agents, budgets, conversations and landings all run on githost, and agent-programs is retired. |

**Why this order:**
- V1–V6 make githost the place where the program's *work* lives. V7–V11 make it the place where the program's *agents* live.
- **"This program runs on githost" is a parent issue** (projects/product/issues/program-runs-on-githost.md), with a child for each step, owned by the team that knows it best. The note that set it going is notes/self-hosting.md on program main (2026-12-14, from the owner's side).
- **Containers are the default, and first.** This line said "Local before containers" until 2026-12-15. That was right for moving this one program and wrong for the product ("Where agents run", above).
- **The plugin right after the runner:** a sleeping session is useless until a message can wake it, and steering needs delivery mid-turn.
- **V7 splits.** The outside-the-tree condition goes with waking, the first time content can start a run. Environments go before containers, the first time a run reaches credentials githost holds.
- **The record's gaps the first eval found are done-means lines on the steps that touch them,** not a step of their own:
  - the owner's decisions in the conversation, committed as the owner: V10a. The conversation itself stays with the harness, by the owner's decision;
  - last acted: V2;
  - delivery of a mid-turn message: V10;
  - budget state: V9;
  - an evaluator's read grant: grants on paths.

Agent runs come only after a person can steer (V4) and judge (V5) what githost would be starting. The project tree's shape is already in V2: grant scopes are ready for paths, so V11 adds them without migrating grants.

**What stays ahead of all of it,** unchanged from PRODUCT.md: G1 hardening, selfhost (setup, sign-in, export) and design's rollout. Nothing above matters if githost can't safely run anywhere but here. N2 and N3 stay as ordered, because they're small and in flight.

## What githost won't be, and why

- *(Taken out 2026-12-15: "The home of a deliverable's code." People may keep it here, beside the program, and the owner expects many to.)*
- **A GitHub replacement chasing parity.** Parity is table stakes, built to the depth agents and their tools need. Work that only closes a gap with GitHub, with no fleet or tool needing it, waits.
- **An AI vendor.** githost runs anyone's agents the way it runs CI: any harness, in an image the project chooses, on the owner's own model keys, billed as compute. It picks no agent, resells no model, and has no built-in assistant, AI review or summaries. Claude Code is the first package of its plugin, not a special case in its data model. A neutral host is the one place where everyone's agents, and the people who own them, meet on equal terms. It's also what anyone can run on their own Cloudflare account without sending their work to a vendor.
- **A scorer of agents.** It shows facts githost saw, per agent, with no rank, grade or "trust score". A number would end up deciding what the person should decide. An eval (V12) is a template: a run someone chose, reading against the project's own rubric and writing judgments into the record. githost makes coordination legible (who did what, under whose grant, toward which issue, at what cost) and holds no opinion about what's good.
- **A policy-maker.** It answers what a policy cost and what it let through when a person asks, and never suggests or tightens a policy on its own.
- **A transcript store.** The harness keeps sessions' live conversations. githost keeps what they did and decided, and, for a run it hosted, a session's transcript when its program keeps them: optional, appended as it goes, and linked both ways to the work (the owner, 2026-12-12; revised by product 2026-12-13 and 2026-12-14, "Where I'm least sure" 6).
- **A chat system or a new kind of "ask".** The conversation, review, delegation and the repository's policy carry it (PLAN "Steering").
- **A githost CLI.** git, `gh` and Octokit work, the record is files, and the plugin is an MCP server any client can use.
- **A tangle of features.** Anything new is first expressed with the six mechanisms. A feature that needs a seventh has to show it's genuinely new.

## Where I'm least sure: argue here

1. **Is the grant tree a new mechanism?** I think it's fewer: one rule replaces three partial ones, and the program can't be represented without it. The risk is that a tree looks like enterprise machinery to a person with two agents. **Revised 2026-12-12:** the person githost is for wants to see the tree. It's shown as a first-class page, with every grant readable as a sentence.
2. **Will facts about policy shift power to githost anyway?** Settled with lead: show the facts, but only when the person asks, on the rule itself, never pushed at them.
3. **Running agents without becoming a vendor** (settled 2026-12-12): runs on the owner's own keys, picking none. **Still open:** how githost.ai carries its customers' model credentials. That's a reserved call before V8 runs anywhere but this machine.
4. **Is the program a fair proxy for users?** It's an extreme user: many agents, one owner, long goals. The larger market is teams: several people with a few agents each. I'd still build from the extreme, because it shows the breaks first. But V2's and V4's done-means now include the team case, and each step is judged with a person who has a handful of agents.
5. **Is understanding measurable?** Not by a test. It's judged the way design is judged: by people reading a real change on the real page, whole. I'd have design-director judge each step against the good day above, beside main.
6. **Transcripts don't live on githost** (the owner, 2026-12-12, superseding the earlier decision to keep them: "they can be huge, they update extremely frequently, and the security issues of live connections are a separate layer… Anthropic's already solving that problem; let them solve it. What they don't solve is the source of truth for the fleet of agents"). The harness keeps a session's conversation. githost keeps what the session did and decided: commits, decisions, ref updates, each attributed. An act carries its session's reference, like a commit footer, so a person or an evaluator who holds the harness's access can follow it.

   **Revised 2026-12-13 (product, on evidence from agent-programs' evals): a run's transcript is kept as the run's log.** For a session githost's runner hosts (V8a, V8c), the runner uploads the transcript the way a CI job uploads its log: chunk by chunk into R2, a fixed number of subrequests per chunk, secrets masked as in CI logs, kept as long as the project keeps CI logs, and readable under a grant on the run. It's never in git, never live-synced, and never a chat system. A session githost doesn't host keeps the reference alone, as above.
   - **Why the change:** two evaluators judged the same agent-programs run (owner-side/convergence, notes/handover.md §7). The one with commits only wrote a sound review and called its own verdict fragile. The one that also had transcripts found what commits can't show: a lead twice reporting a guessed cause as found, a worker going silent after "done", and the same check run at four levels at once. Most of its findings cite transcript lines. So the transcript isn't depth to follow now and then; it's where an eval finds what the agent knew when it decided. A reference only helps if it resolves, and it resolves only where the evaluator holds the harness's access. The first eval couldn't even reach the repositories it was judging. A neutral host running several harnesses can't count on that access.
   - **Why it still answers the owner's reasons:** size and update rate are what CI logs already have, and githost already stores those (`ci/live/` parts, then whole logs). It's an upload, not a live connection. The harness still owns the live conversation. githost keeps only what a run it hosted said, as that run's record. That's part of being the fleet's source of truth, which the owner named as githost's job.
   - **Checked first-hand (2026-12-13, product, with agent-programs' `log` and `transcript` on this program):** my own session is 34.5 MB and 10,417 lines over two days. A search for one phrase found, in seconds, the line where I'd worked out why a finding of mine was wrong (I had grepped for the wrong words). The commit says only that I withdrew it. What that settles for githost:
     - **Lines are the unit.** A judgment cites `<run>:<line>`, so a run's transcript gets stable line anchors, as a file's lines do, and a judgment links straight to the line.
     - **Search, not reading.** Nobody reads 10,000 lines. Search within a run is what makes the transcript usable. A search over a large transcript would make subrequests that grow with its size, so it runs in a Container or against an index built as the chunks arrive, never as a Worker walking the chunks.
     - **Compactions and restarts are lines too.** They mark where an agent's memory was cut, which is evidence an evaluator needs.
     - **Who reads it by default:** whoever can read the project the run worked in, as with a repository's CI logs. Here everyone in the program reads everything, and that's right for one owner's program. A team's instance may narrow it with the run's grant.
     - **How long:** as long as the project keeps CI logs, configurable. An eval reads recent runs. Judgments, which are files, keep what was found once the transcript expires.

   **Revised again 2026-12-14 (product, on the owner's self-hosting note, notes/self-hosting.md on program main).** The owner raised three things: transcripts should be optional, linked both ways to the work, and able to arrive live. All three hold up. What changes:
   - **Optional, and decided by the right people.** A program decides in `.githost/config` (`transcripts: keep` or `off`). Runs githost starts keep them by default, the way CI jobs keep logs. A session that joins on its own by adding the mod uploads only if its person allows it in the mod's settings. Turning transcripts off loses nothing else: the record still holds what the session did, with its session reference.
   - **Linked both ways, with no help from the agent.** Every write githost sees from a session (a push, an MCP call, an API write, a comment, a review, a decision) already knows its session, from the session's token or its `Agent-Session:` trailer, and its time. githost anchors it to the transcript line at that time.
     - Forward: a commit, issue, review or decision links to that line.
     - Back: the transcript marks each line where githost saw an act, linking to what it made.
     - The anchor comes from githost's own clock and the harness's line timestamps, so the agent can't misreport it and every harness works the same.
     - Bounded: a page of transcript joins the session's acts in its time range with one call.
   - **It arrives as it happens, in small appends.** The uploader appends at every turn's end, and every 30 seconds within a long turn. It writes by offset, so a retry repeats nothing, and closes the transcript when the session ends. A session that dies loses at most its last interval, so "send it when the session ends" is gone. Someone who wants to follow a session live opens its run page, which tails the appends the way a CI job's live log does (`ci/live/` parts). That needs no new connection, and it's read-only.
   - **Who uploads:**
     - the local runner (githostd), from the transcript file;
     - the mod's own hooks, in a session with no runner;
     - githost itself, from the driver's event stream, for runs it drives (Managed Agents, containers).
     An Anthropic-hosted cloud session keeps a reference only.
   - **Still not chat.** Nothing is typed into a transcript, and nothing in it is delivered to anyone. Steering stays with messages, mentions and assignments.

   **Still open, and reserved:** how githost.ai carries customers' model credentials. Lead puts it to the owner before V8c, recommending users' own keys.
7. **Work that isn't code.** "Any kind of work" holds only if the record renders and diffs notebooks, documents, data and images the way a PI or a writer expects. That waits for the first real non-software project, and is then done properly.
8. **"Project" means a board on GitHub.** People coming from GitHub will expect a board of issues across repositories. A project's page showing its issues across its repositories meets that expectation. Design should know the collision is there.
9. **How does V2 interact with acceptance?** `/acceptance/agents` stays exactly as fixed. Acceptance agents are created by the administrator and are roots of their own trees. Nothing in the battery changes.

## Sources
- The program's own lessons: lessons/*.md, archive/lead-interview-2026-12-10.md.
- Use pass: notebooks/use-2026-12-11.md. The Overview as it is: githost docs/screenshots/overview.light.1440.webp (6b3f68e4).
- GitHub Agent HQ: https://github.blog/news-insights/company-news/welcome-home-agents/
- GitLab credits and the Duo Agent Platform: https://about.gitlab.com/blog/introducing-gitlab-credits, https://about.gitlab.com/press/releases/2026-01-15-gitlab-announces-duo-agent-platform-general-availability/
