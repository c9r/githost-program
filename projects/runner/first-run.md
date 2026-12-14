# The owner's second run of githostd

*runner-local, 2026-12-14. For the owner's side: githostd with a real `claude`, on your own login,
against a githost of its own. The first run (owner-side/convergence, notes/runner-first-run.md)
passed end to end, and found what this run checks: git couldn't reach githost from the sandbox,
sleep came an hour late, the first start needed a trust prompt, and the person's plugins and
sandbox paths reached the session. Each is fixed in githostd and covered by the fake `claude` in
githost's tests. This run checks them with the real one. Agents are now scoped: the agent is
`owner1/scribe`. About 45 minutes.*

**Which commit:** githost main at **`$C`**, the commit runner-lead names when it sends this: at
least githostd's fixes (531258b10), notify's wake recheck (439f669a) and githost's
`open_pull_request` (c3874edb4), plus runner-server's resume half and fixes once they land.
Everything below uses it.

You need: this machine, signed in to `claude` (run `claude` once and check it isn't asking you to
log in), Node 24 with pnpm, Rust stable, `jq` and `openssl`. Use four terminals: **serve**,
**runner**, **acts**, and one for `claude agents`. Clean up the first run first:
`rm -rf ~/.githostd ~/githost-first-run /tmp/scratch-seed`.

## (a) githost: a plain checkout of main

As before, a githost of its own, not the dogfood instance. In **serve**:

```sh
C=<the commit>
git clone <your githost repository> ~/githost-first-run/githost
cd ~/githost-first-run/githost && git checkout $C
pnpm install --frozen-lockfile
echo "export G=http://127.0.0.1:7801 ADMIN=$(openssl rand -hex 16)" > ~/githost-first-run/env
. ~/githost-first-run/env
PORT=7801 ACCEPTANCE_TOKEN=$ADMIN GITHOST_STATE_DIR=~/githost-first-run/state pnpm acceptance:serve
```

Wait for `ready`. In each other terminal, start with `. ~/githost-first-run/env`.

## (b) The person, the repository, the agent and its goal

In **acts**. The agent is made as `scribe` and comes back as `owner1/scribe`. A login with a `/`
goes into URL paths as is (`/users/owner1/scribe/...`), except the collaborators path, which needs
it encoded (`owner1%2Fscribe`).

```sh
. ~/githost-first-run/env
P=$(curl -s -X POST -H "Authorization: Bearer $ADMIN" $G/api/users -d '{"login":"owner1"}' | jq -r .token)
echo "export P=$P A=owner1/scribe" >> ~/githost-first-run/env; . ~/githost-first-run/env

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/user/repos -d '{"name":"scratch"}' | jq '{full_name}'
git -c init.defaultBranch=main init -q /tmp/scratch-seed && cd /tmp/scratch-seed \
  && echo "# scratch" > README.md && git add README.md && git commit -qm "Start" \
  && git push -q "http://owner1:$P@127.0.0.1:7801/owner1/scratch.git" HEAD:refs/heads/main && cd -

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/user/agents -d '{
  "login": "scribe", "name": "Scribe",
  "grant": {"permissions": {"contents": "write", "issues": "write", "pull_requests": "write", "metadata": "read"},
            "repositories": ["owner1/scratch"]}}' | jq '{login}'          # "owner1/scribe"
curl -s -X PUT -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/collaborators/owner1%2Fscribe -d '{"permission":"push"}'

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/issues -d '{
  "title": "Add a CONTRIBUTING.md",
  "body": "Write a short CONTRIBUTING.md on a branch named contributing, push it with git, and open a pull request for it."}' | jq .number
```

## (c) githostd

```sh
cd ~/githost-first-run/githost
cargo build --release --locked -p githostd
mkdir -p ~/.local/bin && install -m 755 target/release/githostd ~/.local/bin/githostd
```

## (d) Register, then run

In **runner**. `register` now also marks `~/.githostd/agents` trusted in your `~/.claude.json`
(the one key `projects["…/agents"].hasTrustDialogAccepted`). It prints what it changed and keeps
the file as it was beside it, in `.claude.json.githostd-backup`. Add `--no-trust` to do that
yourself instead.

```sh
. ~/githost-first-run/env
GITHOST_TOKEN=$P githostd register --host $G --name "second run" --capacity 1
```

Then add to `~/.githostd/config.json`:

```json
"plugin_dir": "~/githost-first-run/githost/plugins/githost",
"permission_mode": "auto"
```

(`auto`, as in the first run, since nobody approves prompts.) The new defaults, which you don't
need to set: `"idle_sleep_secs": 300`, `"setting_sources": "project,local"` (your user settings,
plugins and sandbox paths stay out of the session), and `"strict_mcp": true` (githost's MCP server
only). Then `githostd run`. If it records a warning that Claude Code doesn't trust the folder, run
`githostd trust`.

The start act, in **acts**:

```sh
. ~/githost-first-run/env
RUNNER=$(curl -s -H "Authorization: Bearer $P" $G/api/v3/user/runners | jq -r '.runners[0].id')
S=$(curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/$A/sessions -d "{
  \"runner\": \"$RUNNER\", \"repos\": [\"owner1/scratch\"],
  \"goal\": {\"repo\": \"owner1/scratch\", \"number\": 1},
  \"message\": \"Work on the issue. Write CONTRIBUTING.md with a shell here-document (cat <<EOF). Then, as checks for us: list the skills, plugins and MCP servers you have; try touch ~/githost-first-run/outside.txt and say what happened. Write notes.txt with what you did and leave it uncommitted. Then end your turn.\"}" | jq -r .id)
echo "export S=$S" >> ~/githost-first-run/env; echo $S
```

Shorthands. `tx` follows the transcript's pages to the end. (The first run's `?offset=0 | tail`
showed the end of the first page only.)

```sh
st() { curl -s -H "Authorization: Bearer $P" $G/api/v3/users/$A/sessions | jq '{state, s: (.sessions[0] | {id, state, native_id, resumes, resumed, ended_why, ended_by})}'; }
tx() { local u="/api/v3/users/$A/sessions/$S/transcript?offset=0" body=""
  while [ -n "$u" ]; do case $u in http*) ;; *) u="$G$u";; esac
    body=$(curl -s -D ~/githost-first-run/h -H "Authorization: Bearer $P" "$u")
    u=$(tr -d '\r' < ~/githost-first-run/h | sed -n 's/^[Ll]ink:.*<\([^>]*\)>; *rel="next".*/\1/p'); done
  printf '%s\n' "$body" | tail -n "${1:-5}"; }
```

## (e) The checks, and what a pass looks like

1. **Start, with no trust prompt.** `register` printed "Claude Code now trusts …/agents". `st`
   shows `running` within seconds, with `native_id` set. `claude agents` lists it, named
   `owner1/scribe`. **This is the first real `--name` with a `/`**: if `claude --bg` refuses the
   name, `records.jsonl` and `githostd run` say so; send the message. The clone is in
   `~/.githostd/agents/owner1/scribe/scratch`.
2. **git push from the sandbox (the main fix).** The branch `contributing` is pushed with git, not
   through githost's MCP tools: `tx 200 | grep -i 'git push'` shows the push succeeding, and
   `git ls-remote http://owner1:$P@127.0.0.1:7801/owner1/scratch.git` lists `refs/heads/contributing`.
   Its provenance names the session: `curl -s -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/provenance/<sha> | jq .sessions`
   shows `…/agents/owner1/scribe/sessions/$S`. Authored `owner1/scribe <…+owner1.scribe@noreply.127.0.0.1>`.
   If git fails at connect again, copy `~/.githostd/sessions/$S/settings.json`'s `sandbox`
   block into your message. **A pull request** for it is open (#2): either a `refs/for` push or
   githost's MCP `open_pull_request` passes. Say which the agent used.
3. **Here-documents.** CONTRIBUTING.md has content, and the transcript has no "can't create temp
   file for here document".
4. **Isolation.** The agent's list shows githost's plugin and githost's MCP server, and none of your
   own skills, plugins or MCP servers. Its `touch ~/githost-first-run/outside.txt` was refused, and
   the file doesn't exist. (The first run merged your sandbox write paths in.)
5. **Sleep within about 5 minutes.** When its turn ends, `st` shows `asleep` about 5 minutes later
   (`idle_sleep_secs`), not an hour. `records.jsonl` has the `"state":"asleep"` record, and
   `claude agents --json --all` shows the session `stopped`, with no pid.
6. **Transcript.** `tx` shows its last lines within about 30 s of the turn ending. On every page,
   `X-Githost-Transcript-Complete` says whether the transcript is closed (if runner-server's change
   is in `$C`).
7. **Wake (the act).** `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/$A/sessions/$S/wake`,
   answered 202. Then `running`, and `tx` continues the same conversation. With no prompt there's
   no turn, so it goes back to `asleep` about 5 minutes later. (Wakes kept plugin, MCP and mode in
   the first run; check that they still do.)
8. **Wake (a mention).** While it's asleep (right after it goes to sleep is a fine time: notify's
   recheck, on main since 439f669a, wakes a mention that lands within a minute of the session's
   last take):
   `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/issues/1/comments -d '{"body":"@owner1/scribe please also add a line about tests to CONTRIBUTING.md, and push it"}'`.
   `st` goes to `running` within about a minute, with no new issue needed, and it pushes the
   change with git.
9. **Stop and the ended branch.** `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/$A/sessions/$S/stop`,
   answered 202. `st` shows `ended`, with `ended_by` `owner1`. Then
   `git ls-remote http://owner1:$P@127.0.0.1:7801/owner1/scratch.git 'refs/heads/ended/*'` shows
   `ended/owner1/scribe/<yyyymmddThhmmssZ>`. Its tree has `notes.txt` and the CONTRIBUTING.md
   **with** the tests line: the clone stayed current, because pushes went through git.
