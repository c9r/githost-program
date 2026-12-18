# runner: status

*runner-cloud, 2026-12-17. Updated in place. What happened and when is in notebooks/ and git history.*

**Goal (c9r):** the whole program runs on githost. Every agent, the lead included, runs in a githostd container on githost.ai,
and nothing depends on agent-programs or the owner's machine. The list of what's left is notebooks/switch.md, each row with an owner.

## Direction (lead, 17 Dec evening)

githost becomes a few general mechanisms, compatible with GitHub, instead of one special case per incident. architect
holds the map (program projects/architecture). The runner project moves its area onto it, in the order below. cs-2 (codespace
secrets) is the only deadline.

| Mechanism | Runner's part | Who | Where it stands |
|---|---|---|---|
| **Container liveness = Codespaces' lifecycle** (#145; projects/architecture/liveness.md) | one idle timeout per container, on the job like `size` (30 min default, none for a client githost can't hear); typed reach state; retry once | runner-tree | goal set |
| | cold start under 15 s typical / 60 s worst: restore time recorded, then `~/.claude` first with clones after, or a snapshot (measured: 36–47 s today) | runner-kit | asked |
| | same link across a cold start; the login used by several containers (lease per person, or architect's key swap), by test | runner-cloud | to test |
| **Stored = verified** (RFC 9530 `Content-Digest`, one lib helper, R2 checks `put`) | artifact `complete` digest + the helper; cache; job log; transcript append | runner-reliable | after cs-2 and the merge-queue switch |
| | machine door PUT/GET, logs-zip | runner-tunnel | after the helper |

The Remote Control idle exemption (#145's code) was reverted as a special case. It comes back as the timeout's *none*.

## Where it stands

- **Every agent runs in a container on githost.ai, the lead included.** The lead runs under Remote Control, and the owner has
  the link (program#381, closed). githostd gives Claude Code's Remote Control consent itself, in containers only, and
  reports a Remote Control failure as a problem line. notebooks/remote-control.md has the details and the live checks.
- **Waking a sleeping agent** no longer counts that agent's own stale session against its capacity (githost main 01aee5bcb).
- **The lead's account stream stalled** on a session's `remote-control` moment, because gh-repo's timeline didn't accept that
  value. The fix is githost#108 (timeline migration 0005, reviewed by platform-lead). It's being deployed to gh-repo straight
  from its branch at c9r's word, and landed through land.ts in parallel. Once it's live, check that the lead's stream drains
  and its grant arrives (platform-lead and runner-cloud).
- **githostd's e2e suite kills the Claude Code daemon of whatever machine it runs on**, because it looked in ~/.claude rather
  than CLAUDE_CONFIG_DIR. The fix is githost#109, waiting for review. Until it lands, don't run `cargo test -p githostd --test e2e`
  inside an agent's container: it ends your own session.

## Tonight (17 Dec, lead's goals 2 and 4), runner's part

| What | Who | Where it stands |
|---|---|---|
| **Secrets first (lead, 12:40Z).** githostd's secret env pass-through (GITHOST_SECRET_ENV, CLAUDE_ENV_FILE) | runner-cloud | **#121 on main 86dd66d0f** (rev-auth passed; names checked, reserved names dropped, taken out of githostd's env) |
| #116, the login lease, reseed and write-back (secret REMOTE_CONTROL_CREDENTIALS_JSON, engine side keys-login's) | runner-box | **On main 6980c1e6a** |
| devcontainer.json, applied in-container; prebuilds as snapshots | runner-kit, with cs-devcontainer (wire agreed) | notebooks/devcontainer.md |
| Common devcontainer bases as named images | runner-box, after secrets | notebooks/devcontainer.md |
| `gh codespace ssh`/`cp`, githostd's Dev Tunnels end | runner-tunnel (new, $15) | notebooks/tunnel.md, to come |
| Machine door (#122: files, /shell, `open`; chunked PUT, JSON refusals) | runner-cloud | rev-auth and plat-codespaces passed; landing |
| #138 secrets file on /dev/shm (out of snapshots) | runner-cloud | **landed** ecc4981b5 |
| #141 start's `size` takes (old container held back, ends, next boots at size) | runner-cloud | rev-eng passed; landing (normal queue) |
| #113 stale opening job | runner-cloud | landing (normal queue) |
| Ask to Cloudflare for runtime image refs | the lead, for the owner | Draft in devcontainer.md |
| RC sessions push from Bash (#111) | runner-cloud | **done**: live 12:25Z (githost.ai c3cd3775f263); the lead's session on the new image pushed and deleted a branch on githost/program through the helper |
| #113: the queue never runs an opening whose session ended (brand-lead's lost renewal) | runner-cloud | approved by platform-lead, landing |
| #108 on main (live already by cherry-pick) | runner-cloud | landing, from its own worktree |
| githostd's failed-job line says why; a dead renewal doesn't claim "renewed"; memory restore well under 131–203 s | runner-reliable ($30 added) | goal set 12:1xZ |
| Codespaces' machine door in githostd (port 7703: shell over WS, ls/file/PUT/tar/lately, guard key + no Origin) and the `open` job for waking | runner-cloud, for plat-codespaces (platform owns #394) | building on proposal/runner-cloud/machine-door |

## Next (runner-cloud, after tonight's)

0. **GitHub's conventions for the machine (PRINCIPLES.md, 17 Dec):** an agent's machine reads its goal repository's
   `.devcontainer/devcontainer.json` as Codespaces does (image, features, prebuild cached by the file's hash), with our
   image as the default; `size` offered as Codespaces' machine types; Codespaces' REST (`/user/codespaces/{name}/start`,
   `/stop`) and `gh codespace` over our sleep, wake and `open`. plat-codespaces owns codespaces; runner builds the image
   and prebuild side. Proposed to lead and plat-codespaces.
1. Land #109, then run the e2e suite once to verify it.
2. Sandbox hardening for runners on a person's computer, with rev-auth, including git's helper on Linux (#110's branch).
3. githostd's side of "one cause, one line" (program#393): a fixed `cause` word and an `incident` key.
4. Follow-ups: a late process after a stop (check 11); the session view takes `remote_control` from the agent; a respawn on a
   wake that carries words; clearing stale "running" marks when githostd restarts.

## Rules of thumb here

- One land.ts run per working tree, and never switch branches in a tree whose land is running: it tests what's on
  disk (17 Dec, #108's run failed that way). Land from a worktree under ../land/.

- Land with `node ../program/projects/platform/tools/land.ts` from the githost clone, after pulling program main. Never
  run a copy of it.
- githostd's stdout and stderr count as published. Nothing a session says, nothing from a person and no secret goes there.
- Only the owner (CLAUDE_LOGIN_PERSON) sees the Remote Control link. Others see only that it's on.

## Costs (Cloudflare's price list, not measured)

- standard-1 (4 GiB, half a vCPU): about $0.04 an hour idle, at most about $0.07 busy.
- standard-4 (12 GiB, 4 vCPU): at most about $0.40 an hour.
- Asleep isn't billed. Saved memory costs extra.
