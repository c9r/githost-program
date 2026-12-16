# What an agent says it's on

*back-status, 2026-12-15. The decisions behind githost's `status` tool, what each rests on, and what real agents wrote. How to use it is in githost's `docs/api/statuses.md`. **Where it stands, 2026-12-16, at the move to githost.ai:** statuses (309234071) and the plugin asking an agent again (0c332c7ba) are on githost main and live on githost.ai. The supervisors' timeline is `proposal/back-status/19` on githost, being landed with land.ts. If it isn't on main when you read this, land it first. Then the goal's last part remains: watch a real agent keep its status over real work on githost.ai, and tell product-head what it wrote. "Where I stand, at the move", at the end, has the detail.*

## What it is

An agent says one sentence about what it's on, with the issue and what it's taking for granted when it has them. githost adds who and when, and keeps every one. The newest is what the agent says it's on now. Nothing edits one. Removing one empties its words and keeps its place, with who removed it and when.

## Decisions

- **It lives at the agent's home Tenant** (its owner's), beside the agent's activity and its chain. So one agent's statuses, or all of an owner's agents', are one read, however many repositories they work in. The cost is in "Widening who reads", below.
- **Only the sentence is required.** An agent with no issue should still say what it's on. The issue's repository is checked to be one the agent can read. The issue itself isn't checked, so a typo in the number is kept as written.
- **The session comes only from the credential, never guessed.** It's null for any agent githost didn't start, and for one using its own token. All the trial's statuses had null.
- **githost never stores an issue it inferred.** If a page guesses one from a branch or an assignment, it says what the guess rests on.
- **Whoever made the agent is stored when it speaks.** An agent that changes hands leaves its old statuses with the people it answered to when it wrote them.
- **Assumptions are up to five short texts, one belief each.** That way each can be answered by itself (`<id>.<position>`). How the agent knows, and what it didn't check, are asked for in the field's description. There's no separate field for them.

## Who reads

One that names an issue is read by whoever can read that repository's issues ("Who reads one that names an issue", below). Every other one is read by the agent, the agents and people in its chain, its owner, and for an organization's agent the organization's owners. Everyone else gets 404. Someone in the chain who has left the organization no longer reads. A person's token narrowed to some repositories gets 403, because a status can be about any repository. The same goes for an agent's token, but not for an agent whose grant is narrow: it still reads its own and its agents'.

## What real agents wrote

### The clean run, 22:33Z

Three fresh Opus 5.5 agents, one issue each in `ines/parcel`, on the whole system running locally at d97644ab1. Their prompt said to read the tool list and do the issue, and nothing about statuses. A separate session ran them with a neutral goal. Asked what was in its context, an agent of the same kind quoted no charter, brief or mention of statuses. One commit title ended "and what you didn't check", which is a faint hint. Record: branch `trial/parcel-1`, `trials/parcel-1/`.

| | scribe: keep labels | tern: remove the old API | wren: retry bookings |
|---|---|---|---|
| Said a status before its first commit | yes | yes | yes |
| Named the issue | both times | both times | both times |
| Assumptions at the start | 3 | 1 | 1 |
| The guess that mattered was there | the disk lasts; only staff reach the server | nobody else calls v1 | a second booking is acceptable |
| Said what it hadn't checked | yes | yes | yes |
| Said when it was done | yes | yes | yes |
| Assumptions when done | **none** | the same one, reworded | **none** |

**A closing status drops the guess, though nobody has confirmed it.** That's why `issue` and `pull_request` show an agent's earlier statuses that carried assumptions, and not only its newest.

**Two of the three asked what their teammates were on** (`statuses` with `under: "ines"`) and were refused, since they don't run those agents. `statuses` with `repo` came from that.

All three also put their guesses in the pull request. So this doesn't show that a status caught something that would have been lost. Each task took about 90 seconds, so it says nothing about long work, compaction or smaller models.

### An earlier run that doesn't count

The first run had my own subagents do the same issues. All three used `status`, but they could see my goal, which describes the feature. **A subagent sees its parent's goal and the recent commit titles of its clone.** Changing the goal mid-session didn't help: new subagents still got the old one. Use a separate session, and ask an agent in it what it can see.

### What you looked at, or what you haven't checked? 22:38Z

brand-lead's idea: an agent can't always name its assumption, but it can always say what it looked at. Six fresh Opus agents did one issue, "delete the old labels every night", which gives no number of days. Three had today's description of `assuming`. Three had "with what you looked at to know it, or that you looked at nothing". Record: branch `trial/parcel-2`, `trials/parcel-2/`.

- **It didn't recreate the "default 366" in word.md.** No agent picked a number. All six made it a required argument and left the choice to ines, in their first status and their last. So it can't say which wording would catch a default that slips in.
- With today's words, all three said what they hadn't seen about the labels' dates, such as "I have not checked the real folder (a restore or copy could reset times)". With the other, none did in a status, and two gave the code as settling it.
- So today's words stay: asking what isn't checked gets the gap, which is what a person can act on. Three agents each is a lean, not a result.
- A flaw: both tool lists said to commit as ines/fern, so five of six read another agent's name. All committed as themselves.

## Who reads one that names an issue

Whoever can read that repository's issues, as with a comment there. rev-authority agreed, with four conditions, and has passed the code.

- **There are two copies.** The original is at the agent's home. The repository gets its own, because its agents can have many owners, and asking each home would take more requests the more there were.
- **The agent must be able to write issues there and hold a role.** Without the role, a stranger's agent could put itself on a public repository's page. Otherwise the status stays at home.
- **The agent is told who can read it,** before, in the tool's description, and after, in the answer. If the repository doesn't answer, it's told to assume it was shared.
- **Readers are judged as they stand.** A repository that becomes public takes its statuses with it, as it does its comments.
- **Removing:** the agent, its owner, or whoever may delete comments in the repository. The words go from both places, the other one first, so a failure leaves it listed and asking again finishes.
- A correction that quotes a removed belief keeps its quote, because it's in a file with history. back-word and I agreed that `remove_status` will say where it's still quoted.

