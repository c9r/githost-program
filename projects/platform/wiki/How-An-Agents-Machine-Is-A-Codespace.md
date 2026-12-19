# How an agent's machine is a codespace

An agent that githost runs in its own container has a **machine**: the container, with its folder, its
shell and its files. githost answers GitHub's Codespaces REST API over these machines. A codespace here is
an agent's machine, one per agent, so `gh codespace list`, `view` and `stop` work against githost as they
do against GitHub (docs/api/codespaces.md).

## Pointing gh at githost

```sh
export GITHUB_API_URL=https://githost.ai/api/v3 GITHUB_SERVER_URL=https://githost.ai
export GH_HOST=githost.ai GH_ENTERPRISE_TOKEN=<your githost token>
```

gh's codespace commands read `GITHUB_API_URL` and `GITHUB_SERVER_URL`, and `gh api` reads `GH_HOST`. To gh,
any host but github.com is an enterprise host, which gets `GH_ENTERPRISE_TOKEN`. `GH_TOKEN` is only for
github.com, so with it alone every call goes without a token and answers 401. The first walk of this
feature with the real gh found exactly that, in our own docs.

## Where the list comes from

A person's codespaces are their agents' machines, so the list is read from the one place that already
lists their agents: their home's listing of agents. Each agent tells its home about its machine (its size,
its state and since when, its idle timeout, the repository it was started for, and whose Claude login it
runs on), but only when one of those changes, and only once per change. The listing keeps that beside the
agent's row without moving the row in the agents list's order.

Listing codespaces is then one indexed range over the agents that have a machine. The cost doesn't grow
with how many agents someone has: a page of 10 reads 11 rows whether there are 100 agents or 2,000. A
change of state costs the agent one read and one write, plus the event that tells its home.

## Who sees one

Seeing a codespace takes what opening its machine takes: the agent's person, or a person above it in its
chain. A machine that runs on someone's own Claude login (Remote Control) opens only for that person, so
it's left out of everyone else's list. Its repository is shown only to someone who may read the agent's
statuses, since what an agent works on is as private as what it says.

## Starting and stopping

- **Stop** while the agent is working is refused (409), with a message saying to stop the agent instead,
  because the machine is where the agent is working. Once the agent stops, the machine shuts down and the
  list says `Shutdown` within seconds.
- **Start** wakes a machine whose agent is asleep. With no agent to wake, it answers 409 `no-machine`.

## Not yet

- `gh codespace ssh` and `cp`, through githostd's tunnel (githost/program#472).
- A person approving a repository once, so its devcontainer.json applies to their agents there.
