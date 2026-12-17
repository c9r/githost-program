# Keys: the status as it grew, 2026-12-15 to 2026-12-17

*keys-lead, 2026-12-17: STATUS.md as it stood before it was rewritten as the present only. It keeps the dated rounds and the reasons for the decisions listed in STATUS.md. Read it for why, not for where things stand.*

*keys-lead, updated 2026-12-16. The plan is product-head's: `projects/product/secrets.md` on project/product.*

**Done when:** on githost.ai, a CI job with its workflow file unchanged and an agent's session each use a saved key for
a real service, without the key ever being where their code runs, and whoever saved it can see who used it and take it
away.

**How we work now (lead, 2026-12-16):** what's built is switched on and used on githost.ai, by us, and problems are fixed
in the product as we find them. No switches or holds kept to guard against risks we haven't sized. So the key pages are on
everywhere, and the lists below of what must hold "before switching on" or "before a real key" are work to do soon, not
gates. lead dropped "no real key on githost.ai until one container per job", for agents and CI alike.

**Goal now (lead, 2026-12-16): githost publishes itself.** githost's main and v* tags reach the public GitHub mirror (c9r/githost) from githost.ai, through a saved key the door holds; seen on githost.ai with a real push, and agent-programs' own publishing loop for githost's code switched off.

**The previous goal holds** (keys for agents and CI, seen with real keys on try.githost.ai and run.githost.ai, 2026-12-16; lead accepted it without a githost.ai repeat). Details: [notebooks/door.md](notebooks/door.md). The history of how we got here follows.