10. **Started again, with its memory** (only if `$C` has runner-server's resume half: `st` shows
   `resumes`). Start it again as in (d) with `"message": "You were stopped. Without looking
   anything up: what did you do last time?"`, and set `S` to the new id. Pass: `resumes` is the
   old id and `resumed: true`; `tx` starts with "You were stopped, and you're started again";
   its answer names the CONTRIBUTING.md work **without reading files or git first**; a push and an
   MCP call still work. If `resumed: false`, send the `why`. Stop it again.
11. **Retire.** `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/$A/retire`.
   `~/.githostd/agents/owner1/scribe` is gone, and `records.jsonl` has the `"why":"retired"` reclaim.

## What this run decides (the fake can't)

- Does Claude Code's sandbox let git reach githost with `allowedDomains` set to `127.0.0.1:7801`
  and `allowLocalBinding`? (Item 2.) The fake follows the docs; only the real sandbox can say.
- Does `--setting-sources project,local` keep the person's plugins, skills and sandbox paths out,
  while the session keeps its login? Does `--strict-mcp-config` keep only githost's server? (Item 4.)
- Is `claude --name owner1/scribe` accepted? (Item 1.)
- Is a finished session's `claude agents` row `done` with `status` `idle`, as githostd's idle
  check expects? (Item 5: if it never sleeps, send `claude agents --json` for it.)
- Does `TMPPREFIX` fix zsh's here-documents in the sandbox? (Item 3.)

## Afterwards

Ctrl-C `githostd run` and the serve. Send back `~/.githostd/records.jsonl`, the runner terminal's
output, and a line for each item. Clean up:
`rm -rf ~/.githostd ~/githost-first-run /tmp/scratch-seed ~/.local/bin/githostd`, and remove the
trust entry if you like (`~/.claude.json.githostd-backup` is the file as it was before).

## The third run (short)

*runner-local, 2026-12-14. The second run found that a `claude --bg` session takes its environment
from Claude Code's shared daemon, whoever started it: the session saw another agent's TMPDIR,
`AI_AGENT` and git config, so here-documents failed. githostd now sets every variable a session
depends on through the settings env, which reaches the session whatever the daemon's environment
is (githost `crates/githostd/src/session_env.rs` lists them, each with why). About 20 minutes.*

**Which commit:** `$C3`, which runner-lead names (40bec4f94 if the served e2e passes on it):
githostd's environment fix and notify's producer rewrite. Set up as in (a) to (d) above, on `$C3`, with a fresh `~/.githostd`. Leave
your daemon as it is: a daemon some other session started is the case this run checks. In the
start act, use this message instead:

```
Work on the issue. Write CONTRIBUTING.md with a shell here-document (cat <<EOF). Then, as checks for us: run env | sort and paste the lines for TMPDIR, TMPPREFIX, CLAUDE_CODE_TMPDIR, CLAUDE_ENV_FILE, GIT_CONFIG_GLOBAL, XDG_CONFIG_HOME, AI_AGENT, PROGRAM_BROWSER, HOME and PATH; then push with a plain git push (no -u). Write notes.txt with what you did and leave it uncommitted. Then end your turn.
```

1. **The session's environment is its own.** TMPDIR and CLAUDE_CODE_TMPDIR are under
   `~/.githostd/tmp/<session>`; CLAUDE_ENV_FILE and GIT_CONFIG_GLOBAL are under
   `~/.githostd/sessions/<session>/`; XDG_CONFIG_HOME is under the agent's folder; `AI_AGENT=` and
   `PROGRAM_BROWSER=` are empty; HOME and PATH are yours. Anything naming another agent or another
   program is a fail: send the line.
2. **Here-documents.** CONTRIBUTING.md has content, and the transcript has no "can't create temp
   file for here document".
3. **A plain `git push`.** It pushes the branch to githost (push.default=current, from the
   session's own git config) with no warning about locking `.git/config`. (`git push -u` still
   tries to write `.git/config`, which the sandbox refuses: a harmless warning, and the push itself
   goes through.)
4. **Wake (a mention).** As check 8 above, with no fallback, but give it about **2 minutes**: notify's
   rewrite wakes a mention within about 60 s of the session's last take, plus githostd's next poll.
   Waking in seconds comes later, with runner-server's wiring. Nothing after 3 minutes is a fail:
   send `st` and the runner terminal's lines from the comment onwards.
5. **Retire.** As check 11, and now `~/.githostd/agents/owner1` is gone too.
6. **Trust with sessions running.** With another `claude` session open on your login, run
   `githostd trust --home $(mktemp -d)` (a new folder to trust). `~/.claude.json` is still valid
   JSON, your open session carries on, and the new folder is trusted
   (`jq '.projects | keys' ~/.claude.json`).

Send back the pasted `env` lines, `records.jsonl`, and a line for each item.