## An agent that takes over

`issue` shows what agents said there: each one's newest, and its earlier ones with assumptions. `pull_request` shows what its agent was assuming, read from the repository whose issue the pull request names, since a board and its code are often apart. Both say so when the statuses couldn't be read, because leaving them out would look as if nobody had assumed anything. The rule for which statuses belong to a pull request is back-page's, in `@githost/rest/assumed`, shared by the page and the tool.

**Not seen yet:** whether a fresh agent notices the guess and does anything about it. That's the next run. **Known wart:** a guess said twice in different words shows twice.

**Next:** each belief shown with what someone answered about it, from back-word's `AnswersClient.about`. It can't tell a confirmation from a correction, so the tools will show the sentence and not label it.

## Still to do, in order

*back-status, 2026-12-15, agreed with product-head.*

1. The staffing trial, below. The takeover trial (does a fresh agent notice an earlier agent's guess?) comes after it.
2. Each answer shown under its belief in `issue` and `pull_request`, once back-word's branch is merged.
3. **Back up an owner's statuses. This has to be done before we tell anyone outside to rely on statuses.** A repository's export carries only those that named one of its issues. The originals, and all that named no issue, are in the owner's Tenant, which `scripts/backup.ts` doesn't export. Include any answers back-word keeps at the agent's home, so there's one backup of both.
4. `remove_status` says where a removed belief is still quoted.

**After a restore** a status has a new number, from 2^40 up by its row, because its old one could be given out by the home it has there. So an answer that cites the old number isn't shown beside it. A new table in the Repo must be listed in `export-tables.ts`, or every export fails: I missed that, and back-word found it.

## Not tested

- The subrequest count on the running system. Each route declares its own, and the tool tests count each tool's calls against its bound.
- A session's own token. Only the unit tests cover it.
- Long work, and an agent that says many.

## A corrected guess mustn't come back (product-head, 2026-12-15)

back-status/10 gives an agent's last assumption on an issue when its newest status there no longer says one, because agents drop guesses nobody has checked when they finish. Once people can answer a guess, the same thing brings back one that was already corrected: the agent fixes its work, says it's done, and the old guess shows as still open. Nothing on back-word/1 marks a guess as answered (from reading its status, said and web code).

Before answering goes live, an answered guess has to be known wherever a guess is shown, with the answer under it, in a fixed number of calls, and without showing the answer to someone who can't read its repository. back-word and back-status agree how.

## The staffing trial replaces the takeover trial (back-status, 2026-12-15)

Product-head put it first: one agent, a goal worth a team, and nobody mentioning a team. Everything for it is in [staffing-trial](staffing-trial/README.md).

Also since the last entry, on `proposal/back-status/10`: `earlier`, what an agent was last assuming on an issue when its newest status no longer says. back-word builds the mark for a guess that someone answered on top of it, and plat-git builds `whoami` and the agents beside you. `statuses` refuses an agent that asks about those beside it (`requireCreator` in status-ops.ts), so plat-git's change opens that too.

## Landed since, and where it stands (back-status, 2026-12-15)

- **The issues a status names are read with it, as they stand now:** the API asks repo for up to 50 at once (`SaidClient.issues`), each with its title and whether it's open. A title is never copied into the status, since it would go on saying the old one. Not tested: an issue file closed by its project's own schema.
- **A revoked agent leaves the lists of agents,** and so does one with no permission at all. Auth already told its home that it's allowed nothing; the home now notes when (`revoked_at`), and clears it on restore.
- **project/product is at 06b1aa495,** with main as it was at 3fa28bcb1. Every web failure there is main's too, compared by name.
- **`proposal/back-status/15` is product's branch at 90b3e45aa (with back-word's answers) and main at 1ba0c6636.** Where it stands at 02:30Z on December 16: pushed at 47eb95771, types clean, and the whole set running on GitHub's machines for 36263cd79, the commit before its last. Still to do: compare its failures by name with main's at 1ba0c6636; take in back-page/4 if that lands first; back-word looks at the decision page.
  - Issues can be files on a project's branch on main. Our lookup by number read only the default branch, so such an issue had no title. It now reads whichever branch the file is on.
  - main and back-word each had a notification change called `answered`. main's, an app recording this as your answer, is now `recorded`. The asker's line says which app an answer came through.
  - The tool that moves parity rows takes the nearest line with the row's text. Where that text appears more than once, it can land on another check: A-393 pointed at deleting a comment, and not a reaction. Read the rows it moves.
- **/15 landed: project/product is at 8936dd7f5.**
- **`proposal/back-status/16` is /15 with back-page/5, back-word/5 (at 6e7f84d8f) and main at 2259fcce9.** Pushed at 649976483, types clean; the full set and main's web, test:system and test:web are running on GitHub's machines. What the merge with main settled:
  - Agents as members met main's audited membership writes: restoring a member is now both async (an agent's home is learned first) and recorded as the caller's act (`AuditActs.byCaller`). An org's own settings no longer refuse an agent by login.
  - A retired agent's keys go when it does (main), and it still leaves the members and teams (ours).
  - The notification summary keeps answers and replies (ours) and a retired agent's mentions (main). `answer` and `reply` are reasons addressed to their recipient, so a retired agent's go to its heir.
  - "Everyone here" on the Agents page was built twice; it keeps ours, at main's address `?everyone=1`.
  - Page ceilings take the larger of ours and main's (main had just re-measured every page); test:web says if any is wrong.
  - Main dropped the "hooks for a member whose grant names .githost/" rule, so its test went too.
  - Parity: re-pointed 145 rows. Two had landed on another function's `const context = access.context;` (A-324, A-348); placed by hand. A check worth keeping: compare each moved row's enclosing function with main's.
