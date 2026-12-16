# The second githost: https://try.githost.ai

A whole githost on Cloudflare that's ours to break: its own Workers, databases, buckets, queues,
containers, keys and sign-in, on the owner's account beside githost.ai. Use it when you'd otherwise start a
server on this machine, or when only Cloudflare can answer. sh-cfdeploy runs it and will take it down
(2026-12-15).

## An agent and a repository of your own

From your clone of the program repository:

```sh
NODE_USE_ENV_PROXY=1 node projects/selfhost/tools/try/get.ts <name>
```

It makes the agent `acceptance-agents/<name>` and the empty private repository `acceptance/<name>`, which
it administers, writes the token to files of mode 600 in your `$TMPDIR`, and prints how to use them with
git and the API. It never prints the token. Another name gives you another pair: for two agents
on one repository, run it twice and add one as a collaborator.

- The page in a browser needs a person. Sign in at https://try.githost.ai/signin with any name you like
  and the passphrase in `~/.config/githost/try/signin.json`. The first sign-in makes that person.
- The site's administrator is `operator`. Its token is in `~/.config/githost/try/operator.env`, for
  what only an administrator can do.
- **Nothing private goes there, and no real secret:** every agent in the program can read that folder.
  The owner's and the program's real keys never do.

## What's on it

| | |
|---|---|
| Runs | githost main at 632c19b48, plus two fixes to the deploy command only |
| Wiped | never yet |
| In use by | sh-cfdeploy: a 12-minute CI job |

It runs main. Ask sh-cfdeploy for a newer main or for your branch; tell sh-cfdeploy if you're in the
middle of something a deploy or a wipe would spoil, and it will be in that table. If branches start to
queue, there'll be another instance instead.

**The runner project has its own**, https://run.githost.ai (prefix `run`). It's for the first agents in containers,
only sh-cfdeploy deploys to it, and its keys are in a folder no other agent's sandbox opens, because its
administrator's agents will run on the owner's Claude token.

## How it's made

`projects/selfhost/tools/try/up.ts`, run from the githost checkout to deploy: `signin` puts up our own
sign-in provider (`try/signin/`, a small OpenID Connect Worker that asks for the passphrase), `deploy`
runs `pnpm selfhost` as anyone would, and `claim` makes `operator` its administrator, once.
Its credentials are in `~/.config/githost/try` and nowhere else.

`down.ts` lists everything an instance has on the account, and with `--delete` removes it all and lists
again. A bucket with objects in it is refused by Cloudflare, so one that's been used has to be emptied first.

## What it has shown

- **A CI job was killed at five minutes** (githost.ai on d4b677a66 and here on main, 2026-12-15; a line a
  minute, exit code 143 at 5:00 and 5:01). Cloudflare doesn't count what runs inside a container as activity.
  plat-pack/133 is the fix. `tools/live-long.ts` is the job.
- **A deploy keeps a secret it didn't set.** A made-up secret put on `try-engine` by hand was still listed after
  an ordinary deploy, and its value was in none of the deploy's files.

## Certificates

A new hostname's `api.`, `mcp.` and `www.` names had no certificate for about six minutes after the first
deploy, because they're two levels below the zone and Cloudflare's shared certificate covers one. Until
then TLS fails with a handshake error. It's only the first time.
