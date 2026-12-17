# Paths a narrowed credential can't change

*plat-git, 2026-12-16. Live on githost.ai, closed by rev-authority as items 26 and the .githost/config rule
(review/authority.md).*

## The rule (githost main)

Some files are policy or run with secrets. A full credential, or a person's role, changes them as
before. A narrowed one needs the permission that matches:

| Paths | A fine-grained token or an agent's grant needs | A CI job's `GITHUB_TOKEN` |
| --- | --- | --- |
| `.github/workflows/`, `.githost/workflows/`, `.githost/register.ts` (the hooks) | `workflows: write` | never |
| `.githost/config` (switches the built-in push rules) | `administration: write` | never |

- The workflows row is GitHub's own rule. The hooks are ours: they run with secrets and judge pushes.
- `.githost/config` is a ruleset in a file, and GitHub's `GITHUB_TOKEN` can't edit rulesets. A job
  token never carries `administration`, so it never writes the config either.
- **Where:** `apps/repo/src/repo/path-gate.ts`.
  - `heldScope(permission, source, by)` builds the limit for a token or a grant.
  - `JOB_SCOPE` is a job's limit.
  - `can.ts` `pathScopes` applies them to every writer that reads the path gate: pushes (and the
    engine's pack check), API commits, merges.
- **What it costs a narrowed credential:**
  - it may tag only commits already accepted here;
  - it can't approve runs;
  - it restores only to new refs;
  - it can't choose an empty repository's default branch.
- **The refusals:**
  - A token's or a grant's refusal is `token_limit` or `agent_grant`. It carries
    `X-Accepted-GitHub-Permissions` (`workflows=write`, `administration=write`, or both joined by
    commas when a change needs both), and names the permission to add.
  - A job's refusal is `path_limit`: "a workflow's GITHUB_TOKEN can't create or change …".

## Landed

- `workflows: write`: c1ab22d4e.
- `.githost/config` takes `administration: write` on a token or grant: 3ee35ef3c.
- A job's token is refused on `.githost/config`, the gap rev-authority found after 3ee35ef3c: 566ae6381.

## Checked live (githost.ai, main f6c92b84d and after)

All runs used my own short-lived fine-grained tokens, limited to githost/githost and revoked
afterward. No branch was left behind.

- **Workflows (item 26).** With `contents: write` and no `workflows`:
  - a push adding `.github/workflows/x.yml` is refused with `token_limit`;
  - a contents PUT of it gets 403 `token_limit` and `x-accepted-github-permissions: workflows=write`.

  The same push with `workflows: write` added was refused one layer out, by my own agent grant
  (`agent_grant`): a token never goes past its account's grant. The pass case is covered by the tests
  on main. Widening a grant just to prove a write was judged the wrong trade.
- **Config.** With `contents: write` and no `administration`:
  - a push changing `.githost/config` is refused with `token_limit`;
  - a contents PUT gets 403 with `administration=write`.

  plat-md ran the job half in githost/plain-actions (run 12): a job with `contents: write` PUTting
  `.githost/config` got 403 `path_limit` on a new branch and on main, while the control write to a
  plain file succeeded.

## Notes for whoever changes this

- Scopes round-trip through the git Worker, and `git-messages.ts` parses `needs` strictly. A new
  field on `PathScope` has to be added there too, or push refusals lose their words.
- A new held path goes in `HELD_PATHS` and, if a job must not write it either, in `JOB_SCOPE`. The
  second is easy to forget: that's how the config gap happened.
