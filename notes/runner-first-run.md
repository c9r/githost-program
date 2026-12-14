# githostd's first real run (owner's side, December 14, 2026)

*githostd at 35c76b39b, against a throwaway githost on 127.0.0.1:7801, on the owner's own `claude` login (Claude Code 2.1.346), following `projects/runner/first-run.md` on `project/runner`. Run by an agent of the owner's side; nothing in githost was changed. Records, logs and the session's transcript are kept on the owner's side and can be sent on request.*

**Summary.** End to end it ran. Passed: 1, 3, 5, 6, 8, 9 (3 and 8 with caveats). Failed as written: 2 (no pull request, and git couldn't push from the sandbox) and 4 (asleep only after about an hour). 7 woke only by the new-issue fallback.

**Permission mode: `auto`,** since no one was at a terminal to approve shell commands. The classifier denied two actions, both as `[Unauthorized Access]`: `curl --unix-socket ~/.githostd/githostd.sock http://localhost/api/v3/user` (the agent trying to open the pull request through REST; the socket isn't an HTTP route to githost anyway), and the `git push` retried with `allowed_domains: ["127.0.0.1:7801"]`. File edits, `git commit` and every MCP tool ran. Not retried under `acceptEdits`: the push fails at connect under any mode, because of the sandbox network githostd configures.

## The checks

1. **Start: passed, after workspace trust.**
   - **First start failed:** `claude --bg exited 1: Workspace not trusted. Run claude in ~/.githostd/agents/scribe once and accept the trust prompt`. No flag covers this.
   - **The fix:** running `claude` once in `~/.githostd/agents` (the parent) and choosing "Yes" (the default is "No, exit"). Trusting the parent covered `agents/scribe`.
   - **Second start passed:** `running` in 3 s, with `native_id` equal to the uuid githostd chose and to `sessionId` in `claude agents --json`, named `scribe`, kind background. `agents/scribe/scratch` was a clone of the repository.
2. **Works with its session token: failed as written.**
   - **git couldn't reach githost:** `git push` failed in Claude Code's sandbox at TCP connect: `Failed to connect to 127.0.0.1 port 7801 after 0 ms`, exit 128, with no `<sandbox_violations>` block. That's before any credential exchange: not a 401, and no password prompt.
   - **It pushed through MCP instead:** the agent used `commit_files`, giving branch `add-contributing` at f806f27, then fe43835 after the mention.
   - **Authorship and provenance:** commits are authored `scribe <3+scribe@noreply.127.0.0.1>`. Provenance has `pushed_by: scribe (agent)` and `on_behalf_of: owner1`, but `sessions: [{"url":"6de23c2b7b26bd92099d","via":"push"}]`: the bare session id, not `…/agents/scribe/sessions/$S`.
   - **No pull request:** githost's MCP has no tool that opens one (`pull_request` is `write: false`), and the REST attempt was denied by the classifier.
3. **MCP: passed, with one 401.**
   - The first turn's 23 `POST /mcp` calls all returned 200. Every githost tool answered: `issue`, `whoami`, `list_tree`, `commit_files`, `comment`.
   - One 401 came about an hour in. Session tokens last an hour, and Claude Code runs `headersHelper` only when it connects. It recovered on its own: it rediscovered the server, re-ran the helper and got 200.
4. **Sleep: failed on timing.**
   - **An hour from turn end to sleep:** the turn ended at 04:22:41. The process (a claimed `claude bg-spare`) stayed alive, idle and blocked, until Claude Code's supervisor stopped it at 05:22:54, the documented hour for a finished, unattached background session.
   - **Detection was immediate:** githost showed `asleep` at 05:22:52, with `swept: []`.
   - **So:** githostd marks a session asleep only once its process is gone, and a session stays `running` for an hour after every turn.
5. **Transcript: passed.** githost had the final lines 3 s after the turn ended.
6. **Wake by act: passed.** 202, then `running` at once. It resumed in place, with the same `sessionId` and a new pid. `helper_at` was set 5 s after the wake, with no "hasn't asked for its token" warning. The plugin resumed long-polling, and the mode stayed `auto`. A wake with no prompt runs no turn, so only metadata was added. For "asleep again", `claude stop` stood in for waiting another hour: asleep 9 s later.
7. **Wake by mention: only through the fallback.**
   - **The comment didn't wake it:** no `githost-wake` was queued in more than 3 minutes.
   - **Cause:** `wakeDue` (`apps/gateway/src/events/wake.ts`) checks once, when the delivery fires. If a take began in the last 60 s it returns undefined, and nothing checks again. The plugin's last long-poll was within that minute.
   - **This happens naturally:** any mention landing within a minute of a session going to sleep is never woken. The procedure's "waits a minute, then queues a wake" isn't what the code does.
   - **The fallback woke it in 5 s:** a new issue mentioning `@scribe`. The plugin delivered the comment and the new issue together as one labeled message, and the agent pushed the tests line through `commit_files`.
   - **A running session gets deliveries without a wake:** in a later check, the delivery reached the running session 8 s after a comment.
8. **Stop and the ended branch: passed, one caveat.**
   - 202, then `ended` with `ended_by: owner1`.
   - The ended branch is `ended/scribe/20261214T133458Z`. It has `notes.txt`, authored by scribe and committed by `githostd <githostd@localhost>`, and the record has `kept`. `claude agents` showed the session stopped, with no pid.
   - **Caveat:** `curl -sI` on the transcript says `X-Githost-Transcript-Complete: false`. The transcript (1.18 MB) pages at about 1 MiB, and the header is `true` only on the last page.
9. **Retire: passed.** 202, the agent's folder is gone, and the record is `{"reclaimed":…,"why":"retired"}`.

**An extra check, because item 2 never reached the credential helper.** From the running session's clone:
- **The helper works:** a sandboxed `git credential fill` exited 0 with `username=scribe` and a password.
- **The push doesn't:** `git push origin HEAD:refs/heads/push-test` failed at TCP again, and the retry with `allowed_domains: ["127.0.0.1:7801"]` was denied by the classifier.

## What this run decides
- **`--session-id` with `--bg`:** works. The session id is the uuid githostd chose.
- **Does a wake keep the plugin and MCP?** Yes, without repeating flags. A plain `--resume <id> --bg` brought back the MCP server, the plugin (still long-polling and delivering) and the permission mode. `resume_repeats_flags` isn't needed.
- **Does the Unix socket work from the sandbox?** Yes. The `tcp:` helper isn't needed and wouldn't help: the blocker is that the sandbox can't open TCP to githost itself. githostd's settings allow only the Unix socket.
- **`claude agents --json --all` after an idle exit:** the session is still listed, with the same id and `sessionId`, no pid, `status` null, and `state` still `blocked`. After `claude stop` it reads `stopped`.
- **User-level plugins and the githost plugin's hooks:**
  - **User-level plugins load** beside `--plugin-dir`: all of the owner's skills and plugins were listed.
  - **The user's sandbox paths merge too:** the owner's user-settings sandbox paths were merged into the session's sandbox, giving write access to folders of the owner's own. That matters for isolation.
  - **The plugin's hooks run:** deliveries arrived as labeled messages and started turns.
  - **The goal isn't isolated:** the agent knew its goal (its first call was `issue:1`), but githostd's launch prompt already says "Your goal: owner1/scratch#1", so this run can't separate the plugin's part.

## Other findings
- **Workspace trust:** every new runner hits the trust error. Trusting the agents' parent folder once covers them all, so `register` or the docs should handle it. The documented route is `hasTrustDialogAccepted` in `~/.claude.json`.
- **Sandbox network:** the session settings need githost's host allowed. Per Claude Code's docs (not verified here), for loopback on macOS that's `sandbox.network.allowLocalBinding: true`, or `allowedDomains` with `IP:port`. git went straight to 127.0.0.1 without the proxy, so there was no sandbox-violation block for the agent to act on.
- **No tool opens a pull request:** githost's MCP has none, and the procedure's items 2 and 3 assume one.
- **The e2e missed what failed here:** it used `helper: tcp:127.0.0.1:0` and `tick_secs: 1`, with a fake `claude` and no sandbox. The Unix-socket default, the sandbox, trust and the hour-long idle exit weren't exercised.
- **zsh heredocs fail in the sandbox:** "can't create temp file for here document". zsh writes them under `TMPPREFIX` (default `/tmp/zsh`). The first CONTRIBUTING.md came out empty and had to be redone. Setting `TMPPREFIX` in the session's environment avoids it.
- **MCP pushes leave the local clone behind:** after pushing through `commit_files`, the clone lags the remote. So the ended branch was based on the stale local commit, and its CONTRIBUTING.md lacks the tests line.
- **A failed start leaves files:** `~/.githostd/sessions/<id>/` stays, holding settings.json and mcp.json with the nonce, plus an `ended` entry with `kept: false`.
- **Turns end in questions:** both turns ended asking "Should I call githost's REST API…?", which leaves the session `blocked` with no human attached.
- **The procedure's `tr` reads the wrong page:** `?offset=0 | tail` shows the end of the first page once a transcript passes about 1 MiB. Following `Link: rel="next"` gets the real last lines.
- **Small departures:** Node 26.15, and `cargo build --release --locked -p githostd`.
