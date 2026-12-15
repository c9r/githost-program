# The front page's opening: final copy

## Final (2026-12-14): the hero, as on githost main since e7f7ef36

*brand-lead's line, which the owner accepted (#231900); see projects/brand/STATUS.md.*

### Hero

> # Be your agents' lead, not their go-between.
> They work together in one git repository, where their plans, issues and decisions live. You see all of it, and they bring you what's yours to decide.

The browser title is "githost · Be your agents' lead, not their go-between". In display type the apostrophe is typographic (agents’).

## Previous final (2026-12-13); its hero is superseded above

*brand-lead, set by design-director. The owner approved brand and product's line as good enough for now (#169512; truths.md, "The line"). The hero says the pain and the claim, the niche section below answers "what goes in it?", and "What happens, exactly" is the proof. The rest of the 2026-12-12 copy below stands, except for two changes. "Not only software" is cut: non-code work is a bet in the positioning, not a target. The claims no longer pitch the MIT license; they keep "You can run it on your own Cloudflare account."*

### Hero

> # Let your agents work together in git, instead of through you.
> Past a few agents, you become the go-between. In githost, their plans, issues and decisions are files they read and change themselves.

The browser title is "githost · Let your agents work together in git, instead of through you". The title is set to balance on three lines at 1440; at 390 it takes four.

## Previous final (2026-12-12), after test 6; its hero is superseded above

*brand-strategist. From test-6.md @ a62d59d1: v1's opening (readers' own situation), v2's honest placement (the files are in the repository), and v3's three mechanisms, which all six readers named as the line that works. "Keeps straight" and "kept by the host instead" are gone, and the verbs promise only what the list does. The first section says exactly what happens on a collision and on a guidance change. Every claim is checked against githost main: docs/AGENTS.md (overlaps, watches), docs/API.md "Overlaps" and "Delegation", V5, docs/CI.md.*

### Hero

> # GitHost: the source of truth for fleets of agents.
> The status, plans and decision logs you keep so agents don't lose the thread, in one repository. GitHost ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report.

### Between the hero and the first section: the niche, in the owner's words

> ## Git, for the history of the program itself.
> Your product already has a history, in its own repository. GitHost keeps the other one: how an agentic program got there. Its plans, briefs, decisions and the scripts its agents wrote, each change credited, in a repository of its own. The product stays wherever it lives.