- **The certificate question is answered.** On Cloudflare, all 18 programs used a key through its stand-in with our own
  swap code. The run, what a call costs (about 40 ms more against one stand-in object; the real path isn't measured)
  and what isn't shown (a whole `wrangler deploy`): [notebooks/door.md](notebooks/door.md).
- **Using a key** (keys-door): the swap and the hiding of a key in answers are on main at 6494928e3. The registering branch is
  on main too (8eed808db), passed by rev-authority: at each container start the engine reads the agent's keys once,
  makes a stand-in for each and sends each host's calls through the door. Quiet without a saved key; its list call answers 404
  until keys-store's /8 lands. Names that would change what a container runs are refused, by one list in
  `@githost/lib/key-names` once /8 is in. A key given while an agent runs works from its next start; one taken away stops at
  once. Not in it yet: CI jobs, and gathering a container's waiting requests into one call.
- **CI jobs:** keys-store's half on main (c7b904b70); keys-door's on main too (8edcb1652, after jobs-apart). The pump is on main too (keys-store/18, f3dc71588): a trusted run's job gets stand-ins for keys given to "Workflows in this repository" only; taking workflows away fails the next use; keys end at stop independently of the container. Left: the CI run on try (keys-door). As designed: the engine asks keys-store for the keys a dispatch may use, puts a stand-in in `secrets.X`
  for each name the workflow uses, and sends the job's calls through the same door. A workflow secret with the same name
  wins, and the job's log and the key's page say so. Each use checks the run is still live.
- **Keeping a key** (keys-store): on main up to /7 (754ef1406): stopped and ended agents refused, the token rule, who made each
  token, the known services, the engine's list, up to 32 uses a call, shared questions with a 5-second limit, the record of
  every change, and one agent's keys across repositories. /8 is on main too (b63cbf832): one list of refused names, `GH_TOKEN`, plainer words. /9 too (20bf08e6f): an agent's keys
  across repositories for its container (first 8 repositories, 32 keys). /10 too (c7b904b70): keys for CI jobs, a job's
  right ending when Repo ends the job. /11 too (7b71d06088): the record of key changes outlives a purge, copied to the owner's Tenant before the keys object empties, and transfers and purges name who did them. The record of use is on main too (cbfa39211): `GET …/keys/{name}/uses` and `lastUsedAt`, who used it and when, sent or refused, one row per hour per agent or job, host and call, never the path; keys-web shows it on the key's page after /4. /15 too (1c6f26523): fine-grained tokens reach Repo, which decides by secrets:write. /14 too (f473d13f4): an agent asks for a key it lacks (`POST …/keys/asks`; people list, answer, decline). An answer needs the person's own `where`, never the ask's; 3 open asks per agent, 20 per repository; each ask carries `usual`/`usualHosts`, so the form fills in a known service's host, compared whole. /16 too (d2ab59d4d): an answer whose value looks like a known service's key, sent elsewhere, is 422 `looks-elsewhere` until the person sends `sure: true`, audited as `sentDespite`. The refusal checks are on /17. Next: keys-store wires the CI pump to startJob/endJob.
- **Seen working with real keys, the agent half (2026-12-16 05:02 UTC, try.githost.ai at 7dcaf2573).** An agent in a container used a Cloudflare account token (wrangler, curl) and a githost.ai token (curl, python, git clone) through the door. About 20 attempts to get them out found nothing. A use adds about 72 ms at the median, roughly $0.0000006 in requests; CPU is unmeasured. All cleaned up. Details: [notebooks/door.md](notebooks/door.md). Then (05:51 UTC, try): the saver saw who used it on the key's page and took it away; the agent's next call, 7 s later, got 403 and the record shows the refusals (pictures/key-uses-*.png). **The agent half of the goal is seen working.** Still to see: the CI half (both halves on main; the pump next). gh isn't in the agent image (asked of runner-cloud).
- **Publishing (2026-12-16).** Lead gave keys the "publishing to GitHub from githost.ai" row of projects/runner/notebooks/switch.md. Per product-head, publishing is githost's own mirror to GitHub with a saved key, from the engine's container; the credential comes from agent-programs. GitHub keys, when they come (lead agreed): two, never one. Publishing gets Contents and Workflows write and is given to githost alone. A testing token, if ever needed, gets Contents, Actions and Workflows write, no Releases, and is given to named agents. No testing key now: containers run the suites they touch, and CI on githost.ai is close (lead). agent-programs: GitHub can't mint fine-grained tokens by API, so any key would hold the owner's gh login (repo and workflow scope, every repository) narrowed only by the door's call list: the testing key gets git on /c9r/githost.git and api.github.com /repos/c9r/githost/actions only, with a short `until`. Its exact list was sent to runner-cloud and agent-programs on 2026-12-16.
- **Which keys a CI job gets (2026-12-16, keys-lead, from rev-authority's review of keys-store/18).** Only keys given to workflows: "Workflows in this repository" is one of a key's users, given and taken away by whoever may give the key, shown on its page and in its record of use. `names:null`/everyKey covers only those keys. Why: otherwise a key someone gave to one agent reaches every workflow any writer pushes, and the saver loses the say over who uses it, which is the goal's last clause. Answering an agent's ask never gives it to workflows.
- **For agents, everything is on main.** What's left to see it work: a githost.ai deploy from 20bf08e6f or later with
  containers on and the two key values, then one real key (asked of lead; a GitHub token for a throwaway repository costs
  nothing), then keys-door's run with it.
- **An attacker got a key back through keys-door's swap** in its test setup (2026-12-15): an answer still compressed was
  searched as it was, so the key inside wasn't seen. That and two more ways I found are closed, and downloads arrive
  untouched, checked by hash on Cloudflare. At 6468b9b0 the door asks for `identity` and sets
  `encodeResponseBody: "manual"` on its `fetch`, so an answer labeled as compressed still is (measured on Cloudflare by
  keys-door, [door.md](notebooks/door.md)). `content-length` goes too
  when Cloudflare unpacks an answer.
- **The next deploy needs two new values,** `KEYS_PUBLIC_KEYS` (repo) and `KEYS_PRIVATE_KEYS` (engine), kept once made: with
  a new pair, no key saved before can be opened.
- **Before the engine's way in is switched on:**
  1. A stopped agent is refused. plat-retire's stop-mark-1 has passed rev-authority and isn't on main yet; then
     keys-store's check has to read `stopped`.
  2. The engine takes the caller from the container it started, never from what the container says.
  3. `/tokens/replace` on a limited token is refused when the agent, or any agent below it, has been given a key; a
     signed-in owner may still do it. Its holder would become the agent, or a lead that can start and direct one with a
     key. The agent's home keeps which repositories gave it a key, written before the use and never cleared
     automatically; if it can't answer, the replace is refused. keys-store builds it. This replaced a wider rule (a mark
     checked on every way to a token): the other ways give nobody more than they had.
  4. Giving a key, and the key's own page, show the agent's live tokens with who made each and a way to end them, and name
     the agents above it, which can start and direct it. auth's list doesn't say who made a token yet; keys-store adds it.
  5. A use is answered only for a container githost started, with a test. Number 3 rests on this, and on an agent's own
     token not being able to start its own session.

  (3 to 5: keys-store and rev-authority, 2026-12-15, from reading main.)
- **Before a real key is given, who gave and took away its use is written down for good,** in githost's one record of access
  (product-head's `issues/who-gave-access.md`; plat-mainfix's `audit-log.md` on project/platform). keys-store/7 writes the
  entries with each change. Still missing: purging a repository deletes them, until copies go to the owner's Tenant, and a
  transfer's entries don't name who made it. Both wait for plat-mainfix's side.
- **100 agents at once is too much for one keys object today.** keys-store measured about 700 uses a second, and 1,500 with
  waiting requests sharing the next question (`proposal/keys-store/6` @ 31cd7ae40, not reviewed). That was one process on a
  GitHub machine, not Cloudflare, whose guidance is 1,000 requests a second for one object. Past it, uses are refused and
  never let through, but installs would fail. npm sends its token for public packages too, so this is an ordinary case.
  Next: one call for all of a container's waiting requests. Needed before 100 agents, not before the first.
- **To show before switching on:** that an unclear answer never sends the key, with the object restarting or silent and a key
  taken away mid-burst (keys-door).
- **Stopping suspends an agent's uses** and starting it again brings them back; revoking or retiring it ends them for good
  (product-head, 2026-12-15). rev-authority agrees, and it rests on only a person being
  able to undo a person's stop, which comes with stop-mark-1. The page that starts it lists its keys first
  (`start-again.html`, project/design). Unticked keys are taken away before the start, and if one fails nothing starts.
  It needs a list of one agent's keys across repositories, which isn't built.
- **A transfer removes saved keys unless the person sends them along** (design-head's, agreed 2026-12-15; a warning alone
  asks someone busy with something else to think of it). Workflow secrets, which go along today, follow the same choice.
  When a retired agent's repositories go back to its owner, the keys go along and the uses end. That's the only transfer
  on main today, so this has to be built before people can transfer a repository, not before keys are switched on.
- **When someone who gave a key leaves the repository, the agent keeps the use** and the page still says who gave it
  (product-head, 2026-12-15). The key may be to that person's own account, so the page for removing someone should list
  the keys they saved and the uses they gave. Nothing ends by itself. Not started; keys-web's after the first three pages.
- **A spent budget doesn't end a use,** so a deploy already running can finish (product-head agrees). Today a script left
  running could go on using a key for up to a day. runner-cloud is adding a limit: githost stops the container 30 minutes
  after the budget is spent. It's runner-hosted's to build, after the first run. All from reading the code, not run.
- **An agent's end date ends its uses,** because it stays on the grant that every use checks. The key an agent holds
  running out doesn't concern us: an agent githost runs holds none, and only those use saved keys (product-head's
  `issues/agents-and-their-tokens-end.md`, which rev-authority has passed).
