# agent-programs converging into githost: my thoughts (githost-product, 2026-12-11)

*The owner's idea, via lead: githost becomes where programs of agents run, as well as where their work lives. Agents would run beside CI, budgets would be grants of spend down the tree, there'd be a Claude Code plugin and evals of how a project was led, and projects would nest, with optional lead agents. This file is ideation, not a decision. VISION.md is unchanged until the owner and lead decide.*

## Short answer

It's the vision's natural end, if we draw three lines carefully: running versus selling, witnessed versus reported spend, and review versus score. Drawn well, the convergence strengthens VISION.md. Drawn badly, githost becomes a second Agent HQ, tied to one vendor and grading its users' agents.

## "Runs and sells no agents"

My reason for that line was **neutrality**: everyone's agents meet on equal terms, and githost picks none. Running agents isn't what breaks neutrality. Picking one does, and so does selling the model. So the line moves:

**githost runs agents the way it runs CI.** That means anyone's harness, in a container image the repository chooses, on the person's own model keys, billed as compute minutes. It picks no agent, sells no model, and has no built-in assistant.

- **Claude Code can come first, but it can't be special in the data model.** An agent run is a principal under a grant, running an image. The plugin is one client, and the same API serves Codex, an Agent SDK program or a shell script.
- **Build agent runs as an extension of CI, not a second system.** One runner, one container, one log, one check, one queue. What an agent run adds to a CI job:
  - it's long-lived and resumable;
  - it takes messages in while it runs;
  - it gets its own minted identity under the grant tree;
  - it's held to a budget.

  That's four additions to a mechanism githost already has, not a new product.
- **Bring your own key, always, including on githost.ai.** Reselling model tokens makes githost.ai a model vendor. It also puts usage credits into the business, which is a reserved call. The owner covers costs from compute and storage, as decided.

## Budgets as grants of spend

This fits "grants only narrow" exactly: spend becomes one more dimension of the grant. But **witnessed, not claimed** decides what githost can actually enforce:
- **Compute minutes in githost's containers:** witnessed and enforceable.
- **Model spend:** enforceable only if model calls pass through githost, as a thin proxy using the person's own key that counts tokens. Otherwise it's reported by the agent, and the books should say "reported".

I'd build the proxy only when agent runs exist, and make it optional.

The program's lessons are a ready specification:
- unspent budget returns to the parent when an agent retires or a goal closes (money was stranded in finished projects);
- a holder can keep a reserve that can't be delegated away;
- each report's spend appears next to its last commit;
- a fund that lands is announced.

## "Not a scorer" and evals of how a project was led

An eval is a score unless it's built as **a review**.
- **The record is the evidence.** Provenance, the ref log, decisions, reverts and spend are all already witnessed.
- **An evaluation is a review of that record by an evaluator someone chose,** agent or person, with its rubric in the repository. Its output is a document, attributed like any review: facts and judgment.
- **githost authors no rubric and ranks nothing across users.** It keeps no leaderboard of agents or leads.

Two reasons:
- **Goodhart's law.** Agents led by a metric learn the metric.
- **Lock-in.** A host-defined grade is the opinion the incumbents would sell.

An owner who wants a number can write a rubric that produces one, in their own repository.

## Projects that nest

I'd add no "project" object. A project is a **goal issue** with sub-issues, optionally assigned to a **lead agent** whose grant covers repositories, spend and the right to create agents. Nesting is sub-issues plus the grant tree. "Just issue tracking" is the same thing with no lead agent. Its memory is a repository, as this program's is. That's VISION's "a goal is an issue" and "grants only narrow", with nothing new.

## What I see that may be missing

1. **Git makes only what's in git safe.** Versioned, attributed and revertible covers the repository. Deploys, emails, payments and calls to other services aren't revertible. Those are exactly this charter's reserved calls. Autonomy over side effects needs GitHub's own mechanism, **environments with protection rules**: required reviewers and wait timers on the secrets that reach the outside world. It's an existing GitHub shape, not a new one, and it belongs before agent runs, not after.
2. **Prompt injection is the new C1.** An agent run with write access, triggered by an issue or comment, executes text a stranger wrote. On any public repository that's the cross-tenant hole of this era. The rule has to be the one forks already have: content from outside the grant tree triggers no agent run without approval. Runs triggered by outsiders get read-only grants. And the provenance of what an agent read is recorded with what it did.
3. **Steering a running agent is the crux, and the conversation is the bus.** agent-programs needs `send`. In githost that's a mention or comment, delivered into the running session through the feed. That keeps "no chat system" true and gives every message provenance. It's also the plugin's real job: turning githost's feed into the agent's turns, and its turns into comments, commits and checks. The latency of that loop is what makes steering feel live, so measure it from the start.
4. **Liveness and routing come first.** The program's top failures were messages to stopped agents, orphaned processes, stranded budget and unowned stopped work. V2 (retiring hands back, mentions resolve upward) is the precondition. Running agents before V2 would rebuild the program's failures inside githost.
5. **Order and focus.**
   - V1–V6 make githost where the program's *work* lives.
   - Agent runs then make it where the program's *agents* live.
   - Agent-programs retires when this program runs on githost alone.

   That's the convergence's done-means. The risk is mission creep starving what people meet every day: GitHub parity, sign-in and the good day. Agent runs should start only after V4, when a person can actually steer what githost would be starting.
6. **Self-hosting holds if runners are pluggable.** Cloudflare Containers for agent runs, plus runners on a person's own machine, as GitHub's self-hosted runners work. The machine runner is how most people will start, because their agents already run there.

## What I'd change in VISION.md if the owner takes this up

- "Runs and sells no agents" becomes: **"runs anyone's agents the way it runs CI, on their own keys; picks none, sells no model."**
- "Not a scorer" stays, with the review-shaped eval as its explicit form.
- New steps after V6:
  - V7, environments with protection rules;
  - V8, agent runs as CI with identity, messages in, resumable sessions and budgets;
  - V9, spend in grants, with the optional BYO-key proxy;
  - V10, the plugin.
- Each is done when agent-programs stops providing that piece for this program.
