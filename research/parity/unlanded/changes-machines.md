# Changes to answer: machines

173 changes whose lines main has never had, compared on December 18 with everything main has ever held, so rebased, reworked and squashed changes are already out. One line per change, newest first in each area. "Lines new" is how many of the change's lines main has never had. Use this to settle the branches in [machines.md](machines.md); what main has gained since the comparison still has to be checked.

Each change gets one answer: **on main** another way (where), **to land** (who), or **not wanted** (why, on its merits). Changes that share an answer can share its wording.

## apps/web (8)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `35b58e2929` | web: a machine's transcripts wait for their person's answer in Ready for you | 82 of 101 | `runner/own-transcripts-1` and 1 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `c42f48217e` | The start, renew and New agent forms choose the model and effort | 254 of 299 | `runner/model-choice-form-1` | not wanted: an earlier copy, replaced by `choose-model-form`, which is built on `runner/model-choice-1` |
| Dec 17 | `163371a873` | web: a machine's answer under settings, its ceiling, and Home's row looked at | 40 of 51 | `runner/own-transcripts-1` | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `1bff581b77` | Starts agents here: a line whose agents the reader can see only some of says so | 3 of 3 | `hooks/rules-3` and 1 more | not wanted: replaced by `hooks/rules-6`, which rebuilt what each hook spends on main's `costs` |
| Dec 17 | `48956c78bb` | ui: two inline boxes say their baseline never shows | 5 of 5 | `proposal/runner-box/ui-chrome` | to land: platform-head, sent (after the test line). Installs Chrome for the ui suite where the job's image has none |
| Dec 17 | `8dd178d757` | web: a refused secret's form asks for the value again; the web suite walks all three levels | 73 of 95 | `proposal/keys-web/21` | not wanted: `proposal/secrets-pages/1` builds the same three pages anew, with more on them, and lands. Kept until its writer has read this one |
| Dec 17 | `202c03f1fa` | web: Codespaces secrets pages at a person's, an organization's and a repository's level | 495 of 677 | `proposal/keys-web/21` | not wanted: `proposal/secrets-pages/1` builds the same three pages anew, with more on them, and lands. Kept until its writer has read this one |
| Dec 14 | `8b07fc9c4d` | Session page: an act of a session with no transcript links no line | 3 of 3 | `proposal/runner-ui/5` | not wanted: it fixed a link to the transcript on a session page since rebuilt, where acts sit in the transcript itself. The rest was demo history |

