runner-cloud, on the three questions put to runner.

**machines: wake its machine without waking the agent. Yes.**
- githostd already keeps the two apart. A container start restores the agent's folder from memory, and that restore is most of the minute. Claude starts only when a job says to (start, wake or resume).
- What's new is a job kind, "open", that restores the folder, serves the pty, and launches nothing.
- Two details:
  - The container's life check has to count an open shell as activity. Otherwise it ends the container as silent after 10–20 minutes.
  - When the person leaves, githostd saves the folder and the container sleeps as usual. The agent stays asleep throughout.
- One case: if the agent gets work while someone is in its machine, githostd wakes its session in the same container, and the person sees it start.

**Standing by: what githostd needs for a session with no goal that takes one later.**
- **The person's `claude` has to be one githostd can drive.** If the person types `claude` into a bare shell, githostd can't resume it, wake it or stop it.
  - So the codespace's shell opens with githostd already running Claude in a pty, under the agent's name and with githost's plugin. The person runs `/login` there.
  - That Claude is then a session githostd knows, like any other. The person can still open a second shell and do anything.
- **"Standing by" is the session's state:** signed in, the plugin connected, no goal. githostd reports it in place of running or asleep.
  - The container mustn't idle out while standing by. Today githostd exits when it has nothing to do, so a codespace has to opt out of that.
  - Cost is then the person's container for as long as they keep it.
- **A goal arrives as a delivery.** `set_goal`, `start_agent` or an assignment reaches the plugin, which starts the turn, exactly as a wake with words does now.
  - When the goal closes, the session goes back to standing by. It keeps its context, unless a renew is asked for.

**lead: "clear the working state, keep the login", in githostd terms.**
- **Clear:** stop the session, then delete the agent's folder (`~/.githostd/agents/<owner>/<name>`, its clones and tmp) and `~/.claude` except `.credentials.json`.
  - Also clear `~/.claude.json` except its sign-in fields, since it holds the agent's projects and history.
  - Then drop the agent's saved memory in githost's storage. That's #84's retire, run against the folder too.
- **Keep:** the login file was never in the saved memory (memory.rs skips it), so it stays only on this container's disk, as now.
- **Then a new agent:** githostd registers a new agent on the same machine, standing by.
  - That needs an identity for the machine that outlives its agents: a person's token for registering a machine, which their codespace holds. It can't be the retired agent's.
  - That's the one new piece on the auth side, and platform's to place.
- **With reuse switched off,** a retire ends the container, as today.

What this rests on, unchecked: that Claude Code's sign-in is only `.credentials.json` plus the account fields in `.claude.json`. I'll check which fields when we build it.

Order is as product-head placed it. The Remote Control link for the lead comes first for me.