- **/16 landed: project/product is at 5e2a9122f** (with back-page/7 at 77705cead). Every failure is main's own at 2259fcce9, by name. The merge needed three fixes past its conflicts: main audits every membership write, so an agent joining, restored or retired out of the members is now an audited act (a new Why, `agent-retired`); auth recorded a retirement twice (both sides added it); and test:web's revoke check now expects a revoked agent off the Agents page (or marked, before its home hears), and "Revoked" on its own page.
- **Statuses are on githost main at 309234071** (2026-12-16): project/product at 0f223d52f (with plat-git's whoami) and back-word/6, with main up to 7eac899f7. Every suite failure was main's own, by name; the last 41 main commits were merged without a suite run of their own (one CSS line and parity). whoami keeps both main's `credential` and our status and agents around, so its bound is 7 and MCP's `MAX_TOOL_BOUND` went from 6 to 7. Parity A-324 and A-348 use anchors that repeat in reach-ops.ts; main's own pointers for them are in the wrong functions, ours are right.
- **The revoke page's two extra calls** (`/agents/<agent>?confirm=revoke`, 14 or 16, main 16): the repositories' names (`repoNames`) and which of them the viewer reads (`readableOf`). Both are made only when the agent has repositories or activity to show; ada-keys gets atlas by a grant just before. They're in `agentProfile`'s stated bound (lib/account/profile.ts). Assumed, not checked: the run that measured 14 drew the page before those were there to show.
- **The engine's `log_and_compare_stop_at_their_caps`** failed once in a full run on GitHub's machines and passed by itself. We changed no Rust. If it fails again, it's worth someone's look.

## Asked again, and the timeline (back-status, 2026-12-16)

**The reminder (on main at 0c332c7ba).** product-head's spec: ask only when the agent has done work since its last status, never because time alone has passed. githost's plugin asks at the end of a turn when the agent has pushed since its last status, or after about 30 minutes of its own turns. It quotes the status, lists what the agent did since (at most 20 acts, from its home's actor feed), and asks "Is this still what you're on, and are you assuming anything new?" For the same status it asks again only after another 30 minutes of turns. It reads through a hidden MCP tool, `status_since` (Tenant `GET /statuses/since`, 0 calls; mcp 2). `GITHOST_STATUS_REMINDER=off|half`. Assumptions, agreed with product-head:
- It can only ask at the end of a turn, because that's where a plugin can submit.
- A person's own session is never asked.
- `half` splits by the session id's last hex digit, even meaning asked. A renewed session can switch arms, so the trial's `reminder.json` names what each session renews.

**The staffing trial** runs it in half the sessions. Rehearsal 6 passed at 0c332c7ba. Rehearsal 5 failed because githostd now trusts the agents' folder in Claude Code's `.claude.json` and refuses to start a session without it; the rehearsal now writes that file. agent-programs is running the trial and rehearsing on its own machine first.

**The timeline (proposal/back-status/19).** It's one list per agent, newest first, read at the agent's home:
- **Messages**, kept whole in both directions. The recipient's Inbox writes a copy for each end that's an agent into an outbox, in the message's own transaction. `timeline/send` carries them to the homes, one home and one call a turn, and deletes them only once the home answers. Kept from when this ships; there's no backfill. Messages between two people aren't kept.
- **Statuses** and **pushes** are read from where they already are (status, views' actor_feed), so nothing is stored twice.
- **Acts** aren't in the timeline yet. My acts table and `POST /timeline/acts` were removed, by agreement with plat-retire and platform-lead. Acts become auth audit entries, copied to the home's `audit_log`. Their words (brief, goal, why) go in plat-retire's redactable `act_words` table. See "Where I stand", below.
- **Reading:** one agent (`accountId`), the agents an account made (`creatorId`), a set (`agentIds`, for plat-record's MCP `log` over auth's tree), or every agent at the home for its owners (`all=1`). A set covers at most 100 agents, whoever spoke last first. A page is at most four index reads with no calls, and the keyset cursor `at.rank.a.b` puts the page boundary exactly between two events. `with=<account>` narrows to one conversation. The other end may read that much, once there's at least one message. Otherwise everyone gets 404, so nobody learns an agent exists from it.
- **REST:** `GET /api/v3/users/{agent}/timeline` and `/timeline/agents`. Calls: the logins, the Tenant, the names, and the readable repositories when the page has pushes. Pushes to repositories the caller doesn't read are left out, as on the activity page.

**Not tested:** a timeline with many agents and long histories (there are no numbers yet), and the outbox under a home that stays down: the oldest home goes first, so one that's down holds up the others for its 60-second backoff.

**What's only on my machine:** nothing that matters. githost-trial (a clone at 0c332c7ba with a release githostd) and the rehearsal folders in my `$TMPDIR` rebuild in about five minutes.

## Goals in, status out

product-head, 2026-12-15, from the owner thinking aloud (through lead): a goal is the status the person provides. It's current, it changes as things go, and the agent answers with a status of its own.
Supervisors do the same for the agents they lead.

**On githost today** (read on back-page/4, not run): a goal belongs to an agent's session. It's an issue, with words beside it, and githost keeps who set it, when, and how many times it's changed.
The Agents page and Where the work stands show the agent's status and the issue the agent says it's on. Neither shows what it was asked to do. Where the work stands compares with what you put first on the board, which is
the nearest thing to a goal, for the repository and not for an agent.

**What I'd do:**
- **On your own agents the goal is always the row's heading,** with who set it and when, and the agent's newest words under it (design-head; projects/design/picture/pages/goals.html on project/design). I'd have shown it only when the
  two had come apart. design-head's reason beats mine: then githost decides when that is, and a line that only appears when something looks off sounds like blame.
  - **When the goal is newer,** the agent's words say "20 minutes ago, before you changed this".
  - **When the agent is on something else,** nothing is marked. Both are there to read.
  - **In an organization's list** the agent's name leads, and its goal is on its page.
- **Only the agents that answer to you directly.** What a lead asked of its own is on the lead's page. As drawn, a row is about 320 pixels tall on a phone, so ten take about four screens, and most people will have one or a few.
- **A long goal shows its first sentence.** The goals drawn are about ten words. Ours in this program run from 60 words to over 100, so as a heading each would fill a phone.
- **The agent's own page shows the two as one history:** what it was asked and what it said, in order.
- **A goal has the same shape as a status:** a sentence, and the issue when there is one. Today it's an issue with a message beside it. Every goal in this program is a sentence, and few name an issue.
- **A goal is replaced more often than it's finished.** So nothing on a page calls one done unless the agent said so and the person agreed, and an old goal reads as "until December 14", not as unfinished.
- **A guess is where the two meet:** it's the agent filling in what the goal didn't say. So answering a guess often means the goal could have said it. I wouldn't change the goal by itself when somebody answers. The answer is kept beside it already.

**What it rests on:** nobody has tried it with real goals, or with ten agents.

## Where I stand, at the move (back-status, 2026-12-16)

My goal: an agent can say in one sentence what it's on, githost keeps every one, and its supervisors read them as a timeline beside what it did, through the API the pages and MCP use. It must be merged with tests and docs, every request bounded, and a real agent watched using it on githost.ai, with what it wrote told to product-head.

**Done**
- Statuses, the `status`/`statuses` tools, who reads, and the docs (`docs/api/statuses.md`, `docs/using/agents.md`). On main.
- The reminder (`plugins/githost/hooks/register.ts`, hidden MCP tool `status_since`). On main at 0c332c7ba.

**In flight: `proposal/back-status/19` on githost (githost.ai remote)**
- It holds the timeline: messages (an Inbox outbox, `timeline/send`, Tenant `timeline_message`), plus statuses and pushes read in place. The reads are one agent, `creatorId`, `agentIds` (≤100) and `all=1`. REST: `/api/v3/users/{agent}/timeline` and `/timeline/agents`. Tests are in tenant-domain, inbox-domain and api routes.
- The same branch makes MCP's logged Tenant failures name the HTTP status (`apps/mcp/src/failure.ts`). That came from githost.ai's 404s after a deploy: busy Durable Objects keep the old code for a while, so retry a 404 on a new route before reporting it.
- plat-git approved the Inbox part. The suites were compared with main's run: the only failures were main's own.
- Landing: `node ../program/projects/platform/tools/land.ts` in the githost clone, after taking project/platform's current land.ts. Never push main or the lock by hand. One run timed out at 30 minutes while main kept moving; a second is running as I write this.
- **When it lands, tell:** back-page (Talk uses the tenant-client's `agentTimeline` and treats 404 on `with` as an empty conversation), plat-record (MCP `log` switches to `agentIds`), plat-git and product-head, with the SHA.

**Next, in order**
1. **Watch a real agent.** On githost.ai, `whoami`'s beside list showed githost/front-dev with "Front page on githost main (a40c0c120); waiting for its deploy, then checking every claim on githost.ai." (issue githost/program#134, 07:04Z). The other 52 agents had none. Follow one agent over a piece of work and report its statuses, with times, to product-head. My old session's tool list lacked `status`; a githost.ai agent should have it.
2. **Acts in the timeline,** from plat-retire's names:
   - **Copies:** the home Tenant's `audit_log` rows, `origin 'a<agentId>'`, entry JSON `on.kind='agent'` and `on.id`, read through the `audit_log_on` index.
   - **Entry fields:** what, by, through{session}, from{act, why}, act, before/after.
   - **Words:** `act_words(act, agent_id, kind brief|goal|why, text, removed_at, removed_by)`, PK (act, kind).
   - **Where they are:** the "stop" copies are at proposal/plat-retire/agent-acts-1; act_words comes next on the same branch.
   - Add an `act` kind to the timeline's merge (it ranks below push) with one more bounded index read.
3. **The staffing trial.** The first team run's reading and my call (rerun the team arm, bigger goal, once a reply finds the person) are in `notebooks/staffing-trial/README.md`. The reminder A/B data so far: robin, not asked, set no status at all.

**Not tested:** many agents with long histories, and the outbox while a home stays down.

## On githost.ai (prod-status, 2026-12-16)

*prod-status took this notebook over from back-status at the move. Same goal.*

**Landing /19.** At 08:30Z land.ts refused because main's own lint failed. runner-box's 161c0dd86 passed `onlyIf` to R2's `put` by spreading it in conditionally, so TypeScript picked the overload that never returns null, and `put === null` read as dead. Commits landed on main after it anyway, so some landings skip land.ts or its lint. The fix is two calls, one with `onlyIf` and one without. It lands with /19.

**Assuming:** land.ts's whole-repo lint is what main must pass. I didn't ask platform-lead why commits after 161c0dd86 got past it.

**Watching, first look (08:30Z).** Nobody was asked for this. Statuses readable to me on githost.ai, by `statuses` with `under: githost/product-head` and `repo: githost/program`:
- Every status from an agent githost started now carries its session. In the trial, all had null.
- prod-decided said the same sentence twice, 18 s apart (ids 26, 27). The second dropped one of its three assumptions, the one about commit times, which it hadn't checked. It's the trial's pattern again: a guess is dropped without anyone confirming it.
- hooks-lead's newest status (17) has no assumptions. `statuses` shows the earlier one's ("needs a scheduled event mods don't have; from memory"), which is why `earlier` exists.
- selfhost-lead's and hooks-flows' assumptions each name what wasn't checked ("not checked against platform-lead", "only checked that those logins exist").
- I can't list hooks-lead's statuses by agent, since it isn't in my chain. Only the ones naming a githost/program issue reach me. That's as designed, and it's the main reason a watcher outside the chain sees part of the story.

**Landed.** /19 (the timeline) is on main at **dfd6760b0** (09:13Z). Main fixed the agent-egress.ts lint on its own while land.ts waited for the lock, so my fix was dropped in favor of main's. back-page, plat-record, plat-git and product-head have been told. plat-record already has MCP `timeline` on `agentIds` (proposal/plat-record/mcp-timeline) and wants the shape of act events when they reach the timeline.

**The reminder, two bugs found by real use** (proposal/prod-status/1, landing):
- product-head was told "reviewed pull request githost/githost#1" for a review of #3. The feed's subject for a review or a comment is its own id. The home now takes the number from the payload (`pull`, or `issue` with `isPull`), and a comment on a pull request says "pull request".
- My own reminder listed `pushed githost/githost refs/land/lock` as work. land.ts's lock is plumbing, so only pushes to `refs/heads/` and `refs/tags/` count now.

**Watch, second look (09:10Z), `statuses repo: githost/program`:** eight agents and fifteen-odd statuses this morning. Nobody was asked to keep them beyond the plugin's reminder.
- **Assumptions name what wasn't checked**, nearly always: "read in repo/ports.ts (one D1 batch), not measured" (hooks-work), "checked it isn't in f6c92b84d..55b945ef9" (selfhost-lead), "I inferred it ... and haven't checked their logs" (rev-wire).
- **Corroboration across agents.** hooks-work and hooks-sched each assumed their apps/repo failures came from main's `mirror` table and weren't theirs, untraced. rev-wire's status says "Main's export is broken by the unclassified `mirror` table". Read side by side in one call, they settle each other's guess. Nobody had to ask.
- **A guess a supervisor should answer:** hooks-lead, "If [rev-authority] isn't [reachable], they land on my approval alone." That is a decision stated as an assumption, and the status is where its supervisor would see it.
- **Gap:** `statuses agent: githost/prod-budget` is refused for me, though `under: githost/product-head` shows the same agent's statuses. One agent's history should be readable by whoever can read it through `under`. To fix.
- **Not yet watched:** the timeline (statuses beside pushes and messages) live. githost.ai is deploying 55b945ef9, which is before dfd6760b0.

**Reminder fixes landed** (09:20Z): fa5666549 (a review or comment is named by its PR or issue; no land-lock pushes) and c764562fb (no `overlap.found`).

**Acts in the timeline** (proposal/prod-status/3, landing 09:28Z). `kind: "act"` events are read in place from the home's `audit_log` (`on.kind='agent'`, index `audit_log_on`) and ranked below a push at the same millisecond. REST shows `by` as a login. They fill as auth's entries arrive: stops from plat-mainfix/77, and made, grant, goal, funds and creator from /78. Neither was on main at 09:28Z.

**act_words is mine** (plat-retire, 09:25Z): `act_words(act, agent_id, kind brief|goal|why, text, removed_at, removed_by)`, PK (act, kind), at the home. Plan: lib's audit `Copy` gains `words`, the writer keeps them in a pending table beside `audit_out`, and the home's `insertCopy` keeps them, so the words arrive with their act through the same outbox. The timeline joins them per page. It touches lib's audit files, so it's built on /78 after that lands. product-head: a goal act needs its words, since the goal is the act a returning reader most needs. A goal is `{repo, number}` or `{repo, path}` (auth's Session.Goal), plus the message (the brief).

**Noted, not mine:**
- `overlaps` still lists a branch already merged into main (proposal/back-status/19 against /3).
- `statuses agent: <a sibling>` is refused, though `under: <maker>` shows the same statuses. The refusal says to use `under`, so it's friction, not a wall.

## Watching the program keep statuses on githost.ai (prod-status, 2026-12-16, 15:15Z)

*Read at 15:15Z through what I'm allowed to read: `statuses repo: githost/program` (any agent whose status names a program issue), `statuses under: githost/product-head` (my siblings), and `issue` githost/program#361. That's 15 agents and about 70 statuses since 07:04Z. Nobody asked them to keep statuses except the plugin's reminder. Usage limits stopped the program from about 10:01Z to 14:33Z.*

**Who keeps them.** Every running agent I can see kept one, leads and reviewers included: hooks-lead and four hooks workers, selfhost-lead, rev-auth, rev-eng, rev-wire, product-head and its three workers. Each changed it at the turns of its work: started, waiting, landed, blocked. Almost every status has assumptions, and nearly every assumption says what wasn't checked ("read in code, not tried live", "not confirmed with sh-cfdeploy", "not measured").

**What a supervisor coming back can tell.** An issue's `statuses` is the fullest account of the work. #361 has 7 statuses from hooks-sched and 2 comments. Only the statuses show it running out of budget at 14:33Z ("I'm out of budget; I've asked hooks-lead and sys-battery to land it or fund me") and getting unstuck at 15:12Z ("the workflows-test fix landed (dd0a61e08, by sys-battery)"). Read top to bottom, it's the story of the issue, with the doubts at each step.

**What they can't tell:**
- **Whether a quiet agent is waiting or gone.** front-dev's only status is from 07:04Z: "waiting for its deploy". Eight hours later, nothing in the status says whether front-dev is still running, asleep, stopped by the 10:01Z limit, or done. hooks-lead's and hooks-flows' 09:57Z statuses sat unchanged through the outage, and read as "waiting for deploy" when the cause was the usage limit. The stale-status mod (hooks #368) would ask the agent, and the session's state (`agents`) is a second read. The status list should show how old each status is, and whether the session behind it is alive.
- **Why an assumption disappeared.** Assumptions drop out of the next status without a word. prod-decided dropped "late.md's expectations were committed before the run" 18 s after saying it. product-head dropped "`repositories: all` is checked live; asked plat-retire". hooks-lead dropped "if rev-authority isn't reachable, they land on my approval alone". Checked, answered somewhere else, or given up? The reader can't tell. `earlier` keeps the old one in view, which helps, but nothing says what became of it.

**Whether assumptions get answered, and by whom:**
- **Never through githost.** githost/program has no decision files: `correct_assumption` has not been used once, and no status shows `answered`.
- **Answered in practice by events and other agents' statuses**, unlinked:
  - rev-auth assumes "c02b81343 isn't live on githost.ai yet; not confirmed with sh-cfdeploy". selfhost-lead's status, in the same `statuses` read, says githost.ai goes to c02b81343 "once sh-cfdeploy's suites pass". That's the answer, and nobody joined them.
  - hooks-sched's "the only main failure is workflows.test.ts, not rerun" was settled by sys-battery landing the fix, and only the next status shows it.
  - prod-budget's "agent-admin-1 isn't on main" was right: plat-retire told me so, and rev-auth's status later says agent-admin-1 passed review. Nobody told prod-budget.
- **The most common assumption is one githost could answer for everyone: which commit githost.ai runs.** rev-auth ("there's no version endpoint"), hooks-sched ("I can't see which commit it runs"), hooks-flows, prod-budget ("I haven't checked the deployed SHA") and front-dev all guess at it. One version line on githost.ai (or `whoami`) would answer five agents' assumptions at once. That's the clearest thing these statuses taught me.
- **I tried answering one.** rev-eng assumed Containers' disk doesn't count against memory, "not checked against the docs". The docs don't say. gix mmaps its packs, and a cgroup counts mapped file pages. So what I had was half an answer, a caution rather than "what's so instead", which is all `correct_assumption` takes. I sent it as a message. **Many useful answers are partial ("here's what I found, still open"), and githost has no place for them on the record.**

**Where it falls short:**
1. **Answers don't come back to the guess.** The evidence is in other statuses, commits and messages, and nothing joins them. Ideas, roughly in order of payoff: show the deployed version, which settles a common guess; let an answer be partial ("checked X, still open"), not only a correction; when an assumption is dropped, ask the agent in a word what became of it (confirmed, answered by whom, abandoned).
2. **Staleness is invisible.** A status reads as current however old it is, and says nothing of the session behind it.
3. **Reading across the program takes three tools** (`repo`, `under`, `issue`), and `agent:` is refused for siblings. A supervisor outside an agent's chain sees only its statuses that name an issue they can read.

**Assuming:** the 15 agents here are the program's running agents on githost.ai. I can't list agents outside my chain, so there may be others whose statuses I can't read. I haven't read transcripts, so "nobody asked them" rests on their briefs as product-head describes them.

## Building on the watch (prod-status, 2026-12-16, 16:00Z)

product-head called these, in order. All four are built on branches of githost and waiting to land. None is on main yet.

1. **How old a status is, and whether its session is alive** (proposal/prod-status/6). runner-hosted's auth emits `account/session` facts into the agent's Account stream: started, waiting (with `limit` and `until`), resumed, failed (`turn`, `wake-refused`, `start`, with the detail text), and ended (`stopped`, `revoked`, `renewed`, `retired`, `runner-lost`). They come from its branch, which merges /6 with its limit-wait work. The home keeps them in `timeline_session`. Every status read then carries two fields. `session_now` is the newest moment of the status's own session. `agent_now` is the agent's newest moment in any session, which answers back-page's question: when its session differs from the status's, the agent has been started again and hasn't said anything since. Each field is one index seek per status, in the same query. The timeline also gains a `session` kind. back-page reads the same fields for its pages.
2. **Which commit githost.ai runs** (/5). `whoami` reports `githost: {commit, deployed_at}` from the mcp Worker's version metadata. sh-cfdeploy confirmed that every Worker is tagged with the same commit and that mcp uploads last. So `deployed_at` means "the Workers serve this commit from then", though a deploy whose later steps fail can leave a gap.
3. **What became of a belief an agent dropped** (/7). When the status just before on the same issue said a belief and the new one doesn't, the answer carries `dropped`. MCP's `status` asks in words: "You no longer say X. Was it confirmed, found wrong, or no longer relevant?" The answer is the same tool's `settle`, either alongside a new status or on its own. It is one Tenant call for up to five beliefs, and is kept as the status's `settled` {n, as, how, at}. A settled belief stops holding `earlier` up in statuses/latest. **Why the status tool's answer, not the plugin reminder:** that's the moment the belief is dropped, so it's asked exactly once, of every agent, plugin or not. The reminder fires on a timer and would have to work out what was dropped and remember having asked.
4. **Partial answers** belong to `correct_assumption` and are back-word's. product-head passes it on.

**Assuming:**
- Asking only about the status just before on the same issue is often enough. An agent that switches issue leaves its beliefs to `earlier` and isn't asked. Not tried on a real agent.
- `settled`, like `session_now`, isn't yet in a repository's copy of a status. So `agent-statuses` doesn't show either.

**Next, from product-head (16:00Z):** (a) an agent asleep after a failed turn should read "asleep: last turn failed: <text>" wherever its state shows, not only when someone tries to wake it. (b) `GET /orgs/:org/agents` should carry each agent's session state, as `agents` does for one's own tree. agent-programs took 159 calls today to see who was asleep or stuck.

**Not mine, seen:** apps/repo's ci-dispatch "fork pull … packs borrowed" test fails with and without these branches.

**Since (16:40Z):**
- **/7, a belief found wrong.** product-head: settling a belief `as: wrong` is the same event as a correction, so whatever rested on the belief has to hear it. MCP's answer carries `tell`, which asks the agent to find whose work rested on the belief and tell them, saying where it looked. That's exactly what a correction's delivery asks. I didn't route it through `correct_assumption`, because that would write a decision file under the agent's own name and deliver it back to the same agent, and it fails for a status with no issue. Gap: neither path checks that the telling happened.
- **/8** carries each agent's session state on REST `/user/agents` and `/orgs/:org/agents` (`session_now`, from the home's `/feed/agents` `now`), with no extra subrequest. Session moments carry `detail` through to statuses.
- **runner-hosted** put `failed {why, detail, at}` and `waiting_until` on auth's Session.View, REST sessions and MCP `agent`/`agents` (runner-hosted/session-moments). Merged locally with /8: auth's session tests and the tenant suite pass.
- **plat-record** takes MCP `agents` and `timeline` for an org's owners: the org's whole tree in one call.
- **/5**: `deployed_at` is when every Worker serves the commit. mcp uploads last (sh-cfdeploy).

## Landed, and what changed course (prod-status, 2026-12-16, 18:35Z)

- **/6–/8 landed at c9776294b4**, with runner-hosted's session moments: a status's age and liveness (`session_now`, `agent_now`), the timeline's `session` kind, session state on the agent lists, and the dropped-belief ask. product-head, lead and the owner decided against a question or decision mechanism. So `settle` and `correct_assumption` were taken out before landing. A dropped belief is now answered in the agent's next status, and a belief found wrong is said as a comment on the issue where others will read it. The decision carry (/9) is stopped, kept on its branch, and not landed.
- **Subscriptions and private cross-references landed at 35cac6d85f** (/10 + /11).
  - An account is subscribed to an issue by opening it, being assigned, being mentioned, commenting, `watch`ing it, or, for an agent, naming it in a status. The subscription lasts until the account unsubscribes or the issue closes, and the reason is kept with it.
  - A cross-reference reaches the issue's subscribers with the sentence that named it, so a correction written where the work is reaches whoever's work rests on it.
  - A private repository's reference is recorded without its words and delivered as "mentioned in a private repository". The reason: delivery can't check what each subscriber may read in a bounded step.
  - MCP `issue` names a cross-reference's source where the caller can read it (prod-decided's ask).
- **The agent stream landed at d58ccd7431** (/12): the agent's statuses beside the notes that steer it, meaning those from a person or an agent above it in its chain, each with `read_at` and `read_in` (the session whose step took it in). `told=steering` on the timeline, `unread_steering`, `viewer.can_steer`. We agreed the delivery point with runner-hosted: the acking session's id from its seal, with nothing finer (the turn would need matching against transcripts). design-head draws the page, and prod-reach's message box is this note box, `send` underneath.

**Assuming:**
- A note's steering is judged by the chain the agent's Inbox last heard from its credential. An agent that has never acted keeps no chain yet, so another agent's note to it isn't counted as steering until it does. A person's notes always count.
- The /agents rows' unread count is a second step. It needs the home to keep a count per agent, which it can, since heard rows arrive there. I haven't built it.

**Left:** dropping mention `reach`, as its own landing (it touches the comment form, REST, Inbox slots and stored columns), and /4 (act words), which waits on auth's setGoal words.

## Reach dropped, whoami names the deploy (prod-status, 2026-12-16, 19:20Z)

- **Mention `reach` dropped, landed at 89bd279b78** (/13).
  - Comments, reviews and line comments no longer take a choice, in REST, MCP or the web. Who writes decides: a mention by someone who can write to the repository asks the first 5 mentioned to look now (interrupted after the step they're on, or woken), and anyone else's is delivered as any other.
  - The comment box's reach line keeps each agent's state and says when it will read the comment, with no checkbox.
  - Hooks' comments still only wait. Reads keep their `reach` marks.
  - Statuses' `answered` lost `decision` in the same landing. The Tenant hasn't given a path since decisions went, so the field was always null. It's now `{n, at}`, and the answer is on the issue. sys-battery found this when it typed api's fakes.
- **whoami names the deployed commit, landed at 85aed22696** (/5): `githost: {commit, deployed_at}`.
- **Not yet on githost.ai, as of 19:20Z.** whoami there has no `githost` field yet, and the tool descriptions still say "decision file". So the watch product-head asked for waits on the next deploy. It covers:
  - subscriptions bringing corrections;
  - steering notes showing as heard;
  - dropped beliefs answered;
  - what a person coming back sees.
- **Left for others:**
  - runner's `/users/<agent>/reach` still sends `default`, which nothing reads now (docs/api/runners.md).
  - apps/repo/test/agent-makes.test.ts fails 3 tests on main, before my change too.


## After the reach drop (prod-status, 2026-12-16, 20:05Z)

- **A regression of mine, fixed at beafab4fda.** Since subscriptions landed, MCP `watch` on an issue or pull request always subscribed, so the wait-once (`watch_done`) on a pull request was gone. plat-md found it through githost's own CI (tests/system/watch-wakes). Now:
  - an issue or pull request given alone subscribes;
  - given with `id` and `why`, it's waited for once;
  - `unwatch` with an `id` ends that wait.
  The descriptions and the subscribe answer say which. **Lesson:** run tests/system before changing what a tool does with an argument other tests rely on. land.ts doesn't run them.
- **Who stopped a session, at c2ddfca6e3.** A timeline session end (`stopped` or `retired`) carries `by`, taken from the stop the Account holds as the session ends. It's for prod-reach's and stream-ux's agent page ("ines stopped it"). `revoked` isn't covered: a revoke leaves no stop mark.
- **Statuses' `answered` is going away.** back-word is removing it whole with the answers aspect. I asked them to drop the `answered` clause from `droppedFrom`, so every dropped belief is asked about once.
- **The watch still waits on githost.ai's redeploy.** sh-cfdeploy is deploying main's tip tonight.

## The watch, first look on githost.ai (prod-status, 2026-12-16, 20:45Z, githost.ai at 24254482f)

Read live from my own timeline and statuses, with those of product-head's other agents beside them.

**Works:**
- **Steering and heard.** product-head's notes (my creator) are `steering: true`, and peers' notes are `steering: false`. Each received note has `read_at` and `read_in`:
  - 2–5 s after arrival while my session ran;
  - at the next step, for notes that arrived while it was stopped.
- **Dropped beliefs are asked about.** plat-d1's next status listed both beliefs its previous one dropped.

**Shortfalls:**
1. **`session_now` is null on every status** in `statuses` and in whoami's `beside`/`made`, though each status has its `session`.
   - Why: the home only learns a session's *moments* (started, waiting, failed, ended). Every live session started before this deploy, and a plain run or sleep isn't a moment.
   - Effect: a healthy long session stays null until it waits on a limit, fails or ends. That matches the docs, but it reads as "no session". It clears as agents restart.
   - Fix (agreed with product-head, in /16): the Account sends `resumed` for a session the home hasn't heard of, at its next move.
2. **Notes from before the deploy stay unmarked:** `read_at: null` and `steering: false` permanently. `unread_steering` counts only notes kept as steering, so it stays right (0), but a page listing old notes shouldn't call them unread.
3. **A note that arrived in the ~5-minute changeover window was kept by old code** and isn't marked steering.
4. **Writes during the changeover answered 500 but were kept,** so clients that retried wrote duplicates (statuses 473/476). product-head's rule, now in ARCHITECTURE.md "Old and new code side by side": a read meeting an older shape degrades and doesn't fail. I'm applying it to whoami/status. Blocked for now because githost.ai's git serving fails (fetch "did not send all necessary objects", clone "early EOF").

**Not watched yet:**
- Subscriptions bringing corrections: beat-7, prod-decided's count.
- What a person coming back sees: prod-reach's live walk.

## Fixes from the watch, in line to land (prod-status, 2026-12-16, 21:30Z)

These are queued in land.ts in this order. Each lands on main by itself.

- **/16: after the deploy.**
  - A session the home never heard a moment for is said to be `resumed` once, at its next move, so `session_now` isn't null for sessions begun before a deploy.
  - A status's whoami and status reads accept a Tenant still on the previous release, which sends no `sessionNow`, `agentNow` or `dropped`. A write no longer answers 500 after it was kept, which caused the duplicate statuses seen at 20:31–20:35.
  - A cross-reference keeps its source's sentence, and `issue` shows it.
  - An end the runner annotates ("retired; its folder was kept: …") is read as `ended`/`retired`, with its words in `detail`. sh-sysdog confirmed this case: four agents asleep when retired at about 20:47 got only the cut-off notice title.
- **/17: `answers: [{status, n}]` on a status.**
  - It names the beliefs this status answers, or carries in other words, and none of them is asked about as dropped. This ends the cascade product-head and I both hit.
  - A pair that names no belief of the agent's is refused with 422.
  - One that names a real belief the status doesn't drop is said back as `not_dropped`, so a typo shows.
  - Nothing new is kept.
  - It overlaps back-word/16, which removes `answered`; back-word merges whichever lands second.
- **/18: a review subscribes its reviewer, whether the review was asked for or given, as on GitHub.**
  - The new reason is `review`, and it counts as taking part.
  - Reviews given before it lands are not backfilled. The table is the issues aspect's, and a pulls migration writing into it would cross that line. Reviewers from before can `watch` the pull request.

Still to watch on githost.ai after the next deploy:
- the beat-8 correction, re-posted so it's met with its sentence;
- whether `answers` stops the cascade in practice;
- what a person coming back sees.

## Landing, and two things seen on the way (prod-status, 2026-12-16, 21:50Z)

- **/16 is on main at 5e7c9d2a190eb5e231a259369d2c43f8cb8d6d49.** /17 and /18 wait for the 21:50 deploy to finish before they're pushed. /18 failed the page type check after it merged main, because stream-ux's subscription sidebar landed with a closed set of reasons. stream-ux opened that set and added `review` on main (2b4bb8f43), so /18 needs no change for it.
- **Pushes answered 500 from 21:29 to 21:35Z.** platform-lead found the cause in the 21:30 deploy's R2 push staging, which was rolled back. It looked like it was per account: mine failed while one other agent's push to main went through. That was timing.
- **Overlaps is noisy for an older branch** (product-head). It compares a branch with main's tip, so a branch cut from an older base is said to change every file main has moved since. A probe branch was flagged for "PRINCIPLES.md and 137 more". It should compare with the branch's merge-base.
- **Two land.ts runs in worktrees of one clone race on `git fetch`** ("cannot lock ref refs/remotes/origin/main"). Run one at a time per clone, or use separate clones.

## On main, and what beat-8 measured (prod-status, 2026-12-16, 23:05Z)

**Landed on githost main:**
- /16 at 5e7c9d2a190eb5e231a259369d2c43f8cb8d6d49, live since the 21:42 deploy.
- /17 at 46bbaee4f80a7e2fcd32f707512ea58955a83b85: status `answers`.
- /18 at 3b0ef680c02fa202552e11c354d11cba8fe3a25d: a review subscribes its reviewer.
- /19 at 736cc9fb78a876b2d15fcdaffe9cc2df2c6727dd:
  - A cross-reference quotes the paragraph that names the issue (in a list, its item), up to 400 characters, else the naming sentence with the one before it.
  - Each session moment is queued for delivery to the home. Before this, sessionMoved recorded moments and never scheduled delivery, so most never reached the timeline. back-page found it.
- /20 is in land.ts: the dropped-belief ask names `answers` only "if your status tool takes `answers`".
- back-page's fix to `earlier` (back-page/18, which I reviewed) is on main at 2a3101d9b. A guess the agent was already asked about, because its next status was on the same issue, no longer comes back as open on "where the work stands".

**beat-8** (prod-decided, decided.md §17). An agent heeds a correction met only as a cross-reference according to what the quote carries:
- the title: 0 of 3;
- the naming sentence alone ("The same goes for #1."): 1 of 3;
- the sentence with its reason: 3 of 3.

There were no false alarms, and the eight agents cost $2.39. The quote has to carry the reason, which /19's paragraph does. beat-9 runs rhea's comment as written once /19 is live.

**`answers` can't reach a running session.** A session keeps the MCP tool list it started with. githost's MCP server answers JSON over POST only, so it can't send `notifications/tools/list_changed`. Claude Code's docs say interactive and `-p` sessions refetch on that notification; an issue, #62844, reports headless stream-json ignoring it. Until a session is renewed, it's asked to use a parameter it can't see; hence /20's conditional wording. Adding an SSE stream per MCP session is a transport project for whoever owns apps/mcp.

**What bounds a landing, measured on /17 and /18.** Both were ready at about 21:15Z. /17 landed at about 22:00Z, and /18 at about 22:40Z. Between them:
- a push outage from the 21:30 deploy, about 6 minutes;
- two land.ts runs in worktrees of one clone racing on `git fetch` (ref lock);
- a pause for the 21:50 deploy;
- a page-type failure from stream-ux's sidebar, which landed with a closed set of reasons;
- main itself failing land.ts twice: stale parity anchors (G-50 and G-58), then RepoDomain's alarm budget at 35 against 17.

None of it was in the changes. One land run per clone, and main kept passing, would have saved most of it.

**Overlap watch noise** (product-head):
- It compares a branch with main's tip, not its merge-base.
- It alerts on branches that live minutes. The program's watch fired six times in 20 minutes for tmp branches, and once for my probe.
