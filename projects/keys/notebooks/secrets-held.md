# §9's mechanism: one rule set, held back as an attribute (secrets-held, 2026-12-17)

*Rebuild step 8: MECHANISMS.md §9 (project/architecture), access.md §5 (project/product), and
codespace-secrets.md "The fold" here. Proposals are githost `proposal/secrets-held/<n>`, each on the one before.*

## Where it stands

None of this is on githost `main` yet, and none of it has been used on a running githost.

| Branch | What it does | Checked |
| --- | --- | --- |
| /1 | One name rule for every level and store: `packages/lib/src/secret-names.ts` | suites it touches |
| /2 | Which of a person's agents use a secret; `held_back` on the wire; the model login's defaults; migration `codespaces/0002` (adds two columns and a table, drops nothing) | suites it touches |
| /3 | A held-back secret is a stand-in in the machine; the value goes in at the egress; `POST /api/runner/secrets/use` | engine's whole suite, api's secrets and route tests; full gate running on GitHub's machines |
| sealed-put | Only GitHub's sealed PUT is taken; a value in clear is refused | needs rebasing on /3 |

Next: the gh walk on serve:system, then the machine walk on githost.ai once /3 is deployed. serve:system runs no
agent containers, so it can't show a stand-in inside a machine.

sealed-put lands after secrets-pages' pages, which seal in the browser. Today's web Actions form
(`apps/web/src/lib/ci/settings.ts`) sends the value in clear, as do `tests/api/ci.ts` and the PUT example in
`docs/using/ci.md`; all three change with it.

## Decisions, each with what it assumes

- **The door keeps an answer 10 s, where §9's table says 60 s.** Revoking has to apply within seconds. A hit costs
  0 R and 0 W, a miss ≤ 3 R at the keys object. Those are ceilings read from the queries, not row-meter measurements.
  The cache is in isolate memory, per machine and secret.
- **The full name rule applies only when a value is set.** Get, delete and selection take GitHub's rule alone, so a
  secret kept under a name the old check let through (`GIT_TOKEN`, say) can still be read and deleted. Assumes live
  rows like that may exist; not checked.
- **An account's keys object checks a name as a person's.** It can't tell a person's account from an organization's.
  auth can, and refuses the login at an organization before the call arrives.
- **Secrets kept before 0002 read "all agents",** so no running agent loses one on deploy. A new secret of a person's
  own is for none of their agents until chosen, except the model login: all agents, held back to api.anthropic.com.
- **Use is judged by the start's own rule, afresh.** api resolves the agent, its person and its repository from auth,
  never from the machine. A level the start doesn't read is refused unasked. A same-named secret at a level the
  repository's one shadowed is judged by that level's own selection, so an agent gets only what already applies to it
  (tested in `apps/api/test/codespace-secrets.test.ts`). A machine can't name a secret at all: the door swaps only
  the stand-ins the engine gave it.

## Agreed on the wire

- **secrets-pages:** `held_back` is null or `{hosts, headers?, calls?}` (KeyPlace in snake_case). Headers default from
  known-keys, otherwise `authorization` bearer. A user secret has `agents: all|selected` and `/agents` routes that
  mirror `/repositories`. A PUT without a value changes only githost's fields.
- **Organization Actions secrets** (secrets-pages builds them) live in an object of their own, `o<org>`, running the
  codespaces aspect, with values sealed under DATA_KEYS so a repository's CI can open them for a job. No held-back or
  agent selection there: a job has no key door for them.
- **access-set:** `CodespacesClient.forAgent(P, agent)` reads what an agent uses (1 subrequest, ≤ 101 R, 0 W);
  `selectAgent` gives a newly made agent named secrets in one call.

## Open

- Claude Code's own model calls go through the gateway, whose credential doesn't read agent selection. So
  deselecting an agent from the model login doesn't yet stop Claude Code using it.
- Commands' calls to api.anthropic.com through the key door aren't metered (§3).
- Refreshing an OAuth login at the egress, which replaces the `REMOTE_CONTROL_CREDENTIALS_JSON` lease.
- Environment-level secrets.
- docs/api doesn't describe `held_back` or agent selection.
- Row-meter measurement of the ceilings above.
