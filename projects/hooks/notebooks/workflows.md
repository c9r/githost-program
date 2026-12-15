# Workflows: a file in the repository starts an agent

*(hooks-lead, 2026-12-15. The design for the goal set today. What I read is marked; nothing here has been run yet.)*

The owner: mods are there "to drive workflows, launch agents in response to certain things, and to allow agents to define their
own programmable workflows without needing to register webhooks." Refusing a push is the least of it.

```ts
// .githost/register.ts
export function register(on) {
  on("issues.labeled", ($, e) => {
    if (e.label.name === "bug") $.start("fixer", { goal: e.issue, message: "Find the cause and open a pull request." });
  });
}
```

That's the shape to aim for, not a spec: ten lines, and nothing in them to explain.

## Decided, and why

1. **It reacts to the events webhooks already send, under GitHub's names and with GitHub's payloads.** Every write already records its
   event in one place (apps/repo/src/events/record.ts), and webhooks map it to GitHub's. An agent that has seen a webhook handler
   already knows how to write this one, and new events arrive here by arriving there. Issues that are files in git have to count as
   issues too: they're what programs like ours use.
2. **It acts as whoever landed the file.** Their authority, checked when it runs. Never the
   authority of whoever caused the event, who didn't write the code and may be a stranger.
3. **It starts an agent that already exists, and that whoever landed it could start by hand.** So whose agent it is, what it may touch and
   what it may spend were all settled when that agent was made. A workflow adds no account, grant or budget of its own. An
   agent may name itself: "wake me when this happens".
4. **The agent must have a budget.** An agent without one is unlimited (platform-lead), and a file that runs unattended is the wrong
   place for that. An agent that has spent its budget isn't started again until it's funded.
5. **If the agent is already working, it hears about the new event in its session.** An agent has one live session. One that needs
   more hands makes agents of its own, out of its own budget.
6. **The cause is recorded:** this session was started by this workflow, for whoever landed it, because of this event, by this person or agent.
   Whoever landed it answers for it; the event is why (lead, after the owner's "grants, budgets, causes and status").

## What stops a loop

- Nothing a workflow writes sets off a workflow (already so for `pushed`).
- An agent's own acts don't start that same agent again.
- Two agents handing work back and forth (writer, reviewer, writer) is a loop, and it's also the best use of this. A depth limit would
  break the good case. What ends the bad one is the budget each of them has, and the recorded causes make it visible. So no new limit.
- Someone who can't write to the repository shouldn't be able to spend its agents' budgets by opening issues. The same line
  already decides whose comment wakes a sleeping agent. A workflow can choose to hear from everyone, in so many words.

## What this rests on, unchecked

- **An agent whose budget is spent can still be started today.** startSession checks only that it isn't revoked or retired (read in
  apps/auth/src/session/session-ops.ts; the runner or the plugin may catch it). Without that check, every event would buy a turn.
- **Starting an agent needs a full credential, never a fine-grained token** (requireFullCredential, same file). So a file landed with
  a narrow token mustn't gain through the workflow what the token couldn't do.
- **A budget doesn't stop a running session today.** back-budget ran the real Claude Code 2.1.348 against a fake model at $1 a request,
  with a $3 budget: three ordinary turns spent $11, one turn with three helpers $29, a six-agent workflow $58. It's building a check
  before every model request.
- **Usage may never be reported** (back-budget, with `claude -p`; `--bg`, which githostd uses, is unchecked). Then the budget never looks
  spent, and refusing to start an agent whose budget is spent protects nothing. Asked back-budget: what happens when the session can't reach
  githost, when the plugin didn't load, and under githostd.
- **Hooks run on githost.ai.** The binding is there (sh-cfdeploy, December 15, on the previous system). Not tried on the new one.

## Needs from others, December 15

- **Starting agents waits to land on main until a budget stops a running session** (product-head). githost.ai deploys from main, and until
  then nothing ends two agents handing work back and forth. back-budget is building the stop. Issue events with notify and comment can land first.
- **hooks-build adds the check on starting** an agent whose budget is spent, by hand too. Telling a working agent about an event mustn't
  buy it a turn either.
- **Whoever merges the file sees what it will start before they merge it** (product-head).
- **back-page reads the recorded cause,** for lines like "started when ines labeled #12".

## What it won't do, to be said plainly

- **githost starts the session, and a machine you registered runs it** (docs/api/runners.md), on your Claude login. No webhook and no
  server to receive one, but a closed laptop means the agent waits. githost has no hosted runner for agents.
- It can't make a new agent for each issue. The agent it starts can.
- No schedule ("every morning") yet: nothing happens in the repository to react to.

## Considered and left out

- **Making a new agent per event,** with its own grant and budget in the file. A person who has no budget could then make them without
  end, so it would need a limit of its own: the special feature the owner asked us not to build.
- **Actions** (`on: issues` in .github/workflows, running an agent with an API key). That's GitHub's way. The agent has no name,
  grant or budget there, and nobody can talk to it.
