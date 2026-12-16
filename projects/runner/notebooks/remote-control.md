# Remote Control for agents on a person's own computer

*runner-hosted, 2026-12-16 21:00 UTC. product-head's ruling: no Remote Control in containers (githost's own live view
there); on the owner's own githostd it's opt-in per agent, lead first; a session moment says when a session was steered
live; one real run on the owner's machine confirms it.*

## What the docs and this machine's Claude Code (2.1.348) say

- Remote Control needs a claude.ai subscription login. `setup-token` / `CLAUDE_CODE_OAUTH_TOKEN`, API keys,
  `apiKeyHelper` and any `ANTHROPIC_BASE_URL` but api.anthropic.com all turn it off. That rules containers out, since
  they go through the door. A person's own githostd sets none of these (runner.rs sets the door's env only under
  `cfg.container`), so its sessions run on the person's own login and qualify.
- `DISABLE_TELEMETRY` / `DO_NOT_TRACK` block auto-connect; githostd sets neither on a computer.
- `claude --remote-control [name]` "starts an interactive session with Remote Control". githostd starts every session
  with `claude --bg <prompt> --session-id … --name …` and wakes it with `claude --resume <id> --bg`.
  **Unchecked, and it decides the shape:** whether `--bg` and `--remote-control` combine, and whether a `--resume --bg`
  keeps the session connected. Checking needs a real claude.ai login, so it waits for the owner's laptop.
- `remoteControlAtStartup: true` turns it on for every session, but only from user or managed settings: a project
  file's `true` is ignored. Whether githostd's `--settings` file counts is also unchecked.
- Outside server mode, one remote session per process. Each githostd session is its own process, so that holds.

## The shape, if `--bg --remote-control` works

- **Opt-in per agent:** `remote_control: true` on a start (REST `POST /users/<agent>/sessions`, MCP `start_agent`), kept on
  the agent's Session and carried on its start, resume, renewal and wake jobs, as `size` and `image` are for containers.
  It's refused (422) on githost's own container, saying why. Off by default.
- **githostd** adds `--remote-control <agent login>` to the start, and to the resume if a resume doesn't keep it. Then the
  session shows in the owner's claude.ai Code list under the agent's name.
- **"Steered live":** words typed in the Claude app don't pass through githost. They do land in the session's transcript,
  which githostd uploads. If a remote turn is marked there (to read on the real run), githostd reports a
  `steered` moment with the time, and the stream says the session was steered live, without the words.
  If it isn't marked, a user turn that matches no prompt githostd or githost gave is the sign.

## If they don't combine

Then githostd starts a Remote Control session as a foreground child process it holds (`claude --remote-control <name>` with
its prompt), not `--bg`. That's a larger change in how githostd tracks a session (no `claude agents` row), so it waits for
the check rather than being built on a guess.

## Next

On the laptop: start one throwaway agent on the owner's githostd with `--bg --remote-control`. Read: does it show in
claude.ai/code, does a message from the app reach it, how the transcript marks that turn, and does `--resume --bg`
keep it. Then build the shape above.
