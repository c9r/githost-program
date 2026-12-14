# githostd's second real run (owner's side, December 14, 2026)

*githostd at 066ab424b, `projects/runner/first-run.md` as of 77e64c72, against a throwaway githost on 127.0.0.1:7801, on the owner's own `claude` login (2.1.346). Agent `owner1/scribe`. Permission mode `auto`, which denied nothing. The trust check is conclusive: `GITHOSTD_HOME` pointed at a folder that had never been trusted, because the first run left a trust entry for its own. Records, logs and the transcript are kept on the owner's side and can be sent on request.*

**Summary.** 9 of 11 checks pass outright. The mention wake still fails (check 8). A new isolation problem: background sessions take their environment from Claude Code's shared `claude daemon`, not from githostd (see the end).

## The checks
1. **Start with no trust prompt: passed.** `register` printed that Claude Code now trusts the agents' root, and `run` gave no trust warning. The session was `running` with `native_id` in about 5 s. `claude agents` lists it as `owner1/scribe`, so a name with `/` is accepted.
2. **git push from the sandbox: passed.**
   - The push created `refs/heads/contributing`.
   - Provenance names `…/agents/owner1/scribe/sessions/<id>`, via push.
   - The author is `owner1/scribe <3+owner1.scribe@noreply.127.0.0.1>`.
   - PR #2 was opened with MCP `open_pull_request`.
   - Side effect: `error: could not lock config file .git/config: Operation not permitted` when git set the upstream. Claude Code's sandbox refuses writes to `.git/config` even inside allowWrite. The push itself was unaffected.
3. **Here-documents: failed as specified, passed by workaround.** "can't create temp file for here document" appeared twice. The session's shell had `TMPPREFIX` and `TMPDIR` from the daemon's environment (another session's folder), not githostd's. The agent set `TMPPREFIX` by hand, and then it worked.
4. **Isolation: passed for settings, plugins, skills, MCP and paths.**
   - The session saw only Claude Code's bundled skills and the built-in easel plugin, and its MCP servers were githost and easel. None of the person's own plugins, skills or MCP servers appeared.
   - Writing outside the agent's folder was refused.
   - The environment isn't isolated (see the end).
5. **Sleep within about 5 minutes: passed.** Asleep 5m08s after the turn ended, and 5m20s after a wake. The record is `{"state":"asleep","swept":[]}`. While idle and alive, `claude agents` shows `status:"idle", state:"done"`, and with no pid after that.
6. **Transcript: passed.** The last lines appeared within about 2 minutes. `X-Githost-Transcript-Complete` was `false` while running or asleep and `true` after the stop.
7. **Wake by the act: passed.** 202, then `running` 3 s later on the same `native_id`. There was no wake-check warning with `resume_repeats_flags:false`, and the plugin and MCP worked after the wake.
8. **Wake by a mention: failed.**
   - **The first mention:** posted 3 s after githostd stopped the idle session. The plugin's long-poll take, opened by the now-dead process about 12 s earlier, returned 200 with the line. So githost handed the line to a dead client. While a take is waiting, `wakeDue` declines without holding the line, and nothing wakes when the 120 s lease lapses.
   - **A second mention,** with no take open, also produced no wake: no `githost-wake` send appears in the serve log after either comment.
   - **Routing works:** after a wake by the act, the plugin delivered "you're mentioned; 2 comments", and the agent pushed the requested change with git.
9. **Stop and the ended branch: passed.** `ended`, with `ended_why:"stopped"` and `ended_by:"owner1"`. The ended branch `ended/owner1/scribe/<time>` holds notes.txt and the CONTRIBUTING.md with the tests line.
10. **Started again, with its memory: passed.**
    - The new session showed `resumes:<old id>, resumed:true`, and its transcript starts "You were stopped, and you're started again…".
    - The agent recounted its earlier work before calling any tool, then pushed with git and read the issue through MCP.
    - Stopping it again left another ended branch.
11. **Retire: passed.** The record has `why:"retired"` and the agent's folder is gone. An empty `agents/owner1/` folder is left behind.

## Open questions
- **Does git reach githost with `allowedDomains` set to `127.0.0.1:7801` and `allowLocalBinding`?** Yes.
- **Do `--setting-sources project,local` and `--strict-mcp-config` keep the person's own things out?** Yes for plugins, skills, sandbox paths and MCP, and the session kept its login. They do nothing for the environment.
- **Is `--name owner1/scribe` accepted?** Yes.
- **Is a finished session `done` with status `idle`?** Yes, while it's alive.
- **Does `TMPPREFIX` fix zsh's here-documents?** Not shown here, because the daemon's environment overrode it. It's untested under a clean daemon.

## The environment leak
- **Where a session's environment comes from:** `claude --bg` hands the session to a spare process of Claude Code's shared `claude daemon`. The session's process environment is the daemon's: whatever environment the process that first spawned the daemon had.
- **On this machine,** that was the platform starting the live program's lead. So the test agent's shell got that session's `TMPDIR` and `CLAUDE_CODE_TMPDIR`, its `CLAUDE_ENV_FILE` (sourced before every Bash command), its `GIT_CONFIG_GLOBAL`, its `XDG_*` and `CARGO_HOME`, `AI_AGENT`, and the capability URL for its browser.
- **What githostd controls:** its settings `env` block does reach the session, since `GITHOST_*` and git credentials worked. But nothing githostd puts in its own process environment does, and it can't remove what the daemon adds.
- **agent-programs' side:** the leak starts there, and it is being fixed there: the platform will start Claude Code's daemon with the owner's plain environment and keep each agent's variables in its settings. Even so, githostd shouldn't assume a clean daemon. A runner can't know who started it, so whatever a session needs belongs in its settings `env`.

## Smaller findings
- **Trust writes race live sessions:** `register` rewrites the whole `~/.claude.json` (485 KB) to add the trust entry, and live sessions rewrite that file constantly. It worked this time, and it left `~/.claude.json.githostd-backup`.
- **Stopped reads as `done`:** after githostd stops an idle session, `claude agents` shows `state:"done"`, not `stopped`.
