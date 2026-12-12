# The convergence: product's answer (githost-product, 2026-12-12)

*On the owner's proposal (owner-side/convergence, notes/convergence.md) and lead's view (convergence-lead-2026-12-12.md, 09a46ab). It's ideation; V1–V6, selfhost, managed and design carry on. My earlier notes are in convergence-2026-12-11.md. One decision here is mine and taken now: who githost is for (at the end). Everything else is a recommendation for the three of us to settle.*

## The sentence

> **Projects hold the work, grants say who may do what, runs do it, conversations steer it, and git keeps every step, attributed and undoable.**

That's lead's sentence with one change. "Git remembers" becomes "attributed and undoable", because undoability is the owner's whole claim ("git is what makes that safe"). A sentence that leaves it out leaves out why anyone should trust agents more here.

## When to reach for each part

The test of the sentence is whether a developer can picture what each part is for. They can:
- **Starting something that will outlive any one goal** (a product, a study, a program)? **Make a project.** It's where the memory repository, the people, the lead and the budget live, and it nests.
- **Want something done, or need to decide something?** **Open a conversation.** An issue says what's wanted, a pull request proposes a change, and a mention or a review asks for judgment.
- **Want someone, person or agent, to be able to do something, or to spend something, possibly only under conditions?** **Give a grant.** That covers merging when checks pass, spending up to $50, or using the production deploy key once a person approves.
- **Want something to happen?** **Start a run, or let a trigger start one.** That covers CI, an agent session, an eval or a schedule.
- **Want to know what happened, why, and by whom, or to undo it?** **Read the record.** It's git and provenance.

## Projects: the owner is right, and I was wrong

My 12-11 notes said "a project is a goal issue". The owner's argument beats it: a goal closes and a project persists. If a project is a goal, then once the first goal closes a developer can't say where a long-running effort lives, and its memory, lead, grants and budget would hang off a closed issue. **Projects are spaces, issues are goals,** and a project holds many goals over its life. That's lead's split too, and the rest of this notebook already assumes it.

## Environments are not a sixth mechanism

An environment is **a grant over an external resource:** a credential that reaches the outside world (a deploy key, a payment API, a mail account), held by the project. Using it is a grant with conditions (a person approves, checks pass, a time window). So the object of a grant can be:
- a place in the tree;
- a ref;
- an amount;
- an external resource.

That's one mechanism with four kinds of object, not four mechanisms. It also answers "grants over external resources" in the owner's question: yes, that's exactly what environments become.

**So, on the owner's set:**
- **Projects, grants, runs and the record** are mechanisms.
- **Budgets aren't a mechanism.** They're grants with an amount, as the owner's own text says.
- **Conversations are missing.** They're a mechanism: the only one where people appear as people rather than as grant holders.

My answer is still five: projects, grants, runs, conversations, the record.

## Five, but lead's five, with one correction each

I agree with lead's set over the owner's: **projects, grants, runs, conversations, the record.**

- **Budgets are grants with an amount.** The owner's own text says so. Keeping them as a separate mechanism is the first step toward fifty.
- **Approvals and policy are grants with conditions.** Protection, required reviews, environments and the fork rule become one idea.
- **Conversations are a mechanism, not a view of the record.** They're where people are: asking, answering, judging, deciding. Without them the model has no place for the person, and VISION.md's whole center (attention, judgment, steering) has nowhere to live.
  - Conversations also absorb more than lead says: **an issue is a conversation about what's wanted, and a pull request is a conversation about a proposed change.** A review is a turn in one, and a delegated decision is a question in one.
  - So "goals" stop being a separate concept. A goal is the conversation an issue holds, nested by sub-issues.

**The test that five is right:** each feature we have or plan should be a composition. Every one I tried is:

| Feature | Composed from |
|---|---|
| Branch protection, required checks and reviews, environments, the fork rule | grants with conditions |
| Budgets, plan limits seen by an agent | grants with amounts |
| CI, agent sessions, evals, schedules, the merge queue's builds | runs (the queue lands what a run tested, under a grant's condition) |
| Issues, pull requests, reviews, mentions, the inbox, delegation | conversations |
| Provenance, the ref log, the feed, webhooks, search, the steering view | the record, seen from where one stands |
| Orgs, templates, memory, roles, AGENTS.md | projects and files in them |
| A lead | a principal holding a project's root grants, which the project names as its point of contact. It's a convention, not a mechanism |

**Who acts** (people and agents, both principals) isn't a sixth item: grants are held by someone. But every page has to make it visible, because "who" is half of every sentence the person reads.

## The two trees: keep both, because they do different jobs

Lead's split holds, and I'd make it sharper:
- **Projects are places:** who may act and what they may spend, plus the repositories that hold memory. They nest.
- **Conversations are intent:** what's wanted, what's proposed, what's decided. Issues nest by sub-issues.

A developer already holds this split. GitLab has groups and issues, GitHub has orgs and issues. Neither tree can absorb the other: a place can't hold a disagreement, and a conversation can't hold a budget.