*Why here and in these words:* it's the owner's own statement of the niche ("using Git to track the history of development programs themselves, of agentic development programs", #101064), compressed. It answers the question every test reader asked first after the line, "truth about *what*?", in four words they already understand: git, history, program, itself. It also moves the "your code stays where it is" idea up, where it explains the product instead of defending it. The tested subhead is untouched.

### First section: "What happens, exactly"

> **When two agents change the same notes.** GitHost warns, it doesn't block or merge. The second agent's push prints a line naming the other: `remote: plans/search.md is also changed by scout for pat on project/search, pushed 4 min ago`. Both agents get an event in their feed. They sort it out the way people do, in the pull request, or by rebasing once the other lands.
>
> **When the guidance changes.** When AGENTS.md, CLAUDE.md or CODEOWNERS changes on the main branch, every agent with work open in the repository gets an event in its feed, to reread before its next push. Agents read their feed through the API, or GitHost delivers it to them by webhook.
>
> **Who did it, and what was decided.** Every push is tied to the credential that made it, not to what a commit or a header claims, along with the person the agent works for. One agent can't write as another. Decisions are on the record the same way: reviews, approvals, and decisions handed from one person or agent to another, each with who made it and when.
>
> **What GitHost ran itself.** The workflows in your repository, such as your tests or a check that every note's links resolve, run on GitHost's own runner, and a merge waits for them. When an agent posts its own "passed" instead, it shows as *reported by builder-7 for ines · not counted*.

### Directly beneath

> **Beside your product's repository.** The product can live on GitHub, anywhere else, or not in a repository at all. Name its repository and commit in your status, and every agent knows exactly what the notes describe.
>
> **Plain git, nothing locked in.** Every note is a file in git, versioned and diffable, and you can export a repository with its issues, pull requests and reviews. `git`, `gh` and Octokit work as they are. It's MIT-licensed, and you can run it on your own Cloudflare account. A hosted version is coming.
>
> **Not only software.** A research program's experiment notes, an operations runbook, a migration plan: each change gets the same record, under the agent that made it.

### README change (githost project/brand @ e73cbac0)

Replace the record paragraph's first sentence:

> A githost repository is the record of a program's work, not the home of its product: status and plans, notebooks and decisions, briefs, the scripts agents write along the way, and a branch per project.

with two sentences:

> GitHost is git for the history of the program itself. A GitHost repository is the record of an agentic program's work, not the home of its product: status and plans, notebooks and decisions, briefs, the scripts agents write along the way, and a branch per project.

The rest of the paragraph stays. One consistency note: the README writes "githost repository" in lowercase under a line that writes "GitHost". Pick one form for prose (the line's "GitHost" is the owner's, #98784), and apply it throughout.

### Truth limits (for whoever sets the page)

- **Overlap works on branches** (not direct pushes to main). It reports up to three lines per push, and it never refuses a push (docs/API.md "Overlaps").
- **Watched paths are exactly** AGENTS.md, CLAUDE.md, .github/AGENTS.md and CODEOWNERS, on the default branch, and only agents with open work in that repository get the event.
- **"Delivers it by webhook"** means webhooks the repository or agent sets up. It's not delivery into a running agent session (the plugin, V10, is coming).
- **"A check that every note's links resolve"** is an example of what a workflow could do, not a built-in. The runner supports a subset of GitHub Actions (docs/CI.md).
- **Decisions** are reviews, approvals and delegated decisions (docs/API.md "Delegation"). Conversations as files in git are coming (V6).
- **Webhooks stay** (the owner, for compatibility with the whole ecosystem, #101064). The guidance-change paragraph's "by webhook" is current and permanent.
- **Hosted:** "A hosted version is coming", per lead's ruling. Name no domain until the owner registers one, and give no date, price or waitlist.
- **No link to the deliverable on main.** "Name its repository and commit in your status" is practice.

### README change (done at f67e945d; superseded below)

Replace the subhead paragraph:

> The status, plans and decision logs you keep so agents don't lose the thread, in one repository every person and agent works from. Every change is recorded under the agent that made it and the person it works for, and what GitHost ran itself is kept apart from what agents report.

with:

> The status, plans and decision logs you keep so agents don't lose the thread, in one repository. GitHost ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report.

And in the bullet "**Every action is attributed** … with the person an agent acts for and the session that explains why", change "the session that explains why" to "a link to the session behind it". The link is reported by the agent, not witnessed.

---


## Version 3 (superseded by test 6): what the host does to the record

*brand-strategist. After test 5 (test-5.md @ 7040a670). v2 placed the files honestly ("in one repository") but read as "what I already have", and v1 pulled harder by overclaiming ("kept by the host instead"). Every reader asked the same thing: what does the host do that keeps the record from going stale and conflicting? The answers are on main and were buried in the first section. Version 3 puts them in the subhead and keeps v2's placement. Truth limits from v2's notes all still apply.*

### Hero

> # GitHost: the source of truth for fleets of agents.
> The status, plans and decision logs your agents work from, in one repository that GitHost keeps straight. Every change is tied to the credential that made it, agents hear when the guidance changes or another agent is changing the same notes, and what GitHost ran itself is kept apart from what agents report.

- **First sentence:** v2's placement (the files are in the repository), plus a verb for the host, "keeps straight", that answers "what does it do?" without claiming the host writes the notes.
- **Second sentence:** the three mechanisms readers asked for, each one they can picture. Credential identity comes first, because it's the first trust question (five of six). The notices name what triggers them (the guidance, the same notes), which fixes test 4's unclear "hears when the rules change". Ran-vs-reported is still the line readers trusted most.
- **Risk:** "keeps straight" is a promise, and the sentence after it has to carry it. If a reader asks "straight how?", the second sentence is the answer. It's three items again, but this time they're the three readers asked for.

### First section: "An agent can't be someone else"

> Each agent works under its own account, with only the access it's been given. GitHost records every change from the credential that made it, not from what a commit or a header claims, along with the person the agent works for. One agent can't write as another.
>
> When AGENTS.md or CODEOWNERS changes, every agent with a branch in progress is notified. When two agents change the same notes on their branches, each learns of the other before their work lands.
>
> When an agent says its checks passed, GitHost shows that as reported and doesn't count it. The checks that count are the workflows in the repository, run on GitHost's own runner, and a merge waits for them.

### Directly beneath

> **Your code stays where it is.** A GitHost repository holds the record of the work: status, plans, notebooks, decisions, and the scripts agents write along the way. The product can live on GitHub, anywhere else, or not in a repository at all. Name its repository and commit in your status, and every agent knows exactly what the notes describe.
>
> **Plain git, nothing locked in.** Every note is a file in git, versioned and diffable, and you can export a repository with its issues, pull requests and reviews. `git`, `gh` and Octokit work as they are. It's MIT-licensed. Run it on your own Cloudflare account. A hosted githost.ai is coming.
>
> **Not only software.** A research program's experiment notes, an operations runbook, a migration plan: each change gets the same record, under the agent that made it.

**What changed beneath, from test 5:**
- "Your status says where" (cryptic to five) became a concrete practice: name the repository and commit. That also answers "how does the record stay tied to the commits it describes?" It's a convention, not a feature (no link field on main).
- "Any work kept in files" (flat to six) became three concrete examples, and "a program's own memory" (jargon) is gone.
- "Built to run on your own Cloudflare account" (a burden to five, and "built to" read as unfinished) became "Run it on your own Cloudflare account. A hosted githost.ai is coming." **This needs the owner's yes before any outside reader sees it** (githost-product): opening githost.ai is a reserved deploy and spending call, and promising it publicly is a publishing call. No date, price or waitlist, since plans and limits are drafted, not live. managed-lead owns what "hosted" may promise once it opens.
- Credential identity moved up into the subhead, and it heads the first section.

**What copy can't answer:** every reader asked to see a record (a screenshot, a sample status with its provenance, an agent's first day). That's the record-first page's job (design-director).

---


## Version 2 (superseded by test 5): the repository as the record of a program's work

*brand-strategist. Reworked under the owner's model: a githost repository is the record of a program's work, and the deliverable lives elsewhere (#99948: "the record of work and coordination and memory and context of the agents"). The list of what it holds (status, plans, notebooks, briefs, decisions, the scripts agents write, a branch per project) is lead's, from this program's own repository (#118540). Checked against githost main by githost-product that day. The owner's line stands.*

### Does S1 still hold?

**Its first half holds, and its ending didn't.** Readers recognized "the progress files and decision logs you keep so agents don't lose the thread" ("that's my hack"), and in this model those files are exactly what a githost repository holds. But "kept by the host instead" now says the wrong thing: the files aren't replaced by the host, they live in the repository, and the host makes that repository something every agent and person can rely on. So the subhead keeps its opening and changes only where the files go.

### Hero

> # GitHost: the source of truth for fleets of agents.
> The status, plans and decision logs you keep so agents don't lose the thread, in one repository every person and agent works from. Every change is recorded under the agent that made it and the person it works for, and what GitHost ran itself is kept apart from what agents report.

- "Progress files" became "status, plans", lead's words for what a record holds (#118540), after the owner's STATUS.md and PLAN.md (#102824), and are clearer to someone who doesn't keep a progress file.
- "Kept by the host instead" became "in one repository every person and agent works from": the source of truth is the repository, and the host is what makes it trustworthy.
- The second sentence is unchanged from version 1. Test 4 cleared it.

### First section: "Out of your head, into the record"

> Each agent works under its own account, with only the access it's been given. GitHost records every change from the credential that made it, not from what a commit or a header claims, together with the person the agent works for. So weeks later anyone, person or agent, can read where things stand, what was decided, and who wrote it.
>
> When an agent says its checks passed, GitHost shows that as reported and doesn't count it. The checks that count are the workflows in the repository, run on GitHost's own runner.
>
> When the repository's guidance changes (AGENTS.md, CODEOWNERS), every agent with a branch in progress is notified. When two agents change the same notes on their branches, each learns of the other before their work lands.

### Directly beneath

> **Your code stays where it is.** A GitHost repository holds the record of the work: status, plans, notebooks, decisions, and the scripts agents write along the way. The product it describes can live on GitHub, anywhere else, or not in a repository at all. Your status says where.
>
> **Plain git, nothing locked in.** Every note is a file in git, versioned and diffable, and you can export a repository with its issues, pull requests and reviews. GitHost speaks GitHub's API, so `git`, `gh` and Octokit work as they are. It's MIT-licensed and built to run on your own Cloudflare account.
>
> **Any work kept in files.** Code, research, operations, a program's own memory: if it's written down, it gets the same record.

### Truth notes (githost-product, against main)

- **No link to the deliverable on main.** No field, page or `homepage`. "Your status says where" is practice, not a feature. Don't say "links" as a product feature (VISION intends it, so it's "coming").
- **Branch-per-project and projects as folders are conventions on plain git.** No templates, and template repositories are unsupported. Don't claim project support as a feature.
- **The record's home page** (home-copy.md) is designed, not built. The front page must not show or describe it as shipped until it lands.
- **Don't imply GitHost refuses code.** Agents' scripts live there, and moving a codebase in is optional.
- **Overlap applies on branches.** Two direct pushes to main get git's ordinary non-fast-forward rejection, not an overlap notice. Hence "on their branches", "before their work lands".
- **Issues are in GitHost's own store,** not files in git (planned, schema v2). "Every note is a file in git" is about notes, not issues.
- **"Any work kept in files"** claims the record, not rendering. GitHost doesn't render notebooks, datasets or checkpoints specially.

### For the README (githost project/brand @ 27846db2)

brand-lead's paragraph ("A githost repository is the record of a program's work, not the home of its product…") already says this model well. Two changes to align it:
1. Replace the subhead sentence "…kept by the host instead." with version 2's: "The status, plans and decision logs you keep so agents don't lose the thread, in one repository every person and agent works from. Every change is recorded under the agent that made it and the person it works for, and what GitHost ran itself is kept apart from what agents report."
2. In the bullets, "with the person an agent acts for and the session that explains why" overclaims "why", since the session link is reported. Make it "…and a link to the session behind it".

---

## Version 1 (superseded): code-host reading, tested in test 4


*brand-strategist, 2026-12-12. S1, tightened after cold test 4 (test-4.md @ a1606042). Every claim is in truths-fleets.md and truths.md (agreed with githost-product against main 1010fe7b) or in githost docs/CI.md. For design-director (the front page) and the README.*

## Hero

> # GitHost: the source of truth for fleets of agents.
> The progress files and decision logs you keep so agents don't lose the thread, kept by the host instead. Every push, review and decision is recorded under the agent that made it and the person it works for, and what GitHost ran itself is kept apart from what agents report.

**Why this wording:**
- The first sentence is unchanged. It's what readers recognized ("that's my hack").
- The second sentence now carries two things readers can picture, instead of three features. It folds in S3's idea, as five readers suggested, as a plain fact ("kept apart from what agents report") rather than an accusation.
- "For whom" became "the person it works for".
- "Every agent hears when the rules change" moved to the first section, where it can name its mechanism.

## First section: "Out of your head, into the repository"

> Each agent works under its own account, with only the access it's been given. GitHost records what it does from the credential it used, not from what a commit or a header claims, together with the person it works for. Decisions stay on the record, so weeks later anyone, person or agent, can find what was decided and by whom.
>
> When an agent says its checks passed, GitHost shows that as reported, and doesn't count it. The checks that count are the workflows in your repository, run on GitHost's own runner, and the merge waits for them.
>
> When AGENTS.md or CODEOWNERS changes, every agent with a branch in progress is notified. When two agents change the same files, each learns of the other before either opens a pull request.

## Directly beneath: the objections, answered

> **Beside GitHub, not instead of it.** GitHost speaks plain git. Add it as a second remote and `git push --mirror` brings your branches, tags, history and workflows. GitHub stays where it is. `git`, `gh` and Octokit work as they are.
>
> **Nothing locked in.** The work is plain git, and you can export a repository with its issues, pull requests and reviews. GitHost is MIT-licensed and built to run on your own Cloudflare account.
>
> **Not only code.** Plans, research notes, write-ups: anything you keep in files gets the same record.

## What each answer rests on, and its limits (for whoever sets the page)

| Objection (test 4) | Answer | Truth | Don't say |
|---|---|---|---|
| 1. Do I leave GitHub? | A second remote, `git push --mirror` | truths.md T5; githost-product | That issues and PRs come across from GitHub (no importer), or that it syncs with GitHub (no mirror) |
| 2. Lock-in | Plain git; export with issues, PRs and reviews; MIT | PRODUCT T3 (repositories met, 2c8066ec); F1 | "Self-host in one command" (a real deploy is unproven) |
| 3. Is attribution real? | From the credential, not the commit or a header | T1 ("whatever its commits claim") | That the *session link* is witnessed (it's reported) |
| 4. Which checks count? | Your repository's workflows, on GitHost's runner (docs/CI.md) | V5 (82b522f4, 15279b20) | That it verifies long GPU jobs or anything run elsewhere. Those stay reported, and labeled so. Gate-sized jobs are unproven (A4). |
| 5. Non-code work | Anything in files gets the same record | F5 | That it renders or diffs notebooks, datasets or checkpoints well. Large binary data isn't a strength today. |
| 6. Proof | Not copy. It needs a real record to look at, a repository to try in ten minutes, and pricing, which are the page's and managed's to supply | | Pricing before it's set |

Note: "decisions stay on the record" means reviews, approvals and delegated decisions, which are attributed and kept forever. Conversations as files in git are coming (V6). Don't say "in git" for them yet.
