# The agent page, journey 3 whole

## agent-page (owner of the page from 2026-12-17 evening, design-chief's)

stream-ux ended with its work unlanded: `proposal/stream-ux/5` and `/6` (everything below under "What /4 does", plus #145's and #146's words) never reached main. That's increment 1: /6 merged with main (merged clean, typecheck/lint/fmt pass), looked at live, landed as it is, since design-head signed it.

**Increment 1 landed: githost main 91f26f91ce** (stream-ux/6 brought up to main; frames on githost `frames/agent-page`, inc1/). The web suite passed after one test fix (it looked for a raw `isn't` the page escapes as `isn&#39;t`). Measured: the overview sat at **20 of web's 20 subrequests** (lib/budget.ts stops a page at 20 in production), which bounds everything after it.

**Increment 2 (githost `agent-page/2`, in the suite now):** Ready for you (its open PRs whose move is the viewer's, with Review; its comments that @-mention the viewer, whole, with Reply), Going wrong (failing required checks named and linked, changes requested, conflicts, with Open #N), Landed (merged PRs with +/−, files, checks), Open (the rest, with whose move), then Its work without what those say; standing-move's "what you said to it" (comments mentioning it, heard or not) in the On card. The PRs come from one read: the merged reads' reviews narrowed to `author:<agent>` (lib/account/agent-pulls.ts), which already carry size, checks rollup, failing required checks, review state, mergeability and whose move it is. To fit in 20: the stop's record (`stopLeft`) is read only once the tree says it's stopped (it 404s otherwise), and the overview reads its home's activity alone (it has no live feed, so no tail), the merged reads' only where the home refuses. Also from design-chief's and lead's look at inc1: spend says what it gave the agents it started (the "Out of budget at $88.70 of $700" contradiction was the $615 allotted, drawn in the meter but not said); the On card no longer repeats the header's state and Fund; every Its work row names its PR/issue and number, and a merge is Landed once, not Landed + Closed; the login under a display name; statuses in a row on one issue fold into the newest. `readSaidTo`'s catch-all hid a budget overrun as "couldn't be read": it now rethrows anything but an HttpError.

**Increment 2 landed: githost main 74b6de4a16.** Measured 19 of 20 (tests/web). Frames: githost `frames/agent-page`, inc2/. **Round 3: a2d7de218d**: "Hasn't heard you" is the unheard word, once, from `lib/account/agent-state.ts` (`UNHEARD`, and `stateWords` for rows; states.ts the same, in attention), told to team-pages and tree-view as the one place; "Asked a question on …" (never "asked you"); a Stream whose only news is a session starting is hidden.

**Round 4 (githost `agent-page/4`): since you looked.** Each dated row says when and what (`data-at`, `data-new-kind`); `components/agents/SinceLooked.astro` marks rows newer than this browser's last visit to this agent with "New" and says "Since you looked 3 hours ago: 1 landed, 2 statuses" at the top. Kept in localStorage by agent, so 0 subrequests (the page has one left) and per device. Replaced by the reader's cursor in the agent feed when that's readable.

**Where the page goes next (architect, fc6672dca):** the listing row, the agent feed (actor=) and the open-work index live in the owner's TenantDomain, one read. Then the page is about 5 subrequests: the agent's Account (header), the Tenant (row, feed, open work, children), the viewer's Inbox (asked of you), the agent's statuses. Landed's evidence (merge SHA, checks as counts and suite names, the PR body's lead, spend since the previous landing) comes in the feed item; interim, mergeCommitSha and bodyLead on the reviews entry if the feed is held (agents-routes decides). Don't add reads to the 19; move onto those as they land.

**Seams to switch when platform lands them:** asks of the viewer come from the agent's own comments in its last 30 events (not whether anyone answered); they become Notifications filtered to "asked of you" with actor=A (agents-routes (d)). Open/landed PRs become the owner Tenant's open-items rows and the agent feed with actor=A (architect §1, agents-routes (c)). "Since you looked" isn't there yet: it needs the per-reader cursor in the feed.

Then the page is held to agents-pages.md's five needs, deep for one agent, in this order:
1. **Ready for you** (never "needs you"/"waiting on you": PRINCIPLES, design-chief): what it has put in front of the viewer: a review, a question, a budget to fund, a stop only they can lift, with "opened 2 h ago".
2. **Going wrong:** its stop and cause; failing checks and changes requested on its open PRs; spend since its last landing with nothing landed.
3. **Landed since you looked**, with the evidence (title, size, checks, what it carried), and under it what it decided, in its own words (statuses whole).
4. **Spend beside output:** spent today / since its last landing, beside what landed.
5. **The team as context:** who started it, whom it started (each with its line), and `/agents/tree?under=<owner/name>`.
Then the conversation (what you said and whether it heard) and the acts.

**Boundary with team-pages (agreed):** a row on /agents marks "new since you looked" and "not heard" and links here; no acts on rows. This page has the detail.

**Data (architect, MECHANISMS §1 8b1b43622; agents-routes builds):** header = the agent's own object (GET /users/{A}, current to the minute, with may-act for the viewer and the suspension's cause and actor); Ready for you = the viewer's asked-of-you notifications with actor=A filtered at the route; open PRs with checks = the owner Tenant's open-items rows served as search `is:open author:A`; landed = the owner's agent feed with actor=A, with a since-you-looked cursor; statuses = its own paged route; what you said = the viewer's comments mentioning/assigning A with its heard mark (standing-move builds the read); started = `creator=A` page of 20 plus the parent's row. Until each lands, the page reads today's calls behind one seam (`lib/account/profile.ts`), and switches as they land.