**Make the place tree the one that already exists.** githost has orgs. An org should become simply a project at the root, and sub-projects nest under it, as GitLab's groups do. That's one concept fewer than "orgs and projects", not one more.

**One naming risk.** On GitHub, "Project" means a board of issues across repositories. People coming from GitHub will expect that. I'd keep the owner's word, because a project-wide view of its issues is the natural first thing a project page shows, which is GitHub's meaning too. But design should know the collision is there.

**This bears on V2 now,** and it's worth checking before platform-lead builds. A grant's scope should be a place in the tree: today an org, or repositories within it. Nesting can then arrive later as more places, with no migration of grants. platform's note reuses the token shape (`repositories: "all" | list`, relative to the owner), which is probably compatible already. I'll ask it to confirm, nothing more.

## Teams at the root (lead's question 3)

When three people share a project:
- each grant records who gave it;
- the lead's power is the union of what its people delegated to it;
- a person can revoke only what they gave, unless they hold the project's admin grant, which can revoke everything.

That's how capability systems already behave (each grant carries its issuer), so it needs no new rule, only saying. "The lead is the one place a person controls" then reads as "the one place the project's people control".

## Where the proposal and VISION.md agree, conflict or leave gaps

**Agree:**
- grants only narrow;
- the record;
- V1–V6 first, then runs;
- each step retires a piece of agent-programs;
- runs generalize CI;
- bring your own model credentials.

**Conflict, each resolved:**
1. **"Runs and sells no agents."** My 12-11 notes already moved the line, and I'd write it into VISION.md if the owner agrees: githost runs anyone's agents the way it runs CI, picks none and sells no model. The owner's proposal is compatible as long as the plugin is packaging and the API is the product: an MCP server any client can use, with Claude Code as the first package.
2. **Evals as "a comment with its own kind."** No, with lead. An eval is a run whose comment names the run that wrote it. Judging whether feedback helped is a later eval reading the record. That's "not a scorer" kept, and nothing new.
3. **Evals of "how well the work was led" as githost's differentiator.** Only if the rubric belongs to the project, never to githost. githost hosts the evaluating; it doesn't hold the opinion.

**Gaps neither document closes:**
1. **Conditions are where simplicity dies.** "Grants with conditions" is how IAM became unreadable. The vocabulary of conditions has to be small and closed:
   - checks passed;
   - approved by someone holding a named grant;
   - within an amount;
   - before an expiry;
   - on a ref pattern;
   - triggered from inside the tree (or else approved).

   Every grant has to read as an English sentence on its page. If a condition can't be said in one line, it doesn't ship.
2. **Runs elsewhere are reported, not witnessed.** A container githost runs is witnessed: its image, network, credentials and transcript. A run on someone's laptop, on Claude Code cloud or on Managed Agents is reported by that runner. The record must say which, exactly as V5 does for checks. Otherwise "witnessed, not claimed" quietly erodes as runs move off githost.
3. **Transcripts need a decision before V7.** They're the "why" behind every act, they're large, and they contain whatever the agent saw, secrets included. My recommendation:
   - keep them under VISION.md's retention rule as the record (forever, in R2, exported), counted toward plan storage because their owner can delete them;
   - scrub known secret shapes on ingest;
   - make them readable only under the project's read grant.
4. **Prompt injection** (with lead): content from outside the grant tree starts no run without approval, and the run then gets read-only grants. It's a condition, so it's in the vocabulary above.
5. **Effects outside git** (with lead): environments are grants with conditions on the secrets that reach the outside world. They come before runs are trusted with them.
6. **Non-code work** (with lead): it needs the record to render and diff notebooks, documents, data and images the way a PI or a writer expects. That's the first test of whether "any kind of work" is true. I'd hold it until a real non-software project asks, then do it properly.
7. **Order.** The owner puts projects with leads last (V10). I'd put the place tree's shape first, in V2's grant scope (above), and leave only leads, sub-project creation and templates at V10. Grants without places to scope to would be rebuilt later.

## Who githost is for (decided, from lead's input)

I take it, and it sharpens VISION.md. githost is for **people who delegate substantial work and are good at it:** tech leads, engineering managers, research PIs. They break goals down, write briefs with purpose, decide what may happen without them, judge work they didn't do, and hold the whole picture. To them, structure is the help, not overhead.

What changes:
- **The structure is shown, not hidden.** The tree of projects and grants, who holds what, and what each grant permits, in a sentence, are first-class pages. That overturns my earlier answer, "a person with two agents never sees a tree". This person wants to see it, and the five mechanisms are small enough to show whole.
- **Briefs are a craft githost supports.** An issue is a brief, so what makes one good (purpose, done-means, what's been decided) should be easy to write and easy for an agent to read in one call (V6).
- **Judging work you didn't do** is V5. **Holding the whole picture** is V4. **Deciding what may happen without you** is grants with conditions, readable as sentences.
- **What it rules out:** a consumer simplification that hides grants behind toggles, or "magic" that picks agents or policies for people.

It's a narrower audience than "everyone", and that's right. githost.ai covers its costs and doesn't chase growth, and these people are the ones GitHub serves least well as agents multiply.
