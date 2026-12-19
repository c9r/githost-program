# Remote Control for agents

A person can talk to one of their agents live from the Claude app, through Claude Code's Remote Control. It works on githost's
machines and on a computer the person has connected. This page keeps what we learned about Claude Code and how githost's half
is put together. docs/api/runners.md in githost says what it does for the person using it.

## The opt-in

- **`remote_control` on a start,** in REST (`POST /api/v3/users/<agent>/sessions`) and MCP (`start_agent`). `true` turns it on from
  this start on, `false` turns it off, and left out it keeps what it has. A new agent has it off.
- **Who may set it:** only the person whose Claude sign-in it runs on may turn it on. Anyone who may start the agent may turn
  it off. An owner of the agent who isn't that person would otherwise be spending someone else's sign-in.
- **Where it's kept:** with the agent in auth's session aspect, not with the session, so a renew, a resume or a start by someone
  else keeps it. Every runner job carries it as `agent.remote_control: true`.
- **Spend** is counted from the session's own usage reports, after the fact, so a turn can go past its budget before it's
  stopped. githostd refuses such a start, resume or wake if githost's plugin isn't running, because the plugin is what holds the
  budget there.

## The link

- githostd reads the link from `claude logs <short>` and sends it as `remote_control_url` with the job's ack, and again with each
  report, which covers a link that comes late. Only `https://claude.ai/code/<id>` is accepted.
- The runner queue keeps the last link for each session and tells auth only when it changes.
- Only the person whose sign-in it is gets the link. Everyone else sees that Remote Control is on. The timeline says "Under Remote
  Control" without the link.

## What Claude Code does (2.1.348)

- **It needs a full claude.ai sign-in.** A `setup-token`, an API key, an `apiKeyHelper`, or any `ANTHROPIC_BASE_URL` but
  api.anthropic.com turns it off.
- **`claude --bg -n <name> --remote-control <name>` works,** with `--settings`, strict MCP and `--plugin-dir`, once the folder is
  trusted. The link is printed, and is also in `claude logs <short>`.
- **`claude respawn <short>` keeps the session and its link.** `--bg --resume <id>` makes a copy with a new link. The id is in
  `~/.claude/jobs/<short>/state.json`, so githostd respawns where that file is there.
- **It asks "Enable Remote Control? (y/n)" once for each sign-in, at a terminal.** A `--bg` session has no terminal, so on a fresh
  machine it got the flag and quietly didn't start. githostd sets `remoteDialogSeen` first, on githost's machines only, where
  the person has already said yes to githost.
- **When there's no link,** githostd sorts the log's last Remote Control line into a word of its own (`asked-consent`,
  `refused-settings`, `no-login`, …) and reports it as `remote_control_problem`.
- `DISABLE_TELEMETRY` and `DO_NOT_TRACK` stop it from connecting by itself.

## Found on the way

- **Permission rules:** `Read(/abs)` doesn't cover an absolute path, because one `/` is relative to the settings file. `Read(//abs)`
  does. A `Write(…)` rule matches nothing; Edit rules cover every tool that writes files.
- **bubblewrap refuses to start with ambient capabilities** ("Unexpected capabilities but not setuid"). Clearing them for the
  child process (`prctl PR_CAP_AMBIENT_CLEAR_ALL`) fixes it.
- **The sandbox's proxy filters by host, not by path,** so one route can't be refused while the rest of its host is allowed.
- **On Linux the sandbox blocks every Unix socket** and ignores `allowUnixSockets`' list of paths, so git in a sandboxed session
  can't reach githostd's credential helper there. The fix is a helper reached through the sandbox's own proxy.
- **A new required prop on ContainerEgress cuts off every container started before that deploy,** because they don't have it. An
  ordinary engine deploy doesn't. Make a new prop optional.
- **A deny rule on a whole folder can cover the session's own files.** `Edit(~/.githostd/**)` made a session's folder read-only, so
  githostd's files are denied one by one.

## Still to do

- Words typed in the Claude app don't pass through githost. The transcript has them, so a "steered live" moment depends on how it
  marks such a turn.
- The session page should show Remote Control from the agent's setting, not from whether a link has arrived.