## apps/repo (32)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `7b2983844d` | Starts agents here: each hook that starts an agent, beside About, with what its agents spent this week | 123 of 156 | `hooks/rules-6` | to land: hooks-lead, sent. What each hook that starts agents spends, in `hooks/rules-6` |
| Dec 18 | `44f8b5794c` | Rewrap a comment in the renewal's finish | 2 of 2 | `runner/renewal-unanswered` | to land: runner-lead, sent; githostd-edge has it. A renewal its runner never answered puts the old session back to running |
| Dec 17 | `f7cdb855e7` | wip: a start takes whoever landed the mod | 71 of 119 | `hooks/rules-4` | to land: hooks-lead, sent and wanted. Mods act as a bot of their repository's own. hooks-rules redoes it on today's main, with this as the source |
| Dec 17 | `845fc3dad5` | export: the overlaps table under its name, overlap_branches | 1 of 1 | `hooks/overlap-1` | not wanted: an earlier copy, carried on with later fixes in `hooks/land`. Kept until that lands |
| Dec 17 | `856d264539` | wip: tests for the mods bot | 120 of 193 | `hooks/rules-4` | to land: hooks-lead, sent and wanted. Mods act as a bot of their repository's own. hooks-rules redoes it on today's main, with this as the source |
| Dec 17 | `b3d54897d3` | A computer that drops and comes back keeps its work: its socket and its queue agree on what runs there | 293 of 329 | `runner/own-drop` | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `e7cca144fa` | secrets: GitHub's sealed PUT only; a value in clear is refused at every level | 131 of 194 | `proposal/secrets-held/sealed-put` | to land: keys-lead, sent. Secrets are set the way `gh` sets them, sealed, as GitHub's API has it |
| Dec 17 | `a6fc4f3117` | A renewal its runner never answered puts the old session back to running | 123 of 176 | `runner/renewal-unanswered` | to land: runner-lead, sent; githostd-edge has it. A renewal its runner never answered puts the old session back to running |
| Dec 17 | `4df3708064` | mods act as their repository's own bot, within what register.ts declares (wip: tests, docs) | 245 of 336 | `hooks/rules-4` | to land: hooks-lead, sent and wanted. Mods act as a bot of their repository's own. hooks-rules redoes it on today's main, with this as the source |
| Dec 17 | `12d31fe652` | directory: a repository's mods have a bot of their own to write as | 40 of 46 | `hooks/rules-4` | to land: hooks-lead, sent and wanted. Mods act as a bot of their repository's own. hooks-rules redoes it on today's main, with this as the source |
| Dec 17 | `1184fa11d8` | runner queue: an idle computer keeps no alarm (staleness read when asked); lost moves say machine-lost; untaken reads online | 74 of 89 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `010fb6ff7d` | Starts agents here: each hook that starts an agent, in the repository's sidebar, with what its agents spent this week | 86 of 107 | `hooks/rules-3` and 1 more | not wanted: replaced by `hooks/rules-6`, which rebuilt what each hook spends on main's `costs` |
| Dec 17 | `d006b9afed` | api: GET /api/runner/channel passes a computer's socket through to its queue; tests close what they leave open | 54 of 90 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `a26f2a7b1c` | overlaps: an `overlaps` check run on each pull request, by githost[bot], from per-branch rows | 532 of 772 | `hooks/overlap-1` | not wanted: an earlier copy, carried on with later fixes in `hooks/land`. Kept until that lands |
| Dec 17 | `d08715710f` | mods: every comment and notice says which mod wrote it and who answers for it | 71 of 81 | `hooks/rules-2` and 1 more | not wanted: an earlier copy, carried on with later fixes in `hooks/land`. Kept until that lands |
| Dec 17 | `5f4dcde79a` | WIP keys: key asks go (repo keys aspect and directory so far; inbox, api, web, docs not yet; untested) | 9 of 9 | `proposal/secrets-fold/1` | not wanted: it removes an agent's ask for a saved key, and saved keys stay, so the ask does too |
| Dec 17 | `aa4bf0cb2d` | runner queue: a computer's jobs pushed down its socket; silent death by close or silence; one hand-out path with stale-opening and size-restart (WIP, untested) | 470 of 624 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `5b1cc9a28f` | repo: the take's size is unknown until checked (lint) | 3 of 5 | `proposal/runner-cloud/size-restart` | not wanted: an earlier copy, carried on in `runner/own-socket` and `own-drop` |
| Dec 17 | `b4b1ec3d53` | runner queue: a container's end boots the next for a job it was held back from | 9 of 13 | `proposal/runner-cloud/size-restart` | not wanted: an earlier copy, carried on in `runner/own-socket` and `own-drop` |
| Dec 17 | `a13443eb92` | runner queue: a start asking another size gets a container of that size | 63 of 85 | `proposal/runner-cloud/size-restart` | not wanted: an earlier copy, carried on in `runner/own-socket` and `own-drop` |
| Dec 17 | `5ac782be1d` | runner: format | 16 of 23 | `runner-reliable/renewal` | not wanted: an earlier copy, reworked in `runner/renewal-unanswered`, which lands |
| Dec 17 | `9510d07f26` | runner queue: format | 1 of 4 | `proposal/runner-cloud/stale-opening` | not wanted: an earlier copy, carried on in `runner/own-socket` and `own-drop` |
| Dec 17 | `f50ea6ed06` | runner queue: a renewal its runner never answered doesn't end the old session as renewed | 76 of 107 | `runner-reliable/renewal` | not wanted: an earlier copy, reworked in `runner/renewal-unanswered`, which lands |
| Dec 17 | `3e020d6cf6` | runner queue: a start, resume or renewal whose session has ended is never run | 28 of 41 | `proposal/runner-cloud/stale-opening` | not wanted: an earlier copy, carried on in `runner/own-socket` and `own-drop` |
| Dec 17 | `85c89c5028` | keys: workflows' gift too ends at a new value from anyone but its giver | 18 of 20 | `proposal/keys-run/mirror-gift` | not wanted: when a teammate replaced a key, workflows and the mirror would silently stop having it. Main keeps them, as it keeps the agents a key was given to |
| Dec 17 | `226f8b9846` | keys: a new value from anyone but its giver takes the key from the mirror | 28 of 48 | `proposal/keys-run/mirror-gift` | not wanted: when a teammate replaced a key, workflows and the mirror would silently stop having it. Main keeps them, as it keeps the agents a key was given to |
| Dec 16 | `c8cc8fc681` | Hooks and CI hear GitHub's sub_issues and issues typed/untyped: ci-asks' issue types, workflows.test's sub-issue happenings (for idb-fields; not to land) | 4 of 12 | `proposal/hooks-work/6` | on main: `ci-asks.ts` and `apps/repo/src/events/events.ts` |
| Dec 16 | `56abf58637` | keys: format | 2 of 15 | `proposal/keys-store/27` and 1 more | on main: formatting only |
| Dec 15 | `dc5ed0a614` | WIP places: containers and hours | 214 of 271 | `runner-hosted/cap` | to land another way: wanted, as product-head decided; platform-head settles who builds it, after the wiki, Projects and the agents page. A monthly limit in money on cloud agents and codespaces, for each account that pays, with none until whoever runs the githost sets one. The limit on how many run at once stays. This unfinished branch caps containers and hours, and is a reference only |
| Dec 15 | `ce2361ebbc` | repo/code: the code read claims are route-table data (code-table.ts), so config doesn't reach code.ts | 11 of 14 | `proposal/runner-server/code-guide` | on main: same work as `blockers`, in `apps/repo/src/record/record-guide.ts` and `record-config.ts` |
| Dec 14 | `336aef02d0` | repo/code: auth reads a session's files (S(auth, session) on the agent's seal, blobs only) | 177 of 278 | `proposal/runner-server/blockers` and 1 more | on main: role guides in `apps/repo/src/record/record-guide.ts`, transcript settings in `record-config.ts` |
| Dec 14 | `0f36937b29` | repo/inbox: a wake names who's asking in one repository, with its Tenant (writers, repo) | 49 of 83 | `proposal/runner-server/wake-repo` | not wanted: it limited who can wake an agent to those who write where it writes. An agent now wakes for anything addressed to it, held back by budget, mutes, stop and limits, so work from another repository reaches it |

