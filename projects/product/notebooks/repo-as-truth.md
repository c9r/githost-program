*The conversations part was stopped 2026-12-12 by the owner (see VISION idea 5). Still standing from this plan: fast micro-updates (platform step 0) and views that record the commit they were built from. Conversations-as-files, the schema, V6 and the fold aren't being built.*

# The repository is the truth: conversations as files, every index a view (the one plan)

*Assembled by githost-product, 2026-12-12, from three parts:*
- *the model (this file, sections 1–3), githost-product's;*
- *engine and storage: program project/platform dcc2c338, projects/platform/notebooks/conversations.md "Plan (2026-12-12)", platform-lead's;*
- *semantics, schema and V6: program project/collab 4274154f, projects/collab/notebooks/conversations.md, collab-lead's.*

*All three leads have agreed it. It builds on what convergence-2026-12-12.md already decided (git is the master, one write path, fresh-ref pushes, rate limits). Where they differ, this file wins.*

The owner, via lead:
> "The whole premise is that everything is based on a Git repository and the UI is just a view of it. We need indexes, but they need to be materialized views of the repository. You create an issue, or an agent creates an issue, by creating a file. Issues are not about a repository; issues are represented in the repository."

## 1. The rule

**The work, and every decision about it, lives in the repository.** Anything a person or agent did, said or decided about the work is a file in git. It's committed by whoever did it, or by the host on their behalf with provenance naming them.

**Secrets and machinery don't:** tokens, credentials, sessions, rate counters, delivery queues, caches, a person's own read state, and the thin shared directory of names.

**Every index is a view:**
- the Repo DO's tables, the Tenant's indexes, search, D1 copies, REST, GraphQL, `gh` and the web UI;
- each records the commit it was built from (`built_from`);
- each is brought current by folding the diff to the tip;
- each can be dropped and rebuilt from git alone.

**The test for every table: delete it, rebuild it from the repository, and nothing differs.** A view holding anything git doesn't is a bug.

**Identity is witnessed, never read from a file.** Who wrote a file comes from the commit the host made or accepted: the authenticated principal, on behalf of whom, from which session, in provenance trailers. Front matter never claims an author.

## 2. Where and how

**`refs/conversations`, in the same repository.** It isn't on the default branch, for three reasons:
- **Speaking is a different right from pushing code.** Path grants on this ref let people who can't push code file issues.
- **Erasure rewrites conversation history, never code history.**
- **Code clones and `git log` on main stay the code's,** with conversation objects in their own packs.

One `git fetch origin refs/conversations` brings everything. The repository is the access boundary for both, and the project's own memory (charter, plans) stays on the default branch.

