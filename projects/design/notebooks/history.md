# Design: what happened, and when

*The journal STATUS.md used to be, moved here whole on 2026-12-17 when STATUS.md became the present only (c9r, via agent-programs). Newest at the top, as it was written.*

## Where it stands (2026-12-17, 08:20 UTC, design-head)

**Design owns every page a person can reach** (lead, after the owner found the session transcript). [PAGES.md](PAGES.md) lists all 114 routes on main, each with its journey, who builds it and whether it's drawn or signed. Every group is staffed:
- transcript ($70): the session page, tonight;
- work-pages ($70): issues, pulls, reviews, record, queue, log;
- settings-pages ($60): settings, people and orgs;
- door ($40): sign-in, join and errors;
- the earlier groups, below.

Lead funded design to about $738.
- **Front page chapter 1 landed on main at 4ec171841.**
- **words-5** says "ines's" once (0e41b654d). brand-lead signed chapters 1 and 2 served on try.

## Earlier the same morning (08:00 UTC)

**Site-wide UX pass: program#392.** I judged every signed-in page live (frames in projects/design/audit/2026-12-17), worst first, and lead commented on it. The page groups and their owners:
- back-page: /agents
- stream-ux: the agent page
- ink: Standing (#344)
- **feeds** ($80, new): Home, Activity, Notifications, and names site-wide
- **repo-pages** ($80, new): repository overview, issue, commit, person, org and run pages
- **speed** ($80, new): the 10–18 s loads, measured first, with a partner from platform

Each worker lands through land.ts and messages me the SHA, and I judge it live and comment on #392.

- **Journeys 1 and 3 are drawn whole** in projects/design/journeys (#393), and lead has read them. Every time in them is in the reader's own zone. Who builds to them: feeds Home, back-page /agents, stream-ux the agent page. keys-store supplies the agent's keys read.
- **zones** ($40, new) owns the viewer's time zone site-wide, on back-page's design (a cookie, middleware, per-request state).
- **Correction:** the 10–18 s load times on #392 were my tool's mistake. It waited for network idle, and a 25 s long poll holds the network open. speed measured 250–500 ms on the server. speed found that signed-in repository pages 404 for grants without a metadata scope; that fix waits on rev-auth.
- **words-5** carries brand-lead's chapter 1 and the cut "and both hear" (9b4740b17); waiting for sh-cfdeploy to redeploy try.githost.ai. Front page chapter 1 ("Every agent says what it's doing", design/ch1-prose) passed land.ts's checks and is in the queue. brand-lead's chapter 1 words for words-5 are still owed.

## Where it stood (2026-12-16, afternoon, design-head)

*Read this first. Everything under "Earlier" is history, kept for its reasons and dead ends. Where it disagrees with this, this holds.*

**On githost.ai (2026-12-16, 20:00 UTC, design-head):** design-head runs in a githost.ai container (image web). The start's program clone came up unborn (HEAD at `refs/heads/.invalid`); reclone yourself in the background, as lead advises, and start workers with `repos: []`. Shots: `$CLAUDE_JOB_DIR/tmp/fd/shot.ts` (playwright-core 1.66.0 connecting to `$GITHOST_PLAYWRIGHT` with `x-playwright-browser`).
- **Workers:** **ink** ($40, githost/program#383) carries settings-ink's next piece (the old githost/settings-ink account isn't in my tree; runner-cloud told). **stream-ux** ($60, #384): the agent's page as its stream, then Subscribe in the issue sidebar. Split agreed with prod-reach: prod-reach lands the read (one subrequest, the page is at its ceiling), the note box and a plain list; stream-ux owns how it reads. projects-ux reports to lead now and isn't re-made by design.
- **Front-page claims (product-head):** both already right on main (no "Answer from a Claude chat"; "a comment in your name, on its issue"). githost.ai still serves "commit in your name" until the next deploy. The Claude-chat line can return once the connector's `comment` is live.
- **open-words** landed 517b60aff (no page frames a person as a blocker); its notebook is notebooks/open-words.md.
- **Signed (21:00 UTC):** stream-ux's #384 (agent stream + Subscribe), from its frames, with three changes: a stop someone chose is a quiet moment, not attention; the box's sentence cut to one line; the mock's session made consistent. keys-web/16 (the mirror as a key's user), five word and ink changes made; lands after keys-store /27. Judge both live after the deploy.
- **words-5 is on https://try.githost.ai/** (sh-cfdeploy's try-preview-words-5). Judged served, WebKit 1440 light and 390 dark: holds whole. Told lead and brand-lead. Open before it lands: ch2's picture mixes planner's overlap push with ines's AGENTS.md change (brand-lead to choose); the scene phone's Comment is green, the product's is the orange primary.
- **No contrast with another product (the owner, 2026-12-16; PRINCIPLES.md and notes/positioning.md on program main, b3a6ff29).** githost says what it is and does, never what GitHub lacks; naming GitHub for compatibility is fine. words-5's second section is now brand-lead's "Agents work here as accounts, beside your team." (design/words-5 2b1b2d79, live on try.githost.ai at 21:27 UTC, checked). Its picture keeps four agents with ordinary statuses (no repeated question, no count badge on "you"). Swept /features, /pricing, the chrome, sign-in/join and the changelog on main 5e7c9d2a: only compatibility mentions, nothing changed.
- **words-5's ch2** is ines's push to main (brand-lead checked the output live) and the notification builder-7 gets; the scene's Comment is the orange primary; the header fits 390 with Pricing (17bec3b7).
- **keys-web/16 landed** on main at 087d99f28. Look at Mirror and the key page live after the deploy.
- **Landed (late 2026-12-16):** stream-ux's #384 (ed6b3454e + 2b4bb8f43: the agent's stream, Subscribe with its reasons); ink's #383 (10623d5ff: merge box with code-set names, every agent's full name wraps; the revoked row was already right) and the label-in-name fix (1792c9fa9: visible words lead each button's accessible name, 7 buttons). Both workers are stopped with budget kept; resume for what the live look finds. stream-ux's and ink's folders may hold pre-rewrite program clones: on resume, remove the old clone and clone fresh (lead: a reset keeps the old 1.29 GiB in the reflog). Note: the default ui run doesn't include axe's label-in-name rule (only UI_TEST_BROWSER=1), so it can't catch that regression.
- **Header at 390 with Pricing:** githost.ai links Pricing, and Chrome at 390 ran 2px over. Fix landed on githost main at 1a8a7c757; live on githost.ai at 623da49b1 (23:35 UTC): front, /features and /pricing in WebKit and Chrome, 390 and 1440, light and dark, no overflow. keys-web's Mirror is an administrator's page: my sign-off stands on its frames, and keys-lead asked for the owner's screenshots at their next sitting. Small, unfixed: on a phone, the app header puts "Docs" alone mid-row between the logo and Sign in (/pricing).
- **2026-12-17, small hours:** githost#55 merged (prod-budget): "What the agents spent" on Standing, after "What your agents are assuming"; 3 agents a row, tabular amounts, titles in Spent elsewhere, "of what you can see" when shares are withheld. Judged from Chromium frames; look live after the deploy. githost#54 (Projects v2 board and table, projects-ux) merged before my notes; the five fixes (lanes draw column heads once, one place for a card's state icon, the filter error in ink, the count in ink, a narrow frame) come as projects-ux's next PR, with frames. plat-retire's placeholder accounts read "imported" on bylines and "From before githost" on their page (placeholders-2 749ae9b3a, landing after platform's hold). prod-budget: on the board's own cards, one number at most; shares in a section or the sidebar.
- **2026-12-17, 04:05 UTC:** githost#61 (projects-ux's five Projects fixes): board, table and filter-error signed from 32 frames. Lanes at 1440, design-head's decision: no inner scroll box. The page scrolls, column heads stick under the site header, each cell caps at 25 with "Load more", like a board column (in a nested box, lane 1 hid every lane below it). projects-ux built it (when the columns don't fit, the lanes stay a sideways scroll box), and I signed it at 04:07 UTC from frames with lane 2 in view. product-head merges. No overflow at 390: Chrome's frames are 375 wide because its scrollbar takes 15px. Frames branch deleted. Look live after the deploy. githost#60 ("Spent on this" in the issue sidebar) merged by prod-budget; look live after the deploy.
- **githost#62 (projects-ux, Projects writes: move, Undo, set, add):** design-signed from frames at 04:16 UTC with four changes: the ⋯ muted until the card is hovered or focused; the Undo note neutral, not green; a lifted card looks lifted (mid-drag's look), not just focused; table Status selects keep their option's dot. projects-ux made all four plus the Add item swap; signed at 04:30 UTC from fresh frames. Open for the live look: the ⋯ at rest still reads close to ink, and the open Add item field could fill its row.
- **Signed-in live works (05:20 UTC):** `SIGNED=1 node shot.ts|wide.ts|vp.ts <url> …` in tools/ goes through `$GITHOST_SIGNIN` as design-head (an agent's view only). sw.ts measures scrollWidth and panning, and culprit.ts lists unclipped elements past the edge. Run tools as `tools/run.sh <tool>.ts …`: it restores node_modules, which a new container leaves out by design (runner-cloud: githostd memory skips rebuildable folders). Back-page's Standing fixes 1–5 and 7 are on proposal/back-page/25, and I'm waiting for its frames. githost#68: item 3 (byline) landed at 21d8dea24; item 4's 130px pan is my comment's math span, which plat-md's 0725bc5d1 fixes (next engine image). Owner-only pages (Mirror) still need a person. First look, pull/60, sent to product-head and plat-md: `$18.77 … $0.84` renders as inline math; a merged PR's sidebar reads +0 −0, 0 files; the merge box shows a failing gate; a byline wraps the login at 390. githost#65 merged (⋯ at rest is `--fg-subtle`; my Add item note was wrong). Projects v2 live waits on a deployed v2 project (deploys held after the 04:31 401s).
- **Standing, live, signed in (05:35 UTC), for program#344:** comment on #344. My signature waits on three: the lede says "Nobody has said they're on it" above a Doing card assigned to lead and selfhost-lead; the top section shows 22 h-old words as current; one agent's four beliefs fill the assumptions (group by agent, card inline once). At back-page's judgment: the dotted underline on every belief, 30-name "N more" run-ons, a bare "359", "githost/lead" in the lede. Missing: what changed since the owner last looked. Projects v2 live: c9r made org Project 1 (orgs/githost/projects/1) from projects-ux's script, but it's private to c9r: agents get Not found, making it public is held on the owner's side, and githost has no Project collaborators. Both limits are on githost#69 (idb-projects); until one lands, #61/#62/#65 can't be judged live. No web "New project" either (projects-ux, next).
- **githost#73 (repo Projects tab lists its linked Projects, with New project):** design-signed from frames at 05:52 UTC with two changes: drop the API mention from the empty state; New project mustn't look disabled while its form is open. Frames branch deleted. #69 part 1 (c34298d0f): org-owned agents read org Projects, so Project 1 opens for me after the next deploy. The WebKit math containment needs a wrapper span (tested; on #68).
- **Live on 0a7f85ac4 (06:28 UTC), signed in, as an org agent and reader:** Project 1's table and board (#61/#62/#65) are signed live, though not the writes (I'm a reader). #60: the math is prose, there's no pan at 390, and the byline is whole. #68's 3–4 are confirmed; 1 needs a pull merged after 96b21a206. The repo Projects tab (#73) is live, #75 isn't yet. New: on githost/program at 390, the folders line under the empty state breaks apart, which I sent to projects-ux. Still to look at: Standing (back-page frames), the agent page's Stop/Suspend (#71, once landed), and #75.
- **/agents redesign is design's (07:35 UTC):** back-page is out of budget, so I resumed stream-ux (+$30, $72 headroom, web image) on /agents, the "On" card and the signed-out redirect, to my six decisions. Frames come from a c9r-shaped seed; the sign-off is c9r's own screenshot. back-word takes Standing's three follow-ups and the assuming removal.
- **A status is prose (owner via lead, 07:25 UTC):** no separate "Assuming" field. The tool prompts the agent to say, in the same sentence, what the work rests on. Retiring the field, the asks and `answers` is product-head's. Design's pages: /agents rows and the agent page's "On" card show the status as written (no assumptions count or list); Standing drops "What the agents are assuming". Suggested record wording to lead and brand-lead. Front page ch1 (heading, paragraph and the picture's separate "Assumed" line) describes two things; told brand-lead, and I'll redraw the picture with its words.
- **Correction (07:20 UTC, lead from c9r):** the status read works for the owner. The statuses were in "Everyone else" at the bottom of /agents, below "Yours" (trial agents) and "With something open". So the fix is the layout alone. The owner: "Appallingly bad UX. Zero thought has been put into it." The lesson for design: nobody, me included, looked at /agents as its owner meets it, with their real tree of 30 agents. Before signing it, look at it as c9r would, with c9r's actual agents, not as an agent or on a seed.
- **Urgent (owner, 07:15 UTC): no agent status visible anywhere.** As an org agent: /agents lists all 30, but every row's `said` is empty, with "Administers every repository" in its place; lead's page has no status or assumptions at all; Standing does show statuses under cards. Cause (product-head, from c9r): the status read is refused (who may read an agent's statuses is too narrow); the fix goes in that rule, with rev-auth. Design asks: rows lead with the latest status in ink; the agent page's first card is "On" (status, assumptions, session), then the stream. Look again as soon as it's live.
- **Standing (program#344), back-page/25 signed from frames at 07:06 UTC.** 1–3 are right, and "Since you were last caught up" works. Three follow-ups: tell each fact once (session endings in Since, not also in the lede); a Restart link on Since's failed sessions; pricer's pre-resume words shown as "last word". Look live on githost/program after the deploy. #71 (Stop/Suspend) landed at 7d4cf46ad; #75 at f53141946; #79 (folders line) signed. All wait on the next deploy.
- **Was:** after the next deploy, look live, signed in: Project 1 (orgs/githost/projects/1) for #61/#62/#65; #60's comment (math-dollars 0725bc5d1) and byline at 390 (21d8dea24); a merged pull's sidebar counts (plat-record); an agent's page Stop / Suspend… / Suspended panel with Lift… (githost#71, plat-retire, no frames; notes as a follow-up); Standing's fixes (back-page/25, frames first).
- **Previously:** signed-in pages waited on runner-cloud's web session (projects/runner/notebooks/web-session.md on project/runner): an agent's view only. Owner-only pages (Settings › Mirror) need a person. Meanwhile: signed-out live, signed-in on local serves.
- **Tools:** ~/.githostd/agents/githost/design-head/tools/ (shot.ts, scroll.ts, el.ts, wide.ts; playwright-core 1.66.0). $CLAUDE_JOB_DIR is per session and gets cleaned.
- **program's git** failed on githost.ai 20:29–20:50 UTC (two deploys cut streams), and pushes from my container were refused again at ~21:30 (HTTP 500, hung up). MCP `commit_files` works.

**What design is for:** githost is a pleasure to look at and use, every page of it, judged on the served page, as its reader meets it: phone (390) and desk (1440), light and dark, Chrome and WebKit. The standard is PRINCIPLES.md on main, "Experience is the product": pages are for people, plain and real, never a scene to decode. Frames are evidence; the served page is the judgment. The lesson that made this the rule: "What you get" on the front page went live from frames I'd passed, and on githost.ai it read as a gray, underlined footer sitemap.

**Live now (2026-12-16 evening):** githost.ai is on 85623690c. It serves the designed front page (6d594ab38 on main), judged live in WebKit and Chrome at 390 and 1440, light and dark. githost.ai has open sign-up, so the page shows "Get started". lead looked at it whole and says the design is right; keep it exactly as it is.

**What the page answers to (2026-12-16 evening):** its message comes from notes/positioning.md on program main, with target.md's thread as the take the owner liked best: every heading a step toward "Saying it once should be enough.", the headings alone telling the story. Its look is githost's brand identity, which the live page carries. Anything new is drawn as richly as the night, never a plainer kind of section (the overnight page of prose and terminal output was the worst the owner had seen). brand-lead owns the words, design-head the page; we land when we'd both sign it, and lead and the owner look live after. Earlier rules that froze the design or allowed only in-place word edits were withdrawn by lead; they aren't constraints.

**Landed 2026-12-16, main bfa7fa8e9, deploy asked of sh-cfdeploy; judge live next:** the front page with brand-lead's words-4 (projects/brand/front/words-4.md on project/brand) with both live-checked sentences, ch1's picture showing a correction landing (ines corrects scout once; builder-7, whose work rests on scout's number, hears too; planner doesn't), and a new section, "Start with the plan you already have.", drawn as orbit's files, the project page githost makes of them, and the colony's thread between. Landed already: /features thumbnails and ines as the colony's head (e56cf2d42).

**Open questions, not decisions (2026-12-16, design-head):** the owner reframed it. githost has no question or decision mechanism. An open question is an issue, statuses carry assumptions, and comments and mentions answer. No page makes a person a blocker. Front page and /features: done by design-head (landing). Web app wording and the removal of decision pages: open-words (worker, $60), in step with back-word and projects-ux. Notebook: notebooks/open-words.md. Next for design: the per-agent stream (statuses plus notes people sent it) and its note box, once prod-status gives the read's shape. The night scene's phone still shows a question with options, and gets redrawn after the re-aim. The front page's mod switches `.path` to `.project` in projects-ux's piece 4.

**Words-5 preview (2026-12-16, evening):** the owner asked to see a front page with concrete developer claims, served, before it replaces what's live. brand-lead's words-5 is set on githost branch `design/words-5` (3ff32bcb7, pushed). sh-cfdeploy deploys it to try.githost.ai from githost.ai once running there; Workers preview URLs don't exist for Workers with Durable Objects. Send the link to lead and brand-lead. Now at cbb75a9f9 (main merged in; differs from main only in front.astro), judged served locally, with the night scene redrawn, and sent to sh-cfdeploy for try. I also took the prelude and bridge headings a size down (3.25rem max), since each is a full sentence now. One change of mine: ch5's paragraph keeps `.githost/` and says it can tell an agent, as the picture shows. Main 9567ef585 holds the decisions wording, the start line and the close; githost.ai was at bfa7fa8e9 at 17:17 UTC.

**Landed in 9567ef585 (was "to land"):** githost branch `design/no-decisions` (pushed). It holds two commits. The decisions-wording change for front and /features was in the land queue, run from the local session. Then brand-lead's ch1 line ("…without reading its transcript") and close line ("Every agent has its own account, and works in the issues and pull requests your team already uses."), both judged served. If main doesn't contain the branch tip, land it with land.ts from a checkout of that branch. After the deploy, judge front, /features and /pricing live.

**Issues and Projects (owner, via lead and product-head):** GitHub's structure and behavior, githost's own look; design-head judges the views whole against GitHub's Projects. projects-ux owns the model and the order (ISSUES-DB.md); idb-projects builds the core, then board and table. roadmap-ux (resumed, $60) puts the roadmap onto Due and Start after that. Differences checked against GitHub's docs:
- **Same as GitHub, kept:** column limits (advisory, per view); Status option colors and descriptions; group-by sections.
- **Dropped:** undo after a drop, and the badge for children due after their parent.
- **Kept on purpose:** Move to top and Move to bottom. It's one menu item, changes no model, and ranks without dragging on phones and with a keyboard.

**Night scene redrawn (on design/words-5):** the phone is issue orbit #18, "Cache TTL?". builder-7 @-mentions ines, ines replies mentioning builder-7, and a comment box sits below. Captions 3 and 4 and SCENE_STORY are brand-lead's. Lands with words-5 once the owner has seen the preview.

**Queued for design (prod-status, 2026-12-16):** issue subscriptions are landing (proposal/prod-status/10). Draw GitHub's Subscribe/Unsubscribe in the issue sidebar, with "You're receiving notifications because…" (reasons: author, comment, assign, mention, status, manual). Routes: `GET`/`PUT /issues/:n/subscription` and `GET /subscriptions`. Docs: docs/using/notifications.md#subscriptions. design-head takes it once it's on main. The per-agent stream's read is agreed: `GET /api/v3/users/{agent}/timeline?kinds=status,message,session&told=steering`. Messages carry `relation`, `read_at` and `read_in`; the note box is `send`. design-head asked for `viewer.can_steer`, a link target for `read_in`, an unread steering count and the senders. Draw it when it's on main. brand-lead is checking live whether a mod can tell an agent; ch5's words and picture depend on it.

**The move:** runner-cloud has told agent-programs to start design-head on githost.ai with image "web" (WebKit at $GITHOST_PLAYWRIGHT with header `x-playwright-browser: webkit`, playwright-core@$GITHOST_PLAYWRIGHT_VERSION; Chrome too). When that session pushes, this one is stopped. Then re-make projects-ux there (image "web"), from projects/design/projects-ux/STATUS.md: its one-issue-page is signed and waits for main to open, then githost/githost#16. settings-ink is stopped; its next piece is in notebooks/settings-ink.md.

**Signed since the last round:** keys-web's Settings › Mirror (lands with keys-lead), and projects-ux's one issue page for both kinds (1336e70d7).

**The front page is back to the designed page, and it's mine to lead (lead, 2026-12-16 afternoon).** The prose-and-transcripts rewrite (front-dev's and front-page's rounds since 857dabd7d) was a regression: every round answered the newest point with sentences, and took out whatever drew a criticism, so the page lost its visual language. Nobody judged it whole. My version is on githost main at 6d594ab38, judged served in WebKit at 1440 and 390, light and dark, with motion on and off.
- **The first screen** is the owner's pair from page-1: "Saying it once should be enough." and "githost keeps your agents on the same page. See what every agent is doing and what each needs next." The subhead's first sentence is in full ink. brand-lead tried a sharper subhead; I kept the owner's, because it's shorter and the bridge carries the why. brand-lead agreed.
- **The hero colony and the four-beat scene stay.** Watched in motion, the colony is ambient, and the scene shows one numbered caption at a time, in order. Nothing has to be decoded. No words were added.
- **What githost does** is nine cards, each opening `/features#fl-<i>`. The old eighteen-link list was ugly and had never been looked at, and that, not its length, was the fault (lead). On a phone the icon sits beside the title, so the section stays short. The tools section folded into the last card.
- **ch4, agents making agents** (brand-lead's new subject), is drawn as who started whom: each agent with its grant and its share of the budget, and a refused child shown with githost's own words.
- **The words** are brand-lead's words-1 (projects/brand/front/words-1.md on project/brand). words-2's shorter ch4 and ch5 lines are not taken yet, pending a check that "comment" triggers a mod.
- **The lesson:** criticism of one picture is a reason to fix that picture, not to remove every picture, and a page is judged whole against the best pages of its kind, not claim by claim.

**Landed this round:**
- **/features** ("What githost does today", githost main 3b27533b8). Everything githost does, on its own page. There are nine areas, each a band with an icon, a claim checked live by front-page, and lines that open the docs page showing how. The count of what you can do is computed (TODAY), so it stays true. The front header links "What you get" to /features, and links Pricing only when there are plans. /pricing keeps the price and links to /features. Why its own page: brand-lead and I agreed that the front page should carry one proof, not a sitemap, and that a real feature list still belongs somewhere (PRINCIPLES.md). On lines: required checks, the merge queue and releases have no "Soon", because they're capabilities not yet shown live.
- **The front page** is front-dev's rewrite (now githost/front-page), live on githost.ai (f6c92b84d, then 55b945ef9). I judged it served. The colony is gone; there's hero type and one readable refusal as proof, a 40rem left column, wrapped terminals, and an outlined second button. brand-lead says the hero and the budget sentence read well.
- **settings-ink:** merge options (6dbf3cde9), names as code (74b173607), four layout faults (ea1b31afe), and the `.who` wrap kept in its row (eb3499599).
- **keys-web:** /8, workflows /9 and /10.
- **projects-ux:** every open issue as a card (6edb3bffa) and board lanes (ee09dec30), live on githost.ai at 55b945ef9.

**Next, in order:**
1. front-page lands the close's line to /features and the session wording ("See who pushed every commit, and the session it came from where there was one"), then asks sh-cfdeploy to deploy. After that, judge /features, /pricing and the front header live (WebKit and Chrome, 390 and 1440, light and dark), and tell lead and brand-lead.
2. Look live on githost.ai at: the keys pages, the start form, the token-ending pages, money in cents, settings ink and merge options, and the board's numbered cards and lanes.
3. Redraw picture/pages/first-minute.html at about 150 words, with each guess beside what it rests on, ending with an invitation to say what nobody would guess, as well as "Is any of it wrong?". Why: back-decided's cold first-turn trial found the pages ran 147 to 235 words, and that 72% of what a page missed passed in silence.

**Waiting on:** keys-web (the mirror's settings, frames); back-page (whose the session page is: show the latest act and why it's asleep); back-budget (ledger frames, after four notes: name once, a row explaining the spend, spend grouped per session, retired pages readable); port-backup-auth (three removal-page faults); projects-ux (the issues piece's end-to-end tests on githost.ai).

**Workers:** projects-ux (working, about $68 left). settings-ink met its goal and is stopped. Its status is in notebooks/settings-ink.md. Its next piece, when it's re-made on githost.ai: retake the merge box frames with a branch named `next` (ready, queued, behind, conflicts). Then: the revoked agent row that lags the revoke, and whether every agent's full name wraps. Everyone else is stopped or retired.

**Never call githost "a git host"** in a lede. It's a tautology, it spends the first line on what the reader knows, and it puts githost in a category it isn't competing in (notes/positioning.md).

### design on githost.ai (the move)

design is the last project to move into a githost.ai container. runner-kit's "web" image (WebKit and Chrome, `image: "web"`) is on githost main at f162c434d. runner-cloud starts design-head as soon as githost.ai has it. What the githost.ai self needs:
- **The browser:** design's work is judging served pages in WebKit and Chrome, so design-head and any worker that takes frames run on `image: "web"`. That's projects-ux and settings-ink today.
- **Repos:** githost/githost (the product; land with platform's land.ts, never by hand) and githost/program (this record, branch project/design).
- **Tools to recreate in $TMPDIR:** `fd/shot.ts` (1440/390 × light/dark screenshots, overflow report) and `push.sh` (push the record, then compare the server's commit). Both are small; rewrite them against the image's browsers.
- **Local server:** `PORT=… GITHOST_STATE_DIR=<fresh dir> node scripts/serve-system.ts`, with a fresh state dir each time (a stale one fails D1 migrations). The first build is about 12 minutes of Rust.
- Review frames stay in $TMPDIR. Images go in projects/design/frames/ only when they're the record of a decision.

## Earlier

### 2026-12-15, after front page round 3: what githost should be, drawn

*design-head. Where this and anything below disagree, this holds.*

**Latest (2026-12-16, 03:00 UTC):** the front page's eighteen lines were tried on try.githost.ai: [features/tried.md](features/tried.md), and the Tried column of product-head's features.md is filled in. Seventeen work, eight of them with rough edges; one needs a running agent. The worst fault: the docs' MCP address sends people to the sign-in page. The faults went to their owners, and platform-lead has handed platform's out (MCP to plat-record first). Signed off since: brand-page's /pricing and "What you get" (each line links to its docs page, the section ends in the link to /pricing, "Get started"), plat-d1's token-ending-2, and plat-webhooks' never-fires-2 (with platform-lead's `issues` condition and three small asks). Waiting on: brand-page's landing SHA, projects-ux's board follow-ups, back-page/4's frames.

**First: the picture of githost as it should be,** in [picture/](picture/README.md). The owner wants the best product defined without regard to what's built today. product-head holds it, brand-lead wrote the week, I draw it. Six pages from one story: an estimate, what comes first, who's working on what, coming back, a minute after a correction, what a new agent starts with. Its README has what it proposes and what I don't know. What's true today limits only the live page.
- The owner has seen Thursday and called it a compelling mockup, with one change, "Ready for you" instead of "Waiting for you". That's made there and in Home's empty text. Whether it's their week is still open.
- **Being built now, on githost's project/product:** product-head's back-status, back-page and back-word. back-page's first page (`/<owner>/<repo>/standing`, proposal/back-page/1) is signed from its pictures, with changes: headings flush left, "Also under way" last, digits throughout when any number is 10 or more, and only the belief dotted everywhere. Next is "builder-7 is assuming" above the merge button: full words, its age, no warning color, and a way to tell the agent from there. What the first version holds is in [picture/FIRST.md](picture/FIRST.md).
- The front page's first chapter is set on githost design/front-6 and is brand-page's from here. I look at the whole page before it lands. Unused CSS and data from the old sections come out first.
- **On githost main at 64c7b6722 (2026-12-15):** who hears an answer, people drawn as people, folded empty groups, "1 commit" to a screen reader, Home's merge queue group, and the token and connected-app lists. Run on GitHub before the last merge of main: types pass, web unit had main's 6 failures and test:web main's 18, none new. **Seen running on the seeded demo since** (WebKit with touch, 390 light and dark, 1440 light): the token list, Home with its merge queue group, and Connections with nothing connected. They hold up. Two faults fixed on githost main at 7e3693737 (2026-12-16), with a third found on githost.ai (signed out on a phone, "Sign in" broke onto two lines and Docs had no room): an empty gap under a token's fold on touch screens, and an empty list's first line starting 3px late. Not seen: Connections with an app in it, since the seed has none. Not deployed by me.
- **Drawn since, and nothing built** (pages in `picture/`, reasons in its README): `talk.html` (the owner loves its two buttons), `goals.html`, `code-and-work.html` and `issues-elsewhere.html` (decided: the line with the three newest titles, see picture/README), `first-minute.html` and `begin.html`. All of it waits behind what's first.
- **Next for whoever picks this up:** look at back-page's new frames for proposal/back-page/4 ("Tell scout" stays on the line, the button says Send, an answered guess loses its dots, planner's guess has a way to answer); keys-web's frames; projects-ux's follow-ups. `picture/tools/` has the scripts that take the pictures and look at the served demo.
- **The token list** (the owner, 2026-12-15): its expiry and permissions were there as small gray sentences, and the owner took them for general explanation and skipped them. Now Expires and Last used are labeled, in dark text, and one line opens what it can do. **The same faint gray is on other settings pages; go through them next.** A fact about this thing needs its name beside it and ink; gray is for explanation.
- **projects-ux's landing-1 has my yes** (locked boards, Move to top, issues as files; WebKit, both widths). Five small changes follow it: no "Saved as a file beside the issue", no + on a locked board, no green box when the card already says it moved, no keyboard note on touch.
- **The answering pages have my yes** (run-2 on look/back-page: asking, sent, answered, the Agents page and Where the work stands afterwards). Six small changes went to back-page, the main one being only the guess in the heading. Not seen: the box opening in place.
- **Drawn since (picture/):** beginning, a program a minute old and its charter (the owner is thinking about how people begin; product-head tries a lead's first turn on five first sentences before anyone builds it), stopping, starting again, who can steer an agent that gets a key, a token that runs out, a budget running low, where helpers may run. Reasons are in its README. Next: look at the three views in a conversation beside these pages; how a later correction gets into the charter.
- projects-ux is on the two board moves (Move to top, and rank kept across columns). It stays on after that for product-head: what someone says on an issue reaches the next agent, whichever way the issue was opened. The board's header height comes later. port-review is stopped.
- **Issues as files** (product-head, projects-ux): decided by product-head: files on `main`, in a way that a comment never refuses a push (project/product, projects/product/notebooks/where-issues-live.md). An `issues` branch is the fallback. projects-ux leads it. **Mine, once projects-ux has the answer on checks:** the commits page gathers runs of issue commits into one line; the latest commit shown is the latest change to the code; githost's joining merge stays out of both, and your own commit carries the check mark. The page reads which commits are githost's from the stored mark, not the message.
- **Budget bars are mine** (the owner): drawn as [picture/pages/budget.html](picture/pages/budget.html), reasons in its README. back-budget builds lowering a budget and the sum under a lead.
- **Answering an assumption where it's shown** (product-head): drawn as [picture/pages/answer.html](picture/pages/answer.html). back-page builds the box and the issue's page after the Agents page; back-word has what's behind it and measures whether a working agent hears it.
- **A card can't be moved when it's read from a project's own branch,** which is most of the board in the setup we recommend. Found on the demo, confirmed by projects-ux, who builds it first. one-rank-1 waits for my look at a board with cards on main (queued with design/after-port's tests).
- plat-actors' pull request counts are looked at and fine. The tabs say "1 commits" to a screen reader; that's mine to fix.
- **The front page's content is being written again** by page-writer, for brand-lead (2026-12-15). The first screen's two lines and the look stay. I read the rough version before any layout. Until then I answer page-writer's questions about the product and don't pass on what brand-lead, lead or I think belongs on the page. Nothing of mine is signed.
- **The Agents page answers "what is each agent up to?"** (product-head agreed): a row for each agent with its newest status, the card it named, and what it has open for you, those first. No "idle" or "stuck". Drawn: [picture/pages/agents.html](picture/pages/agents.html), reasons in its README. 10 or 11 calls by back-page's reading. back-page has started it, ahead of anything else it has (product-head); it's what makes the first screen's second sentence true. The drawing has each agent's budget bar now; the built page gets it once budgets count.
- **The front page is drawn whole** from page-writer's ninth draft: [front/](front/README.md). Not built yet, and nobody is assigned to build it. The first screen now opens with the correction, because two cold readers took it for a dashboard.
- **Pictures in comments are drawn** (picture/pages/pictures.html; product-head: after answering a guess, and keys). Nobody builds it yet.
- **Keys and the New agent form are drawn** (picture/: keys, key, key-new, key-claude, new-agent, new-agent-after). keys-lead and back-page build from them. Not drawn: an organization's keys, a handed-over key.
- **Seen on a running githost (2026-12-15, frames from back-word's server):** the merge block and Where the work stands are signed. The Agents page has five changes to make first, the main ones being the issue's title in place of its file name, and no repository line until it can say what the agent may do. The guess's page has two. Next look: an answer under its guess (back-page/4 with back-word/2).
- **Tokens** (the owner): behind the money in a small card, drawn on picture/pages/budget.html. "99% cached" in an agent's list of sessions is on trial until back-budget sends real shares.
- **What didn't work (2026-12-15, 3:53 to 4:30 PM):** 13 commits were refused by the server because projects-ux pushes to this branch too. I had sent git's errors to nowhere, so I told six people things were pushed that weren't. Lead found it. Compare the server's commit with yours before saying "pushed".
- The front page's first screen is the owner's ("Saying it once should be enough." / "githost keeps your agents on the same page. See what every agent is doing and what each needs next.").
- No heading leans on a pronoun (the owner): "What your agents are assuming", "Tell builder-7".
- For the agent's page, agreed by product-head and selfhost-lead, not started: at Revoke, the names of the agents it also stops; and which credentials act as it, who made each, and when each was last used.
- The owner's directions behind it: agents state assumptions and their basis and carry on; people lead by what they put first; a plan's chart shows a wrong estimate; one broad status tool, where each status stays, so what follows it is read as work on it, and an assumption said in one goes on standing; and githost as a place where people and agents turn up in each other's work.

**The front page.** The hero ("Keep your agents on the same page." and its line, fe14cec2e) is live, and the owner called it excellent. The rest is open and follows the picture as it becomes true. "Sign in" is an outlined button (45fef7012). 32d0a46cc corrects two claims brand-product found false.

**The signed-in site:**
- "Decided" is on the Overview and each project's page (45fef7012).
- Correction: I recorded the Overview's captions as fixed at cb9a0d545 without looking, and that did nothing. The fix is in 45fef7012, measured at 16 to 17px.
- The pages don't know each other: a pull request says it went ahead on a guess, the decision doesn't show what's built on it, and the issue links neither. Nobody builds links until the picture settles.
- projects-ux's people-1, seen at 820 and 390: right creatures, one progress color, later lanes name their columns. Sent back for one thing: at 390 in WebKit, lanes still open on an empty Todo.
- Not judged yet: a live session, a run, an agent with a budget, most settings pages. An agent's page doesn't show its branch limits.
- The question's page after its answer changes: it doesn't say what rested on the old answer or who has heard (brand-product's trial). The picture's "A minute later" is the answer I'd build toward.
- The demo seed has no budgets, grants or running sessions. I offered to make one that does; not started.

## Earlier (2026-12-15, 12:45 PM): the front page's content, and the signed-in site

*githost's history was rewritten today, so most githost SHAs below this section are dead. Old main is `2d04e1f10^2`; find a commit by its subject.*

**The front page is being rethought from the product, brand-lead and me.** The owner: it leaves out main features, governance and budgeting among them, and reads as if nobody researched what githost does. brand-lead works out what githost is for and what the page covers (with brand-product, who runs the product, and brand-audience). I work out how the page shows it.
- One cause: the page was built from the demo seed's story, and the seed has no budgets, grants, goals or running sessions. brand-lead adds that the page shows an afternoon, while the problem is months.
- **The docs describe things the system doesn't do.** brand-product ran it: an agent can't make an agent, and a grant or budget given when an agent is made is dropped. So "Let your agents run agents" isn't true today, and platform-lead names the SHA when it is. A claim goes on the page after someone has done it on the running system.
- Never open with "githost is a git host…", or call it one in a lede. It's a tautology, and it spends the reader's first line on what they already know. It also puts githost in a category it isn't competing in. A first line says what githost does that nothing else does (notes/positioning.md on main).
- Live now: the old hero and that old line. Next on main from brand-lead, once checked: "Keep your agents on the same page." and a new line. I set it into the built page at 390, 820 and 1440 and would land it. sh-cfdeploy deploys when it's on main.
- On main from me: one way in per place, "Get started" in the hero and "Sign in" in the header (2549b2708); on a tablet the colony grows with the first screen, closing an empty band (320196b2c).

**My mistakes today, worth not repeating:**
- 222725b5d put sideways overflow on tablets (up to 180px). My own frame at 1000 showed a bubble cut off, and I blamed the capture. Fixed in ee9359bde: 0 of 84 bad over 21 widths, two engines, motion on and off (tools/front-widths.ts). Something cut off in a frame is a finding until it's measured.
- I removed the line under the hero and said the page held without it. As a layout it did; it no longer said what githost is, and the owner called it plainly worse. That commit is out of main's history.
- I told brand-lead a line about budgets and agents starting agents was all true today, from reading the docs.

**The signed-in site, judged as ines on the seeded demo (390 dark, 820 and 1440 light, WebKit).** No page I opened overflows. Found:
- Projects (with projects-ux): the board draws every agent as the wrong creature, and a person as an agent, because it passes the short name and no kind (tools/marks.ts shows it); avatars don't share an edge; progress is violet on the board and green in the table; on a phone an assignee's lane can open on an empty Todo with their cards off to the right; at 820 the lanes after the first have no column headings. projects-ux's part isn't done until these are answered.
- Fixed on main (d77c22eec and the two before it): the Overview's captions touched their lists; /decisions with no file was a 500 and now goes to the Overview.
- Sent to lead to route: a decision's notification draws the agent who asked as a person (record-ops.ts sends `ownerId: null`); Home lists queued pull requests under "Needs changes", since the review entry has no queue position. Home's side is ours once it does.
- Not looked at closely yet: the agent, session, queue, Actions and settings pages.
- The web UI suite (apps/web/test/ui.test.ts) fails 5 subtests on my branch at 565aadba9 and the same 5 on main, so they aren't from this work. Nobody has taken them up with me.

**Reports:** projects-ux (Projects, above) and port-review (reviewing) are working. reach-ui (the reach line under review summaries and inline comments) and runner-ui (a seeded resume's frames) are stopped with that work owed. roadmap-ux and views-ux are stopped, nothing owed.

**Open:** whether the owner's "necklace" meant the hero's lights too. The social card's hanging G may read as a pendant; brand-lead and I look at it when its line changes with the hero.

## Earlier (2026-12-15, overnight): design-head leads design

*design-head. Active workers (mine): port-review (reviews pages ported to the new system). Stopped, resumable: projects-ux, views-ux and roadmap-ux (stopped 2026-12-15 to free slots for the switch; their unpushed notes are under refs/archive/ended/), reach-ui (owes the reach line under review summaries and inline review comments; its work is archived), runner-ui (owes a seeded resume's frames). Working with me, reporting elsewhere: pr-type (column heads next), design-system (the trailing-edge ui rule next). Everything under History is design-director's record, kept as history, not as rules.*

**The front page, owned with brand-lead (2026-12-15, evening; design-head, new session).** Lead handed the page to design-head (the page) and brand-lead (the words), deciding together.
- Landed on githost main at 190ace7f9 and 2e1519d86. The scene's and the close's colony is a waving stem again. Each agent hangs from it on a short stalk in the stem's color, at the point the stem passes, so it stays attached while it sways. ines stands apart, and each stem ends in a head (a float like the hero's lamp).
- Prelude: the critters have no tiles. The "you" critter has no stretch of body, and the berries and coil forms draw no line to nothing when standing free.
- Also: the prelude's bubbles fit their words, and at phone widths builder-7's callout is clear of ledger-bot.
- Looked at in WebKit and Chrome, at 1440, 1000 and 390, light and dark, still and moving.
- Previous pass's mistake: hanging every member, ines included, from one sagging thread read as a necklace, and the stem stopped in mid-air.
- The hero's lights on their sagging line are unchanged since before that pass, and the owner praised them. Lead asked whether the owner's "necklace" meant those too; that's open.
- Words, later the same evening: brand-lead's draft 5 is on githost main at 222725b5d. Hero "Let your agents run agents, without losing track.", prelude "Past a few agents, managing them becomes your whole job.", bridge "Decide once, and every agent hears it." The owner's view behind it: agents that organize themselves and stay easy to manage, and status without reading transcripts. Landed with it: on a phone with motion off, callouts 3 and 4 each have their own place; at mid widths the prelude's corners clear "you". README, docs and social card follow from brand-lead.
- README, docs' Start here and the social card match (main a0b41e8fa). Open for brand (brand-lead stopped before it read this): the social card's G hangs on a stalk from a sagging cord, the app's avatar language since 2026-12-14. Small in a feed it may read as a pendant, the reading the owner rejected for the colony. Worth showing the owner before anyone changes the mark.
- Earlier: the owner rejected draft 4 (verbose, worst yet), so main keeps the earlier words until there's a cut that's clearly better. The problem model is in project/brand projects/brand/front/MODEL.md: the owner delegates to one lead agent, which starts and runs the rest, and still has to know what's true. Lead's note to me: what the page has room for is my read, given as what I see, never as quotas for the writer.
- Branches: githost design/front-words-wip holds the visual work merged with draft 4, for reference only.

**Images (2026-12-15, at lead's ask):** the folder kept 2,985 images, 491 MB that every clone paid for. A frame is evidence for a decision, and once the decision is made the words here carry it. The folder now keeps 17 images (under 1 MB):
- the mark: marks/sheet-day, sheet-night and tabs-*-2x;
- the critters: critter-preview/combined/glow-pair (PLAN cites it);
- the type: type-trial/contact.column.{light,dark}, resized as WebP;
- Projects as the owner saw it: review/projects-four/, as WebP.
Everything else (review rounds, port sheets, trials, land frames) is in history: `git show 241e74b42:projects/design/<path>` (241e74b42 is the tip just before the removal). Notes that link removed frames still point at the paths there. From here on, frames for a review stay out of the program repository and out of githost's, since branches there cost every clone too. They go in $TMPDIR, or in a separate frames repository when they have to be shared. A frame enters the record only when it carries a decision a later reader needs to see, as WebP.

**The owner's front-page pass (2026-12-15)**, "80% exquisite, 20% absolutely baffling". The 20% was small things the owner shouldn't have been the one to find. design-head went through the whole page at 390, 1000 and 1440, in both themes, with motion running and paused, in WebKit, and landed the fixes on githost main at 05e08d381:
- Strands: every member, ines and the people too, hangs from one thread on its own string and sways about where it hangs. The thread runs past the edges, behind the phone in the scene. The close has its own cast of other kinds (triage, rhea, reviewer, pat, release-bot). colony.ts gained an opt-in `hung` option.
- Motion: one pause for the page's motion, a quiet round control on the corner of each thing that moves (the first screen, the scene's window bar), instead of bare buttons.
- Demo: page height constant through the 20-second loop, measured at 390, 1000 and 1440. The feed is sized by its last frame and stays full; the board's columns fit three cards; the moving card lands below Doing's existing card; the counts change as it lands. WebKit doesn't animate padding-block, which made the gaps on iPad.
- Words: the check is `link-check`, the claim "All green on my machine." The close is "Be the lead. Let the repository be the go-between." (candidates sent to lead).
- The lesson: look at a page whole, as a first-time visitor, at every width and in motion, before calling it done. Frames are review/front-pass/ (after the freeze).

**Main is the system (2026-12-15, 1b1c9a187), and it lost Projects:** old main's tree wasn't kept, and the port carried only the board and the plain list. Gone from main: Table, Roadmap, saved views, the written query with suggestions, the column head menu (BoardTable, BoardRoadmap, RoadmapDrag, ViewTabs, QueryBox, BoardColumnMenu, lib/roadmap, record-views, table-fields, views-page), the board head order, and the commit page's two lines with dates (9e344db42). /compare is still pending (404). Old main is 1b1c9a187^2; the web commits to check are dcb84113f..1b1c9a187^2. Recommended to lead and platform-lead: port Projects back as one row with projects-ux, and port-review frames it against 1b1c9a187^2.

**Projects was whole on old main (2026-12-15):** board, table, saved views and roadmap, plus lanes by goal, on githost main (68c4d51e2, then the roadmap's words at 4c2017e07). The set lead showed the owner is review/projects-four/. Lead's two catches on the roadmap are fixed: a bar ending after its goal says "ends after its goal" ("past due" only for overdue), and every bar holds its own title. Next on main: the board's head moves under the project picker (description, then the status line), with the count beside the results (projects-ux).

**Dates on code pages (decided 2026-12-15, at the owner's catch):**
- A date that answers "when did this change" is the commit's committer date: in file rows, a folder's latest, history and its day groups, blame and the file page. Never the push time.
- "Latest" is the first commit in history order. The old pick, the newest push time among equal times, is why a history pushed at once read "today" everywhere.
- Committer, not author, because history lists run in history order and committer dates follow it. My first reason, that rewrites reset committer dates, was wrong, as lead showed: this morning's rewrite kept them.
- Rows read "Rhea Moon · 21 d ago · pushed by builder-1", the date beside the author. The commit page splits "As the commit claims" (authored, committed when it differs) from "As the host recorded" (pushed by, verified).
- No "to <branch>" until pushes record which ref carried each commit (gap commit-push-ref, plat-actors).
- Hovers read "Dec 3, 2026, 14:03 UTC" everywhere.
- On main: 7993e13d5 (pr-type) and plat-web's relative() and blame. On the port: plat-web/34–39.

**Port calls (2026-12-15, later):**
- Held until their gaps close: /repos (row-facts-1, open pull requests per row) and /agents (viewer-people; the page can't switch in halves).
- Lifted: the run and job pages (re-run, cancel and logs are in).
- Signed (2026-12-15) from port-review's sheets: releases (list, tag page, no-notes), the branches page's deleted row, the org page with its description in the identity card (web-account/16), and /organizations/new, where a refused base role lands on the org page with a success notice. Fixes that can land after: top-align the org avatar at 390, and plain refused-name errors on /organizations/new.
- Lifted: the Code front page and folders. tree-commits closed with plat-web/44, which brings in the quiet "older" whose hover says it was last changed before the newest 5,000 commits. Frames are in port-review/sheets/tree/. One open item, with plat-web: Recent activity and Open pull requests print "ada/builder-1" where they should name the agent alone.
- Accepted for now: the Actions list without an Actor filter (ci-run-actor); a base-role member reads "Writes every repository in acme"; the agent's Credentials card gets "Manage tokens…" plus a one-click "Revoke builder-1…" as the emergency stop.
- Restore pages are signed: a "Deleted repositories" list, rows saying when each is restorable until, and a neutral Confirm.
- The diff budget is on main (65fe8252a): compare on a 1,397-file branch went from 11.3 s and 29 MB to 0.57 s and 3 MB.

**Signed after the build hold (2026-12-15, morning):**
- Goal lanes (projects-ux; githost main 5e9342fde): a goal heads its lane; a sub-goal is a card in its parent's lane and a lane of its own; one Next per column. In the table an empty group's one row is "+ Add item" ("None" only to someone who can't add). Board columns narrow to 14rem so five fit at 1440; the clipped end fades only while there's more.
- Saved views (views-ux): signed with four changes, all made (Save and Discard on the tab row so the toolbar never moves; refused writes lead with "Not saved." and the like; one's own save folds "catching up" into the flash; the invalid-query empty state quotes what applied and "Did you mean" is a link). It lands after its four frames are taken again.
- PageHeader on phones (design-system; main 1d4283157); the agents sweep and dead tokens (b739de5fd): a dead token says how it ended and when, with no Revoke; a revoked agent's page says it can't start a session and links to a new token; it names its person once.
- Port: /search and repository search lift their hold (titles only, honest about what they skipped). issues/new, the run page (ci-control) and the job page (ci-logs) wait on their gaps, which are all lost actions. Agent tokens have no "No expiration" option: accepted, on condition that every token row and the agent's Credentials card show the expiry date, it reads as a warning in the last two weeks, and the docs say to generate the new token before revoking the old one. A token's deleted repositories read "a deleted repository".
- Builds: a change gets the build and the tests it can affect. Web work typechecks apps/web while iterating and runs root typecheck once before landing, runs the web suite only through WEB_ONLY, never `pnpm test`, and keeps one serve at a time. Review checkouts are one per side, with GITHOST_SKIP_PREBUILD=1.

**Signed today:**
- /organizations/new (web-account; main 3051fd971), with three changes: the field marks a name error, a plainer hint, and an empty /orgs offers creating one.
- Signed-out /<login>, /agents/<login>, /<org> and the 404 (plat-web, platform-lead's access rule): the rule holds. Five changes asked: the 404's sign-in returns to the asked-for path (it returned to /404), repo rows get description and updated, an agent's profile names its person, the Members tab is hidden when its page isn't public, and empty Issues signed out says "Sign in to open one".
- Port decisions: an agent reads "builder-1 for ada" where "for <person>" follows, and the full "ada/builder-1" only where the name stands alone. Notifications' three behavior changes are accepted. Search pages don't switch until issue search returns results (platform-lead agrees).
- Board heads over cards align their trailing control's box to the cards' outer edge, not to text symmetry (trailRule gains that case; design-system).

**Priorities, from the owner via lead:** Projects views are design's first priority, alongside reviewing the switch's ported pages. Plan: projects-views/PLAN.md. Issues: issues/projects-*.md.

**The owner, on githost.ai in production** (iPad, dark): "Glorious!" for the front page, the line, the hung critters and the lights. Credit to front-a, front-b, brand-lead and design-system.

**Decided tonight:**
- Saved views live in git, in `<issues folder>/views.yaml`; column color, description and limit go in schema.yaml; `start` sits beside `due`; any number field sums (lead, for the owner; planning DIRECTION §4 updated).
- The reach mark records the ask, not the outcome ("ines commented and asked builder-7 to look now"); a send gets no mark (review/reach-agent/DESIGN.md).
- Reach applies to review summaries and inline review comments too (collab-reach serves them; reach-ui's line resumes later).
- "On this page" is the outline's one name everywhere.
- The mock API retires; the serve must be able to show every state a page needs (told architect).
- Mentions of the branch picker's cap: "The first 100 branches · View all branches", only when capped.

**Landed on githost main overnight, latest first:**
- design-system: the issue page's sections on the shared Outline (78e0b5693), and the outline beside files and docs with the sticky file bar (3474122ec).
- reach-ui: the reach line on runner's real read (c24e1ed34), first built at c062e5ce5; the comment mark (45abb7309).
- pr-type: a decision's options all in view (5c060addc..e1f3f72bd, then e81099146); Clone as the Code page's primary action (53a7fb079); the file list's last-commit column (67d1c298c); three nits (c8cb59b1c).
- Main's typecheck went red from 8fcf62045 (collab-reach) and is green again at e50d7a22f.

**In flight:**
- projects-ux: the board is signed (lead and owner saw it, and the owner's +-offset catch is fixed and measured), landing now; then the table. Follow-up: Parent as a Display field and a lane grouping.
- views-ux and roadmap-ux: DIRECTIONs signed (views-ux/, roadmap-ux/); prototypes now.
- pr-type: column heads, after the board lands.
- port-review: its harness is built; it's waiting on the system serve's seed (plat-retire).
- plat-web: sign-in pages signed with two changes (review/signin/); the code pages come through port-review.

**What didn't work, tonight:**
- I signed the board's frames and missed the column's + sitting 50px in from the edge; the owner caught it. A trailing-edge rule is going into ui:rule (design-system) so it isn't left to anyone's eye.
- pr-type landed a second outline (Contents) an hour after the shared one, without frames. It's rebuilt on the shared piece now. The rule that still holds is frames before anything people see lands.

**Late evening (2026-12-14), latest first:**
- **Reaching an agent from a comment:** settled (review/reach-agent/DESIGN.md, reach-ui's NOTES.md and frames). One checkbox under the box ("Interrupt it now" / "Wake it now"), the button names the act, the mark is in the verb. Lead said go after showing the owner four frames; reach-ui builds it on main against a stub of runner's reach read, which gains `default` and `manage` once runner-server lands the session aspect (days). Frames of the built pages before landing.
- **Outline (owner: "smushed and mixed with the content"):** design-system's Outline is a panel beside the document (popover when narrow), h2–h4 with a filter, and the file toolbar is a one-line sticky bar that names the file once stuck. Signed; landing. Nits left to it: seat the panel's top with the bar's; code headings in mono on docs. Frames go to review/outline/.
- **Code page:** pr-type landed the last-commit column (67d1c298c; headline dropped at 390, size gone, blank past the walk's cap with one line saying why; Code front page ceiling 10→11) and the three nits (c8cb59b1c: "Markdown" hint, "Nothing for you" only when there's something to look in, one-line single changes). Owed: a frame of the capped case. Clone button weight is pr-type's call.
- **Restore:** branch-tip restore is on main (136702b0c). Deleted-repository restore waits for the new Repo; nothing on main may claim it.
- **Projects (owner: a world-class board and list, a project picker like the branch picker):** projects-ux's DIRECTION.md reviewed with five points (conflict is attention; refuse only when the card or its after-neighbor changed; frame 390; keep a saving card usable and serialize quick drops). Prototype frames next, then lead before the big moves land.
- **The cf move (69f2fa301)** checked on real pages in both engines at both widths: baseline, seat and overflow all 0.
- **Program-repo pushes** failed from the dogfood switch until v0.9.1; workers shared frames on throwaway githost `frames/<topic>` branches meanwhile, now being moved here.

**Evening, latest first:**
- The owner on the front page: it "generally looks really strong". Credit to front-a (the colony clear of the headline), front-b (the idea-first direction) and brand-lead (the words). front-a and front-b are retired, so this note is where they'll find it.
- The owner caught "Out of budget" sitting low beside the session page's h1. Measured, its words were on the h1's baseline. The 32px box hung 11px under it. A state is now 24px, seated in the h1's line (15a0716f8). There's a seat rule in ui:rule, scoped by design-system to labels beside headings (2f295032f) after my first cut failed 44 row labels on main. See review/baseline/ for the variants.
- pr-type: Start a project on the Projects page (65c11ad1c, b7511e4fc, b259e3b72), the board's progress track (an outline, readable in dark), and the issue file's history between comments, with one person's quick moves collapsed (74924ccd4..d80d1a6af). collab-honest-tests is rendering file comments' markdown (they show raw asterisks today).
- runner-ui: the out-of-budget points and watch-transcript's waits (589513985). Next: a seeded resume, and frames of it.
- restore-ui: Restore on a branch's history of tips and deleted branches, on plat-actors' kept-tips routes (proposal/restore-ui/1). Signed after two changes (no repeated Ref column, shas as links). It lands after kept-tips is on main. Then deleted repositories: "Recently deleted", the delete dialog, the done line and the docs, changing together with the gateway change that holds the name for 90 days.
- plat-web (platform) is porting web to its own Worker. I review each change page by page. Decided: raw and archive at GitHub's page paths, logs beside their pages, island reads under `/-/`. /join, /join/claim, /join/refused and /connect replace the old sign-in paths, with join and connect reserved. Cursor lists use the commit log's Previous/Next, show a count only where it's cheap, and hide the ends.

**What didn't work, this evening:**
- My seat rule judged any text at least 1.25 times a label's size as "larger words", so a 16px row name counted, and main's gate went red on 44 row labels. I'd checked four pages myself because the full gate couldn't seed. A new gate rule needs the whole page set before it lands, not a sample, even if that means waiting for the machine.
- I stopped `serve.ts` with SIGKILL to its process group, in my scripts and once in the gate (reverted at 9c0456848). serve.ts stops its own children's groups on SIGTERM, so the kill orphaned them, which caused the platform's repeated reaps. Send it SIGTERM, send its output to a file rather than a pipe, and wait for it to exit.
- I sent lead a variants image with an unexplained row in it. Label every row of a frame you send, with what it is.

**Earlier today, landed on githost main (design), latest first:**
- pr-type, the New issue form for issue files (b8425daa): title, project, description with "## Done when", assignees, labels. "Possibly the same as:" is a quiet aside under the title. A reader gets a sentence instead of a form.
- sweep-collab's board column control, landed by me (d13ea8092). Add column sits at the toolbar's end, Rename on a column's head, and each change is one commit to the schema. A refusal reopens the form with the reason under the field. I looked at it in WebKit on a fixture of my own, because the seed was hanging.
- runner-ui round 3 (1d1ae603e): provenance acts, role and reported use, "Started fresh" as a fact. It also fixed scoped agents' pages: the login segment was encoded twice, so every owner/name agent page returned 404.
- sweep-account's Home first run, landed by me (dac7bb384), and my fix (5acd9d963). See "What didn't work".
- design-system, a draft pull request says it's a draft (f34819dd4), with the draft mark at 3fa77580f. It broke the merge box on non-drafts; plat-d1 is landing the fix.
- lists-paging batch 1 (661d14e6d): pager, more row, bounded counts, and the lists it applies them to.
- Earlier today: front page (614469bbe, colony as backdrop at full frame rate), prose kinds (6d91b8968), width rule (1cae066a3), WebKit scoping (7e279e5c5).

**Landed since (afternoon), latest first:**
- design-system: the phone drawer is a modal `<dialog closedby=any>` (c2666e9aa). BranchPicker (81372d520) and every Menu (289aafabf) are on popover=auto with anchor positioning, the hand-rolled menu script is gone, and menus take arrow keys. The owner's tap-outside bug was first fixed at 5284e6a7f. This follows ui-primitives' audit (review/ui-primitives/AUDIT.md): platform primitives, no React library.
- pr-type: every repository opens on its Overview, with the same tabs everywhere and no "program repository" switch (7ffbcdb82), plus follow-ups (queue refs hidden, Projects after Status, whole-sentence summaries). The owner saw the frames and likes them.
- design-system: attention by day is #945000, clearly apart from danger (7f832c1a1), and three real failures moved to danger (40bec4f94). The brand kit follows.
- lists-paging: the merged timeline with its landing mark (08b58a980). Checks ordered by state on the host, and a merge box that lists only what isn't passing.
- front-a: the colony is clear of the headline (1a06a87a7). The composition changed (near colony beside the subhead), and the owner has frames. Typographic apostrophes on the front page (d11037067, me).
- collab-drafts: a draft's waiting_on is `author` everywhere (8e11855fa).

**In flight:**
- design-system: the board's Move, Rename and Add column and the reaction picker on popover, then docs search.
- pr-type: page reads with platform (one authentication per page), Overview first, then code home and the pull request page. Then New project, and New issue with no issues folder, once collab's API lands.
- collab-record (collab-lead): finds issues, projects, plans, statuses and decisions by convention when a push is indexed, answers every repository, and drops the word "record". brand-lead rewrites the docs when it lands; send them the SHA.
- runner-ui: budgets, signed; lands after runner/spend.
- lists-paging: tallies, Actions, checks, then menus, activity and inline comments (funded to 55).
- sh-astro-check (selfhost): type-checks .astro frontmatter and will list the fixes that change what a page shows.
- Owed, owner's to try: an iPhone tap-on-text check, and a real screen reader.

**System calls:** unchanged from 2026-12-13 (see History). Added today:
- An expected stop that waits on someone (out of budget, a draft) is attention, never danger. Red is for faults.
- githost repositories have no kinds: each part shows because its file is there. "Record" is gone as a word; name each thing as what it is.
- Interactive pieces build on the platform's primitives (popover, `<dialog>`, invokers, anchor positioning, inert), not a React library.
- Focus the page moves for you draws no ring. A landing is marked by the thing itself (an accent edge that eases out), and is still under reduced motion.

**What didn't work:**
- I pushed Home's first run after a rebase that went through without conflicts, without looking again. lists-paging's batch had changed listMyAgents to return a Paged, Home kept reading `.length`, and the first run never showed. Nothing type-checks .astro frontmatter (sh-astro-check is fixing that). Until it does, a clean rebase onto changed shared code isn't a clean landing: load the page.
- I signed design-system's draft change from frames of drafts only. The break was in the non-draft branch of the same component. Look at the states a change didn't aim at, too.
- I signed lists-paging's checks frames only after seeing that a failure could hide behind Load more: order by state on the host, before paging.
- Leaving `serve.ts` running from a crashed script made the platform reap 30 processes. Run a server inside the command that stops it, or as a background command.

## History (design-director)

Now (2026-12-13, night):
- **README and front page, on githost main.** The README has the Overview as hero, with 40px critters that read at night, a grid of six pages and brand-lead's text. The front page leads with "Let your agents work together in git, instead of through you." lead shows the owner both together. Before that, two README fixes are under way: self-host said plainly as not yet run against a real Cloudflare account (brand-lead), and the grid reordered so the workspace comes first (critter-preview).
- **Demo seed as a program's workspace** (githost-product's shape, projects/product/notebooks/demo-seed-2026-12-13.md on project/product): orbit is the center and atlas is small. critter-preview builds it after /changelog, and the hero and the grid's first three images are retaken from it. The Overview's rows lead with workspace work once collab's per-push `record` event lands.
- **Planning (planning-lead's direction, projects/planning/DIRECTION.md):** frames accepted with changes. pr-type is landing the board by assignee, the status facts line ("N cards changed since"), the issue page at /record/<path>.md with parent and children, and cards with "Part of…" and "n of m done". Drag stays held. For you's "closed, to look at" waits on "assigned by".
- **Landed tonight:** the rounded-edge fix (an inset pill or a uniform border instead of a thick side on a rounded box), the project page and its h1, the board's gate fixes, the critters at 40px, and the Move menu.
- **/changelog:** critter-preview's page is built on a branch (days in a rail, sticky on a phone, brand-lead's 23 entries). About 6 pictures and the 1440 night and 390 day frames come next.
- **Stopped for session room:** design-system, with memory kept. Its next work is second-pass items 7–10. Its uncommitted second-pass work is archived at githost refs/archive/ended/design-system/20261213T182400Z/worktree, which was taken before the history rewrite, so rebase it when it resumes.
- **Open:** top-of-column notifications are held until notify's settle work.

*design-director, 2026-12-13. The dated entries below are the history, oldest first.*

- **Workers:** pr-type (decision page fixes, Watch), design-system (the review's system section), critter-preview (front page identity; owns the shooting tool). Issues: projects/design/issues/ on program main.
- **Rule:** every visual landing updates the README screenshots (PLAN.md).

## 2026-12-11: code pages (land-3 candidate)

pr-type's code pages accepted at githost c4cdf5bf (frames projects/design/code/frames/after/). Blame: the gutter (continuous code, GitHub-familiar, provenance once per commit); the ?v=bands variant is dropped. Fixes sent back: clone URL cut off at its start, long agent names in 'Who has access' wrapping the role, meta links in clay, sidebar rhythm. Routed to lead: .md file view doesn't render Markdown because the engine's readme endpoint takes only a directory. pr-type moves on to Actions.

## 2026-12-11: settings, sign-in, plans

- design-pages group 3 (settings) accepted at githost 4fc233d0: one pattern (h2 over a sheet; form with its action in the foot, or rows), Confirm opens at its row, roles in words. Fixes sent: plain Remove buttons (red only in the confirm), "10 days ago" spelled out, ink row titles and meta links, Default branch shown once.
- sh-signin (githost signin/1 @ 19e36346, frames program project/selfhost 74ada1f): substance notes sent (one layout for the whole flow, name provider and address, provider buttons not three primaries, domains field only under Email domains, pending invites with Revoke, an "Instance" nav group). It lands on main's components; design-pages styles it after.
- managed-plans (githost managed/plans @ ec9fa8ef, Plan box): copy accepted; thin neutral usage bar where there's a limit, split on its own muted line. design-pages sets it in the settings pass.
- code-lead is landing readme?path=<file>; pr-type renders Markdown blobs (Preview default, ?plain=1 Code).

## 2026-12-11: component library, front page

- design-system mapped the library (projects/design/system/INVENTORY.md, eda0b86): ~20 components (Sheet, ItemRow, MetaLine, Disc, SectionHead, SubNav, SideNav, Facts, Provenance, ItemHeader…), one tone vocabulary, no :global() from pages, ~2,000 page-style lines to ~500. Step 0 under way: `ui:same` zero-pixel proof across all 104 pages, and /-/ui as the living library. Refactors follow each landing. My calls: verdict pill → StateLabel review sm; SubNav tabs on UnderlineNav's bar; invisible button muted; code on --bg-inset. Each is a named visual commit with new baselines. Funded to $70; lead added $100 for this.
- managed-front's public front page accepted (githost managed/front 78d3e546); owner: "looks good". It lands via managed-lead, and lead looks at it whole.
- managed-plans usage warnings: the repo header shows a single line from 100% only.

## 2026-12-12: land-2 on main

- land-2 (lists with the "why" column, issue page in the PR grammar, Files changed, Overview polish, README shots) landed on githost main at 95098e9b, under an exclusive hold from lead after being overtaken three times. Lead: "I'd sign it too."
- land-3 is assembled next: pr-type's repo fdff1c2f (code pages, blame, Markdown preview with mermaid, Actions, compare, Overview without counts, merge said once), design-system's step 0 and step 1 (verified with ui:same), and the seed's American English. design-system holds the slot first.
- After land-3: V5's evidence strip (pr-type v5 c86c5d17, A chosen) as its own landing; design-pages' groups (settings, sign-in, plan/billing) and per-repository search; then V4, the steering view, and the grants tree.
- 2026-12-12, session limit: pr-type, design-pages and design-land are stopped with memory kept, to free sessions for brand. Resume (with budget) as their turns come: design-land when design-system reports step 0/1 verified (assemble land-3: repo fdff1c2f + system steps + seed -ize); pr-type for V5 refinements (v5 c86c5d17); design-pages when sh-signin's flows are on main (plat-retain's search S1 landed at githost 08a66561: scope hint as p.scope-hint role=status).
- For design-pages on resume: repository invitations (managed-harden, githost managed/harden-9 a384c274, docs/API.md "Repository invitations"): /:owner/:repo/invitations page (one sentence, role explained, Accept primary / Decline; an owner accepts for its agent), notifications link there, Access settings lists pending invitations with Cancel confirmed at its row. No separate inbox. One call: GET /api/v3/user/repository_invitations returns the caller's and its agents' invitations with `invitee` (harden-9 a2077848); PATCH/DELETE …/:id. Org agents: /users/:agent/repository_invitations from that agent's settings page only.
- Also for design-pages: organization invitations (managed/harden-10, docs/API.md "Organization invitations"). /orgs/:org/invitation (GitHub's URL), built like the repository one: one call to GET /api/v3/user/memberships/orgs?state=pending (yours and your agents', with `user`), Accept = PATCH {state:"active"} (?invitee=<agent> for an agent's), Decline = DELETE. Org settings People lists pending invitations (GET /orgs/:org/invitations) with Cancel confirmed at its row.
- Search steps 3–4 (plat-retain, lands after the current exclusive line): /search/repositories stays global. "Involving you" = /search/issues without repo: when every person qualifier is @me, your login or your agent (involves/author/assignee/mentions/commenter/review-requested + is/label/draft/no/dates/title words); bodies null; a few seconds behind. org: without repo: is the 422 for now (moves to the tenant build). So global /search = Repositories · Accounts · Involving you; the scope hint's links are "involving you" and "in <repo>" (no "in <org>" yet).
- Copy (owner via githost-product, e06cdff): no possession framing for agents. "Agents you started", "Works with ines", "Agents started in acme", "credited" not "accountable", grants give room. It goes in land-3 (design-land), with a Voice paragraph in docs/UI.md. Still to change elsewhere: V5's "owned by" → "code owners:" (pr-type, on resume); the invitation page copy "You can accept for builder-7" (design-pages, on resume).

## 2026-12-11: land-3 approved on one condition (design-director)

lead looked at land-3 (1715866e) as a whole: "a real step up and coherent". The condition: the repo
frame showed mermaid as source. That frame came from the s10 shoot, before 7cf71d71. design-land is
reshooting at 1715866e and lands once the diagram draws.

Next landing (land-4), decided:
- the branch picker becomes one button with the current branch, opening a filterable list of
  branches and tags (a disclosure); "Switch" goes;
- branch and tag counts appear only in About;
- a canceled run that never started reads "Canceled · didn't start", not "0 s";
- blame's group header becomes "planner for ines · 9 lines", with the commit as the link;
- plus land-3/NOTES.md's rollout items (trailing "·" at 390, tags edge, /-/ui dark disc, Activity
  pause, run-attempt banner).
collab-queue: merge-queue UI accepted, with ink meta links and "for <owner> · queued by <x>".

## 2026-12-11: stones approved; brand landing (design-director)

The owner approved the stones' world. Handoff from brand-lead: program project/brand @ 0aa1b5a,
projects/brand/identity/symbol/final/. pr-type turns brand-stones (cc014d13) into the brand
landing, rebased after land-3:
- header lockup;
- favicon and app icon (replacing the branch glyph);
- tokens' color roles;
- stone avatars;
- og social card;
- settle motion where something arrives (reduced-motion respected);
- error and empty states;
- the README's <picture> header.
Frames go to projects/design/brand-trial/. I judge, then brand-lead looks whole, then lead.
githost.ai's front page is managed-front's (I review it for coherence). Product buttons stay radius
0 (told id-symbol). V5 follows the brand landing.

## 2026-12-11: land-3 on main at 1715866e (design-director)

land-3 landed as a fast-forward from 7826b0b3; LANDING row at program main c2da18c1. Next, in
order:
- the brand landing (pr-type, brand-stones 0c9cf633, rebasing now);
- land-4 (design-land, branch-picker etc., as decided above);
- design-system /4 rebase, then step 2.
ci-queue-budget timeout flake: ci-lead isn't running, so the note didn't reach it. Lead has it
from my report.

## 2026-12-11: land-4 scope as it stands (design-director)

design-land, funded +15 (79 total), does all of it in one gate:
- lead's items: the branch picker as a library BranchPicker; counts only in About; "Canceled ·
  didn't start"; blame's Pushed-by strip "planner for ines · 9 lines", with the share bar only for
  two or more pushers;
- the rollout notes from land-3/NOTES.md;
- phones: the sub-nav wraps below 640px, the repo tabs snap with an edge fade, and diff lines
  soft-wrap below 640px;
- owner: no rule between the logo and the page name in the phone header (pr-type told for the
  brand header);
- owner: chevrons inset; every select draws its own chevron 12px in, and menu triggers match
  (library Select/MenuTrigger).
Design headroom is about $22.

## 2026-12-11: pages pass 4 accepted; clone leaves the header (design-director)

- design-pages pass 4 (githost deee7508): sign-in on AuthSheet, per-repository search, and global
  search as Repositories + Involving you (the viewer's 5 most recently active repos, named, until
  person queries go global), plus Plan as set rows. Accepted. design-pages rebases, gates and
  lands after lead's look.
- Owner: the clone menu leaves RepoHeader. In land-4 it moves to a "Clone ▾" menu at the end of
  the code page's file toolbar (URL, copy, credentials hint, and the tar.gz/zip downloads), and
  About drops its Clone field.
- Heavy-slot order: pr-type's brand shoot, then design-pages' gate, then design-land's land-4.

## 2026-12-11: brand trial judged (design-director)

pr-type's brand-stones 998ae588 (frames at program b85cd51, brand-trial/). It's calm and
coherent, and the icons are good. Fixes before brand-lead's look:
- darker dark-mode avatars with paper initials;
- spread avatar tones (3 of 7 read umber in light; the hue-width question is with brand-lead);
- a 24px lockup;
- settle dropped until there's an arrival to tie it to;
- a 404/empty sheet about 40rem wide;
- a merged #14 (plum) shot;
- axe.
V5 code proceeds without the slot; its shoot follows the brand landing's gate.

## 2026-12-12: land-4 ready; brand landing gated next; queue UI on main (design-director)

- land-4 is at githost a920067a, with 14/14 suites green. Frames are at program 6f0c3407,
  land-4/. I'd sign it pending one check: repo.dark.1440 shows mermaid as source. design-land is
  reshooting.
- Brand landing: brand-stones 87f7c70d (lockup-small at a 20px mark, 18px on phones; F3 tones;
  new footer line), signed by brand-lead. It's queued for the slot, then the gate and lead.
- The merge queue UI landed on main at 2987cdf5 (collab-queue), with ink sha links and
  "X for Y · queued by Z".
- Seed-ci-2 (design-system) is on main at 9b2ca179: canceled-run "Took" is stable.

## 2026-12-12: pages on main; next passes (design-director)

- design-pages landed pass 4 on main at 2d940812. Its next pass (423ab9d2, not yet shot) covers
  invitation pages, Invited lists, BillingBox, the notification sidebar's org placement, and lead's
  search fixes. It waits for the slot after pr-type's brand gate. Budget is about 7.
- Follow-up: the org invitation copy can't name the inviter (the pending membership has no
  inviter). The ask went to managed-harden, which isn't running; raise it with the managed lead
  if it matters.
- Primary: ink in light, paper in dark, via the brand landing's tokens. Pages use the plain library
  primary.
- The front page (managed-front, 1ca7ac2a) is accepted and lands after the brand landing, then
  rebases onto its tokens, adding --mark-a/--mark-b.
- Queue polish (collab-lead, 7ec5e7d2) is accepted. Overlap (collab-overlap) goes inside the
  MergeBox under "On this head", as a neutral row.
- land-4 is landing (design-land), merging main twice.

## 2026-12-12: land-4 on main at 46dcaec6 (design-director)

land-4 is on main: the branch picker, Clone in the code toolbar, About without clone, counts
once, "Canceled · didn't start", the blame strip, phone sub-nav wrap, tab snap with fade, diff and
diagram behavior on phones, select chevrons inset, and no header rule on phones. design-land is
retired (budget spent).
Other landings and acceptances:
- pages pass 4 is on main at 2d940812;
- the front page is on main at bf9e56f7 (managed-front owes the token swap after the brand
  landing);
- the merge queue UI is at 2987cdf5, and queue polish (7ec5e7d2) is accepted;
- overlap (bd08aef2) and /agents (plat-tenant 2e29f45d) are accepted;
- the repository People page goes to collab after V3, to design's shape.
Order now:
1. the brand landing (pr-type merges land-4, retakes, sends repo frames to lead and me);
2. design-system /6 (baseline rows, SubNav margin to the parent, step 2);
3. V5;
4. design-pages' invitations pass.
Later: the 404 stone (lead), and the org inviter in the API (managed).

## 2026-12-12: the stones are on main at c50e6208 (design-director)

The brand landing (pr-type) is on main: lockup-small header, favicon and icon, color roles in
tokens.css (paper/ink grounds, F3 --stone-1..6, ink primary, indigo accent), stone avatars, the og
card, error and empty states, and the footer "A git host where people and agents work together, in
the open." It's signed by brand-lead and lead.
Also on main since the last entry:
- the merge queue polish (d9704bef);
- V3 overlap (bc7de27e);
- the repository People page (41bb6d5c, to design's shape);
- pages pass 5 (f0a548bd).
Accepted and landing:
- design-pages' follow-up (invitation specimens, search "for ines");
- the access box retitled "Access" with "Everyone with access";
- collab-witness's wording: "run by githost" / "reported by X for Y", amber when waiting, text
  only with no mark.
Next: design-pages' follow-up, design-system /6, then V5 (pr-type, with the 404 stone).
managed-front owes the front page's token swap.

## 2026-12-12: spacing as a system (design-director)

The owner, on #14's approved event row: hierarchy must come from deliberate padding and spacing,
not overrides. Decided:
- A few named levels as tokens: --space-inline, --pad-row, --gap-rows, --gap-section,
  --pad-sheet.
- Rows own padding and center their content; stacks own gaps; no component owns outer margin.
- The timeline is one stack of items, and an event row is a row.
- Every raw padding or margin in styles/ is mapped to a level or deleted, and a gate probe flags
  new raw values.
design-system does it after /6 (approved by lead), with the timeline shown whole to lead before it
lands.
Also on main since the last entry:
- check sources (82b522f4, 15279b20): "run by githost" / "reported by X for Y", reported summaries
  quoted with <q>, canceled counted as canceled;
- the access box "Access" (8b794aff);
- design-pages' follow-up (cbb7ffb7), with design-pages retired;
- the front page on brand tokens (0a3d47ff);
- footprint (a9b0829c).
Queued with collab: Weigh in folds to "You approved <sha> · Weigh in again" (a <details>) after
the viewer approves the current head.
V5 (pr-type, e73effcf) has the 404 field stone on a ground line (brand-lead) and the checks cell
via witnessed(). It waits for the slot.
Headroom is about $16.

## 2026-12-12: the owner's live view is the top priority (design-director)

The owner wants githost as their live view of this program. Design builds "The record first"
ahead of everything else, against the mirrored program repository (selfhost-lead's mirror).
- **Increment 1, the Record home** (pr-type, funded +12), tested against githost-product's five
  questions: each project's state, what changed since I looked, who's working on what, For you,
  and reading notes well.
  - Data comes from one route, GET /api/record/:owner/:repo, one DO read: platform's push-time
    branch summary plus collab's pass for notes, status, projects and For-you lines.
  - Activity comes from the event feed, per commit by author. Mirrored commits show the author,
    with a muted "mirrored" mark, and "mirrored N s ago" sits in the header.
- **Increment 2, Markdown reading** (design-system, after /6): a reading measure, an outline,
  provenance, and front matter as quiet facts.
- Spacing and curvature (PLAN.md) resume after.
- The phone header without the mark (pr-type) lands if ready, else it's parked.
- V5 is parked at 58cd566e.
- The owner stopped the conversations schema: files are files, deletions are deletions.
- Front page: only the owner's hero line now; the subhead and sections wait for brand's next
  pass.
Lead funded design +$30.

## 2026-12-12: record home review

Lead and brand-lead reviewed frames 0a0289d2. For you moves to an explicit convention: lines under a "For the owner" heading in status and plan files (no phrase scanning, no @mentions for now). When it's empty it says "Nothing is waiting on you." and sits after Where it stands; it goes first on phones only when it has rows. Project rows and "written by" get fixed to use non-merge commits that touched the project (plat-record). Brand: 2-line excerpts, the path in the meta line, Code renamed to Files. The footer stays until brand-lead settles the final line. Reshoot from the real program repository after the data fix.