## tests (11)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `fe4b3502e1` | githostd's walk reads a transcript to its last page | 11 of 13 | `runner/own-drop` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `2438419650` | The dead-lease parity row points at where dead leases now fail; format | 14 of 15 | `runner/own-drop` | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 16 | `cbe7b0de90` | tests/api: ci's escape check holds a sandboxed runner to isolation, an unsandboxed one to saying so | 17 of 20 | `proposal/plat-md/sandbox-check-1` | to land: platform-head, sent (after the test line). The escape check in `tests/api/ci.ts` expects an unsandboxed runner, so it fails on a machine where the sandbox works |
| Dec 16 | `aeadcf962a` | tests/runner/container: the agent image's home path is marked paths-ok | 2 of 2 | `runner-reliable/paths` | on main: a test's path note |
| Dec 15 | `70d28e8368` | githostd's served test prints the runner's log, records and sessions when a check fails | 5 of 8 | `githost-docs/seed-sessions` and 2 more | on main another way: `tests/runner/githostd.ts` keeps the log and records, and makes its agent as it is now |
| Dec 15 | `1ebc7c17dc` | githostd's served test: the agent is made, and named, as it is now | 3 of 6 | `githost-docs/seed-sessions` and 2 more | on main another way: `tests/runner/githostd.ts` keeps the log and records, and makes its agent as it is now |
| Dec 15 | `fd772d5eb0` | Hooks system test: an agent's login is its owner's and its own | 2 of 2 | `proposal/hooks-build/9` | on main: `tests/system/hooks.test.ts`, on the examples in docs/using/mods.md |
| Dec 15 | `9489186257` | hooks: a system test of docs/using/hooks.md's own examples, refusing, reacting to a push and to an issue | 7 of 211 | `proposal/hooks-build/9` | on main: `tests/system/hooks.test.ts`, on the examples in docs/using/mods.md |
| Dec 15 | `fd0c08059a` | parity: repoint after the overlaps dispatch | 5 of 5 | `proposal/rev-git/overlaps-1` | not wanted: it points parity rows at line numbers that have moved since; the rows are in tests/parity on main |
| Dec 15 | `3bcfd2959d` | parity: A-524 same (issues/schema and issues/counts under contents:read) | 4 of 8 | `proposal/rev-git/collab-1` and 1 more | on main: the row is in `tests/parity/authority.ts` |
| Dec 15 | `f178a4301a` | parity: A-534 same (several issue files in one commit, at most 20) | 12 of 23 | `proposal/rev-git/collab-1` and 1 more | on main: the row is in `tests/parity/authority.ts` |

