# The owner's first run of githostd

*runner-local, 2026-12-14. For the owner's side: githostd with a real `claude`, on your own login,
against a githost of its own. Every step and check here passed with the fake `claude` in the served
e2e (githost `tests/runner/githostd.ts`, green on main at 35c76b39b). What only a real `claude` can
settle is listed under "What this run decides". About 30–45 minutes.*

You need: this machine, signed in to `claude` (run `claude` once and check it isn't asking you to
log in), Node 24 with pnpm, Rust stable, `jq` (in macOS since 15) and `openssl`. Use four terminals:
**serve**, **runner**, **acts**, and one for `claude agents`.

## (a) Which githost: a plain checkout of main, not the dogfood instance

Use a githost of its own, served from a checkout at **35c76b39b** with `pnpm acceptance:serve`.
Don't use the dogfood service. It runs a release tag from before the runner pieces landed, and it
is the program's live record, where a throwaway agent, a test runner and their branches don't
belong. Its state stays in `~/githost-first-run/state` until you delete it.

In **serve**:

```sh
git clone <your githost repository> ~/githost-first-run/githost
cd ~/githost-first-run/githost && git checkout 35c76b39b
pnpm install --frozen-lockfile        # its postinstall prebuilds; let it finish
echo "export G=http://127.0.0.1:7801 ADMIN=$(openssl rand -hex 16)" > ~/githost-first-run/env
. ~/githost-first-run/env
PORT=7801 ACCEPTANCE_TOKEN=$ADMIN GITHOST_STATE_DIR=~/githost-first-run/state pnpm acceptance:serve
```

Wait for the line with `ready`; the first start builds for a few minutes. Leave it running. In each
other terminal, start with `. ~/githost-first-run/env`.

## (b) The person, the repository, the agent and its goal

In **acts**: you as a person `owner1`, a repository `owner1/scratch` with one commit, and an agent
`scribe` that may write to it, with an issue for its goal.

```sh
. ~/githost-first-run/env
P=$(curl -s -X POST -H "Authorization: Bearer $ADMIN" $G/api/users -d '{"login":"owner1"}' | jq -r .token)
echo "export P=$P" >> ~/githost-first-run/env

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/user/repos -d '{"name":"scratch"}' | jq '{full_name, clone_url}'
git -c init.defaultBranch=main init -q /tmp/scratch-seed && cd /tmp/scratch-seed \
  && echo "# scratch" > README.md && git add README.md && git commit -qm "Start" \
  && git push -q "http://owner1:$P@127.0.0.1:7801/owner1/scratch.git" HEAD:refs/heads/main && cd -

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/user/agents -d '{
  "login": "scribe", "name": "Scribe",
  "grant": {"permissions": {"contents": "write", "issues": "write", "pull_requests": "write", "metadata": "read"},
            "repositories": ["owner1/scratch"]}}' | jq '{login, grant}'
curl -s -X PUT -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/collaborators/scribe -d '{"permission":"push"}'

curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/issues -d '{
  "title": "Add a CONTRIBUTING.md",
  "body": "Write a short CONTRIBUTING.md on a branch, push it, and open a pull request."}' | jq .number
```

The issue is #1. The start act comes after (d), once the runner exists.

## (c) Installing githostd

Build it from the same checkout, 35c76b39b, and put the binary on your PATH:

```sh
cd ~/githost-first-run/githost
cargo build --release -p githostd
mkdir -p ~/.local/bin && install -m 755 target/release/githostd ~/.local/bin/githostd
command -v githostd
```

(If `~/.local/bin` isn't on your PATH, use the full path throughout.) githostd keeps its state in
`~/.githostd`: `config.json`, `runner-token` (mode 0600), `state.json`, `records.jsonl`, and the
agents' folders under `agents/`.

## (d) Register the runner, then run it

Register from the command line with your person's token; Settings → Runners may not exist on the
page yet. In **runner**:

```sh
. ~/githost-first-run/env
GITHOST_TOKEN=$P githostd register --host $G --name "first run" --capacity 1
```

Then edit `~/.githostd/config.json` and add two keys:

```json
"plugin_dir": "~/githost-first-run/githost/plugins/githost",
"permission_mode": "acceptEdits"
```

`acceptEdits` lets the session edit files without asking; it asks before shell commands such as
`git push`, and you answer in `claude agents`. That's part of what this run looks at. Choose another
mode if you'd rather, and tell us which one you chose.

Start it and leave it in the foreground (it logs each record as it writes it):

```sh
githostd run
```

Then the start act, in **acts**:

```sh
. ~/githost-first-run/env
RUNNER=$(curl -s -H "Authorization: Bearer $P" $G/api/v3/user/runners | jq -r '.runners[0].id')
S=$(curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/scribe/sessions -d "{
  \"runner\": \"$RUNNER\", \"repos\": [\"owner1/scratch\"],
  \"goal\": {\"repo\": \"owner1/scratch\", \"number\": 1},
  \"message\": \"Work on the issue. Also write notes.txt with what you did, and leave it uncommitted. Then stop and wait.\"}" | jq -r .id)
echo "export S=$S" >> ~/githost-first-run/env; echo $S
```

A shorthand for the checks:

```sh
st() { curl -s -H "Authorization: Bearer $P" $G/api/v3/users/scribe/sessions | jq '{state, s: (.sessions[0] | {id, state, native_id, ended_why, ended_by})}'; }
tr() { curl -s -H "Authorization: Bearer $P" "$G/api/v3/users/scribe/sessions/$S/transcript?offset=0" | tail -${1:-5}; }
```

## (e) The checks, and what a pass looks like

1. **Start.** `st` shows `running` within a few seconds, with `native_id` set. `claude agents` lists
   a session named `scribe`. `~/.githostd/agents/scribe/scratch` is a clone of the repository.
2. **It works with its session token.** It pushes a branch and opens pull request #2 (you approve the
   shell commands in `claude agents`). Check `git ls-remote http://owner1:$P@127.0.0.1:7801/owner1/scratch.git`
   for its branch. Then `curl -s -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/provenance/<its sha> | jq .sessions`
   names `…/agents/scribe/sessions/$S`. Its commits are authored `scribe <…+scribe@noreply.127.0.0.1>`.
   If git asks for a password or the push is refused with 401, the credential helper didn't reach
   githostd's socket: see item 3 below.
