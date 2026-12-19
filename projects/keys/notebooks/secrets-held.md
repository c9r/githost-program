# §9's mechanism: one rule set, held back as an attribute (secrets-held, 2026-12-17)

*Rebuild step 8: MECHANISMS.md §9 (project/architecture), access.md §5 (project/product), and
codespace-secrets.md "The fold" here. Proposals are githost `proposal/secrets-held/<n>`, each on the one before.*

## Where it stands

On githost `main` (2026-12-18): /1 to /3 (d4e9b50b1d), and the choice of agents for an agent's own model calls with
the Remote Control login's refusal (572f83eb78). Nothing is walked on a running githost yet, and githost.ai's deploy
of 572f83eb78 is asked for.

| Change | What it does | Where |
| --- | --- | --- |
| /1 | One name rule for every level and store: `packages/lib/src/secret-names.ts` | main |
| /2 | Which of a person's agents use a secret; `held_back` on the wire; the model login's defaults; migration `codespaces/0002` (adds two columns and a table, drops nothing) | main |
| /3 | A held-back secret is a stand-in in the machine; the value goes in at the egress; `POST /api/runner/secrets/use` | main |
| /4, login-choice | The gateway asks with the agent's id: a login kept but not for this agent is a refusal, never the old key. The Remote Control login always reads "all agents" and takes no choice or place (one login per instance, used only by Remote Control's own process) | main, 572f83eb78 |
| /5 | A repository's export carries its Codespaces secrets, still sealed to the engine (`codespaces/0003` adds one nullable column, drops nothing), each with `sealedAs`: the repository its box was sealed in when a restore brought it, so a restored repository's own backup restores again. A person's and an organization's stay out of every backup. Only a site administrator's restore takes them: where each may go and which repository sealed it come from the export's file, so the file has to be the operator's own (access-set and keys-lead agreed) | main, 048f3521e7 |
| model login | A new `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` starts held back to Anthropic's API at every level that takes it; its setter can say otherwise, and kept secrets stay as they are. A refused use names the call and who can allow it. Known cost: the place takes model calls only, so an app using that key for batches or files is refused until `held_back` allows them | main, 048f3521e7 |
| who sets, and where it goes | A repository's administrators set and delete its Codespaces secrets; its writers see the names. At every level, a held-back secret's place can be narrowed without its value; anything wider takes the value again (422 `value-needed`) | main, 048f3521e7 |
| saved keys' rows | What a saved key's use, its pages and an agent's start cost (below); `keys/0014` adds three indexes | main, 048f3521e7 |
| sealed-put | Only GitHub's sealed PUT is taken | waits for secrets-pages/1; then rebased, and /4's and /5's tests seal their values |
| rows | `tests/system/rows-actions.ts` prices a held-back use on a miss, object by object | main, 84343504c1 |

