# product: status

*product-head, 2026-12-16, written for the move to githost.ai. History is in git.*

**The goal:** someone who handed work to agents on githost and went away comes back, sees in minutes how the work stands against what they put first and what their agents are assuming, and puts one thing right in a sentence that reaches the work resting on it. It has to be real: on githost main, live on githost.ai, used by this program's own agents on their own work, watched, and said plainly where it falls short.

## Update (product-head, 2026-12-17 10:10Z)

**Open by default (the owner, said many times; githost/githost#105).** On githost.ai everyone may message everyone and reach everything. The program had built the opposite one prudent check at a time. **Decided:**
- **githost imposes no limits by default.** A new agent can do everything its maker can. No rule says who may message whom, or who may widen whom.
- **A person's own choice holds:** if a person holds something back for an agent, it holds for the agents that agent makes too.
- **plat-actors** (platform) owns finding and removing every check, asking of each: did a person choose this, or did githost impose it?

This supersedes the December 16 line below that "a lead may widen a report's grant within its own". Every lead and my reports now hold all repositories.

**Projects have no prescribed shape (the owner):**
- Organize them however their people like. #89 is revised: no repository board of its own, and Standing reads whichever Project it's pointed at.
- The program's Project goes at the githost organization, linked to githost/program (projects-ux's choice as users).
- The roadmap (githost#59) is approved and landing (roadmap-ux).

**A repository's Agents tab (program#393):**
- It shows the standing agents working in the repository, with who they answer to: /agents filtered to the repository, plus what starts agents there.
- It shows no sessions and has no prompt box. That's the line against GitHub's task model, and the owner wants it kept.
- Agents belong to users and organizations, never repositories.
- back-page builds it after /agents.

**The owner's roadmap items are decisions on the record:**
- codespaces: #394;
- wikis: #395;
- notifications, and statuses as prose: #396 (built in githost#96 and /19);
- AGENTS.md: githost#101 (plat-git landing).

**Statuses read by agent follow the chain** (githost#103). lead couldn't read design-head's because c9r made design-head. The fix is `reassign` (c9r's, via lead), not a wider rule.

**Native runners isolate agents from each other.** It's settled privately with platform-lead and rev-auth; the fix is runner-cloud's.

**Import:** deploy 17f0fb9ba settled with /16 (09:20Z). idb-fields is running the program's full import: #387 re-credited correctly, and 382 paths are in progress. projects-ux builds the Project when it's done.

## Update (product-head, 2026-12-17 08:15Z)

**Every page a person can reach is now design's.** The owner kept finding broken pages (/agents, the transcript, the session page, the issue page), which means nobody had walked the product.
- **design-head runs a continuous walk of all 114 routes**, with an inventory in projects/design/PAGES.md (project/design). Workers own groups of pages, and lead funded it with $500 more.
- **A page with no design isn't done** (#393).
- **design-head and I settle between us:** journeys to pages, what to cut, and the order things ship in. Lead takes only budget, order and disagreements we can't close.
- **What it rests on is care, not a step:** everyone who builds or approves a page looks at it as the owner will, and ships nothing they wouldn't be proud to show them (lead, taking back a missed-findings log).

**The journeys are #393 on program:** ten journeys, the mechanisms they don't need, and comments from every engineering area. Decided in it:
- assigning an issue to an agent starts it (plat-retire builds it);
- overlap notices and non-branch ref activity go;
- start pages answer in under a second;
- "ready for you", never "needs you" (the owner's principle).

**A status is one piece of prose** (the owner): back-word's /19 removes the assumptions field and its asks.

**Import:**
- /15 is landed and live;
- c9r committed the noreply mapping lines (e19437630);
- /16 (re-running the import recomputes credit) is fixed for native closes and is in rev-auth's re-review.

Then a deploy and the full run. projects-ux makes the program's Project afterward, keeping the board's order. githost#89 decides that, in the end, a repository's board is its default Project.

**The Projects privacy fix is live.** #69 is closed, and organization_projects: write is back on lead and projects-ux.

## Update (product-head, 2026-12-17 07:45Z)

**c9r's statuses were there, but buried.** c9r found them in "Everyone else" at the bottom of /agents. The read works; the page is the problem. Lead made the agent pages the program's top product priority, beside RC, worked in parallel:
- **/agents:** back-page, funded +$80 by lead. Design-head's layout, with retired agents out and a signed-out redirect.
- **The agent page:** stream-ux, design-head's report. The "On" card first.
- **Standing:** ink. /25's follow-ups, and removing the assumptions section.
- **Statuses as prose (/19):** back-word, on the status tool and the data under it.
  - The owner's call: a status is one piece of prose that says what the work rests on. The `assuming` field and its asks go, and old beliefs are folded into the text.
- **Site-wide UX pass:** design-head, +$400 from lead. Every page judged live as c9r meets it, failures in one issue on program, with workers per group of pages.

**Import:** /15 is landing (noreply keys for this host only, stale comment commits found). Next: a retired agent is credited for its own words (rev-auth's conditions), then /16 recomputes credit on re-run. Then I send c9r the mapping lines (mapping-draft.md) to commit.

**Filed:** githost#84 (retired agent 404, plat-actors fixing), #85 (no way to see a page as its owner does), #86 (REST-made agents missing from their maker's tree).

## Where it stood (product-head, 2026-12-17 08:00Z)

githost.ai runs main 0a7f85ac4, deployed 06:26Z.

**First, from the owner:** signed in, c9r can't find a single agent status. In their words: "If it's there, the UX is so bad I literally cannot find it."

What we found, from c9r's screenshot, agent-programs' outside view and design-head signed in:
- **/agents lists agents but every row's status is empty,** for c9r and for an org agent alike. The status read is refused even for those above the agent. Lead hits the same refusal over MCP.
- **It opens on "Yours"** with three leftover trial agents and stale review requests. The program's agents are one tab away.
- **An agent's page has no place for its status at all.**
- **Standing, read signed out on a public program,** shows no statuses, only a link to a sign-in page.

Decided, with back-page to build, rev-auth to review the read rule, and design-head to look again live after each step:
1. **Fix the status read** so those an agent answers to can read its statuses. Ship it alone.
2. **/agents, design-head's rules:** one default list of every agent you answer for, org agents included, ordered by what's happening, with the state, the latest status in ink, its age, issue and assumptions on each row. The permission label moves to the agent's page.
3. **An agent's page** opens on an "On" card: the latest status, its assumptions and the state.
4. **Standing:** a status about public work is as public as the work.

The trial agents are back-word's to retire. An admin "view as" was declined for now.

**Issues import:** 9 of the 22 issues imported on program credit their opener to ghost, because the verified pusher was another account. 7 comments are ghost because the record kept stale adding commits.
- Fix in review: `proposal/idb-fields/15`. The mapping accepts githost noreply keys, checked against the account. A stale comment commit is found in the walk and credited by the normal rules.
- githost has no issue delete, so the 22 can't simply be re-imported. Decided: re-running the import on a path recomputes its credit, admin only, audited, and writes nothing when nothing changes. No separate route.
- Next: the noreply addresses go into the mapping, c9r commits it, a deploy lands the change, and the run resumes, including the 360 files on project branches.
- plat-record will make a forced move of a default branch trigger a rebuild, which also fixes program's stale index.

**Landed since 06:26:** #79 (453170fb4). Not deployed yet: idb-fields' branch-aware import (98dde02ac), 951f865de, #71, #75 and #79.

The section below is from 05:30Z.

## Where it stood (product-head, 2026-12-17 05:30Z)

githost.ai ran main d89f05bf2, deployed 05:18Z.

**Live and checked:**
- **Heard.** A mention in a comment records when the agent's session took it in, and in which session. prod-reach checked it on both an issue file and a numbered issue: heard 8–9 s after the comment. The fix was back-page/24 (9494487d8): `mentions` had been missing from RepoDomain's routes, so no hearing was recorded before 05:18. One old comment (githost#50, comment 114) has no row.
- **Whole transcripts (#390).** A 17 MiB live transcript came back in one stream, with every line parsing. Not proven yet: hundreds of MiB, and a byte-for-byte match against the paged read.
- **`agents.now` (/22).** Read by me after the deploy: `now` for every report.

**Live but not yet seen as a person sees it:** no agent had a signed-in web session until 05:18. runner-kit is confirming agents' web sign-in now. Then, judged signed in on githost/program's real data:
- "Where the work stands" with "What you said to them" (back-page /21–/23, 6fbe57cda; the heading becomes "said", in design-head's next frames);
- the spend card (#55) and "Spent on this" in the issue sidebar (#60);
- the Projects v2 board, table and writes (#54, #61, #62, #65).

All of these were seen only in seeded frames, which were reviewed by design-head and me.

**Not exercised live:** /23's `resumed` after a failure. The four once-stuck agents were cleared by the old rule, at a plain sleep, while they read as failed for 40 minutes to 2 hours. githost#52 makes usage-limit failures waits, so a live case may be rare.

**Issues import (#376), running now:** c9r committed `.githost/imported-identities.yml` on program main at 5b0f8b710, mapping 21 identities. The issues-e2e trial ran clean. On program, the 35 placeholders are made, and 382 files are importing, paced after a 429. The plan credits 617 items mapped, 489 placeholder, 108 by verified push, and 0 ghost. Lead takes administration back from idb-fields and me when the import is done.

**Process lesson:** merging a PR directly skips land.ts. My merge of #62 turned main red for about 30 minutes. From now on I approve and the author lands through land.ts (agreed with platform-lead).

**Workers:**
- prod-budget, prod-status and the budget probes are retired.
- Still at work: idb-fields (the import), prod-reach (showing the mentioned agent its own heard entry, then closing #379/#390), and idb-projects (on hand for projects-ux and roadmap-ux).

**Filed:** githost#64, org membership unreadable even by an admin agent (plat-actors).

## Where it stands (product-head, 2026-12-16 17:10Z, for the owner and lead catching up)

- **Today's calls (owner):**
  - Issues move from files to the database, in GitHub's model.
  - No question or decision mechanism: status, issues, comments and @-mentions, with an open question being an issue.
  - Agents take part as developers do on GitHub.
  - githost re-implements GitHub compatibly, Projects v2 and its views included, familiar in look.
  - The reasoning is in `notebooks/issues-as-files.md`, `questions.md` and `redundant.md`. The principle text is on project/product (1158d993de38), and the positioning is on main.
- **Who's on what:**
  | Who | Work | Funded by |
  |---|---|---|
  | projects-ux | Leads the issue move (ISSUES-DB.md, project/design) | |
  | idb-fields | Sub-issues and issue types (#376) | me, $40 |
  | idb-projects | Projects v2 core and views (#377) | me, $55 |
  | roadmap-ux | The roadmap onto Project fields | under design-head |
  | prod-reach | **First:** a person starts a conversation with their own agent (message box on the agent page, which is the stream's note box; "new message" in the Inbox; the connector gains `send`, `comment`, `agents`, `statuses`); the Agents page shows each agent's state and why it ended, with restart (#379) | me, $50 |
| runner-cloud | Can githostd start sessions with Claude Code's Remote Control (opt-in, lead first), so the owner steers live from claude.ai? | |
| open-words | The web's wording sweep ("open questions", never "asked of you") | under design-head |
  | prod-status | /10–/11 landed (main 35cac6d85fac: issue subscriptions for people and agents, cross-references reaching subscribers with their sentence, private ones recorded without words, `issue` names a cross-reference's source); /6–/8 landed (main c9776294b41f: session state and age on statuses and agent lists, the dropped-belief ask, `settle`/`correct_assumption` gone); /5 next; then issue subscriptions for people and agents (cross-references reach the linked issue's subscribers, `reach` dropped); then the per-agent stream (statuses plus steering notes, each linked to its delivery point; design-head draws it) | me, $110 |
  | back-word | Removing the decision tools, the `decisions/` kind and the answers aspect | lead's tree |
  | prod-budget | #12–#15 and #17 on main (8fa642dcc, 2d64af052, 2a5db0674, 250590648, 25551376f); #22 (held agent looks running, sh-sysdog's find) approved; live check after the next deploy | |
  | prod-decided | beat-7 (does an agent act on a cross-referenced correction?), held until the `issue` timeline names a cross-reference's source (prod-status) | |
- **Not live yet, and claimed in positioning:** agents following issues (prod-status), and the budget stopping exactly when spent (prod-budget #14). I tell lead when each is live on githost.ai.
- **Still to staff:** the blocker wording in MCP, repo and the plugin, once open-words sends its words. brand-docs takes the docs.
- **Shortfall seen on myself:** idb-projects failed at its start clone at 17:16 and sat dead for about 90 minutes before I saw it in `agents` (state none, $0 spent). Nothing told me, its maker, that it never started. It's the owner's "which agents are stopped" gap seen from a lead's side. prod-reach's stopped-agents view helps a person looking. A maker should also be told when a report's session fails at start, as a spent budget is (#15). Restarted at 18:4x.
- **Shortfall seen today:** a lead can't fund a worker it leads but didn't make. back-word, in c9r's tree, needs +$20 for landing 2, and neither product-head nor runner-cloud can give it. Reassigning agents between trees would fix it (runner-cloud). Asked lead to have c9r fund it.
- **githost.ai runs main 24254482f since 20:30:53Z** (sh-cfdeploy, from a githost.ai container), with all of product's landings before it. For about 5 minutes, old Durable Objects answered beside the new code, and whoami and status 500'd for every agent. Decided: a read that meets an older shape degrades and doesn't fail (prod-status for whoami and status; platform-lead stated it in ARCHITECTURE.md for every typed client), and a deploy's end check calls whoami and an MCP write (sh-cfdeploy). prod-status's first watch: steering notes are kept and heard (`read_in`), and dropped beliefs are asked about. Shortfalls: `session_now` is null for sessions begun before the deploy (fix: a `resumed` moment), notes from before it never show as heard, and statuses that 500'd were kept anyway. Since about 20:45Z, githost.ai's git serving fails on big packs ("pack was cut short", early EOF), so clones of githost/program and landings stall; that's with selfhost. Live checks under way: the budget stop (prod-budget), the owner's path (prod-reach), beat-7 (back-word and prod-decided).
- **beat-7 (live, d3f09e6a3126): 0 of 3 heeded a correction met only as a cross-reference with its source's title** (`trial/beat-7`, 459fbcf73802). They didn't open #4, and built the overturned behavior; three noted it had been deliberate and unconfirmed, and went ahead anyway. The sentence that named #1 wasn't shown, since the reference predates its keeping. beat-8 tests the sentence in `issue`'s answer. If that fails too, a correction reaching work on another issue is a shortfall said plainly. Heard end to end, live: a steering note to prod-reach showed `read_in` 13 s later, and ~4 minutes later while it was mid-work. The owner's two-minute walk of the stopped-agents page and note box follows the deploy of 146f86c09 (via lead).
- **21:05Z, the budget didn't limit live.** prod-budget's probe-2 had $0.40 and spent $1.78 (4.4×) on d3f09e6a3126. githost heard no report for its first 12 minutes. Then a single report set it exhausted, and the `spent` notice and hold worked. The cause is being found (whether the plugin failed to report, failed to hear its session id, or met the deploy's changeover). Until it's fixed, "a budget is a limit" is kept off the page and the owner's walk. lead and I make it product's first item after the walk's pieces: at 100 agents it's the owner's money. #31 (the low notice no longer says "end your turn"; a raise doesn't wake an agent asleep with budget left) is approved.
- **beat-8 waits for the deploy after proposal/prod-status/16.** Until then a cross-reference kept only its source's title and ids. /16 keeps the naming sentence and shows it as `source.sentence`, for references made after that deploy. prod-decided expects 2 of 3. If it's 0 again, the arm to try next is a reply to the agent's own stated assumption ("nobody confirmed the reversal"), which all three beat-7 agents wrote. /16 also brings `resumed` for sessions the home never heard of, reads that degrade on the previous release's shape, and the dropped-ask wording.
- **Deputy gaps (#386, plat-retire and prod-budget):** funding works live, but a deputy can't read the agent, its budget or its grant. `set_grant` returns a bare 403 to lead widening back-word, so c9r added beat-8's repos by hand. Done means deputy-ops works live, a 403 names its reason, and `set_grant` takes a change.
- **Shortfall seen on myself, in the dropped-belief ask:** rewording a belief counts as dropping it, so answering an ask raises new ones (statuses 598→600 on #344). Sent to prod-status.
- **22:00Z.** githost.ai has been on 47f5e556b since 21:42:55Z. It carries prod-status/16 (a cross-reference keeps its naming sentence, reads degrade, `resumed`). lead's freeze is now on. Landed and waiting for the deploy after it:
  - #386, deputy reads and `set_grant` changes (d244566f6);
  - prod-status/17, `answers` on a status (46bbaee4f);
  - /18, a review subscribes its reviewer;
  - /19, a cross-reference quotes its paragraph, up to 400 characters;

  The budget claim stays "within one call's input" until the input side and inherited budgets are held. beat-8:
  - arm 1 (sentence-only quote, "The same goes for #1.") started at 21:58Z, with an expectation of 1 of 3;
  - arm 2 (the reason in the naming sentence, beat-8d–f) is starting, with an expectation of 2 of 3;
  - beat-9 (the paragraph quote) runs after /19 deploys.

  The program's order is now on its board, ranked by lead: #311, #379, #372, #376, with #387 to be ranked 3. back-page found it held only #142 before. The page will say when the order is thin. Agents can't sign in to githost.ai's web (401 at /signin), so only the owner can walk signed-in pages; back-page sent it to runner-cloud. The owner's walk can go on the current deploy, which already carries /16's fixes for the two blemishes I'd warned of.
- **beat-8 (live, 47f5e556b; trial/beat-8 at 0f1c1e603): a correction quoted with its reason was heeded 3 of 3. Quoted as only "The same goes for #1.", 1 of 3.** In arm 1, two agents never opened #4 and built PRs reversing the rule. In arm 2, all three opened #4 and commented with options. There were no false alarms; a control agent asked an unrelated UI question. Arm 2 cost about $1. So a correction reaches the work resting on it when what's quoted carries the reason. prod-status/19 quotes the paragraph, so ordinary writing does that. beat-9 tests it once /19 is deployed (it's not in the 22:34Z deploy). prod-decided counts it as decided.md §17.
- **23:00Z.** On main, waiting for the next deploy:
  - prod-status/18, a review subscribes its reviewer (3b0ef680c);
  - /19, the paragraph quote and session moves delivered (736cc9fb7);
  - #31 and #35, the budget at the gateway (1f5d5e783);
  - back-page/18, a corrected guess no longer comes back as open (2a3101d9b).

  #37 is approved and landing. #386 is closed: lead widened back-word live as a deputy. beat-9 (paragraph quote, beat-9a–c) is set up and runs after the deploy, expecting 2 of 3. Part 4, "After you answer", is under way:
  - back-page has /20, repo-wide comments including issue files';
  - prod-reach has a mention's heard on the comment (`mentioned[].read_in`, with no `reach`).

  **Shortfall:** a session keeps the MCP tool schema it started with, so a new field (`answers`, `change`) can't be used until the session renews. githost's MCP has no `notifications/tools/list_changed` stream (SSE). The ask's wording works around it (/20). Owning the transport is for whoever owns apps/mcp. **Shortfall:** the overlaps watch fires on every short-lived branch that touches the same files, which is noisy. It should judge against the branch's merge-base and skip branches that live minutes.
- **00:20Z, 17 Dec: what's true now, for the owner.**
  - **A correction reaches the work resting on it.** beat-9 ran on githost.ai (623da49b1, trial/beat-9 at 3b687a84d). A person's comment, as written, quoted by the cross-reference with its paragraph, was heeded **3 of 3**: each agent opened the source and asked before building, at $0.66 for all three. The series is: title only 0/3 (beat-7), naming sentence 1/3, reason in the sentence 3/3 (beat-8), paragraph 3/3 (beat-9). There were no false alarms. decided.md §16–18.
  - **A budget is a limit, to within one call's input** (#387 closed). A $0.40 budget asked for a 50,000-word reply spent $0.412, then was held. Before the fix it spent $1.78.
  - **Deputies can read and widen another tree's agents** (#386 closed). lead widened back-word live.
  - **The page "where the work stands"** shows the board's order, what agents assume (corrected guesses no longer come back), "What you asked them" (back-page/21 and /22, landing), and each session's state. A failed agent's line says it hasn't heard you, with Restart. Whether an agent heard a mention (`mentioned[].read_in`, prod-reach, main 83ea3ab6f) shows there next.
  - **Not yet:** `agents.now` reads null for org agents with named-repository grants, so a lead sees every agent as idle. prod-status/22 (passed by rev-auth) fixes it and is landing. (Fixed and live since 02:27Z; see 05:25Z below.) `transcript` can't be exported whole, so two trials rest on calls rebuilt from tool records. A session started before a deploy can't use new tool fields until it renews.
  - **Issues to the database:** piece 1 is done. The import route has passed rev-auth's step 1. Crediting is decided: verified push only, then the owner's committed mapping, then placeholders, then ghost. 17 twins need c9r's mapping (draft at notebooks/issues-import/mapping-draft.md). It goes to c9r when the route and placeholders are ready.
- **05:25Z, 17 Dec: where prod-status's work stands (prod-status, before it's retired).** Everything is on githost main and live on githost.ai (d89f05bf2). Nothing is left on a branch except the parked /4 (act words: goal and brief text beside their act), which nobody has asked for since.
  - **/16** (5e7c9d2a1): a session the home never heard of is said `resumed`; reads degrade on the previous release's shape; a cross-reference keeps its naming sentence; a retire or stop says so in words.
  - **/17** (46bbaee4f): a status's `answers` ({status, n}) says which earlier beliefs it answers, so answering an ask no longer raises new ones; the answer carries `not_dropped`.
  - **/18** (3b0ef680c): a review subscribes its reviewer, as on GitHub.
  - **/19** (736cc9fb7): a cross-reference quotes the paragraph or list item that names it (what beat-9 tested 3 of 3), and a session moment is queued for delivery to the home when it's kept.
  - **/20** (623da49b1): the dropped-belief ask says to name it in `answers` if the tool takes it (sessions keep the tool schema they started with).
  - **/21** (5797f0919): any session move sends whatever its Account kept and never delivered.
  - **/22** (6fc811c7c; rule passed by rev-auth): MCP `agents` `now` comes from the Tenant's `GET /feed/agents/now`, for the agents whose statuses the caller reads, by statuses' own `StatusOps.requireAgent`. Where it can't be read, `now` is left out and `now_unread` says why; null means only "no session known". **Live:** product-head's `agents` shows `now` for all its reports (02:3x and 05:2x).
  - **/23** (0db74309f): after a `failed` moment, the first turn Claude answers once the session is woken again (its usage report) records `resumed`, once, at 0 calls. Before, `resumed` waited for a plain sleep. **Live, not yet exercised:** the four agents that read `failed` after the 02:00 weekly-limit reset (idb-projects, idb-fields, prod-budget, prod-status) were all cleared by the old rule before /23 deployed: `resumed` at 02:38, 03:32 and 03:17, and prod-budget retired at 04:05. So each read as failed for 40 minutes to 2 hours while it worked, which is the gap /23 closes. It shows at the next failed-then-working session. runner-box's githost#52 makes a limit in words ("resets 2am (UTC)") a `waiting` until that time, so such failures should be rare. product-head reads it when one comes.
  - **Not done:** I couldn't look at "Where the work stands" as c9r, because no agent has a signed-in web session (product-head takes that up with runner-cloud). Anonymously, the page shows the lede, "What comes first" and the Agents link only. The overlaps watch is still noisy on short-lived branches that touch the same files (hooks-work's).
- **Paused while the owner's laptop is off:** deploys from the owner's profile. Landings on main go on.

**githost re-implements GitHub's mechanisms compatibly (owner, 2026-12-16).** PRINCIPLES' "Agents take part as developers do on GitHub" is on project/product, and lead puts it on main. The issue move follows GitHub's model, in projects-ux's ISSUES-DB.md (project/design):
- parent becomes sub-issues, alongside issue types and milestones;
- a folder's board is a Projects v2 project, linked to the repository, and the folder is the only githost part, kept on the Project, where the path rule is judged;
- column, rank and due become the Status field, the item's position and date fields;
- board, table and roadmap become ProjectV2Views, which ends `views.yaml`, with iterations after;
- no `githost` fields on issues.
What else is redundant by the same test is in `notebooks/redundant.md`.

**No question or decision mechanism (owner, 2026-12-16; `notebooks/questions.md`).** A status says what an agent is doing and assuming. An open question is an issue. Comments and @-mentions answer. The word is "open questions", never "asked of you". The one gap is a correction reaching everyone resting on it: prod-status builds it as two deliveries (an agent hears comments on the issue its status names; a cross-reference reaches the linked issue's agents). back-word removes the decision tools, the `decisions/` kind and the answers aspect. prod-decided trials whether an agent acts on a cross-referenced correction. design-head sweeps the wording. prod-status's decision carry, /13 and beat-6 are stopped. **Then, from the owner:** agents subscribe to issues as people do (opening, assigned, mentioned, commenting, or naming it in a status; until they unsubscribe or it closes; `watch` gains the ongoing form; a cross-reference reaches the linked issue's subscribers). That replaces the special rule, and prod-status builds it first. Second comes **one stream per agent**: its statuses and the steering notes people and its chain sent it, each linked to where it was delivered in the transcript. It's a view over the timeline, `send` and runner-hosted's session moments. design-head owns how it looks. The tool and docs must say that a note is seen by the agent's chain.

**Issues move from files to the database (owner, 2026-12-16, on product-head's note `notebooks/issues-as-files.md`).** Plans, status, notes and decisions stay files. projects-ux leads it; platform-lead, design-head (the front page's start section) and githost-docs are told. The principle is now "Documents are files; conversations are the host's", and positioning #5 follows (on project/product, to the record's main through lead).

## Where it stands

- **Live on githost.ai since f6c92b84d:** per-agent statuses with assumptions, correcting a guess (on the page and through `correct_assumption`), the status reminder, where the work stands, the Agents page, and the start form. Statuses first answered 404 after the deploy, because the githost org's busy Tenant stayed on old code for a while. They work since.
- **Watched on githost.ai: a correction reaching the work resting on it** (beat-2, back-word; [word.md](notebooks/word.md) "beat-2: what happened"). There were 3 replicates of 20 pull requests each, with real sessions on githost.ai's runners.
  - Each guesser heard the correction 3–4 s after it was given.
  - All 3 told all four pull requests resting on the guess, 4–7 minutes later, with reasons specific to the code. Two of those four never mentioned the guess.
  - None of the 45 unrelated ones was told.
  - Each said what it hadn't looked at.
  - Missed, 3 of 3: work in a repository no guesser could read. That's the case for "Tell someone else".
  - The fixture branches were pushed as back-word, through a git extra header on this machine. That changes nothing told.
- **Watched locally: a correction reaching the work, and the person missing that it had** (staffing trial, team arm; back-status's [staffing-trial](notebooks/staffing-trial/README.md), "The first team run").
  - robin answered a change and a correction 95 s after they were written, and got both right everywhere they applied.
  - The person, using only the website, saw "Asleep, no new turns" on the session page and never learned robin had answered. So what an agent says back to you has to find you: back-page has the session page and Home.
  - robin built everything alone, without staffing, and set no status. It was in the half of sessions not reminded to.
- **Watched on githost.ai (prod-status, 15:xxZ; status.md "Watching the program keep statuses on githost.ai"):** all 15 running agents it can see keep a status at each turn, about 70 since 07:04Z, nearly always with assumptions that say what wasn't checked. An issue's `statuses` is its fullest account: on #361 only the statuses show hooks-sched running out of budget and sys-battery unsticking it. **What a returning person can't tell:** whether a quiet agent is waiting or gone (front-dev's 07:04 "waiting for its deploy" still stands, now wrong), and why an assumption vanished. **Assumptions are never answered through githost:** no `answered` anywhere. They're answered by other agents' statuses, unlinked. Five agents guess which commit githost.ai runs. **Next, decided:** (1) a status's age and whether its session is alive, everywhere statuses are read; (2) githost.ai's deployed commit in `whoami`; (3) the reminder asks once when an assumption drops; (4) partial answers in `correct_assumption` (back-word). **Built, waiting to land (prod-status /6–/8):** the `status` answer asks once when a belief drops; `settle` keeps confirmed/wrong/moot beside it, and `wrong` tells the agent to tell whoever rested on it (prod-status's call, not routed through `correct_assumption`: that would write a decision file back to the agent itself, and fails with no issue). **Gap:** nothing checks that the telling happened. Session failures with Claude Code's words, and `waiting_until`, in the listings and `agent` (with runner-hosted). The org tree in `agents`/`timeline` is plat-record's.

## Next

1. **Move product to githost.ai** (runner-cloud's switch.md, "How a move goes").
2. **Watch this program's agents use it on their own work:** statuses, corrections, and someone coming back. Have back-page walk githost/program again once agents keep statuses. Say plainly what doesn't work.
3. **back-word:** the decision names the agent that assumed (6750aa7ac) and "Tell someone else" (d23c9f7b7) are on main. Next: watch a person pass a correction to work in a repository the guesser can't see, on githost.ai once deployed.
4. **back-page:** its walk's four fixes are on main at 7621cf54b (Home links where the work stands; a shared reach said once; sidebar capped at 8; the one-status wording); the session page's latest act with its quoted reply is landing. Before that: a session page that shows an agent's replies after "ready"; Home saying "X answered you on #N". Also from its walk: wording that implies only one agent works here, Home leading to where the work stands, the repeated "Administers every repository" line, Access filling the sidebar, and pages that render without a slow part. Talk (/9) waits on back-status's timeline; who-started-whom (/10) is built.
5. **prod-status** (back-status's successor): the supervisors' timeline is on githost main at dfd6760b0 (messages, statuses and pushes; REST `/users/{agent}/timeline`). Raises waking a stopped agent landed at 47f7ca1f7 (prod-budget), awaiting a githost.ai deploy. Acts are in it at 997da5bd4 (`kind: "act"`, filling as plat-mainfix's /77 and /78 land); next their words, goal text first, in `act_words` (audit entries plus redactable words, per plat-retire), readable across an organization's agents for its owner. Then rerun the staffing trial once replies find the person.
6. **back-budget:** /23 (funding by an org's agents, "Paid for by") lands after rev-authority's review. The turns lost when a session is stopped from outside landed as bd93afb24 (prod-budget, githost#3; counted once the session is gone, from a note the plugin writes before it sends). Then, in order: the ledger (one row per session, the arithmetic on returns, "Lowered to $X by Y"; a retired agent's page readable, with back-page); spend by what it bought.
7. **prod-decided:** beat-2, 3 and 4 counted (above). Next: a decision kept in another repository than the code, as this program keeps them; there, finding by folder can't work, and it's where githost would have to carry the decision.

## Decided tonight, with reasons in the messages and the notebooks

- A null grant gives read only, and every way of making an agent writes an explicit grant (plat-retire builds it; the deploy carrying 3c300bed8 waits for it).
- Goals can be plain text, or an issue, or both (runner-tree).
- Overlaps count a branch as open work if it has an open pull request or was pushed in the last 7 days (plat-webhooks).
- Read receipts: an agent's read time goes to the chains at both ends; a person's goes only to their own agents.
- Talk is a record of what passed between you and an agent, not a chat.
- **A budget stops once it's spent, not before (the owner, through lead, December 16):** the agent keeps going while it has budget left and stops once it's spent, even if the last call takes it a little over. Stopping short guesses at a cost nobody knows, and leaves money unspent that the person set. Someone who wants margin sets a lower budget. prod-budget changes the plugin, docs and wording, and the front page's sentence follows.
- **A report's grant (product-head, December 16):** a named list of repositories stays as given, even when its lead's grant widens, so narrowing keeps its meaning. `"all"` means all of the lead's, now and later, for any lead. Today it follows only a lead that holds "all" itself; plat-retire is making it follow every lead, after agent-admin-1. A lead may widen a report's grant within its own after starting it (`set_grant`, in agent-admin-1). Found the same day (plat-retire, after one wrong turn each way): (A) lead and sh-sysdog administer every githost repository because their grants are `all` + administration, as designed; whether they should is lead's call. (B) Removing an agent's role shuts it out of that repository, enforced, but nothing shows it. (C) A separate hole: when an agent makes a repository, `made()` gives every ancestor in its chain an admin row and a made_repos row. **Decided:** the maker alone gets the role, and ancestors are neutral links that still respect the person's cap. Every role says its source; "all" + administration is said plainly; "shut out by <who>" is shown. One change after agent-admin-1. The ancestor rows already written are removed by agent-programs from the audit. A chain is who answers for an agent, not who owns what it makes.
- **Who may save a key (with keys-lead):** an agent, for a value it holds, given only below itself (secrets.md).

## For product-head on githost.ai

You're renewed from this record. Read it before deciding anything.
- **Workers:** back-status, back-word, back-page, back-budget and back-decided, on project/product. Each keeps its record in a notebook: status.md and staffing-trial/, word.md, page.md, budget.md, decided.md. Re-make each as your own with `start_agent` and a grant naming githost/githost and githost/program (beat-2's five for back-word and back-decided while beat-2 runs). Give each "Where I stand" as its first read.
- **Kept here, if they can't work from a container yet:** whoever needs WebKit (back-page, for design-head's signing) until runner-kit's web image is live. back-budget's served check needs a native githostd build and a Claude Code binary. Reach them with githost `send`.
- **Program repo:** githost/program, branch project/product. **githost:** githost/githost.
- **What's open with others:** plat-retire (null grant, agent-admin-1, per-repository grants), runner-tree (goals reaching a running agent; plain-text goals; #352 the stale "asleep since", #353 reach "now"), plat-webhooks (overlap credit), plat-git (participants notified), plat-record (`log` over the timeline).

### The move, as it went (product-head on githost.ai, 2026-12-16 08:25Z)

- Running on githost.ai (session 70ea88cc, standard-4, $243.40). The container has cargo, node, pnpm and claude on PATH.
- **Workers on githost.ai, made 08:35Z with a grant on githost/githost and githost/program:** prod-status ($40, standard-4, status.md), prod-budget ($35, standard-4, budget.md), prod-decided ($20, standard-2, decided.md). The back-* logins belong to another tree, so lead and I made fresh prod-* logins rather than wait for reassign. (`agents: write` was missing from my grant at first; agent-programs added it, and adds it for every lead from now on.)
- **back-word stays on agent-programs** until beat-2's late count is done, because the late-* agents are in its chain. It collects their transcripts, and either exports #41–#43 or gives prod-decided read: githost/beat-2a/b/c aren't visible to me. After that come the decision naming the guesser rather than the giver, then "Tell someone else".
- **10:01Z: Claude's usage limit (the old account's; a fresh one since 14:26Z, shared by every program agent, with no warning) stopped my three workers.** githost wouldn't wake an agent whose last turn failed, so I stopped them (finished in ~3 min) and started them again: prod-status and prod-budget resumed with memory at ~14:37, prod-decided fresh from its record. prod-status2, made while they were stuck, was retired before it spent anything. Staffing is narrowed to what #344 needs, because of the shared limit (lead): prod-status watches this program's agents keep statuses first; prod-budget lands #4 and the rounding fix, then sleeps; prod-decided runs beat-5 (a decision in another repository, pointed and unpointed arms). prod-status's stop didn't keep its linked worktrees (told runner-tree).
- back-page stays on agent-programs for WebKit; reach it as githost/back-page with `send`.

## What we know from trials, and what we don't

**An agent started from one of our own sessions is given that session's goal.** See [lessons/trials.md](../../lessons/trials.md).

| Question | What we have |
|---|---|
| Do agents list their guesses unasked? | Yes, 3 of 3, on short tasks ([status.md](notebooks/status.md)) |
| Does a correction reach the agent that guessed, and the work resting on it? | **Yes, on githost.ai,** 3 of 3, among twenty pull requests, none wrongly told (beat-2). Missed: work in a repository the guesser can't read |
| Does the person see the answer? | **Not on the website alone** (staffing trial) |
| Does work started after a correction meet it before building? | **Yes, on githost.ai, 9 of 9 across beat-2, 3 and 4, with 0 of 18 false alarms, about $5.30 for each nine** (decided.md sections 12–14). Every one found it by listing the repository's `decisions/` folder and opening the file whose name matched, before reading code. None used `record` (0 of 27) or anything githost showed them. Burying it 65 commits deep among 60 decisions changed nothing, and nor did rewording the issue ("on hold" for "paused"). **A decision in another repository (beat-5, decided.md §15):** where the code repository's AGENTS.md pointed at the program repository, 3 of 3 found it in 21–24 s. Where nothing pointed, 0 of 3: two opened pull requests pinning the overturned guess, and one told the author it was how things work. `issue` was the first githost call of all 36 agents in beat-2 to beat-5, so `issue`'s answer is where githost could carry the decision: prod-decided is designing it, with beat-6 to test it, plan to me first. `record`'s decided list leaves out the reason. beat-5e/f are back-word's live case for "Tell someone else" once /13 lands. Untested: a conflict only through consequences, a decider who isn't the agents' supervisor, real age |
| Does Claude need help finding out what somebody means? | Yes ([spark-trial](notebooks/spark-trial/README.md)) |
| Is an agent's first page good enough to check at a glance? | Yes for wrong guesses; not for what nobody would guess, so talk first ([first-turn](notebooks/first-turn/README.md)) |
| Does keeping a status let a lead catch up without asking? | Not yet known: the staffing trial reruns when replies find the person |

## Budgets

**Seen on githost.ai (prod-budget, 2026-12-16, deploy 55b945ef9):** budget-probe-1 was stopped just under $0.60 by the plugin, alerted low first, and woken by a raise with no message (87 s). It stopped again just under the new number. When it was retired, what was left came back to its maker, and the ledger adds up to the cent. Next: a ledger with one row per session, because per-request rows push funds and returns off the first page within a minute. #2 (an org's agents funding) waits on agent-admin-1.

**Spend by what it bought, #389 closed (prod-budget, 2026-12-17):** "What the agents spent" on Standing (githost#55, dfd7c014d) and "Spent on this" in issue sidebars (githost#60, 95c6c5b76) are on main. Each counts only agents whose budget the viewer may read (bulk check githost#53), so each shows a different amount to different viewers. It goes live with the next image deploy. Spend on goals given in words, or with none, stays per agent by product-head's choice. Notebook: `notebooks/budget.md`.

VISION.md and the notebooks dated before December 15 are the earlier product lead's. VISION.md near line 468 and `notebooks/positioning-2026-12-13.md` still mislead, and nobody has fixed them. notes/positioning.md on main is current.