## apps/auth (24)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `5baf744cda` | auth, mcp: an agent's session on a person's own machine, its transcript taken only while that person says so | 795 of 1092 | `runner/own-transcripts-links-flat` and 3 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `617c44e8b0` | auth: a session on a person's own machine stays apart from the runners' ways | 121 of 192 | `runner/own-transcripts-server` | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `35b0393969` | auth: an agent's own token names its session on a person's machine, so its acts link to that run | 37 of 57 | `runner/own-transcripts-links` and 1 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `cac8fb65a8` | auth: a machine session's append asks the person's own record every time, so turning it off stops the next piece | 109 of 171 | `runner/own-transcripts-links` and 1 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `637a9b68d4` | runs-on: the start's answer says where it was placed; POST /session's bound counts the placement | 16 of 20 | `runner/own-1` | to land: runner-lead, sent; own-runner has it. Choosing where each agent runs: its owner's computer, githost's cloud, or the first and then the second. No other branch has the placement part |
| Dec 17 | `637613f9e1` | runs-on: where an agent runs, chosen per agent (its owner's computer, githost's cloud, or the computer overflowing); placement at start asks the computer's queue whether it's online and has room | 201 of 277 | `runner/own-1` | to land: runner-lead, sent; own-runner has it. Choosing where each agent runs: its owner's computer, githost's cloud, or the first and then the second. No other branch has the placement part |
| Dec 17 | `bde7bdfdd4` | plugin: an agent's transcript from a person's own machine, sent to githost at each turn's end once the person has chosen | 645 of 781 | `runner/own-transcripts-1` | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `75de3cd1ce` | auth: a machine session starts with no goal carried over; what waited unasked opens when the answer turns githost, and stays open until the plugin closes it | 29 of 36 | `runner/own-transcripts-1` and 2 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `90bbc329fe` | mcp: begin_session, append_transcript and end_session, githost's plugin's tools for an agent's session on a person's own machine | 135 of 193 | `runner/own-transcripts-1` and 2 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `cf805c2053` | auth: the machine routes in the client cases; a runner's session is never the agent's to append to | 20 of 25 | `runner/own-transcripts-1` and 2 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `83e6faf521` | auth: an agent's session on a person's own machine, begun by the agent itself through githost's plugin; its transcript taken only once the person says githost | 489 of 644 | `runner/own-transcripts-1` and 2 more | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |
| Dec 17 | `97042d8d47` | codespaces: auth refuses an agent, a connector or another person in codespaces' own words, not the runners guard's | 16 of 22 | `proposal/keys-store/cs-1c` | to land: keys-lead, sent; secrets-held has it. An agent refused at codespaces secrets is told about codespaces; main says "An agent holds no runners" |
| Dec 17 | `9264eacc16` | codespaces: tunnel tokens live 2 minutes | 5 of 5 | `proposal/cs-rest/2` | to land: codespaces, sent, in `codespaces-rest`, which carries it |
| Dec 17 | `da2ddd6baf` | codespaces: a stop never cuts a session that starts meanwhile; state after start and stop | 96 of 117 | `proposal/cs-rest/1` and 2 more | to land: codespaces, sent, in `codespaces-rest`, which carries it, reworked: a stop is refused while a session works |
| Dec 17 | `16aa9f85ad` | codespaces: tunnel tokens, and the Account's check for the Dev Tunnels routes | 189 of 273 | `proposal/cs-rest/2` and 1 more | to land: codespaces, sent, in `codespaces-rest`, which carries it |
| Dec 17 | `e8bb128c91` | auth: a not-renewed move waits for its renewal's end, and the maker hears the old session goes on | 30 of 39 | `runner-reliable/renewal` | not wanted: an earlier copy, reworked in `runner/renewal-unanswered`, which lands |
| Dec 17 | `c6443d5189` | runner: a renewal its runner never answered leaves the old session running, not renewed | 30 of 42 | `runner-reliable/renewal` | not wanted: an earlier copy, reworked in `runner/renewal-unanswered`, which lands |
| Dec 17 | `aab53bf43a` | The instance's Claude sign-in is set in githost, not in Worker secrets | 695 of 1024 | `ended/githost/keys-store/20261217T122757Z` and 1 more | on main another way: a Claude login is a Codespaces secret its person saves in githost (`apps/repo/src/codespaces/codespaces-claude-ops.ts`) |
| Dec 15 | `ccecf2c51d` | auth/session-queue: a wake batch is 2 (10 of 16 subrequests), leaving room | 2 of 2 | `proposal/runner-server/wake-repo` | not wanted: it limited who can wake an agent to those who write where it writes. An agent now wakes for anything addressed to it, held back by budget, mutes, stop and limits, so work from another repository reaches it |
| Dec 15 | `715112820c` | auth/session: say whose owner an agent setter's line carries (plat-retire's review) | 3 of 3 | `proposal/runner-server/code-guide` | on main: same work as `blockers`, in `apps/repo/src/record/record-guide.ts` and `record-config.ts` |
| Dec 14 | `ebc1b141a4` | auth/session: transcripts kept as the goal repository's config says (transcripts, transcripts_days) | 127 of 170 | `proposal/runner-server/blockers` and 1 more | on main: role guides in `apps/repo/src/record/record-guide.ts`, transcript settings in `record-config.ts` |
| Dec 14 | `ff3d175701` | auth/session: a role's guide is read from its program's tip, on the agent's seal (≤ 2 calls) | 416 of 666 | `proposal/runner-server/blockers` and 1 more | on main: role guides in `apps/repo/src/record/record-guide.ts`, transcript settings in `record-config.ts` |
| Dec 14 | `f2fea6c73f` | auth/session: a writer wakes an agent only where the agent writes too (the wake's repo, at its Tenant) | 116 of 198 | `proposal/runner-server/wake-repo` | not wanted: it limited who can wake an agent to those who write where it writes. An agent now wakes for anything addressed to it, held back by budget, mutes, stop and limits, so work from another repository reaches it |
| Dec 14 | `6337dab550` | auth: bind RepoService (a session's file reads), with a fake in the workerd suite | 59 of 79 | `proposal/runner-server/blockers` and 1 more | on main: role guides in `apps/repo/src/record/record-guide.ts`, transcript settings in `record-config.ts` |

## CHANGELOG.md (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 12 | `339aec73ef` | Markdown: front matter as GitHub shows it, a table of its keys (platform-lead) | 42 of 47 | `docs/move` | not wanted: it draws a file's front matter as a table. Front matter is the writer's metadata, and main leaves it out of the page so the document starts at its first line (`crates/engine/src/markdown.rs`) |

## docs (7)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `752cb5e8c8` | backup.md: the first run sends every pack again; a read-back's CPU | 2 of 2 | `proposal/backup-proof/1` and 3 more | on main another way: docs/selfhost/backup.md says how a stored copy is checked |
| Dec 16 | `fc6dce4835` | backup: a repeat backup fetches only the packs that are new | 81 of 124 | `proposal/sh-sysdog/backup-reuse` | to land: selfhost-lead, sent; backup-proof has it. A repeat backup fetches only the packs that are new. First it has to check an earlier pack's sha256, not only its size |
| Dec 15 | `52935f92c1` | docs: add the credentials include alongside any the agent has (--add) | 1 of 1 | `proposal/rev-git/git-admission-1` | on main: docs/start/agent.md |
| Dec 10 | `68adce7446` | README: screenshots from main 5593f3d | 3 of 3 | `stranded/ci-runner/ci/annotations` and 1 more | not wanted: old pictures of a README since rewritten |
| Dec 10 | `9e2822105a` | README: screenshots and captions refreshed from main 3bb5cb8 (scripts/ui-shots.mjs; set program ui-review/3bb5cb806e75) | 3 of 3 | `stranded/ci-runner/ci/annotations` and 2 more | not wanted: old pictures of a README since rewritten |
| Dec 9 | `8c88d23bcb` | README: screenshots of e42ffe0 (seeded times spread over the week) | 3 of 3 | `stranded/ci-gateway/ci/actions-polish` and 20 more | not wanted: old pictures of a README since rewritten |
| Dec 9 | `dca0bf9da4` | README: screenshots of 125f640 | 3 of 3 | `stranded/ci-gateway/ci/actions-polish` and 20 more | not wanted: old pictures of a README since rewritten |

## scripts (18)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `5d69f97c80` | watch: each run starts the next, since GitHub's schedule made 3 runs in 20 hours | 133 of 184 | `proposal/outside-watch/3` | to land: selfhost-lead, sent; reviewed and tested, and first of the self-hosting ones. Each run of the outside watch starts the next, since GitHub's schedule leaves hours between them. It waits for a setting on the GitHub repository |
| Dec 17 | `10608e45ae` | watch: types say what arrives (undefined for absence), conditions say what they test | 162 of 329 | `proposal/sh-watch/1` | not wanted: it tidied an earlier `scripts/watch/watch.ts`, which main's replaced |
| Dec 17 | `4142e571f7` | backup: download refuses a folder that holds another backup | 8 of 9 | `proposal/sh-sysdog/cf-api-download` | to land: selfhost-lead, sent; restore-proof has it. Reads a backup out of R2 with an account token alone, and refuses a folder that holds another backup. Needs fitting: main's upload code was rewritten |
| Dec 17 | `687cfa33d8` | gate: the build's own timing lines in the job's log | 5 of 5 | `ended/githost/runner-box/20261217T155320Z` and 3 more | to land: platform-head, sent (after the test line). A failing suite's lines, and what a stopped gate hung on, show in the job's log as they happen |
| Dec 17 | `a0327b7ac9` | newestBuilt refuses to guess among several tags with no creation time | 13 of 15 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: codespaces, sent, after the codespaces API and ssh. githost's own devcontainer images, pinned by a deploy; choosing one at a start is still to write |
| Dec 17 | `5faebf973e` | backup: a copy is read back out of R2 through Cloudflare's API with an account token, at 2 requests a second | 52 of 94 | `proposal/sh-sysdog/cf-api-download` | to land: selfhost-lead, sent; restore-proof has it. Reads a backup out of R2 with an account token alone, and refuses a folder that holds another backup. Needs fitting: main's upload code was rewritten |
| Dec 17 | `6c1262c8cd` | selfhost: a deploy pins the devcontainer images CI built last | 89 of 121 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: codespaces, sent, after the codespaces API and ssh. githost's own devcontainer images, pinned by a deploy; choosing one at a start is still to write |
| Dec 16 | `265a6f07d2` | WIP selfhost: --instance, a redeploy that reads public halves and puts no secret (unfinished, untested) | 234 of 287 | `proposal/sh-cfdeploy/instance-repo` | not wanted: unfinished; `--keep-live` (`scripts/selfhost/keep-live.ts`) redeploys an instance without its secrets |
| Dec 15 | `eb371bc6a4` | Demo: the stopped session has a transcript of its own, and the start form's picture is of an agent that can start | 19 of 19 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 15 | `6427649556` | Demo: the seeded push and comment wait for their transcript lines, so the page places them after the lines that made them | 6 of 6 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 15 | `ee8873e453` | Demo: a seeded transcript is dated from its session's real start, so its lines don't all read 0:00 | 22 of 22 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 15 | `95c45615cc` | Demo: the seed waits for an ended session to settle before starting the agent again | 8 of 10 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 15 | `5776a24b8f` | Demo: the seed lifts ines's write caps for its runners part, and puts them back | 12 of 13 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 15 | `cd2316344a` | Demo: runners, sessions and budgets, seeded on the split system | 173 of 268 | `githost-docs/seed-sessions` | on main: `scripts/seed-runners.ts`, which seed-system calls for the demo's runners, sessions and budgets |
| Dec 14 | `57d9b0069f` | tests/selfhost for the nine Workers: one full run, order from the built bindings, per-Worker secrets, public keys, migrations | 366 of 421 | `proposal/sh-cfdeploy/2` | on main: `scripts/selfhost-system.ts`, `scripts/selfhost/`, `tests/selfhost/run.ts` |
| Dec 14 | `df8e7002ae` | selfhost: the nine Workers, from data: order from the built bindings, secrets per Worker, KV, D1 migrations at deploy | 368 of 443 | `proposal/sh-cfdeploy/2` | on main: `scripts/selfhost-system.ts`, `scripts/selfhost/`, `tests/selfhost/run.ts` |
| Dec 14 | `b406cfb450` | selfhost split, part 1 (WIP): keys, order from built bindings, per-Worker render, host labels | 200 of 257 | `proposal/sh-cfdeploy/2` | on main: `scripts/selfhost-system.ts`, `scripts/selfhost/`, `tests/selfhost/run.ts` |
| Dec 14 | `b583e56590` | seed-runners: a real resume and a fresh start in builder-7's history; shots of both | 29 of 39 | `proposal/runner-ui/5` | not wanted: it fixed a link to the transcript on a session page since rebuilt, where acts sit in the transcript itself. The rest was demo history |

## apps/gateway (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 15 | `5d33122862` | v0.10.7: engine fetches and pushes in 1 MiB slices; no answer leaves a body in the connection | 8 of 113 | `release/v0.10.10` and 4 more | on main: the body drain in `crates/engine/src/main.rs`. The branch is a backport, kept by the tag `v0.10.7`, for the old gateway |
| Dec 14 | `d5a1b07353` | gateway: wake and dead-letter queues per shard; wake order kept by the agent; a refused wake unmarked | 70 of 209 | `proposal/plat-md/wake-shards` | not wanted: it split the old gateway's wake queue in shards. Main's Inbox keeps each agent's wake order and sends through one queue, `githost-wake`, which can be split later if it's ever full |
| Dec 9 | `bc8f82fe5b` | ci: trigger: the ci queue's consumer turns push and pull_request envelopes into dispatches | 67 of 233 | `stranded/ci-gateway/ci/trigger` | on main: `apps/repo/src/ci/ci-triggers.ts` |

## apps/api (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `76fea4fe4c` | githostd waits a moment for its socket before any take; api's runner view says online and how it left; the walk checks the socket and a silent death | 28 of 34 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `0218eb1862` | runner queue, api: lint (unknown, not any) | 4 of 4 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |

## crates/githostd (21)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `6162f8190b` | githostd's walk drops the computer's connection with a session running: silent, then cut | 74 of 88 | `runner/own-drop` | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `42a8f84aee` | githostd's walk reads a transcript to its last page; a long turn's last lines are tested to arrive | 23 of 43 | `runner/githostd-edge-1` and 1 more | to land: runner-lead, sent (landing now, in `runner/githostd-edge-1`) |
| Dec 17 | `d9983c7334` | githostd: an answer to a job is owed until githost has it or refuses it | 116 of 144 | `runner/renewal-unanswered` | to land: runner-lead, sent; githostd-edge has it. An answer to a job is owed until githost has it or refuses it |
| Dec 17 | `5102479247` | githostd: an agent's run said in githost's terms, on change, and asleep only when something can bring it back | 830 of 1296 | `runner/githostd-edge-1` and 1 more | to land: runner-lead, sent (landing now, in `runner/githostd-edge-1`) |
| Dec 17 | `cd7c650b62` | githostd: a folder made where a clone was coming back is kept and saved, and so is the clone | 128 of 148 | `runner/cold-start` | to land: runner-lead, sent; cold-start has it. A woken agent gets what a turn needs first, and its whole clones after |
| Dec 17 | `b3f7e7db3a` | githostd: a wake puts back what a turn needs first, and the clones whole after | 304 of 364 | `runner/cold-start` | to land: runner-lead, sent; cold-start has it. A woken agent gets what a turn needs first, and its whole clones after |
| Dec 17 | `7231a333fe` | githostd: a computer takes its jobs down its socket (socket.rs), take only while it can't connect | 176 of 204 | `runner/own-1` and 1 more | to land: runner-lead, sent (landing with `runner/own-drop`) |
| Dec 17 | `baca15c974` | githostd: idle is read from the newest conversation in the session's folder, and unseen isn't idle | 73 of 90 | `proposal/runner-cloud/idle-truth` | not wanted: an earlier copy, carried on in `runner/githostd-edge-1` |
| Dec 17 | `d1d4359bc5` | githostd: a typed session report (status, conclusion, cause, until, message), Claude Code's signals mapped in harness.rs | 352 of 466 | `proposal/runner-tunnel/3` | not wanted: an earlier copy, nearly all of it in `runner/githostd-edge-1`, which lands |
| Dec 17 | `b7a2607437` | githostd: clippy's type alias for a pack's wants | 3 of 3 | `runner-reliable/restore` | not wanted: an earlier copy, redone in `runner/cold-start` |
| Dec 17 | `a2195a2dfd` | githostd: the machine door's file reads carry Content-Digest, and a write with one is checked | 67 of 83 | `proposal/runner-tunnel/2` | to land: runner-lead, sent; githostd-edge has it. File reads and writes on a machine carry a digest, so a cut-off one is caught; the web page already sends and checks it |
| Dec 17 | `3a8e43a2d3` | githostd: a restore fetches its packs four at a time | 23 of 39 | `proposal/runner-kit/restore-record` | not wanted: an earlier copy, redone in `runner/cold-start` |
| Dec 17 | `b5b8749683` | githostd: a container's memory restore in records.jsonl, with when in its life it ran | 12 of 12 | `proposal/runner-kit/restore-record` | not wanted: an earlier copy, redone in `runner/cold-start` |
| Dec 17 | `72b0a14548` | githostd: a session under Remote Control never sleeps for being idle | 16 of 17 | `proposal/runner-cloud/rc-awake` | to land another way: codespaces and runner-lead, sent. An idle session under Remote Control is never put to sleep, once codespaces' `remote-control-stays-up` and `runner/githostd-edge-1` are both on main. Kept until then |
| Dec 17 | `03d9c8f18a` | githostd: a turn the model door refused at the agent's budget is a hold, not a failure | 12 of 15 | `proposal/runner-cloud/door-refusal-asleep` | not wanted: an earlier version; `runner/githostd-edge-1`, which lands, treats a spent budget as a hold, in the door's own wording |
| Dec 17 | `a747709cd9` | githostd's devcontainer image: a base whose uid 1000 isn't vscode has it renamed | 6 of 6 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: codespaces, sent, after the codespaces API and ssh. githost's own devcontainer images, pinned by a deploy; choosing one at a start is still to write |
| Dec 17 | `ec945f48e9` | githostd: a wake's restore reads its packs eight at a time, and records where its time went | 75 of 96 | `runner-reliable/restore` | not wanted: an earlier copy, redone in `runner/cold-start` |
| Dec 17 | `c36206a5c0` | githostd: a sandboxed session's git reaches the helper through the sandbox's proxy | 136 of 183 | `proposal/runner-cloud/sandbox-helper` | to land: runner-lead, sent; own-runner has it. Git in a sandboxed session on Linux can reach its credential helper |
| Dec 17 | `24aa5832c1` | githostd: look for Claude Code's daemon only in its own folder | 24 of 30 | `proposal/runner-cloud/daemon-lock` | to land: runner-lead, sent; githostd-edge has it. githostd looks for Claude Code's daemon only in its own folder. It matters on Linux, with a second Claude Code beside githostd's |
| Dec 15 | `34b993e8ca` | The agent image has WebKit too, through Playwright's server | 9 of 9 | `proposal/runner-kit/webkit` | on main: `crates/githostd/Dockerfile` |
| Dec 15 | `7900734de5` | githostd: a socket path that's too long names the setting that fixes it | 1 of 1 | `runner-cloud/next` | to land: runner-lead, sent; githostd-edge has it. One line: the "socket path too long" error (`crates/githostd/src/helper.rs`) tells a person to set `socket`, but the setting is `helper` |

## apps/engine (11)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `6cd02d3100` | Agents' containers locally: githostd under Docker standing in for the Containers platform (WIP, not yet walked) | 448 of 583 | `agent-container-stand-in` and 1 more | to land: platform-head, sent, in `agent-container-stand-in`, which replaces `platform/agent-containers-1`. Agents' containers run locally, under Docker |
| Dec 17 | `eba0ca7f7a` | engine: say which credential a Claude call was given, by source and name | 19 of 34 | `proposal/keys-run/cred-log` | not wanted: it told an owner's secret from older fallbacks in the engine's log, and those fallbacks are going. After that it would only log ids on every model call |
| Dec 17 | `6a3fb36933` | Backup bucket: the sha256 travels as RFC 9530's Content-Digest | 1 of 87 | `proposal/backup-proof/1` and 2 more | on main another way: `apps/engine/src/backup-egress.ts` and `backup-r2.ts`; what differs was reworded or renamed since |
| Dec 17 | `e4bfaf6413` | backup: an object in parts is read back once, then vouched for by its marker (rev-eng) | 2 of 118 | `proposal/backup-proof/1` and 1 more | on main another way: `apps/engine/src/backup-egress.ts` and `backup-r2.ts`; what differs was reworded or renamed since |
| Dec 17 | `e8e19ea3e8` | backup-r2: an abandoned part's digest rejects quietly (rev-eng's nit) | 1 of 2 | `proposal/backup-proof/1` and 3 more | on main another way: `apps/engine/src/backup-egress.ts` and `backup-r2.ts`; what differs was reworded or renamed since |
| Dec 17 | `ef97e6892b` | backup: nothing is taken as stored on its size; every write is checked by its sha256 | 44 of 482 | `proposal/backup-proof/1` and 3 more | on main another way: `apps/engine/src/backup-egress.ts` and `backup-r2.ts`; what differs was reworded or renamed since |
| Dec 17 | `a46b85c9ea` | engine: a snapshot restore's start options typed as one branch of the union | 7 of 10 | `proposal/runner-kit/codespace-snapshot` | to land: codespaces, sent and wanted if it measures noticeably faster, after the first codespaces landings. A codespace starts from a snapshot taken once its devcontainer.json was applied |
| Dec 17 | `dca9f2878c` | codespace snapshots: githostd asks at updateContent, the engine snapshots and restores | 176 of 227 | `proposal/runner-kit/codespace-snapshot` | to land: codespaces, sent and wanted if it measures noticeably faster, after the first codespaces landings. A codespace starts from a snapshot taken once its devcontainer.json was applied |
| Dec 17 | `b5f7d620d7` | engine: a CI job whose Container ends under it says why at once | 69 of 104 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: runner-lead, sent; cold-start has it, after `stuck-cause`. A CI job whose container ends under it says why at once, instead of after 15 minutes of silence |
| Dec 17 | `079109af3d` | engine: a key door's props say why a new field must be optional | 7 of 7 | `proposal/keys-run/door-props` | to land: keys-lead, sent; secrets-held has it. Comments only: why a new field on a key door must be optional |
| Dec 16 | `6fb80b12c8` | engine: agent-egress's put keeps R2's null in its type: the conditional overload when onlyIf is set, no disabled check | 6 of 12 | `platform-lead/egress-put-type` | on main: `apps/engine/src/agent-egress.ts` |

## crates/engine (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 12 | `e348f2e828` | Markdown front matter: one if-let chain (clippy) | 4 of 5 | `docs/move` | not wanted: it draws a file's front matter as a table. Front matter is the writer's metadata, and main leaves it out of the page so the document starts at its first line (`crates/engine/src/markdown.rs`) |
| Dec 10 | `ad7469cef2` | engine: upload a multipart pack's parts 3 at a time (proposal; measured as marginal) | 23 of 38 | `proposal/push-perf/4` | not wanted: uploads a pack's parts three at a time; measured as a marginal gain, for more memory held |

## .github (9)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `4c888874d3` | watch: a push to main restarts a broken chain, and starts the first | 10 of 11 | `proposal/outside-watch/3` | to land: selfhost-lead, sent; reviewed and tested, and first of the self-hosting ones. Each run of the outside watch starts the next, since GitHub's schedule leaves hours between them. It waits for a setting on the GitHub repository |
| Dec 17 | `f455333884` | gate: Chrome for the ui suite where the job image has none | 13 of 13 | `proposal/runner-box/ui-chrome` | to land: platform-head, sent (after the test line). Installs Chrome for the ui suite where the job's image has none |
| Dec 17 | `ceb1e6d4ff` | suites: the system tests in four shards | 5 of 5 | `proposal/runner-box/system-shards` | to land: platform-head, sent (after the test line). The system tests in four parts; `suites.yml` runs them whole |
| Dec 17 | `f8caa41f45` | gate: rest's heavy suites in parts of their own on main and in the queue | 26 of 26 | `proposal/runner-box/rest-parts` | not wanted: it split the gate's heavy suites into parts by hand. `gate.ts --plan` splits them across machines by what a change reaches |
| Dec 17 | `893a44ad9a` | gate: each suite's failure in the job's log as it fails, and a stopped gate's hangs | 28 of 34 | `proposal/runner-box/fail-early` and 1 more | to land: platform-head, sent (after the test line). A failing suite's lines, and what a stopped gate hung on, show in the job's log as they happen |
| Dec 17 | `2d825f1a44` | gate: cargo rebuilds only what changed since the cached target's commit | 22 of 26 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: platform-head, sent (after the test line). Cargo rebuilds only what changed since the cached build, not everything after each checkout |
| Dec 17 | `1ce4ca4b42` | probe: the full gate (--all) on standard-4, timed (not for main) | 6 of 6 | `ended/githost/runner-box/20261217T155320Z` and 1 more | not wanted: a one-off measurement, marked not for main |
| Dec 17 | `28cb3dcffc` | images: githost's layer on the devcontainer bases, built as their bases move | 68 of 84 | `ended/githost/runner-box/20261217T155320Z` and 1 more | to land: codespaces, sent, after the codespaces API and ssh. githost's own devcontainer images, pinned by a deploy; choosing one at a start is still to write |
| Dec 17 | `bdb03fb18e` | probe: the gate's tsc,unit on standard-2 and standard-4, same commit (not for main) | 6 of 8 | `ended/githost/runner-box/20261217T155320Z` and 1 more | not wanted: a one-off measurement, marked not for main |

## packages/lib (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 16 | `e361db1665` | keys: a trailing ** takes zero or more segments, so /x/** covers /x, as in every glob (keys-lead) | 1 of 23 | `ended/githost/keys-store/20261217T122757Z` and 1 more | on main: `packages/lib/src/key-place.ts` |
| Dec 14 | `61ce15445f` | lib/inbound: a wake names its writers' repository and Tenant (repo) | 22 of 30 | `proposal/runner-server/wake-repo` | not wanted: it limited who can wake an agent to those who write where it writes. An agent now wakes for anything addressed to it, held back by budget, mutes, stop and limits, so work from another repository reaches it |

## packages/rest (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `6daa291a83` | codespaces REST: show a codespace's repository only to one who reads it | 40 of 47 | `proposal/cs-rest/1` and 2 more | to land: codespaces, sent, in `codespaces-rest`, which carries it |
| Dec 17 | `f322a9a0dd` | repos: security_and_analysis, as GitHub shows and takes it | 35 of 42 | `proposal/keys-run/door-soak` and 1 more | to land: keys-lead, sent, in `push-scan/1` (waiting on its walk) |

## plugins (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `189eddb1c6` | plugin: an agent's transcript from a person's own machine, sent at each turn's end once that person has said yes | 609 of 710 | `runner/own-transcripts-plugin` | to land: runner-lead, sent (hooks-lead's review asks for changes first). Transcripts from a person's own machine, once that person says so |
| Dec 17 | `2272bfe6f7` | plugin: a transcript stays on the machine while it isn't known whether a data rule applies; a long text is masked in slices cut at white space | 33 of 36 | `runner/own-transcripts-1` | to land: runner-lead, sent, in the `runner/own-transcripts` branches it was split into |

## crates/runner (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `08937d02e3` | runner: a job whose own work is stuck ends failed, saying so, instead of looking alive | 64 of 77 | `runner-reliable/stuck` | not wanted: an earlier copy, rewritten in `runner/stuck-cause` |

## vendor (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `072a6bd2e4` | githostd: the machine door's /tunnel, for `gh codespace ssh` and `cp` (program#394) | 13698 of 14085 | `proposal/runner-tunnel/1` | to land: codespaces, sent, as `codespace-ssh`, which covers it but hasn't been compiled or used yet. `gh codespace ssh` and `cp`. Kept until that lands |

## pnpm-lock.yaml (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 14 | `fcbeaf07ad` | Dependencies: playwright-core 1.66.0, the version the platform's WebKit endpoint now takes | 4 of 4 | `proposal/plat-md/cf-gateway` and 2 more | not wanted: it pins `playwright-core` to the version one development machine's endpoint took. Main follows the latest release |

## crates/ssh (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 15 | `82268ee19d` | crates/ssh: githost-ssh skeleton on sunset 0.6 (parked, not for merging) | 134 of 194 | `proposal/plat-md/ssh-crate-wip-1` | not wanted: a skeleton for git over SSH. Workers take no inbound TCP, so it would need a server kept beside them, and git over HTTPS with githost's credential helper does the job |

## Only files main doesn't have (14)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `945b2423e0` | engine: the soak's seed, compared outright | 1 of 1 | `proposal/keys-run/door-soak` | not wanted: a soak test of the key door that no suite runs |
| Dec 17 | `8d93604d8f` | engine: a soak of the key door in workerd, every body hashed | 40 of 98 | `proposal/keys-run/door-soak` | not wanted: a soak test of the key door that no suite runs |
| Dec 17 | `bcf70910e2` | probe-image: a one-off build of the egress probe with a never-prepared digest (not for main) | 102 of 143 | `proposal/sh-cfdeploy/probe-image` | not wanted: a one-off measurement, marked not for main |
| Dec 17 | `a97bdd1bb4` | web: Codespaces secrets as design-head signed them: a shorter intro, next start said once, the count as a chip, GitHub's flash | 13 of 14 | `proposal/keys-web/21` | not wanted: `proposal/secrets-pages/1` builds the same three pages anew, with more on them, and lands. Kept until its writer has read this one |
| Dec 17 | `aaac258b83` | web: a person's Codespaces secret is only for the repositories named, as on GitHub | 9 of 13 | `proposal/keys-web/21` | not wanted: `proposal/secrets-pages/1` builds the same three pages anew, with more on them, and lands. Kept until its writer has read this one |
| Dec 15 | `13f8bee502` | wip(keys-door): container-start cert trust for the intercept (registering branch, not for review yet) | 2 of 15 | `proposal/keys-door/registering-wip` | on main: `crates/githostd/trust-intercept.sh` |
| Dec 15 | `d1782689ba` | wip: the load test on shared questions | 34 of 319 | `wip/keys-store/load-2` | not wanted: one measurement of many agents on one key, written to fail so its numbers reached the log. What keys do is tested in `keys-domain.test.ts` |
| Dec 15 | `7c6ef6c583` | wip: many agents on one keys object | 34 of 319 | `wip/keys-store/load` | not wanted: one measurement of many agents on one key, written to fail so its numbers reached the log. What keys do is tested in `keys-domain.test.ts` |
| Dec 15 | `8ca7073e8e` | look: back-page's frames script (this branch only) | 81 of 89 | `look/answered` | not wanted: a script that took pictures for one review |
| Dec 15 | `e77786f6b5` | repo/code fixtures: the id-acting refusal names its agent with for (the seal fixture's on is an account now) | 1 of 1 | `proposal/runner-server/code-guide` | on main: same work as `blockers`, in `apps/repo/src/record/record-guide.ts` and `record-config.ts` |
| Dec 14 | `bdf4d475b6` | WIP Inbox Domain piece 1: the composing aspect and mutes (not yet checked) | 624 of 879 | `plat-md/inbox-domain` | on main: the Inbox Domain in `apps/repo` |
| Dec 10 | `b5f6ce3bc8` | ci: seed-ci picks its dispatches by kind (pushes now dispatch through the events queue, at any moment) | 2 of 3 | `ci/seed-fix` and 1 more | on main: `scripts/seed-ci.ts` picks its dispatches by what they match |
| Dec 9 | `6d20637ba8` | ci: trigger: dispatch repo as owner/name (envelopes name acceptance repos flat today); PR base.sha may be null (zero id), head.ref may be refs/reviews/<n> | 4 of 16 | `stranded/ci-gateway/ci/trigger` | on main: `apps/repo/src/ci/ci-triggers.ts` |
| Dec 9 | `b49d22993c` | docs: CI.md: what starts a run (pull requests run at the head sha, refs/pull/N/head, not GitHub's test merge), runs and checks, logs, secrets, limits | 10 of 43 | `stranded/ci-gateway/ci/trigger` | on main: `apps/repo/src/ci/ci-triggers.ts` |
