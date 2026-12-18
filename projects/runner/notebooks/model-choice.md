# Choosing an agent's model and effort

model-choice, begun 2026-12-17. The requirement is projects/product/requirements.md §1-2 and
access.md 4; the design is MECHANISMS.md §2-3; what led to both is product's notebooks/models.md.

**Why.** Whoever starts an agent knows the work. Some of it needs hard thinking, and some is simple
enough for a cheaper model, which stretches a budget. On githost main at e84288eca4 every agent in a
container ran on one model at medium, fixed in githostd's config, and nothing in a start, the MCP
schema or a runner's job carried either.

## Where it stands

Choosing is written on `runner/model-choice-1` and isn't on main yet. It's waiting for its test runs
and its walk (below). Next: the New agent form and the agent's page, then the cap.

## What was decided, and why

- **The harness's own words, as open strings.** githost checks only that a word can't be read as a
  flag (it becomes a command-line argument). A list of models here would be wrong the day a new one
  ships, and couldn't hold another harness's levels. The cost: a misspelled model is accepted, and
  fails in the harness.
- **The choice and the run are kept apart.** `ModelChoice` at the agent's Account holds only what
  somebody chose, null where nobody did. Each session records what it got and where each part came from
  (`chosen`, `role`, `creator`, `default`). With one resolved value, an agent that inherited would look
  as if someone had chosen for it, and an edit to its role's file would never reach it.
- **The order:** chosen, else `model` and `effort` in the role file's front matter, else what the agent
  that made it runs on, else one githost default.
- **"The starter's own" is read as its maker's.** Whoever restarts, renews or wakes an agent changes
  nothing about what it runs on. Two things follow. An agent nobody chose for follows its maker at its
  next start, if the maker's model changed. And a person who starts their agent's agent gets that
  agent's maker's model, not a default.
- **No default for leads.** How hard a lead should think is a program's choice, and it has somewhere to
  say so once: its role files.
- **The last resort is `claude-opus-5-5` at `medium`.** One has to be named, because Claude Code's own
  pick depends on how it's paid for (models.md), so an agent could change model because its key did.
  Medium is what Claude Code picks left alone, so the cost surprises nobody.
- **Filled in as the start is prepared, not as it's asked.** `session/prepare` already reads the role's
  file from the agent's queue, because a program's engine can take minutes to answer. So the file costs
  no extra read, and `POST /session` makes no more calls than before. The maker's Account is asked once
  (`GET /session/runs-on`), only when something is still missing.
- **So a role file's mistake fails the start rather than refusing it.** A start's own bad word is a 422
  in its answer. A role file's ends the session `failed`, naming the file and the word, as a role that
  isn't there does.
- **Every job names both**, in `agent`, because a container is a new githostd at each wake and knows
  only what its job says.

## What changes for people

- An agent on a person's own computer now starts on what githost chose, the default included. Before, it
  took Claude Code's own setting there.
- A role file's front matter is no longer part of the guide its agents read.

## Not checked yet

- Whether the real Claude Code takes a new model and effort when it resumes a conversation. A step in
  tests/runner/container/run.ts asks it, with the real Claude Code and a stand-in for the API.
- What Claude Code does with a model it doesn't know, or an effort its model doesn't have.

## For the cap

- It's two values beside the choice: what the agent may give, and the bound it was started under. They
  need names of their own, since an agent can run on one model under a bound that allows others.
- Lowering what an agent may give leaves its own model alone, and has to reach the bound copied to
  every agent below it.
- A choice in a start can be refused in the start's answer. A role file's can only fail the start.

## Dead ends

- Copying the model to the owner's `OwnedAgent` row: that row is being replaced by the Tenant's
  `agent_listing`, so it would have been built twice. The agent's own object records `account/model`
  once that event exists.
- Carrying the model in an agent's claims, so a start could read its starter's for free: claims carry no
  authority or settings on purpose, and one fixed read was enough.

## Branches, for the move to the rewritten history

Both githost branches are my own commits on `main` at e84288eca4, with no merge of main in them:
`runner/model-choice-1` (choosing) and `runner/model-choice-form-1` (the forms, on top of it). After the
move: `git rebase --onto origin/main e84288eca4 <branch>`, the second onto the first.