**Layout:** `issues/<floor(n/1000)>/<n>/`, one directory per issue or pull request, in one number sequence. Inside it:
- *(superseded by decision 5 in section 3: the item is an edited file; appended acts are one file each)* uniquely named files with a timestamp and a random suffix;
- Markdown with a `kind:` in front matter: `open`, `comment`, `edit`, `state`, `label`, `assign`, `milestone`, `parent`, `review`, `resolve`, `react`, `hide` (collab's table);
- **an edit is a new file naming the one it supersedes,** so edit history is `git log`;
- **a host-written `state.md`** per item, committed with each act that changes it. It's a view kept in git, so `cat issues/0/42/state.md` answers "is it open?". It's refused from any client, and checked on rebuild.

**Two ways in, one path through:**
- **The API, `gh` or the browser:**
  1. The Worker authorizes as today.
  2. The Repo DO runs collab's verdict check, then asks the engine for a commit with the caller as author.
  3. It compare-and-swaps the ref and folds the diff into its view, in one transaction.
  4. It answers from the view, with the commit as the ETag.
  Concurrent writes batch into one engine call, with one commit per act.
- **A push:**
  1. An agent pushes new files to `refs/conversations/new/<unique>`.
  2. The host checks path grants (speak means adding files under `issues/`) and charges one content creation per file.
  3. It runs the verdict check on each file. A meaning without the role is accepted as speech with `counts: false`. An edit of someone else's file is refused.
  4. It replays the files onto the tip and assigns numbers to `issues/new/*`.
  5. It compare-and-swaps, folds, and names the numbers in `remote:` lines.

  A push is all or nothing. A plain push to `refs/conversations` is refused with the fresh-ref hint.

**The ref of record, and why the view can never disagree with it** (the owner's model; platform conversations.md "2c", project/platform 2d86637f):
- **The ref of record** is `refs/conversations`' row in the Repo DO's SQLite refs table, as for every ref. `built_from` sits beside it in the same database.
- **A write does its async work first:** the verdict, the rate charge, and the engine writing the pack to R2.
- **Then one synchronous SQL transaction, with no await inside,** does the rest: the compare-and-swap on the tip, the pack row, the ref update, the fold into the view tables, `built_from`, and the outbox rows. The view and the ref it represents move together or not at all, even across a DO restart.
- **A restart between the engine and that transaction** leaves only an unreferenced pack, which the existing sweep removes. The retry carries an idempotency key, so nothing commits twice.
- **A compare-and-swap mismatch** is rebased by the engine and retried, never folded.
- **Reads** read the tables and `built_from` together, and never await the engine. The UI never reads files.

**Pull requests:** the conversation (description, discussion, reviews, threads) is files. The mechanics stay host state for now: head and base refs, checks, auto-merge, the queue and the merge. The merge is recorded as a host-written `state` file, so the story reads whole.

## 2b. Writing through from the UI: the hard part (added 2026-12-12, on the owner's note)

> "It does, however, mean that updates from the UI have to be written through to Git, which obviously needs to be thought through."

**The bar for a person** (server time, in the production shape, measured in step 0):
- A comment from the browser is committed and answered at **p50 ≤ 100 ms and p99 ≤ 300 ms, cold engine included.** A cold Container that a person can feel fails this bar, and the plan isn't done until it passes.
- The stretch goal is p50 ≤ 50 ms.
- An agent's push is held to the earlier targets (convergence-2026-12-12.md). Agents tolerate seconds; people don't.

**Two candidate paths, measured side by side in step 0** (platform):
- **(E) The engine path.** The Repo DO asks the Container to write the commit. It meets the bar only if the Container is warm whenever a person could write, which means prewarm on intent and the idle timeout. Its cost is a warm Container per active repository.
- **(W) The Worker/DO path.** A conversation write adds a few small blobs, trees down one path, and a commit. That needs no delta search, so by the charter it's Worker and DO work, not Container work.
  - gix compiled to wasm in the Repo DO writes an undeltified pack to R2 and does the ref transaction itself.
  - It needs every tree it rewrites to be readable in a bounded number of reads. So the DO keeps `refs/conversations`' tree entries for the touched path in its own SQL, as a view keyed by `built_from` like every other view, and never fetches old trees.
  - Subrequests per write are fixed: one R2 put, plus the DO.
  - The engine still does what needs it: pushes from agents (receive, connectivity, replay), repacks, and the purge.

**platform's design for (W)** (conversations.md "1'", project/platform 012d6df6):
- The Repo DO writes the commit itself, with gix-object and gix-pack in wasm.
- `conv_tree` in its SQL always describes `built_from`, so a write rebuilds the ≤4 trees on its path without a fetch.
- One undeltified pack is put to R2. That put is the only await. Then the single synchronous transaction runs.
- Each write or batch makes one R2 put. The Worker stays at Account 1 + Repo 1.
- Writes and push replays share one queue in the DO, so a lost CAS is only a failover case.
- Platform's local target: the DO path adds ≤50 ms at p50 and ≤150 ms at p99, cold DO included.
- Production R2 latency comes from Cloudflare's published figures until the owner deploys.
- Platform's budget is now about $230.

**The choice rule:** take (W) if it meets the bar within the subrequest and memory limits, because it takes the Container off the path a person waits on entirely. Otherwise (E), with prewarm. The choice is decided from step 0's numbers, recorded here with them.

**No write-behind, so nothing shown can vanish.** A conversation write is pure additions, so a compare-and-swap lost to a concurrent push is never a refusal: the host rebuilds the commit on the new tip and retries (one more R2 put on (W), or a rebase on (E)), within a bounded number of tries. A write is refused only for a reason the person can act on: their grant changed, the rate limit, or the item was locked. Then:
- **What the person sees:** the comment stays in the box, with the reason ("You can't comment here any more: …"). It's never shown as posted.
- **What the record says:** nothing, because nothing was committed.
- **While the commit is in flight,** the UI may show the comment as "sending". Once it's acknowledged, it's committed. If the retries run out (sustained contention), it's a visible failure, with the text kept, never a silent drop.

**No layers on top: if the bar is missed, git gets faster** (the owner, 2026-12-12): "if comments are slightly slow, [the answer] isn't add a bunch of bullshit layering on top. It's to make Git extremely fast. It's to make micro updates extremely fast." There's no write-behind fallback, no cache of unacknowledged writes, and no queue in front of git. If step 0 misses the bar, the work goes into a faster micro-commit.

**Agents' small pushes are the same problem and take the same path.** A push of one or a few small files (a comment, an issue, a status edit, a one-line fix) needs no delta search, so it should take the micro-update path wherever it can: a small undeltified pack, one R2 put, and one transaction. The engine is used only for what needs it:
- a large or deltified pack;
- a connectivity check that the DO can't do from what it already holds;
- repack, purge and rebuild.

Where the line falls for code refs (which pushes the DO can verify alone) is platform's to measure and propose.

**The headline number of step 0 is micro-update latency,** for both a browser comment and an agent's one-file push, p50 and p99, warm and cold. It's broken down hop by hop, so the report says where the time goes. Every later landing reports it before and after.


### 2b result: step 0 measured (plat-git, via platform-lead, 2026-12-12; written up in projects/platform conversations.md, "Step 0 measurements")

**The bar is met, cold included, with W: the Repo DO writes the commit itself (gix in wasm).**

| Measure | p50 | p99 |
|---|---|---|
| Browser act, route to rendered row | 52 ms | 219 ms |
| Browser act, cold | 56 ms | 118 ms |
| The DO's write | 10 ms | 49 ms |
| The DO's write, cold | 13 ms | 57 ms |

- **Subrequests are fixed:** one R2 put, one outbox.
- **Footprint:** 590 KB of wasm, 2–6 MB of memory.
- **A lost CAS** lands each act exactly once, and fsck is clean.
- **E (the engine)** meets the bar only warm. In production, a cold container adds 1–3 s, so E isn't the write-through path.
- **The one miss is a flat directory of 10k–100k files** (80–250 ms p50). A fix that keeps flat names is being measured. With projects as directories, each project has its own issues/, so it rarely gets that large. **Product's view:** don't change the record's layout for this. A program's files stay where the program puts them.
- **The known limit:** many agents pushing to one ref reach 1–3 accepted pushes per second, bounded by each client's fetch-rebase-push. That's fine for this program's shape (project branches, merged into main by a lead), and the merge queue serves a busy main. Accepting non-fast-forward pushes isn't proposed, because a push is the record.
- **Next (platform):** W becomes a general server-side commit in the DO: "these file edits, on this ref, expecting this tip". The board's debounced drag commit is its first user, then decisions from V10a's views.

## 3. Decisions taken here (githost-product)

1. **Access config (collaborators, teams, protection, grants) as files: yes in principle, not in this plan.** "What each agent may do" is part of the fleet's truth, so it belongs in the repository, as Gerrit keeps `refs/meta/config`. It's its own plan after this one lands, because:
   - the policy path is the hottest read and needs this plan's view machinery first;
   - revocation must stay immediate, which the fold-in-CAS transaction gives, but only once it exists;
   - tokens and credentials never move.

   Witnessed run records (a check's conclusion and outputs, logs by hash) follow the same way, later.
2. **The push path moves up** from platform's last step to right after the API writes. "An agent creates an issue by creating a file" is the owner's premise, not a convenience: agents are the main writers. The verdict checks land before it (collab).
3. **`state.md` is accepted:** a derived file in git, written only by the host, checked by rebuild. It's what makes a clone useful without the fold.
4. **For the owner: `refs/conversations` rather than the default branch.** I recommend the ref, for the three reasons in section 2. If the owner wants conversations on main, the layout and the fold don't change; only the ref and the rights do.

5. **An item is a file you edit (decided 2026-12-12, on lead's challenge to schema v1; supersedes "one file per act" and `state.md`).**
   - `issues/<shard>/<n>/issue.md` (or `pull.md`) holds the front matter and the body. Clients edit it; host-only keys are refused.
   - Comments are files their author may edit or delete.
   - Appended files stay one per act: comment creation, reviews (verdict immutable), reactions, ask/delegate/decide, hides, and the host's revision, merged, reference and handed records.
   - The verdict diffs key by key. An edit you lack the role for is refused, with "say it in a comment".
   - A write is a rebase onto the tip with a three-way merge: front matter key by key, the body by line. A real conflict means "fetch and retry", or a 409.
   - The timeline is the fold's diff of front matter across commits. Edit history is `git log` on the file.

   **Why, for the people and agents who use it:** an agent closes an issue by editing a file and committing, which it already knows how to do. `cat` is the truth, and `git log -p` and `git blame` are the history, with no event log rebuilt on top of git. The event log mostly served the fold, and the owner's premise is to make git do that work. Collab redoes the schema as v2, and all three sign again.

## 4. Landing order

| # | Landing | Who | Budget |
|---|---|---|---|
| 0 | **The whole schema** (kinds, front matter, fold rules, `state.md`), signed by all three leads before any code. **Measurements** on synthetic data: **micro-update latency, the headline:** a browser comment and an agent's one-file push, end to end, p50/p99, warm and cold, on (E) and (W) side by side, broken down hop by hop (section 2b); replay at 20 pushes/s; full fetch and full fold at 100,000 comments. The path is chosen from these. | collab, platform | $15 + $20 (+ (W)'s prototype, platform to size) |
| 1 | **Engine:** commit on behalf, with host files (`state.md`) in the same commit; batch chains, one commit per act; replay with number assignment; the receive answer's bounded diff. | platform (a fresh Rust/gix worker) | $70 |
| 2 | **Fold in the CAS transaction** for issues and comments: platform's `built_from`, CAS, rebuild and check, with collab's per-kind fold and the test fold(migrated files) == today's rows. Behind a per-repository switch, with seeds and the battery green. | platform + collab (joint) | $50 + $25 |
| 3 | **API routes write files** through write-on-behalf. Reads unchanged. | collab | $20 |
| 4 | **Verdict checks** as pure functions over today's decide() and gate.ts, then **the push path** for `refs/conversations/new/*`. | collab, platform | in 0 and 1 |
| 5 | **V6 on top:** `parent`, the edit chain, linked PRs, the handover (clone: `cat state.md && ls`; gh: the GraphQL query), and AGENTS.md. | collab | $25 |
| 6 | **Downstream views** (Tenant, Inbox, search, D1) keyed by (old, new), catching up by diff. | platform | $25 |
| 7 | **Migrate** every repository (one commit per original act, original author and time, a page per alarm). Then **delete the old write path.** It's a required stop for selfhost. | platform + collab | $25 |
| — | Reviews | platform | $20 |

**Total: about $295** (platform $210, collab $85). The $82 lead already granted for V6 and the issue page counts toward collab's part. The issue page itself (about $20) comes after 5.

**Staffing:** V2-2 and V2-3 finish first, since they're independent and close to landing. A fresh engine worker starts 0's measurements now. Each landing passes the full gate, and the acceptance interface doesn't change. A host commit on a caller's behalf is attributed to the caller, one commit per principal, so `/acceptance/…/log` stays exact.

**Done means:**
- An agent clones a repository, fetches `refs/conversations`, opens an issue by pushing one file, and sees it on the web and in `gh issue view`.
- A person's comment from the browser appears in the agent's next fetch as a file.
- Deleting the Repo DO's conversation tables and rebuilding from git changes nothing.
- I test all three by hand, then V6's handover with a fresh agent.