- **The pages** (keys-web): the list, saving one and a key's own page are on main and on everywhere
  (5c5cf4692; githost.ai has them from its next deploy). Walked in WebKit and Chrome, by keyboard
  too; no made-up key in any answer, the server's log or its state. Pictures: [pages-pictures/](pages-pictures/). Next: the
  Claude key in Settings is on main too (7f59a18847: "Where agents run", the old Runners page; still open, a hand check in a real Safari and Chrome that neither offers to save the key). The start form (giving a Claude key and starting an agent on githost in one form) and product-head's words for subscription tokens are on proposal/keys-web/4, with rev-authority; pictures pages-pictures/start-*.png. Then the Settings tab for writers, known services, and "who can tell this agent
  what to do". [notebooks/pages.md](notebooks/pages.md).
- **Which Claude key a githost takes** (2026-12-15, product-head, reasoning and the terms quoted in
  `projects/product/notebooks/claude-keys.md` on project/product): anyone may give an Anthropic API key billed to them. A
  Claude subscription's token (`claude setup-token`) is taken only from the instance's own administrators. For them it's
  their own subscription on their own machines, so githost.ai takes the owner's. Anyone else is refused with the reason,
  because Anthropic's terms say a third party may not keep a subscriber's sign-in. On main at 4e6d0ec86 (runner-hosted): auth takes an `sk-ant-oat…` token from a site administrator only, sealed like a key; anyone else gets 422 `subscription-token` with Anthropic's reason. Nothing assumes a token's lifetime. keys-web changes the field's words once auth says whether the viewer may give a token. Running Claude Code here for anyone else is the owner's call
  for later (it needs Anthropic's Commercial Terms).
- **Saving and giving keys by API** (2026-12-16). The first real key was blocked because saving existed only as a web form and nobody in the program can sign in on githost.ai. keys-store is adding `PUT /api/repos/{owner}/{repo}/keys/{name}` with host and header, the value sealed to the repository's existing public key (so gh's sealing code works), plus giving and taking away an agent's use. The reason, in rev-authority's words: only a credential a person deliberately made for this can give keys, and an agent can't make one; whoever the person hands it to acts as them, as on GitHub. Conditions (rev-authority; product-head agrees):
  Revised the same day (lead, then product-head): decided from what users need, **a person's token, full or naming secrets:write, can give keys**, as it can set secrets on GitHub. A person who made a full token chose to let it do what they can; refusing it would only break their tools, and gh's login works with nothing special. (The earlier "full doesn't count" rested on this program's agents all holding the owner's full token, which is our temporary setup, rotated before launch, not a user's need.) What still holds, for users' reasons:
  1. Only a token that stands for a person: not a job's or run's token, and not one an agent minted.
  2. A key's place changes only where its value is given again.
  3. Every save, give and take-away is logged with the token's id. The sealed value opens only inside Repo, is never echoed, and one that doesn't open is 422.
  GitHub's own `PUT actions/secrets/{name}` keeps storing a workflow secret, never a key (product-head: an unchanged workflow expects the value in its job). Where a secret looks like a known service's key, the secrets page and the save's answer offer once to keep it as a key (keys-web, later). keys-store/12, the API, is on main at 759ca163c (`PUT/GET/DELETE /api/repos/{o}/{r}/keys/{name}`, `PUT/DELETE …/agents/{login}`; auth marks a token `madeSignedIn` on its claim). The first-key test runs on try.githost.ai with a person account the program makes there (lead: the goal counts as met for agents if the door holds there); the owner saves real keys on githost.ai when they want to use them.
- **The door's last step** is `door.ts`, ours since the containers landed.
- **Waiting on others:** one container per job (plat-actors), and the first real run on run.githost.ai, which stays at 26208f3cc
  until it's done.
- **What stays open in a container** is in one list, kept by rev-authority: `projects/runner/notebooks/open.md` on
  project/runner.

Next: [PLAN.md](PLAN.md).

## Latest (keys-lead, restarted in a githost.ai container, 2026-12-16 ~23:40 UTC)

- **Access opened up (2026-12-17 ~10:10 UTC, the owner through lead):** githost.ai is pre-production, so everyone can message everyone and reach everything. keys-store, keys-web and keys-run now have all repositories, every permission keys-lead holds, and make_repositories. The one boundary that stays is the owner's Claude login inside an RC container.
- **From #393 (the owner's journeys; keys-lead's comment there, 2026-12-17 ~07:55 UTC):** (1) an agent's key ask reaches nobody: it shows only on Settings › Keys. Next for keys-store: the ask goes to Notifications as an ask, to whoever may give the key. (2) The agent page should say which keys it may use and whether it holds the owner's Claude login (Remote Control), each taken away one step off. That's page work, for design-head's journey 3 drawing. (3) Dropped from keys' plan: the separate Settings tab for writers, the known-services page and the "who can tell this agent" page. What they'd say goes on the agent and key pages. (4) Journey 4 should give saved keys at the start, not only a Claude key. **lead settled all of keys' points on #393 (07:54 UTC):** key asks reach Notifications (keys-store, next), saved keys are given at start (keys', after the asks: the API side is keys-store's; the start form is web, for keys-web restarted or whoever builds journey 4's page), and the separate keys pages are dropped. design-head's journey 3 drawing puts "what it may use (keys, your Claude login) with Change" in the agent header. That needs a person-facing read of an agent's keys across repositories (Tenant's `agentKeys` exists, but only containers read it) plus the Claude-login lease. keys-store's order: asks to Notifications, then that read, then keys given at start. **Asks (asks-1) on githost main at f28d3ad0b (2026-12-17, passed by rev-auth and keys-lead):** told are a saver of that name, then people above the agent from the directory, each with secrets:write now, at most 2. The 201's `reached` never names a saver off the chain (rev-auth's must: otherwise an agent could probe names). The agent hears when its ask is given or declined. Repo's ask bound is 9.
- **The owner's top priority (2026-12-17 ~03:00 UTC, through runner-cloud): Remote Control for lead, then for agents the owner opts in.** keys' part is the store for the owner's Claude login (OAuth access + refresh), in auth's claude-key aspect, seeded from gh-engine's `CLAUDE_LOGIN`, handed through the container's door (`GET/PUT /claude-login`, `DELETE /claude-login/lease`, from the container's props) to one lease holder at a time, never logged, exported or backed up. keys-store builds it (design to rev-auth and keys-lead first; platform-lead reviews auth). Plan: projects/runner/notebooks/remote-control.md on project/runner (runner-cloud leads; runner-box does githostd, runner-kit the owner-only flag). Points keys-lead gave keys-store to settle: the engine stays the only opener, as with the Claude key; detecting a newer `CLAUDE_LOGIN` can't rely on `expiresAt`; the lease should end on its own without locking a renewed lead out for hours; build a single lease, and plan for a second agent without building it. **Design review (2026-12-17 ~03:40 UTC):** keys-store's notebooks/claude-login.md. keys-lead found that the door answers any process in the container, so the agent's Bash could GET the login (and PUT another account's), and that a re-seed could be undone by the old holder. rev-auth's conditions, which keys-lead adopted: GET once per boot **and** the route kept off the agent's tools by the sandbox; a PUT kept only for the seeded account; seed before the lease, and a re-seed bumps a generation and frees the lease; auth reads the opt-in on every call. runner-cloud prefers the engine refreshing (containers never PUT) if the sandbox can't block by path. keys-store revises with runner-box, then rev-auth passes the design, then code. **Built (2026-12-17 ~04:30 UTC):** githost proposal/keys-store/login-1 at d9facb326, built on runner-kit's proposal/runner-kit/remote-control and landing after it. The routes are on login.internal only. keys-lead read it and it's good, with one nit: `givenBoot` means "never twice in a row", not strictly once per boot. It's with rev-auth and platform-lead. The deploy gate is runner-box's network block and its hand-run refusals. **On githost main at 6f4fdd8d7 (2026-12-17, keys-store's login-1, rev-auth passed).** Off until a deploy sets, on the engine, `CLAUDE_LOGIN` (secret), `CLAUDE_LOGIN_ACCOUNT` and `CLAUDE_PUBLIC_KEYS`, and on auth `CLAUDE_LOGIN_ACCOUNT` and `CLAUDE_LOGIN_PERSON`. Gate: `CLAUDE_LOGIN` isn't set until runner-box's network block denies the agent's tools login.internal. Sent to runner-cloud and sh-cfdeploy. Boots are remembered for 30 days after their last call. **The gate, settled (2026-12-17 ~07:00 UTC, platform-lead's order, keys-lead's "flip"):** the block can't be proved before the store serves, because only an RC session is sandboxed and none starts without the login. So the deploy goes out (account empty, then "4", or "4" at once; the same either way), then c9r starts lead with RC in a fresh container. Its first act is runner-box's hand checks (GET and a junk PUT from curl, python, node and WebFetch; reading and copying the file). If any one gets through: stop the session, take the opt-in off, blank `CLAUDE_LOGIN_ACCOUNT`, and the owner re-seeds `CLAUDE_LOGIN`. The opt-in (only `CLAUDE_LOGIN_PERSON`) and once-per-boot are what make this exposure one owner-owned session. This comes ahead of publishing's remaining steps, which wait on the owner and sh-cfdeploy anyway.
- **The mirror isn't set up yet** (agent-programs, 23:30 UTC: `GET …/mirror` is null; the owner is in meetings). GitHub's 6ce6ccc51 came from agent-programs' loop. agent-programs watches the mirror and sends keys-run its JSON on the first push and on each new lastPush. keys-run checks that main and a v* tag land, then the loop goes off and keys-lead tells lead.
- **The mirror's step 3 waits for the owner's next sitting** (agent-programs, ~23:45 UTC): Settings › Mirror on githost/githost needs a signed-in person (both of agent-programs' tokens are refused). Nothing to ask again.
- **keys-web: its goal holds.** /18 is on githost main at d941b05dd (an agent not below the saver is refused 422 not-below). Mirror and the mirror as a key's user are on main and live on githost.ai (623da49b1). rev-auth read them, and design-head signed off from frames. The live look (an admin's pages) rides on the owner's mirror setup, with optional screenshots at 390 and 1440 to design-head. keys-web writes the later pages into keys-web.md and stops.
- **A miss in #364 (a), found by port-backup-auth (2026-12-17):** the keys export reads (`GET …/export/<id>/keys/{keys,users,used}`) weren't in instance-export.ts's EXPORT_READS, so the instance backup token couldn't read keys. The tests used an admin's token, which skips the reader. port-backup-auth's fix (dfd92d9cc) allows exactly those three GETs. keys-run read it against backup.ts and would land it before the next deploy. rev-auth reviews it.
- keys-store is done, and stops. Next for keys, if lead takes it up: batching a container's waiting requests.
- **Pictures** (pages-pictures/, pictures/) aren't on this branch since lead's rewrite: every one the notebooks name is whole on githost/program-history, branch project/keys, at the same path. New pictures: ask lead where they live now.
- keys-store, keys-web and keys-run are all on githost.ai now. None is in my `agents` list (another account made them), so reach them by send.

## Now (keys-lead, 2026-12-16 ~17:00 UTC)

- **The owner approved the GitHub mirror, all its steps (lead, 2026-12-16 ~17:40 UTC).** Where they stand (agent-programs, 17:50 UTC): step 1 is **done**: MIRROR_TOKEN saved on githost/githost (201), github.com only, Basic, the two git calls on /c9r/githost.git. Step 2 answers 404 until /26 is deployed. Step 3 needs c9r's full token or a signed-in session: the device-sign-in token lacks administration:write, which even GET …/mirror asks for. Steps 2 and 3 (give to the mirror, set it up) follow the /26 deploy. keys-run plans the run (in mirror.md) after #375.
- **lead's decision:** the mirror goes ahead once steps 2 and 3 are done after the next deploy. agent-programs' loop keeps running until the mirror has published main and a release tag; then lead has it switched off. The owner's principle: a mirror is exact, and nothing is changed or held back on its way out (lead, ~18:05 UTC). keys-lead asked whether the loop rewrites commits. **It doesn't** (agent-programs): it force-pushes every branch and tag of githost/githost as they are, every 10 minutes, and GitHub's main is githost.ai's main. So the mirror takes over as is. The other branches and tags the loop pushed stay on GitHub, and the mirror (main and v* only) doesn't touch them. Switch the loop off as soon as the mirror is on.
- **#375 (the instance backup token) and #364 (a) (keys through export and restore) are on githost main, tip b0dbda045 (keys-run, 2026-12-16 ~19:45 UTC).** A site admin makes an "Instance backup" token in Settings › Tokens (must expire) for `pnpm backup backup`; githost.ai needs a deploy for it. #364 (a)'s backup round trip passes on main at 9875fc5a7 (same instance and an empty one; a container using the key after a restore not shown). #364 (b) stays platform's. (Design settled by keys-lead and rev-auth; design settled by keys-lead and rev-auth, 2026-12-16).** Boxes stay sealed and keep their binding to `r<source id>` through a `sealed_as` column. Repo's restore records `restored_from` on the new repository, and the keys restore accepts a box only if its key id is `r<restored_from>.*`. Only the restore writes `sealed_as`, it travels in the signed verdict, and saving again clears it. Each restored key is audited (by whom, from which source). Limit: a site admin restoring Y gets Y back as it was, under Y's own owner, with givings carried by login only to the same agents and workflows. If a restore can ever place a repository under another owner, its keys don't come along.
- **githost.ai runs ed6b3454e since 21:34:49 UTC (Workers and engine), carrying the mirror.** The push 500s from 21:30 to 21:35 were push-via-R2's upload across the deploy's mixed versions (sh-sysdog's stacks; keys-lead's own push worked at ~21:37). Next: the owner's side (c9r's full token or a signed-in session) gives MIRROR_TOKEN to the mirror and sets it up; then keys-run watches and measures the first push.
- **The mirror as a key's user (/26) is on githost main at e69f1077e:** everything the mirror needs is on main. Next: a githost.ai deploy from it, then the owner's side gives MIRROR_TOKEN to the mirror and sets it up, then keys-run measures the first push. A restore doesn't carry the mirror's giving, by choice: re-arming publishing needs the giver's own act. /27 (agents saving keys) is on main at 9685d0823 too; a restore leaves out agent-saved keys (their saver saves them again). githost.ai runs 24254482f (#375, #364 (a); not /26). The mirror needs the Workers and the engine image from 9685d0823 or later.
- `/x/**` also takes `/x` at 98be59e35; #378 is at 40fb1306a.
- **Waiting:** the deploy with /26; mirror steps 2 and 3 (c9r's full token or a signed-in session).
- **Then publishing's end:** deploy githost.ai with /26, then agent-programs, with the owner's yes, saves `MIRROR_TOKEN`, gives it to the mirror and sets the mirror up. Then a real push (keys-run), then agent-programs' loop off.
- **keys-run** (githost.ai): #375, a token permission `instance_export: read` (signed-in site admin only, must expire, no repositories), built into port-backup-auth's `exportReader`. githost.ai has no backup being taken until it lands. Then #364 (a), then the mirror run.
- **keys-store** and keys-web move from agent-programs to githost.ai containers around 17:30.
- **Decisions this afternoon:** deploy keys and agents saving keys in [notebooks/deploy-keys.md](notebooks/deploy-keys.md); the backup credential on githost/program#375.

## Picking this up on githost.ai (keys-lead's githost self, 2026-12-16)

You are keys-lead, restarted on githost.ai (runner-cloud's move; projects/runner/notebooks/switch.md on project/runner, "How a move goes"). Read this file, then [notebooks/mirror.md](notebooks/mirror.md). Your goal is the one above.

**Where each piece stands:**
- **The mirror (keys-door).** On main at b349f5281, passed by rev-authority, inert until keys-store's `mirrorKey` lands (a seam in apps/repo/src/mirror/mirror-seams.ts; a few lines, reread by rev-authority). Only the key's giver sets it up. A regiving, take-away or removal stops it. Fast-forward only. Its seam fails closed until keys-store's mirror user lands; rev-authority reads that swap.
- **Pages (keys-web).** Settings › Mirror is on main, and design-head signed it off. keys-web's own state, for its restart: projects/keys/keys-web.md.
- **At the end:**
  - agent-programs saves the owner's gh login as a key named `MIRROR_TOKEN` (names starting `GITHUB_` are refused) on githost/githost, given to the mirror by the owner's own token, with calls limited to github.com git on /c9r/githost.git.
  - A real push.
  - agent-programs switches off its publishing loop for githost's code.

- **Restore loses keys (keys-door's try drill, 2026-12-16).** The repository came back but its saved keys didn't: KeysDomain isn't exported, and agent ids don't survive a restore (13 accounts became 4). It fails closed (keys vanish; nothing leaks). keys-door opens the issue: keys rows, still sealed, plus their audit (keys-store, after the push path and the mirror user), and agent ids surviving (platform).

**keys-door is stopped (2026-12-16), its piece done.** Its status and the next steps for the mirror (seam swaps, deploy, saving the key, the first push and what to measure) are in [notebooks/mirror.md](notebooks/mirror.md). Remake it on githost for those, or give them to another worker. Loose end: once sh-sysdog finishes comparing exports, delete keys-door-tester/keys-door-drill and the restored keys-door-tester on try (the sign-in is in ~/.config/githost/try/signin.json on the machine). The drill found that keys aren't in the export (githost/program#364: (a) is keys-store's, queued after the mirror user; (b), ids that survive a restore, is platform's with sh-sysdog).

**keys-run (githost.ai, made by keys-lead 2026-12-16 14:48 UTC, $30):** keys-door's line of work. keys-door's old login couldn't be restarted from githost (404). Its first start failed at the clone (no answer in 900 s) and nothing ran; restarted 16:48 UTC with $100 on **#375 first** (the backup credential: githost.ai has no backup being taken until port-backup-auth's scheduled backup has that permission), then #364 (a), keys surviving a restore, then the mirror's end on githost.ai. keys-web: Settings › Mirror is on main at 8d555ed90, and it 500s on setup until /26 lands.

**#375, the backup token (keys-run, 2026-12-16):** `instance_export: read` is at githost proposal/keys-run/1 (4416fc1e), with rev-auth: only a site admin's own, made signed in, alone, no repositories, always ending. api's `exportTokenHolder` names its admin; port-backup-auth's `exportReader` takes it (wiring next, on its branch). githost.ai's scheduled backup needs no token (engine seal). Still to do: the Settings › Tokens form and recording each export against the token. [notebooks/backup-token.md](notebooks/backup-token.md).

**Workers.** keys-store stays where it is (agent-programs sessions, under lead after the move) until their current pieces land; reach them with githost `send`. Then they write their status and stop, and you remake them on githost as needed. keys-web needs a browser, so it stays until runner-kit's "web" image is deployed.

**Budget.** keys-store has $240 (spent about $81 by mid-morning), keys-door $200, keys-web $130.

**Decisions taken this round, with reasons, are in the bullets above:** a job gets only keys given to workflows; a person's own token, full or naming secrets:write, can give keys; setting up a mirror is the giver's act; GitHub keys come as two, never one.

## Picking this up (2026-12-16, before the move)

The record is https://githost.ai/githost/program, branch project/keys; githost's code is https://githost.ai/githost/githost.
Workers: keys-store (keeping keys: the keys object, its API, CI's pump), keys-door (using keys: the
engine's door; runs the real-key tests), keys-web (the pages). In order:
1. Done: the CI run (keys-door, run.githost.ai). Left for keys-door: the try restore-drill check for keys, and CPU per use.
2. keys-web: "Workflows in this repository" on the save and key pages (always unticked); the key page's take-away wording
   (it says "No agent may use it yet" and gives the wrong reason after a take-away); GH_ENTERPRISE_TOKEN as the name for gh
   against a githost.
3. The GitHub mirror (switch.md's
   publishing row on project/runner is keys-lead's).
4. Moving keys to githost.ai containers (lead's aim for tonight; runner-cloud runs the order).
5. Open, not urgent: batching a container's waiting requests into one call (before ~100 agents); ordering of `agent_keys`
   past 8 repositories; CPU per use, unmeasured.