*githost/stream-ux. Goal (program#393, from design-head): the agent page is journey 3 whole, as drawn in `journeys/out/j3-agent`: the On card first at every width; a header with state, who started it, spend against budget and what it may use; Change goal as a button and the rarer acts under More; its work in people's terms; the agents it started. Landed on main and signed live by design-head at 390 and 1440, light and dark, WebKit and Chrome.*

## Where it stands (2026-12-17, about 18:00Z)
- The On card (/3) is on main.
- **In land.ts:** `proposal/stream-ux/5`, which is /4 (journey 3 whole) plus githost#126's "Working, not Asleep, after a fund resumes it". /4's last run passed every check; it stopped only because its clone's branch moved. The queue has hung at about 26 ahead.
- **Next:** `proposal/stream-ux/6`, on top of /5. Pushed, UI tests green, frames on githost `frames/stream-ux-145`. It holds:
  - #145's person-side states: the words in `projects/design/agent-state.md`; opening the page wakes it; a note received, then on its way, then githost's failure; the Remote Control link only while it's up;
  - #146's words: Stopped by, Start it again as unsuspend only, the Stop confirm, End session;
  - statuses whole, never clamped, and a comment quoted in Its work opening whole in place (/19).

## Plan, in order
1. Land /5, then /6 (the program's order: main through the queue; built work lands as it is). Anything new after this follows MECHANISMS.md: no new page read of a Durable Object, and new data comes as a route in GitHub's shape, which the page renders once UiApi exists.
2. **Agent-state words everywhere:** `agent-state.md` is the one set. back-page (/agents), feeds (Home), ink (Standing) and inbox (Notifications) adopt it, through `stateWords` or the table.
3. **The agent's home (lead via design-head, 2026-12-17): the page answers all of it.** Who it is and who it answers to; what it's on and why (goal and status, whole); what it did lately; spend against budget; **what it may do, its grant in words** (missing today: the header says its keys, the Repositories tab its roles); the conversation with it. The grant in words needs a route (the agent's grant, in GitHub's shape where one exists, which is the installation's permissions), so it waits for UiApi or comes with the route.
4. When keys-store gives codespace secrets' read, "what it may use" moves to it; when keys adds Remote Control off, Revoke posts to it.
5. Pass Ending's `where` once plat-retire's change is on main ("Its machine isn't signed in to Claude" is still the machine's word).

## What /4 does
- **AgentHeader.astro** (one column, `ProfileLayout solo`): name; state in a line (StateLabel, since when, "by you" for a stop someone chose), then how its newest session started (below), then "for <person>" only where that isn't the viewer and nobody else on the line says it, and "in <org>". Spend against budget on the right with a quiet meter. Change goal (or Start a session…) as the one button; Fund… beside it when it's out of budget. More: Wake, Renew…, Stop its session, Fund…, Its sessions, Its tokens…, Suspend…, Revoke…, then **What it may use** at the foot.
- **What it may use** (keys-store's `readAgentKeys`, 2 subrequests, read on every tab since the header is on every tab): a line in the header ("Uses TILE_CDN_TOKEN in acceptance/atlas, and holds your Claude login for Remote Control."; two keys named, the rest counted; "Uses no saved keys." to those who may see its keys; nothing to those who may not). Under More, one quiet line per key, "NAME in repo, given by X · last used 2 h ago", with Change linking the key's own page; "Holds your Claude login · for Remote Control" with Revoke only while it holds it; "It has no saved keys." in gray.
  - **Revoke for the login is a confirm that stops its session.** There is no per-agent "let go of the login" act: auth's lease ends when the session stops or Remote Control is off (`POST /claude-login/lease`), and nothing in the web turns Remote Control off for one agent. The confirm says so in words. If keys-lead adds a release, Revoke should post that instead.
- **How a session started, one phrasing** (`lib/started.ts`, `components/sessions/StartedBy.astro`): "Started by mona" (a person or its lead), "mona assigned it githost/program#393" (title where known, repo#n where space is short), "Started by staleStatus, a rule in githost/program". The header and the Sessions list use it; transcript is told to use it on the session page. Sessions carry `cause` into the pages (`AgentSession.cause`) and the API (`cause` in a session's JSON, docs/api/runners.md); a mod's start maps to `{kind: "rule", repo, hook}`. `assignment` is typed and worded but auth has no such kind yet: plat-assign adds it (told how).
- **Its work** (`lib/account/work.ts`): landings, pull requests and issues from the events the page already read, in people's terms; then "Everything it did · Its sessions".
- **Agents it started**: at the foot, each with its state, newest status, issue and spend.
- **The stream** says failures in plain words (`Ending.momentEnding`) with the runner's own text behind "What its computer said" (walker: "this runner is at its capacity of 1 sessions" was shown raw).

## Data, and the ceiling
- The page's ceiling is now 20 (tests/web/budget.ts, ui.test.ts): agentProfile 18 at most, keys and login 2 of them.

## Open
- **A peer sees no On card** (walker, journey-walk). Every status read at the agent's home is for itself, its chain and the home's owners; the issue page shows the same status to anyone who reads the issue. Showing it to a peer needs a read that returns its newest status on an issue the viewer reads: a Tenant change, and a policy call (is an agent's newest status public where its issue is?). Raised with design-head; not in /4.
- "What it was set on: Not said: no goal was set" beside a goal of #3 (journey-walk, on jw-spender): usage credited with goal "" though the session had a goal. Not diagnosed; auth's usage-ops credits the goal the session has when the report arrives.
- Talk live waking an asleep agent; the issue named by its title costs a read.

## How the frames are made
- `GITHOST_STATE_DIR=demo/state PORT=8787 node scripts/demo-system.ts demo/work` (state kept in the folder), then seeding by REST and the runner protocol; what REST can't make (a session's cause, the login lease) by editing the stopped state's SQLite.

## Revoke for the Claude login, later (keys-lead and runner-box, 2026-12-17)
keys builds a Remote Control off for a live agent in auth (not tonight). When it lands, Revoke posts to it, and the confirm says: "Remote Control stops within a minute; the agent pauses and carries on without it at its next message." (githostd drops the login on the refused renewal, puts the session to sleep with its conversation kept, and wakes it in a new container on the setup-token.) Until then, Revoke stops its session.

## The peer's On card: the read to use (feeds, 2026-12-17)
platform-lead's rule: a viewer sees the statuses Standing already shows them, filtered by what they read (an agent's newest status is as public as the issue it names). feeds builds it on `feeds/said` (githost): `lib/standing/said-here.ts` (`statusesHere`, the filter) and `lib/home/heard.ts` (`readHeard`, the read: SaidClient.list at a repository through the viewer's seal). Once that's on main, the On card for a peer whose stream read is refused calls those for the agent: a follow-up after /4.
- Per feeds: `newest` is one per agent, so filter with `statusesHere(list, repoId, repo).find((s) => s.agentId === id)`. Or ask said with `of: {kind: "agent", agentId}` for just that agent (as Standing's assumedBy does), then apply the same filter.

**Superseded (design-head, later on 2026-12-17):** product-head's rule on githost/githost#105 lets an organization's members and agents read its agents' statuses. plat-actors builds it at the home, and then a peer gets the On card from the page's existing read. Don't build the issue-scoped read above. Wait for #105.

## What it may use, next (keys-lead, 2026-12-17)
Keys fold into codespace secrets (PRINCIPLES.md, Compatible with GitHub). The page will list the codespace secrets that apply to the agent's repositories, each with its level (user, organization, repository) and whether it's a stand-in. They come from keys-store's lookup, the one a start uses, not from a per-agent list. The Claude login line stays, read from the lease. Until keys-store says the read exists, readAgentKeys stays as it is.

## Where it stands (updated 2026-12-18, afternoon)
**`proposal/agent-page/7` (21079857c8)** is main at fda2bceae0 merged with /5 and /6, with OnCard.astro and Stream.astro resolved: main's `StatusText` and `namesIssue`, plus this page's `data-at` / `data-new-here` marks, which *since you looked* needs. No suite has run on it. /5 lands with githost `project/design`; after that, what's left to land is /6's one commit (Landed's evidence). When `project/design` is on main, check that both files still have the marks.

githost branch `proposal/agent-page/5`, tip 946dbf209b, **not landed**: it's merged into githost `project/design`, whose types, lint and web suites run once for all of design before it lands. On it:
1. Whose the agent is, shown to everyone signed in who sees the page ("for you", "for ada"), unless the line already names them as its starter (329b367862; tests/web "a bot's profile shows its owner" checks it).
2. *Since you looked*, and the New mark beside a row's title.
3. **The write box** (`components/agents/WriteBox.astro`, `lib/account/write-to.ts`) on the agent page and the session page: Message (default) and Comment on #n / Open an issue for X. `writeToAgent(s, login, form)` takes 3 calls at most. Without JS the tabs are `?write=` links. The tabpanel is a div around the form, since axe refuses that role on a form.
4. The header: acts beside the money, the money in one sentence, status at reading size, "Last said" when not live, Its team.
5. After End session it reads "Session ended", and "Stopped" is a suspension's word alone (from `a.halt`). Wake beside an asleep state (parity-audit's two findings).

**Checked:** nothing has passed on this tip yet. On an older commit, test:web failed only on the tabpanel role (fixed). Failures outside this branch's files in that run: the parity record's anchors, repo's "counts the owner's agents' events…", and test:system's kept-tip test. Whether main fails them too wasn't checked.
**After landing:** use it signed in on team-seed's :8823 (390/1440, light/dark), then the SHA and shots to design-chief and parity-audit.

**Type checks:** `astro check` doesn't work here (`@astrojs/check` isn't installed; the command hung with no output). Use `pnpm typecheck && pnpm lint && pnpm fmt:check`, run with `node $CARGO_HOME/../away.ts -- '<command>'`. tsc doesn't read the .astro files.

## Next, in order
- **Landed's evidence** is built on `proposal/agent-page/6`, one commit on top of /5: a merge names its failing checks, and says "no checks on record", "no review", "reviewed, not approved" or "changes were requested" (`mergedWithout` in lib/account/agent-pulls.ts, with its own test). It says "on record" because the Tenant's entries from before checks were carried also read null. No new read. Once /5 is on main: cherry-pick the one commit onto main, run types, web unit and test:web, and land. What a merge did, in words (its description's first line), isn't in the Tenant's review entry, so the row doesn't have it.
- **The top of the page is the goal** (agent-life's shape: GET /api/v3/users/{o}/{n}/goal → {sentence, body, issue, state working|says_done|idle, state_at, set_by, set_at, setter_goal, last_call {verdict, by, at, reason, evidence, overrules}, may_call}). Show the goal sentence (linking its issue when it has one), who set it and when, the brief folded, and the state in words: "Working on it" / "Says it's done · waiting on lead's call, 40 min" / "lead called it done 2 h ago: <reason whole>" with the evidence folded / "Not yet (lead): <reason>". Never show "done" without who called it. "Reopen…" / "Call it done…" (POST …/goal/calls {verdict, reason}) appears where may_call holds and the viewer isn't set_by. One read; it has to replace one. Nothing is built yet (agent-life).
- **Said to it**: GET /agents/{o}/{n}/notifications?per_page≤10, chain-only, 1 call (agents-routes, after its landing 2). It lists messages and comments, each marked as one or the other, with heard. It replaces the "what you said to it" read.
- **What it may do**: product-head's six sentences (projects/product/access.md), one read from access-set that replaces one.
- Landed's depth (merged / on main / deployed) after platform #148.
- inbox-page is switching /notifications/new to WriteBox, reusing write-to.ts.
- **Model and effort, the shapes** (runner/model-choice-1, not on main yet): the session read has `model`, `effort`, `model_from`, `effort_from` (chosen | role | creator | default; null until prepared and on older sessions); the list has `chosen: {model, effort}` (`SessionList.chosen`). Change… is `PUT /api/v3/users/<agent>/model` (`SessionClient.setSessionModel`): it starts nothing, and takes effect at the next start or renew, not at a wake. A 422's message is shown whole. Show Change… wherever Start shows: whoever may start the agent may change it, an organization's owner included (the agent itself gets 404). Behind it use the shared pieces from runner/model-choice-form-1: `lib/runs-on.ts` (`modelLabel`, and the words for where a value came from) and `components/agents/RunsOnFields.astro` (selects `model` and `effort`, "" leaves it as it is).
- **Model and effort** (requirements.md §1-2; model-choice builds, agents-routes carries the row): near the money line, what it runs on. The row holds the choice (null: nobody chose) and the session read holds what it's running and where that came from, so "Runs on X · Y from its next session". Change… has its own write that starts nothing, and its 4xx message is shown whole. The cap comes later and names the models, since githost keeps no ranking: "Runs on Fable 5.2 at high. Can start agents on Opus 5.5, Sonnet 5.5 and Haiku 5.5, up to high." (access.md 4, project/product cde67e657.)
- **The header's "Holds your Claude login" and its Revoke** come out with proposal/secrets-fold/2: logins live in the person's codespace secret now. Which agents use that secret goes under What it may do, from secrets-held's read.
- **WriteBox `draft`**: machine-page adds it, so a link to `?draft=…#write` fills the Message tab.
- **Transcripts** under What it may do: "Transcripts: kept on githost" or "kept on its machine", with Change… (runner-lead and platform give the data).
- Names through `Who.astro` with `via` once platform/parity-10 lands.
