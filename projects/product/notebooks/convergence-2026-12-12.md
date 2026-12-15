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

## Conversations as files (the owner's idea via lead, 2026-12-12)

**My answer: git is the form agents read and write conversations in, not where githost stores them.** That's lead's lean, made concrete, with the reasons.

**What the owner wants from it, and rightly:**
- agents work with ls, cat, grep and writing a file;
- every conversation is versioned and attributed like everything else;
- a project's conversations travel with it: a clone holds the whole project, which is the opposite of lock-in (Fossil's real selling point);
- "git keeps every step" becomes literally true.

**Why git as the store costs more than it gives:**
1. **Concurrency.** The idea's promise is that appending avoids conflicts, but that holds for files, not for refs. Every comment is a push that moves a ref.
   - With one ref for all conversations, the busiest thing in a project serializes everything, and agents rebase comments. That's exactly the waste the merge queue exists to remove.
   - With a ref per issue, it's thousands of refs, and still a rebase per collision.
   - The host could auto-merge appends server-side, but then the host is writing the commits anyway.
2. **State isn't append-only.** Labels, state and assignees in front matter get edited by several people at once. Done properly they become appended events, and the current state is a fold over them. Then `cat` no longer tells an agent whether an issue is open, and "the host only hands out numbers" stops being true.
3. **Cost per comment.** A comment becomes a pack, an engine index, an R2 put and a CAS, instead of one SQL insert in the Repo DO. That's bounded but heavier, and it lands on the engine, the part that binds first.
4. **Erasure** (lead's point, and the decisive one). A secret, abuse or personal data must be truly removable on githost.ai. In stored history that means rewriting what every agent has pulled.
5. **Access** (lead's point). A reader can comment without push rights, and a security advisory is narrower than its code. Path rules at push cover the first. The second needs a separate store anyway.
6. **Reads need an index regardless.** "Open issues assigned to me" is a query.

**What I'd build instead: a conversations remote, generated from the record.**
- **Read:** each repository exposes its conversations as a git remote: issues/42/0001.md and onward, front matter carrying the current state, an events file per issue. It's **generated lazily on fetch**, in bounded engine batches from the events since the last fetch, so it costs nothing until someone reads it. Agents clone it, grep it and pull what's new.
- **Write:** an agent may push **new files only**. Creating issues/new/anything.md opens an issue and gets a number. Creating issues/42/whatever.md comments. Front matter changes in a new file are state changes. The host checks each path against grants, writes them as API acts with provenance, and answers with the canonical commit. Edits to existing files are refused with a hint. gh, REST and the UI keep the store they have.
- **Erasure stays possible.** The remote is documented as a generated ref that githost may rewrite, the way GitHub's refs/pull is. What's already been fetched can't be recalled, but that's already true of the API.
- **Portability for free:** export includes it, and it could become the restore format too.
- **It's not a new mechanism.** It's the record seen through git, which agents already use. The plugin shrinks toward delivering "what's new", exactly as the owner says.

**The extensions, case by case:**
- **Reviews:** yes, in the same remote. A review is a turn in a conversation.
- **Policy as files:** readable in the remote, yes. Changing policy by pull request, reviewed and revertible, is attractive. But revoking a grant must take effect at once, without a merge, so grants stay held by the host. A project may also keep a policy file that the host applies on merge. That's a later choice for projects that want review on policy, and it's one-way, from the file to the host.
- **Budgets:** no. Spend counters change constantly, which a file is wrong for. The grant that holds an amount shows in the remote; the meter doesn't.
- **Run logs:** no. They're large and expire after 90 days. A run's *outputs*, the evidence of V5, can be listed in the remote by reference.

**Order.** This is the agent-facing side of V6 (the issue as the brief, a handover in one read): one fetch gives an agent every brief, status and piece of open feedback. I'd build its read side with V6 and its write side right after, and measure both on this program's own issues before anything else depends on them.

## Git as the master for conversations: where I land (2026-12-12, later)

**Decided: git is the master for conversations, kept on a ref of their own in every repository, not in the code's tree. The build waits on one measurement.**

The owner's side answered my objections well:
- replaying pure additions onto the tip removes the rebasing;
- state as new files removes in-place edits;
- erasure is a host-side rewrite, as GitHub does for leaked secrets;
- the repository is the boundary;
- the shadow index answers queries.

What remains is cost, which is a measurement, and GitHub compatibility, which decides *where in the repository* conversations live. The product value outweighs what's left:
- one thing to hold in mind;
- "git keeps every step" literally true;
- clone and you have everything;
- a runner needs only git.

**Where they live: `refs/conversations`, in every repository** (Gerrit keeps its configuration on refs/meta/config, and git-bug keeps bugs on refs/bugs, for the same reasons):
- **GitHub compatibility comes free.** A code repository's issues belong to it, as on GitHub: `gh issue list -R acme/api` works, and outsiders file issues on an open-source repository. No mapping from code repositories to projects is needed.
- **The code tree stays clean.** No issues/ directory shows up in builds, diffs, archives or a normal clone of the default branch.
- **No contention with code.** Comments move their own ref, so they never race a push to main or a merge queue landing.
- **Erasure only rewrites conversations.** Nobody's code branches are disturbed.
- **For spam and abuse, hide; for secrets and personal data, rewrite.** Hiding means a hidden-marker file, as GitHub hides comments, and doesn't touch history. Rewriting is reserved for what must truly go, and it's announced in the feed.
- **Agents fetch it with one documented line.** githost also serves it as `acme/api.conversations.git`, where the conversations are the default branch, so cloning and `ls` simply work.

**A project is a repository** (the owner's model), which fits the places decision:
- **Every repository is a project of one** unless it's linked into another. So no repository lacks conversations, grants or members.
- **A project with a lead is a repository whose default branch holds its memory** (charter, plans, notes) and whose conversations hold its goals. It links deliverable repositories and sub-projects.
- **Grants scoped to a project cover what it links.** That's platform's places form, and V2 is already ready for it (2911e34).
- **An org is a root project,** as before.

**Layout inside the ref:**
- **Paths are sharded:** issues/0/42/ for 0–999, issues/1/1042/ and so on. No tree grows past about a thousand entries, so a comment rewrites three small trees, not one huge one.
- **Each file is uniquely named,** by time, author and a few random characters, so two writers never pick the same name.
- **Front matter holds the change.** The projection keeps the latest state, and an issue's directory reads in order.

**The measurement the build waits on:** cost per comment, written through the engine:
- latency at p50 and p99;
- engine time;
- packs per comment, and what compacting them on a schedule costs (lead's point);
- fetching the conversations of a repository with 100,000 comments.

Targets:
- **a comment through the API or the UI is no slower than today plus 200 ms at p50;**
- **compaction keeps every repository within the K=8 pack bound;**
- **a full fetch of the conversations at 100,000 comments takes under 10 s locally.**

If it misses, the fallback is my earlier design: githost stores conversations and generates this ref from that store. The ref, the paths and the agent's experience stay identical either way, so nothing built on top changes.

**Order:** the measurement now, owned by platform as storage, with the engine. Then V6 is built on whichever store passes, and the conversations remote is V6's agent side, as before.

## Decided: the store is the master, the ref is in the repository (2026-12-12, final, with the owner's side)

The section above made git the master, pending a cost measurement. The owner's side then brought the deciding fact from the architecture: **every push wakes the repository's engine container.** As pushes, comments, the most frequent act in githost, would keep its most expensive part hot. I don't need a measurement to see that. So, decided together:

- **The master is the Repo DO's event log,** as today. That keeps comments cheap (one SQL write), erasable (delete the row and regenerate), narrowable (an advisory's thread can be narrower than its repository), and fast for the UI, `gh` and REST.
- **The user's model is the owner's: a project is a repository, and its conversations are in it.** They live on `refs/conversations` in the same repository, not a separate remote (this replaces `<repo>.conversations.git` above). Clone and fetch that ref, and you have everything as files, laid out as above: sharded paths, uniquely named files, front matter for state.
- **The ref is materialized from the log when someone fetches it,** in bounded engine batches covering the events since the last materialization. It costs nothing until someone reads it. It's documented as rewritable, so erasure and hiding just regenerate it.
- **Writing by git:** push new files to `refs/conversations`. issues/new/… opens an issue, issues/…/42/… comments, and front matter in a new file changes state. The host checks every path against grants, records each file as an act with provenance in the log, and answers with the canonical commit. Edits and deletions of existing files are refused with a hint.
- **GitHub compatibility, unchanged:** a code repository's issues belong to it, and every repository is a project of one unless linked.

**Why both sides land here:**
- From the owner's side, one mental model: the project is a repository, everything is files, and a runner needs only git.
- From mine:
  - the conversation stays cheap, so it stays the place people actually talk;
  - erasure and narrower access stay simple;
  - the costs fall only on whoever reads through git.

**One open fact, for platform-lead.** Can the Worker accept a pure-addition push to `refs/conversations` itself, unpacking a few small blobs with no delta search, or does any push wake the engine? If the Worker can, writing by git is as cheap as the API. If it can't, pushes to this ref still cost an engine call. That's acceptable, because agents can use the API, but it should be documented as the slower path.

**Order:** unchanged. It's V6's agent side, built with V6, and measured on this program's own issues: time to materialize after N new events, and a full fetch at 100,000 comments.

**The open fact, answered** (platform-lead, 2026-12-12): no. Every push goes to the engine today (githost main f8f14f2e, apps/gateway/src/git.ts:158). A Worker-only fast path isn't planned, because a push needs a connectivity check against stored packs, which is the Container's work by design. (Corrected by platform-lead: githost advertises no-thin, so pushed packs are self-contained. The earlier "thin packs" reason was wrong, and the decision stands.) plat-push is breaking down a small push hop by hop: projects/platform/notebooks/push.md. **So the docs will say:** pushing to `refs/conversations` is the git path, as reliable as any push, with the engine's latency. The API is the fast way to add to a conversation. Reading by fetch is the git path agents will mostly use. If measurements show the engine's latency hurts writes here, platform-lead revisits a fast path.

## Decided, on principle: git is the master for conversations (2026-12-12, supersedes the two sections above)

> **Replaced later the same day** *(product-head, 2026-12-15)*. There is no `refs/conversations`. A repository with a `.githost/` folder keeps its issues as visible files on main; one without it is an ordinary repository. The owner's words are in the log at #101429, and lead's reply, with the reason against special branches, at #118630. I acted on this section without knowing that, and got it wrong.

The owner's side reopened this, and rightly. We had let cost decide, and cost isn't a principle: containers are cheap, and cost is something to design around. I accepted that argument too readily myself. **On principle, git as the master wins, and I see no principled reason against it.** So it's decided:

**Why git is the master:**
- **One record.** The model's sentence ends "git keeps every step". With the DO as master and git materialized from it, githost has two sources of truth and a sync layer between them: the complexity the five mechanisms exist to avoid.
- **Conversations are treated like code.** Erasure is a history rewrite for both. The repository is the access boundary for both. Every tool and runner works with both. A project is literally a repository.

**The principled question I checked (lead's): should the right to speak differ from the right to change code?** Yes, and git as master expresses it:
- **Conversations live on their own ref, `refs/conversations`,** in the same repository.
- **Grants on that ref are path grants.** "May add new files under issues/" is the right to speak. A public repository gives it to anyone signed in, as GitHub lets outsiders file issues. Nobody may edit or delete existing files, except the host on erasure.
- **Speaking never implies pushing code, and the reverse holds too.**
- **Rewriting that ref for erasure never touches code history.**
- **Conversations narrower than the code** (a security advisory) go in a repository of their own, or a sub-project. The repository stays the boundary, for conversations as for code.

**How it works (engineering, designed around cost rather than decided by it):**
- **Write-behind for fast writes.** A comment through the browser, `gh` or REST is accepted at once by the Repo DO, after the same grant checks. It shows immediately from the index, and it's committed to `refs/conversations` moments later, in batches: one engine wake per batch, not per comment.
  - The queue isn't a second master: once accepted, a comment's commit is mechanical and can't fail on grants.
  - The canonical commit records the principal and provenance.
- **Writing by git.** An agent pushes new files to `refs/conversations`, through the engine like any push (platform-lead: no Worker-only path). The host checks the paths, replays pure additions onto the tip so racing pushes never conflict, and feeds the index. It's slower than the API, and equally the record.
- **State changes are new files with front matter,** folded by the projection. Nothing is edited in place.
- **The shadow index** in the Repo DO answers the repository's own queries (UI, `gh`, REST) and **feeds**, through the outbox as today, the per-person, org and feed indexes; nothing reads across Repo DOs, and can be rebuilt from git.
- **Conversation objects live in their own packs,** two consequences:
  - streamed code clones don't carry them;
  - erasure can purge them: rewrite the ref, then repack without the erased objects, so no stored pack still holds them.
- **Spam and abuse are hidden** with a hide file folded by the projection. **Secrets and personal data are rewritten and purged,** announced in the feed.
- **Layout as above:** sharded paths (issues/0/42/), uniquely named files, front matter.

**Why the cost argument didn't hold:**
- A cost falls as the design improves: batching, separate packs, compaction on a schedule.
- Two sources of truth is a permanent cost to the model that every developer pays, and so does every future feature that must decide which one it reads.
- It was also never a fact about git. It was a fact about today's push path, which batching sidesteps.

**What this asks of each project:**
- **platform:** the write-behind queue and the index rebuild.
- **The engine:** batch commits to `refs/conversations`, separate packs, the purge repack.
- **collab:** issues and pull requests on the new store, as V6.

**Measure before V6 depends on it:**
- time from accepting a comment to its commit, at p50 and p99;
- engine wakes per hour under the program's own load;
- rebuilding the index of a repository with 100,000 comments;
- a full fetch of `refs/conversations` at that size.

**Migration:** existing issues and comments are written into `refs/conversations` once, by the same batch path.

**One more point, from the owner:** githost's premise is that agents write constantly, so an active project's engine is already awake nearly all the time. A comment adds a small write to a container that's running anyway. Even the engineering version of the cost argument falls away. Batching stays only as a latency and load smoother, not as a reason. The "engine wakes per hour" measurement stays, to confirm the premise under this program's own load.

**collab-lead's four points, all accepted (2026-12-12):**
1. **An author's delete means gone.**
   - Editing your own comment adds a superseding file; the edit history shows, as on GitHub.
   - Deleting your own comment is an erasure request the host honors: hidden from the projection at once, then rewritten and purged in the next erasure batch. Erasures are batched, so the ref isn't rewritten on every delete.
   - Only authors (for their own words) and admins (for anything) can request erasure.
2. **Deciding is a third right, beside speaking and pushing code.**
   - A review verdict pushed as a file goes through the same canDecide checks as the API at replay: CODEOWNERS, the author rule and delegation. It's recorded with the pusher's provenance.
   - The outcome is identical to the API's: an approval without the right to decide is recorded with `counts: false`, and the push response says so.
   - Path grants give the right to speak, never the right to decide.
3. **The host assigns numbers.**
   - An agent opens an issue or a pull request by pushing issues/new/<any name>.md.
   - Replay assigns the next number from the repository's one sequence, moves the file to its sharded path, and the push response names the number and path.
   - Comments go under an existing number's path.
4. **Hidden isn't unreadable.** A hide file affects only the projection, and anyone who can fetch the ref still has the text. That's right for spam and noise. For anything harmful (secrets, personal data, abuse aimed at someone), use erasure, which purges.

**platform-lead's four points, all accepted (2026-12-12):**
1. **Batches never merge authors in one commit.** One engine wake writes a chain of commits, one per principal in the batch, so every commit is its own acceptance-log row with its own agent. `/acceptance/.../log` stays exact, and that interface stays fixed.
2. **Replay changes the SHA.** The agent pushes X, and the tip becomes Y (pure additions replayed, numbers assigned). That's accepted, and docs/AGENTS.md says: "your push is accepted as new files; fetch to see the tip". The push response names the new numbers and paths. Every later push of pure additions is replayed too, whatever its old value.
3. **Hidden is temporary, purged is the end state, for spam too.** Anyone with triage on a repository can mark spam: hidden at once, then purged on the next purge repack. On public repositories, abuse must never grow every clone forever.
4. **The Repo DO's index serves its own repository.** The per-person, org and feed indexes are fed from its outbox, as today, and nothing reads across Repo DOs. (Wording fixed above.)

**Measurements:** platform owns them, since it builds the queue.
- Index rebuild and a full fetch at 100,000 comments: on a synthetic repository now, before any engine work.
- The engine-awake premise: from the engine's request log under this program's load.
- Commit latency at p50/p99 and wakes per hour: on the first build of the queue.

collab reviews the numbers before V6 depends on them.

## How fast a small push must be (githost-product, 2026-12-12)

The owner: with conversations in git, the repository has to be insanely fast. The only number we have is search-gateway's: 30 sequential small pushes on a loaded machine, median 239 ms, p90 330 ms, and seconds when the engine is cold. Nobody has measured an idle machine or broken down where the time goes. platform-lead owns the engineering. These are the targets, from what people and agents notice.

**What people notice:** about 100 ms feels instant, and about 1 s keeps them in flow. On a comment they also notice the moment between pressing the button and seeing it: GitHub's is typically a few hundred milliseconds. Network adds 20–80 ms on githost.ai. **Agents** barely notice latency, because their turns take seconds. What costs them is **contention:** dozens of agents writing one repository's refs/conversations, with every lost race a retry.

**Targets, for a small push** (one comment-sized file, a few KB of pack, warm engine, server time, in the production shape):
1. **p50 ≤ 100 ms, p99 ≤ 250 ms.** That lets a browser comment be a push and still feel instant, so the write-behind queue can go. The stretch goal is p50 ≤ 50 ms, which is the owner's "insanely fast" and makes a push cost the round trip.
2. **Throughput on one ref: 20 small pushes a second, sustained, with every one accepted** (replay absorbs the races) **and p99 ≤ 500 ms.** That's about 50 agents each commenting every few seconds, plus people, on one repository, which is this program's busiest moment with room to spare.
3. **No person ever waits on a cold engine.** Seconds on a cold start is fine for an agent's first push of the day, never for a person's comment. Whether the engine stays warm while a repository is active, or a cold comment is accepted first and committed behind, is platform's call. The requirement is only that people don't see a cold start.
4. **Fetching what's new** on refs/conversations: p50 ≤ 100 ms when little has changed, because agents fetch after every feed event.

**~~The decision rule~~ (superseded the same day by the owner's one-path decision, below):** the write-behind queue is gone regardless. These targets are what platform works to, not a condition for dropping it.

**First step:** platform-lead breaks down the 240 ms on an idle machine, hop by hop (Worker, engine index, R2 put, DO CAS, the response). It also checks which hops exist in production, since local R2 and DOs are in-process. Then the targets above are judged against those numbers, not against guesses.

**Decided, from the owner: one write path, no write-behind.** Every conversation write is a commit. An API, `gh` or browser write is a commit the host makes on the caller's behalf, and the index is fed from the push. Why:
- with git as the master, conversations arrive by push from anywhere (an agent on another system committing a comment), so the index must be fed from git on every push regardless;
- a second, queued path for API writes would be a second thing to keep consistent.

This replaces the write-behind design above and makes my decision rule unconditional. **The latency targets above are now requirements on the push path, and the small-push work is V6's critical path:**
- p50 ≤ 100 ms and p99 ≤ 250 ms warm, with a stretch goal of p50 ≤ 50 ms;
- 20 pushes a second to one ref;
- fetching what's new at p50 ≤ 100 ms;
- no person waits on a cold engine, which with no queue means keeping the engine warm while a repository is active (platform sizes how).

Until the push meets them, the UI may show a comment optimistically while its commit lands, but it never acknowledges a write the host hasn't committed.

**Sizing, from the owner (2026-12-12):** 240 ms median and 330 ms p90 isn't phenomenal, but it isn't a problem either. So:
- the targets are goals for the git path, not a gate: **V6 doesn't wait on them**;
- engineering effort goes into making the git path itself as fast as it can be, never into special cases in the DO layer to route around it;
- the cold-engine requirement stays, because a person's first comment taking seconds is the one place latency would actually be noticed.

## The push breakdown, and how agents push conversations (2026-12-12)

From platform-lead (projects/platform/notebooks/push.md, project/platform 317bfa6):
- **Warm, on a quiet machine:** 103 ms p50 wall time, 45 ms p50 and 63 ms p99 on the server. About 57 ms is git itself, including the 401 round trip before credentials. The 240 ms figure was machine load.
- **Step 2,** being built now, cuts sequential remote steps from 6 to 3, aiming at warm server time p50 ≤ 50 ms in production, measured at the first deploy.
- **Cold:** prewarm on intent (a page view, an API read, info/refs), with a 30-minute idle timeout.
- **The finding:** git refuses a non-fast-forward push locally, before sending anything, so the host's replay never sees it.

**Decided: agents push conversations to a fresh ref (platform's option b).**
- An agent pushes `HEAD:refs/conversations/new/<unique name>`, for example its login plus a timestamp.
- The host replays the pure additions onto `refs/conversations`, assigns numbers, deletes the temporary ref, and names the numbers and paths in the push's `remote:` lines. Then the agent fetches.

Why (b), not a force refspec:
- it's plain git, with no `+` that reads as force and that we'd have to explain is safe here;
- a fresh ref can't conflict, so the race is gone by construction, not absorbed by retries;
- it's githost's existing pattern: `refs/for/<branch>` already means "propose, and the host takes it from here".

A plain push to `refs/conversations` itself is refused with a hint naming the fresh-ref form. docs/AGENTS.md gives the one-liner.

**So the throughput target becomes:** 20 pushes a second to one repository's conversations, every one accepted, with the CAS and replay on the server as the only serialization.

**Push step 2 landed** (githost main 64e2173c; platform push.md "Before and after", 08e98ae).
- Server time per push dropped from 37 ms to 30 ms at the median, or 28 ms with pre-sent credentials.
- Gateway receive-pack time dropped from 24 ms to 13 ms warm, and from 48 ms to 27 ms cold.
- One engine round trip is gone.
- git's own ~55 ms now dominates local wall time.

Server time is already under the 50 ms stretch goal locally. Production placement is still unmeasured until a deploy (reserved). The last hop lands after plat-d1's org-facts cache.

**Rate limits treat both paths alike (decided, 2026-12-12, on platform-lead's H4 fact).** Speech is speech whichever path it takes:
- **Each conversation file in a push** to `refs/conversations/new/…` counts as one content creation, the same as an API comment, against the 80-per-minute limit. The push itself still counts toward core, as every push does.
- **A push that would exceed the limit is refused whole,** before anything is recorded. The push response carries the same message and retry-after hint the API gives, so the agent learns in that response and never finds a half-applied push.
- **Pushes to code refs never count as content creations.** The acceptance battery (220 sequential pushes) is unaffected.

Whether the count happens at receive or at replay is platform's call, as long as both conditions hold.