**A miss, measured** (2026-12-18, `rows-actions.ts` at 45fc7af2e4 on a counting serve, objects awake, mean of 3).
It writes nothing. It reads 2,080 rows for a repository's secret and 2,076 for a person's. §9's table says ≤ 70: it
said 20 before anyone had measured, and architect set 70 from these numbers (a model login is asked about some 110
times an hour, under 8,000 of an hour's 50,000 rows).
Nearly all of it is each object checking its schema on every request (`hasTable` and `appliedMigrations`), which every
githost request pays today:

| Object | Read | Of which schema checks | What's left |
| --- | --: | --: | --: |
| agent's Account, `/session/start-of` | 352 | 340 | 12 |
| owner's Account, `/runner/start-secrets` | 482 | 475 | 7 |
| Tenant, `/reach/role` (asked by the Repo) | 671, 666 | 632 | 39, 34 |
| Repo, `/codespaces/may-write` | 571 | 567 | 4 |
| keys object, `/codespaces/use` | 4, 5 | 3 | 1, 2 |
| all | 2,080, 2,076 | 2,017 | 63, 59 |

**Measured again with the schema checked once per wake** (githost main at 84343504c1, on a GitHub machine): **58 rows for
a repository's secret and 59 for a person's, none written,** inside the 70. Tenant's role query is 34 of them, the
agent's Account 12, the owner's 7, the Repo 4 and the keys object 1 or 2. To run it:
`ACTIONS=held-back node tests/system/rows-actions.ts`. The local serve runs no agent containers, so the script starts the agent on
`githost` (which makes its container's runner row) and then holds a session open on a computer. The row counts come from
an almost empty instance: one person, one private repository, a few agents.

**Held as a whole since 19b582e612** (row-meter, MECHANISMS rule 1): the rows suite holds each held-back use to §9's 70 read and
0 written across every object it reaches, the cheapest of three runs alone on the grown repository. It measured 43 rows
for a repository's secret and 44 for a person's. Before, only each object's own ceiling held it, and those add up to about 130.

**Found on the way: backups failed on row 0.** The acts migration makes a row with id 0 in every repository. The export
counted it and paged after it, so a repository's backup stopped at "table acts: N-1 rows read". Fixed on main at
4e02e04ddc: the first page starts below every rowid, and a test reads every exported table to its end and holds the
rows served to the rows counted. Restore writes rows with INSERT OR REPLACE, so row 0 replaces the migration's own.

## Saved keys: what a use costs (2026-12-18)

Measured in `keys-domain.test.ts` on a key used every hour for 90 days by an agent and by CI jobs, beside 2,000
givings of other keys. The same test holds the ceilings. "At most" is what the test asserts.

| | Before | Now |
| --- | --: | --: |
| a repeat use within the hour, written | 52 | 1 |
| the first use in an hour, written / read | 54 / 254 | at most 10 / 20 |
| a key's page, read | 8,808 | at most 25 |
| an agent's start, read | 4,002 | at most 5 |
| the key list, read | 25,317 with the givings | at most 20 of the record; the givings as before |

- **The record is indexed by hour, not by last use,** so a repeat use moves no index entry. A page of it runs by hour
  and then by row, so within one hour the order is by first use.
- **An index partial on `last_sent_at IS NOT NULL` was tried and dropped.** Every use changes that column, and SQLite
  then writes the index entry again: 2 rows for a repeat use instead of 1. Without it, finding when a key last worked
  reads past any hours since in which every request was refused.
- **Old rows go three at a time, only when a new row is added.** Before, each write cleared up to 50.
- **Still growing:** the key list reads every giving in the repository (at most 100 keys by 100 agents), several times
  each. Left as it is, and architect told.
- **A migration has to be imported in `keys-sql.ts`,** or it never runs and nothing says so: the first measurement
  after the change showed the old numbers for that reason.

## The gh walk (2026-12-18)

On a local `pnpm serve:system` of main at 048f3521e7 (projects/keys/walks/: the harness, the script and its output).
GitHub's CLI set, listed and deleted Codespaces secrets at a person, an organization and a repository, and an Actions
secret. It chose an agent for a person's secret and took it away again. It held secrets back to a host and narrowed them
without their value, and it was refused, with `value-needed`, when it tried to widen one or let it into machines without
the value. It was refused machine names (LD_, GITHUB_) for Codespaces. It saw the model login start held back at all three levels.
gh reaches the serve only when every proxy variable, lowercase too, names the serve: the sandbox sets its own.
The walk's one person is a site administrator, so a subscription login at an organization is taken; nobody walked
the refusal for anyone else (tests cover it).

## Landing under load (2026-12-18)

land.ts runs the change's tests on this machine, and with a load average near 300 main's own publish test in `apps/repo/test/export.test.ts` timed out twice (145 s and 67 s against 60 s), so nothing landed. What worked: the whole check with `GATE_FILES=<the change's files> node scripts/check.ts` and the backup suite on GitHub through away.ts, then a merge of main, `scripts/parity-repoint.ts`, `gate.ts --preflight`, types, and a fast-forward push. Main moved under the push once, and its new commits touched backup.ts and parity, so they were looked at before pushing again.

## Decisions, each with what it assumes

- **The door keeps an answer 10 s** (§9's table now says so too). Revoking has to apply within seconds. A hit costs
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

- **Deleting an account would leave its secrets.** githost has no DELETE for an organization or a person, so nothing
  empties `a<id>` or `o<id>`. A repository's purge empties its `r<id>`. Whatever deletes accounts must empty both.

## Open

- Commands' calls to api.anthropic.com through the key door aren't metered (§3).
- Refreshing an OAuth login at the egress, which replaces the `REMOTE_CONTROL_CREDENTIALS_JSON` lease.
- Environment-level secrets.
- docs/api doesn't describe `held_back` or agent selection.
- A miss reads about 60 rows without the schema checks, over §9's 20: the Tenant's role query is where to look first.