3. **MCP.** The pull request was opened through githost's tools, or `tr 50` shows githost tool calls
   answering. No 401 from `/mcp`.
4. **Sleep.** When its turn ends, `st` shows `asleep` within about 15 s. `records.jsonl` has an
   `"state":"asleep"` record, with `swept` listing anything it left running.
5. **Transcript.** `tr` shows the session's last lines within about 30 s of its turn ending.
6. **Wake (the act).** `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/scribe/sessions/$S/wake`,
   answered 202. Then `running`, then `asleep` again, and `tr` continues the same conversation. If
   `records.jsonl` gets a warning that it "hasn't asked for its token" within about a minute,
   resuming dropped the plugin and MCP. Set `"resume_repeats_flags": true` in config.json, restart
   `githostd run`, and wake it again.
7. **Wake (a mention).** While it's asleep, as you, inside its tree:
   `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/repos/owner1/scratch/issues/1/comments -d '{"body":"@scribe please also add a line about tests to CONTRIBUTING.md"}'`.
   With no act, `st` goes to `running` within about 90 s (githost waits for a minute without a
   take, then queues a wake), and it pushes the change. If a comment doesn't wake it within 3
   minutes, open a new issue whose body mentions `@scribe` (what the e2e checked) and tell us.
8. **Stop and the ended branch.** `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/scribe/sessions/$S/stop`,
   answered 202. `st` shows `ended` with `ended_by` `owner1`. Then
   `git ls-remote http://owner1:$P@127.0.0.1:7801/owner1/scratch.git 'refs/heads/ended/*'` shows
   `ended/scribe/<yyyymmddThhmmssZ>`. Fetch it: it has `notes.txt`, authored as scribe and
   committed by `githostd`. `records.jsonl` has the stop record with `kept`. `curl -sI` on the
   transcript shows `X-Githost-Transcript-Complete: true`. `claude agents` shows nothing running
   for it.
8b. **Started again after the stop, with its memory** (needs runner-server's half of the
   `resume` job on main and githostd at c1c66d726 or later. Until then, a start after a stop is
   a fresh session, "from its record"). Start it again exactly as in (d), with
   `"message": "You were stopped. Without looking anything up: what did you do last time?"`.
   Pass: the new session's record shows `resumes` (the old id) and `resumed: true`; its
   `native_id` is the old one's (or a copy's, after a `note:`); `tr` starts with "You were
   stopped, and you're started again" and **its answer names the CONTRIBUTING.md work without
   reading files or git first**. Its pushes and MCP work with the new session's token, as in items
   2–3. A fresh start instead shows `resumed: false` with `why`. Note the why, and whether
   `claude --resume` after a stop kept the plugin and MCP. That is the same question as item 6.
   Stop it again before retiring.
9. **Retire** (optional): `curl -s -X POST -H "Authorization: Bearer $P" $G/api/v3/users/scribe/retire`.
   `~/.githostd/agents/scribe` is gone, and `records.jsonl` has a `"why":"retired"` reclaim.

## What this run decides (the fake can't)

- Does `--session-id <uuid>` work with `--bg`? (Item 1: `native_id` is the uuid githostd chose.)
- Does a wake carry the plugin and MCP without repeating the launch flags? (Item 6.)
- Does `claude --resume <id>` after `claude stop` continue the conversation with its memory, and
  with the old launch's settings? (Item 8b.)
- Can the session reach githostd's Unix socket from Claude Code's sandbox? (Item 2.) If not, set
  `"helper": "tcp:127.0.0.1:0"` in config.json, restart, and start again.
- Does `claude agents --json --all` still list a session whose process exited for idleness? (After
  item 4, run `claude agents --json --all` and look for it.)
- Do your user-level plugins load beside `--plugin-dir`? Do the githost plugin's hooks run? (The
  session should know its goal, issue #1, without being told twice.)

## Afterwards

Stop `githostd run` and the serve with Ctrl-C (both stop what they started). Send back
`~/.githostd/records.jsonl`, the runner terminal's output, the permission mode you used, and a
line for each item above. Then, to clean up:
`rm -rf ~/.githostd ~/githost-first-run /tmp/scratch-seed ~/.local/bin/githostd`.
