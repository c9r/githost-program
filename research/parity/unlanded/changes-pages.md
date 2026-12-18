# Changes to answer: pages

308 changes whose lines main has never had, compared on December 18 with everything main has ever held, so rebased, reworked and squashed changes are already out. One line per change, newest first in each area. "Lines new" is how many of the change's lines main has never had. Use this to settle the branches in [pages.md](pages.md); what main has gained since the comparison still has to be checked.

Each change gets one answer: **on main** another way (where), **to land** (who), or **not wanted** (why, on its merits). Changes that share an answer can share its wording.

The comparison listed only the first 40 changes of these branches, so read the rest with `git log`: `proposal/design-system/second-pass`, `kept/rev-authority/budget-1`, `kept/rev-authority/builds-1`.

## apps/web (224)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `51c772d4f7` | wiki: read a repository's wiki, its pages by name | 657 of 779 | `ended/githost/wiki/20261217T145007Z` and 5 more |  |
| Dec 18 | `59849bc2d8` | front: signed in, no note about who can join | 1 of 1 | `proposal/ui-green/door-land` |  |
| Dec 17 | `a0361ed2ef` | A computer's page says who can start agents on it, and adds or removes them | 123 of 166 | `proposal/settings-pages/3` |  |
| Dec 17 | `7906d1e059` | agent page: a merge under Landed says what it went in without: failing checks by name, no checks on record, no review | 48 of 62 | `proposal/agent-page/6` and 1 more |  |
| Dec 17 | `5b96087553` | projects: a Project's header opens its Workflows, Settings and Make a copy | 8 of 12 | `proposal/views-work/6` |  |
| Dec 17 | `acaeb24cf6` | An agent's settings list no Tokens or Where agents run, and each page says whose it is | 69 of 91 | `proposal/settings-pages/2` |  |
| Dec 17 | `1a0076ca51` | web: sign-in and shell comments give the reason | 6 of 6 | `proposal/ui-green/door-comments` and 1 more |  |
| Dec 17 | `ca4b9bf2cc` | codespace: an agent on someone's own computer says so, and its page offers no codespace | 61 of 79 | `proposal/machine-page/2` and 1 more |  |
| Dec 17 | `be82d156f0` | web: Reviewers on a pull request: request, withdraw and ask again, over requested_reviewers | 24 of 170 | `proposal/work-pages/ask-draft` |  |
| Dec 17 | `59fc1e59dd` | front: the guidance watch, as one use of watching | 1 of 1 | `brand/front-mentions` |  |
| Dec 17 | `acdbb7074e` | front: an agent watches what its work rests on; features says it as the agent's | 1 of 17 | `brand/front-mentions` |  |
| Dec 17 | `18b31d53c4` | front, features: mods and file watches stay on /features | 2 of 48 | `brand/front-mentions` |  |
| Dec 17 | `fd46651440` | front, features: lead with what's different, mentions, the Agents page, status, goals, limits; drop what the design removes | 5 of 192 | `brand/front-mentions` |  |
| Dec 17 | `64497615a4` | wip: edit, create and upload files; create and delete branches from the pages | 440 of 549 | `repo-actions/1` |  |
| Dec 17 | `26b54da093` | Remove the Standing page: its address goes to the repository's Projects | 37 of 149 | `proposal/ink/4` |  |
| Dec 17 | `3ef4d43f7f` | agents: an agent's page signed out sends you to sign in, never Not found | 8 of 9 | `proposal/back-page/36` |  |
| Dec 17 | `e60bd9ecaa` | identity: the cookie, narrowed once, reaches verify's retry | 2 of 7 | `proposal/door/3` |  |
| Dec 17 | `a3fbc47f59` | codespaces: a visit to its codespace is a line on the agent's stream | 9 of 47 | `proposal/machines/2` |  |
| Dec 17 | `cd61ac283c` | Home: asks follow readyFor's test (draft, conflict, failing required check), not the queue | 7 of 7 | `feeds/unread` |  |
| Dec 17 | `8139b9839c` | Home: an ask on a pull request that isn't ready waits on its author too | 6 of 6 | `feeds/unread` |  |
| Dec 17 | `6d2bb96371` | door: a page draws each creature once | 77 of 100 | `proposal/door/3` |  |
| Dec 17 | `fff1da94a3` | A repository's Agents tab: the agents on its issues, by what's happening, and what starts agents here | 77 of 102 | `proposal/back-page/35` |  |
| Dec 17 | `4cf0c5776a` | codespaces: the agent page offers its codespace to a person (kind isn't "User") | 1 of 1 | `proposal/machines/1` and 1 more |  |
| Dec 17 | `f5314d83b0` | codespaces: the machine route, formatted after the rebase | 1 of 1 | `proposal/machines/1` and 1 more |  |
| Dec 17 | `795e0b4ee9` | Commit page: a large diff weighs less and loads as it's read | 78 of 108 | `ended/githost/repo-pages/20261217T150843Z` and 1 more |  |
| Dec 17 | `303ba8f7b0` | Home and Standing: a read of the viewer's own agents that fails says so (githost#135) | 96 of 137 | `feeds/unread` |  |
| Dec 17 | `ba65b0943d` | web: a read that fails says so, never shows as empty (githost#135, plat-walkfix's half) | 79 of 118 | `feeds/unread` and 1 more |  |
| Dec 17 | `9b24d4799a` | agents: a read of your own agents that failed says so, never 'No agents yet' (githost#135) | 15 of 20 | `proposal/back-page/33` |  |
| Dec 17 | `052ea19914` | codespaces: a folder opens to its own entries; a refusal for someone's own secrets | 1 of 25 | `proposal/machines/1` and 1 more |  |
| Dec 17 | `fbbdbf5cc3` | agents: nothing in an archived repository is ready for you (githost#94) | 18 of 22 | `proposal/back-page/33` |  |
| Dec 17 | `d4f107c395` | agents: Who started whom and Not running open on the org a person owns when they have no agents of their own | 7 of 7 | `proposal/back-page/34` |  |
| Dec 17 | `f6d70cdd4a` | web: the roadmap's dates popover posts what each field held (was:), so a set names only the date that moved | 4 of 5 | `proposal/projects-ux/set-words` |  |
| Dec 17 | `b263f52776` | Commits: no 'landed in'; GitHub's 'Search branches...' | 4 of 8 | `ended/githost/repo-pages/20261217T150843Z` and 1 more |  |
| Dec 17 | `645718f7da` | web: a project's words are GitHub Projects', not "the board" | 6 of 7 | `proposal/work-pages/5` |  |
| Dec 17 | `071670c239` | Overview and /repos: what a reader came for | 2 of 90 | `ended/githost/repo-pages/20261217T150843Z` and 1 more |  |
| Dec 17 | `ceff0e890a` | agents: a pull request by your agent that nobody was asked to review reads Review required, as GitHub says it | 9 of 10 | `proposal/back-page/32` and 3 more |  |
| Dec 17 | `4b9205289e` | Standing says issues and the Project's order, as GitHub's Projects do, not board and cards | 22 of 24 | `proposal/ink/3` |  |
| Dec 17 | `e0a53ba458` | codespaces: it's a codespace on the page; refusals keep their type; wake from the agent's page | 11 of 87 | `proposal/machines/1` and 1 more |  |
| Dec 17 | `e38e0fec3f` | Home's marker: why it isn't notifications' last_read_at | 4 of 4 | `feeds/stuck` and 1 more |  |
| Dec 17 | `b8e89756bf` | agents: what's ready reads in GitHub's words: Review requested, Ready to merge, Approval required | 3 of 4 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `5aefe03024` | codespaces: an agent's machine, on its own page | 88 of 1397 | `proposal/machines/1` and 1 more |  |
| Dec 17 | `1e0ff531ac` | readyFor: a revoked or retired agent's pull request reaches nobody (here) | 16 of 20 | `proposal/back-page/32` and 3 more |  |
| Dec 17 | `7c9714148c` | Home: an empty What comes first says why in a line, not a gap | 4 of 5 | `feeds/stuck` and 1 more |  |
| Dec 17 | `4681226986` | Home: an agent you answer for that's stuck is ready for you, one line per cause | 76 of 95 | `feeds/stuck` and 1 more |  |
| Dec 17 | `9b66c6d103` | Home: each agent's words as Standing reads them | 160 of 218 | `feeds/said` and 2 more |  |
| Dec 17 | `af9ef4f7d5` | agents: the team as a tree (WIP: not yet seen in a browser) | 166 of 193 | `proposal/back-page/33` |  |
| Dec 17 | `bb24a214ec` | reviews: one rule for which pull requests are ready for a person (readyFor), used by /agents | 119 of 149 | `proposal/back-page/32` and 3 more |  |
| Dec 17 | `b3fdbfefde` | agents: ui test follows /28 (revoked counted, not listed; no grants on rows); a revoked row says no token works | 8 of 9 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `c99c2acf01` | agents: Grouped of WorkRow | 1 of 1 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `8fefce0321` | web: the merge box names what holds a pull request, rather than counting it | 1 of 15 | `proposal/work-pages/5` |  |
| Dec 17 | `2b8b944dcc` | Standing: a stop says who stopped it ("plat-retire was stopped by ines") | 31 of 37 | `proposal/ink/3` |  |
| Dec 17 | `b1c8f0cb74` | web: a set leaves out the values a form posted unchanged (was:<fieldId>), so its flash names only what changed | 25 of 29 | `proposal/projects-ux/set-words` |  |
| Dec 17 | `7bc317758a` | web: a set's flash says a date as people do ("Dec 17", "Jan 4, 2027") | 7 of 10 | `proposal/projects-ux/set-words` |  |
| Dec 17 | `0e4ecb711d` | web: what agents say they're on is a line each, opened to read the rest | 27 of 36 | `ended/githost/repo-pages/20261217T150843Z` and 2 more |  |
| Dec 17 | `0f3173ca93` | front: every heading cut to the fewest plain words (brand-lead's pass 7) | 6 of 6 | `design/words-5` |  |
| Dec 17 | `3d40e2113c` | front: "Mod the git server.", for chapter 5 and its point | 2 of 2 | `design/words-5` |  |
| Dec 17 | `1ec50d7fdf` | Standing: a session down for a restart says so on its agent's row, with Restart; a deliberate stop offers none | 11 of 11 | `proposal/ink/3` |  |
| Dec 17 | `91b3d20a28` | front: the words for status, and mods as modding the server | 6 of 6 | `design/words-5` |  |
| Dec 17 | `7aa8a9b952` | front: pass 7 words, and pictures for the new chapters | 88 of 88 | `design/words-5` |  |
| Dec 17 | `ec98691d3f` | front: the prelude says agents are members of your team, and shows whom each answers to | 16 of 16 | `design/words-5` |  |
| Dec 17 | `e7a713d1b2` | web: the roadmap's test:web check (drawn, in budget, axe-clean; the dates popover's op=set takes a date); markers on the roadmap read | 7 of 40 | `proposal/projects-ux/roadmap` |  |
| Dec 17 | `41850a24de` | ref log: branches and tags by default, every ref one link away | 1 of 86 | `proposal/work-pages/4` |  |
| Dec 17 | `30ebb791b5` | web: an issue's statuses read as the prose they are, with no separate assumptions | 3 of 3 | `ended/githost/repo-pages/20261217T150843Z` and 2 more |  |
| Dec 17 | `68ff831e75` | web: /agents shows no agent githost no longer has, and no request from a closed pull | 14 of 14 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `50b2e56495` | web: on a phone or tablet, an issue says under its title whose it is and where it sits | 1 of 12 | `proposal/work-pages/3` |  |
| Dec 17 | `bae295af07` | web: an issue's sidebar leads with its facts, and only the outline stays in view | 2 of 14 | `proposal/work-pages/3` |  |
| Dec 17 | `0e469ab68f` | Standing: each fact once, Restart where a session ended, old words as old | 236 of 359 | `frames/ink-standing` and 1 more |  |
| Dec 17 | `40dadb5006` | web: front page captions read under their picture on one column, in muted ink | 9 of 9 | `design/words-5` |  |
| Dec 17 | `9887e77b36` | web: /agents as design-head signed it; test:web's Since check and caught-up's ceiling | 51 of 53 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `e3cbe0d1d6` | web: /agents: no fold of one; ready for you its own sentence; the meta line wraps clean | 14 of 18 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `f0162eaa64` | web: /agents keeps what's said in sight; one fold toggle; plain lede | 28 of 30 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `20e0263d71` | web: the Issues list is one list, each issue once, by its number | 3 of 32 | `proposal/work-pages/1` |  |
| Dec 17 | `6deee41a0b` | web: /agents' lede says 1 is ready for you | 1 of 1 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `0e41b654d2` | web: words-5 says ines's once, in the pane and the caption, not after every name | 11 of 11 | `design/words-5` |  |
| Dec 17 | `1322c356bf` | web: /agents says Ready for you, never needs you | 13 of 16 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `74101c872f` | web: /agents to j3-agents: Needs you, Working, Asleep, Not running | 187 of 198 | `proposal/back-page/28` and 4 more |  |
| Dec 16 | `9502db3405` | web: /agents is one list of the agents you answer for, by what's happening | 189 of 229 | `proposal/back-page/28` and 4 more |  |
| Dec 16 | `9b4740b17b` | web: words-5 chapter 1, a status is one sentence; chapter 2 drops "and both hear" | 1 of 15 | `design/words-5` |  |
| Dec 16 | `2b1b2d790f` | front (preview): the second section describes githost, naming no other product | 6 of 6 | `design/words-5` and 1 more |  |
| Dec 16 | `17bec3b718` | front (preview): ch2 is ines's push to main; scene's Comment is the primary; header fits 390 with Pricing | 8 of 10 | `design/words-5` and 1 more |  |
| Dec 16 | `3f24e5bde4` | front (preview): ines's reply is just the answer | 1 of 1 | `design/words-5` and 1 more |  |
| Dec 16 | `cbb75a9f99` | front (preview): the night's phone is the issue builder-7 asked on, and ines's reply mentions it | 35 of 40 | `design/words-5` and 1 more |  |
| Dec 16 | `1af29c3c74` | front (preview): the prelude's and bridge's headings a size down, now that each is a sentence | 1 of 1 | `design/words-5` and 1 more |  |
| Dec 16 | `3ff32bcb7f` | front (preview): words-5, each heading a claim a developer can check | 14 of 14 | `design/words-5` and 1 more |  |
| Dec 15 | `7f7905e9e1` | Front page: a spent budget stops a session githost runs | 1 of 1 | `front-dev/budget-stop` |  |
| Dec 15 | `81621d7e53` | Talk: messages without Markdown's emphasis marks | 12 of 15 | `proposal/back-page/9` |  |
| Dec 15 | `f8b4a37fe7` | Talk: the box's heading in line with the box; the fixture's messages are from yesterday | 4 of 4 | `proposal/back-page/9` |  |
| Dec 15 | `18eeca2db7` | Talk reads as a record, not a chat | 16 of 16 | `proposal/back-page/9` |  |
| Dec 15 | `d5677efb1c` | Talk: a conversation not yet started is an empty page with the box | 13 of 14 | `proposal/back-page/9` |  |
| Dec 15 | `864f63de66` | web: Talk, your conversation with one agent at its page plus "talk" | 181 of 286 | `proposal/back-page/9` |  |
| Dec 15 | `e1e482f643` | What you get as nine tiles, a claim each, linked to the area's docs (held for front-dev) | 74 of 89 | `design/gets` |  |
| Dec 15 | `b297a55348` | Board: a card that can't be moved says why | 21 of 93 | `proposal/projects-ux/board-branch-1` |  |
| Dec 15 | `c4f0b69bd3` | web: a review, a line comment or a reply tells whom it @mentions, by the same rule as the API | 103 of 137 | `proposal/plat-web/68` |  |
| Dec 15 | `58ef8fdae7` | web: the stand-in lists a run's artifacts, and letting someone back in starts with no folder limits | 2 of 3 | `proposal/plat-web/65` and 3 more |  |
| Dec 15 | `1d88921588` | web: the grant page's test looks past icons and Astro's style attributes | 3 of 3 | `proposal/plat-web/67` and 1 more |  |
| Dec 15 | `c497a9976f` | web: an agent's grant page gives or takes making and starting agents; its tests, ceiling and docs | 92 of 125 | `proposal/plat-web/67` and 1 more |  |
| Dec 15 | `573a8e5bc0` | Board: one order across the open columns, and a move says when it puts a card first | 5 of 415 | `proposal/projects-ux/board-branch-1` and 1 more |  |
| Dec 15 | `475bebf27d` | web: a page for what an agent may do, its grant, shown whole and set by its owner | 262 of 365 | `proposal/plat-web/67` and 1 more |  |
| Dec 15 | `2e89bc1b7f` | web: the pages' own reads replace the browser's calls to /api; a transcript page holds 4 MiB | 161 of 383 | `proposal/plat-web/66` and 2 more |  |
| Dec 15 | `17b3409683` | Projects: a shorter head over the work (unfinished, not looked at) | 20 of 20 | `proposal/projects-ux/head-tight-1` |  |
| Dec 15 | `2d0caf422e` | front: one story from evening to morning: where it stands, limits overnight, the question when you're back (draft, not for main yet) | 94 of 103 | `design/front-6` |  |
| Dec 15 | `184622840d` | parked: draft 6 words, not for landing; the page's content is being rethought first | 39 of 39 | `brand/front-6` |  |
| Dec 15 | `13a2ec1918` | front: no line under the hero; the session claim says only what's true | 4 of 7 | `brand/front-6` and 1 more |  |
| Dec 15 | `3f02706075` | front: the stem's head lies along the stem; the prelude's bubbles fit their words | 1 of 5 | `design/front-words-wip` |  |
| Dec 15 | `b5ad844d92` | front: each agent hangs from the waving stem on a stalk the stem's color; each stem ends in a head; a free-standing critter draws no line to nothing | 4 of 27 | `design/front` and 1 more |  |
| Dec 15 | `bf3343ce2f` | Brand: the front page tells the problem of delegating to many agents: hand them whole areas of work and still know what's true | 44 of 44 | `brand/front-headings` and 1 more |  |
| Dec 15 | `92031275f8` | front: WIP restore the waving stem (design-head, previous session) | 2 of 98 | `design/front` and 1 more |  |
| Dec 15 | `5ebb19b655` | front: work-alone draft (held; lead asked for the problem model first) | 20 of 21 | `brand/front-headings` and 1 more |  |
| Dec 15 | `d1645fa7a4` | Board fits five columns at 1440 and fades a clipped end; an empty table group says None | 3 of 23 | `proposal/projects-ux/3` |  |
| Dec 15 | `e2d8ea2978` | Board: a goal heads its own lane; no branch mark on cards; Next in lanes | 2 of 49 | `proposal/projects-ux/3` |  |
| Dec 15 | `e9865ab95a` | Board: card fields in Display; the goal is one, on by default | 20 of 71 | `proposal/projects-ux/3` |  |
| Dec 15 | `b5f6909661` | Projects table, after design-head's review | 14 of 72 | `proposal/projects-ux/2` |  |
| Dec 14 | `d18a54c721` | projects: the first lane keeps its column boxes under the heads | 1 of 1 | `proposal/projects-ux/1` |  |
| Dec 14 | `02827f395f` | projects: design-head's frame review | 2 of 73 | `proposal/projects-ux/1` |  |
| Dec 14 | `5352655651` | projects: lane cells line up under one row of heads, done a narrow rail in each | 1 of 5 | `proposal/projects-ux/1` |  |
| Dec 14 | `5c9df577ef` | Prototype: the goal is named truly (never "this" on a pull request; its title and reference otherwise); the composer's wrong Plain text hint dropped; the mark sits at the name when the line wraps | 14 of 25 | `proposal/reach-ui/1` |  |
| Dec 14 | `e331e4b8bd` | Prototype: the session page says who woke it from a comment (?reach-demo=woken); the budget line names whose budget; the comparison's other goal is another issue | 13 of 14 | `proposal/reach-ui/1` |  |
| Dec 14 | `e9a5603339` | Projects prototype: drags lift in Chrome, the floating copy and slot draw, keyboard moves keep focus, phone toolbar | 2 of 64 | `proposal/projects-ux/1` |  |
| Dec 14 | `953f41f5ec` | Projects: open on the board, a project picker, a list view, and drag and drop (prototype) | 70 of 1439 | `proposal/projects-ux/1` |  |
| Dec 14 | `cb4e54738e` | Prototype: the reach line under the comment box (issue file, pull request), stubbed by ?reach-demo; the comment's reach mark | 186 of 277 | `proposal/reach-ui/1` |  |
| Dec 14 | `890242fc45` | The line: Agents forget. githost remembers. (held for the switchover) | 11 of 11 | `brand/agents-forget` |  |
| Dec 13 | `37c8d3e005` | Front page: the combined page, front-a's scene with front-b's first screen and prelude | 15 of 277 | `proposal/front-a/1` |  |
| Dec 13 | `e29d7ffac3` | Front page, front-b draft 1: the idea first | 450 of 700 | `proposal/front-b/1` |  |
| Dec 13 | `3c688457fd` | Front page, draft A round 3: the first screen holds the line, the colony and the phone; the story never runs through ines | 7 of 63 | `proposal/front-a/1` |  |
| Dec 13 | `c0fde3dbc7` | Front page, draft A round 2: one opening composition, the colony alive, a new rhythm | 56 of 423 | `proposal/front-a/1` |  |
| Dec 13 | `74fdb3138d` | Front page, draft A: the product is the hero | 208 of 548 | `proposal/front-a/1` |  |
| Dec 13 | `ee8cc56ce6` | second pass 7-10 (untested): runs, actions filters, settings and new repository at 390 | 30 of 43 | `proposal/design-system/second-pass` |  |
| Dec 13 | `6f0f713d2a` | Proposal: planning frames (/-/planning, mocked data): goal page, closed goal, cards with parent and progress, lanes by assignee, status facts, For you's closed to look at | 188 of 226 | `proposal/design-director/planning` |  |
| Dec 13 | `e218e09f15` | Proposal (not for main): the project page reads status, plan, then its board; the board steers (Next, drag grip, Move menu) | 64 of 198 | `proposal/design-director/steer` |  |
| Dec 13 | `4b22389f47` | Review of 0040148, page states (1-11): feeds in order, the conflict and failing-check lines agree, one sidebar on phones | 1 of 177 | `kept/rev-authority/budget-1` and 6 more |  |
| Dec 12 | `63ca1f7a71` | Critter preview: cool neutrals (the kit's day set, a cool charcoal by night) behind preview_neutrals=cool; ui-shots passes take several cookies | 31 of 31 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `52e87aff07` | Critter preview: the kit's final small faces (the berry and coil tie-break), vendored unchanged | 5 of 12 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `9cfaee8e84` | Critter preview: brand's new small faces (D12), vendored unchanged; the kit draws a person's or agent's tile (shape, tint) in both moods | 26 of 31 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `4974d5d405` | Critter preview: the tile is a fill tinted by kind, not an outline | 7 of 7 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `e772278825` | Critter preview: the kit palette (brand's role colors on githost's grounds) behind the cookie preview_palette=kit, as token overrides | 18 of 31 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `86da720404` | Critter preview: the repository list and search hits give a repository's 32px creature a 2rem gutter | 6 of 6 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `a6a5d014a8` | Critter preview: the tile's edge is an outline, so the timeline gutter's halo keeps it | 3 of 5 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `2a0dd4c489` | Critter preview: a cookie (preview_avatars=stones) brings back the old marks, and ui-shots shoots passes, for before and after from one serve | 40 of 44 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `3e063177ec` | Critter preview: brand's colony creatures replace the stone avatars | 238 of 427 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `8d047e3483` | V5: one definition of witnessed, lib/witnessed.ts (a workflow run, collab-witness's test), used by ChecksSummary and Evidence | 8 of 8 | `proposal/design-director/v5` |  |
| Dec 12 | `b7234e0c32` | V5: the 404's stone is one found stone from the brand's field (ground(), seed 42), baked, muted ink on a short ground hairline (brand-lead); the Checks cell says 'run by githost' (design-director) | 9 of 12 | `proposal/design-director/v5` |  |
| Dec 12 | `eae869ba0e` | V5: witnessed checks through one helper, lib/witnessed.ts (collab-witness's definition: workflow_run_id and app github-actions), said 'githost ran n'; CheckRun gains app | 15 of 15 | `proposal/design-director/v5` |  |
| Dec 12 | `ab3391fafe` | V5: Checks says '3/3 · 2 run by githost, 1 reported' (collab-witness's two provenances), owners read 'code owners:', the commit count only when known (main's guard), and the 404 carries the brand's standing stone alone; the checks' neutral count no longer shadows the pusher | 23 of 23 | `proposal/design-director/v5` |  |
| Dec 11 | `fa057af19a` | V5: evidence strip says only what githost measured (cells with nothing known left out), owners read as lead and sub, session said once | 26 of 29 | `proposal/design-director/v5` |  |
| Dec 11 | `50b9b16b3d` | V5: What githost saw (checks, changes, owners, session) in the PR head band; ?v=b leads the conversation with it | 122 of 143 | `proposal/design-director/v5` |  |
| Dec 11 | `a2c0895cd3` | type trial: the body face is switchable, ?face=<key> or the face cookie | 226 of 292 | `proposal/design-director/type-trial` |  |
| Dec 11 | `49028a1757` | review-form (set aside, unshot): GitHub's review as three answers, policy-aware lede; decisions wiring removed | 52 of 70 | `proposal/design-director/review-form` |  |
| Dec 11 | `3207e8ec1b` | consult (stopped, unshot): asking comments, Next/asks band, AGENTS.md in the sidebar, from fixtures | 215 of 236 | `proposal/design-director/consult` |  |
| Dec 11 | `f8bf3e0b61` | PR page round 2: the decision (Approve / Send feedback / Ask ‹who› to decide, from the decisions API's viewer fields; ported from a3565016) composed as the page's signature; the merge panel as the second landing (headline on its tint, the act beside it, two-line requirements on discs, checks folded in); the sidebar as one card with a diffstat and who's in the conversation; title in sans; four planes and a more neutral sand in light; clay primary and lighter diffs in dark; no 'Pull requests' header section (/pulls marks Overview) | 1 of 361 | `kept/rev-authority/builds-1` and 3 more |  |
| Dec 11 | `0c6f8ae500` | Alternate: Instrument Serif for the pull request title and the merge headline | 11 of 13 | `proposal/design-director/pr-free-serif` |  |
| Dec 11 | `b1c2a90b3a` | PR page round 2: merge panel that leads to the act, one job per colour, identity tiles, a composed sidebar | 149 of 167 | `proposal/design-director/pr-free` and 1 more |  |
| Dec 11 | `24266c6c76` | PR page, layers round 2: merge box as the second landing, sidebar as one card, ink-blue links and Open, ember primary, light top sheet, lifted dark bands, softer diffs, eight-hue identity, calm checks | 82 of 95 | `proposal/design-director/pr-layers` |  |
| Dec 11 | `a95b806d63` | Pull request page, composed warm in light and dark (pr-free exploration) | 201 of 259 | `proposal/design-director/pr-free` and 1 more |  |
| Dec 11 | `013f0bd8f6` | PR page, layers: Figtree kept (Instrument Sans, Onest tried); verdict tiles; tinted Next line; merge box wears its state; ligatures off in code | 2 of 2 | `proposal/design-director/pr-layers` |  |
| Dec 11 | `75690f3987` | PR page, layers: warm canvas, ink header band, cards on a spine, identity hues, Figtree + JetBrains Mono | 195 of 274 | `proposal/design-director/pr-layers` |  |
| Dec 11 | `89bfa3e23c` | R1: reopened is moss like open | 1 of 2 | `proposal/design-sys/r1` |  |
| Dec 11 | `42a01c2c87` | R1: verdigris primary actions, moss open state, agent marks' initial in --mark-agent-fg (tested), calmer dark verdigris; docs/UI.md Identity and Typography, tokens section current | 68 of 75 | `proposal/design-sys/r1` |  |
| Dec 11 | `4605433694` | R1 foundation, first cut: warm tokens from the generator with visible surface steps (ground, raised, tinted header, inset), ink ≥7:1 and muted ≥4.5:1 on every step (contrast.test), lead's type scale (24/17/16/14/13/12) and restrained weights, Zalando Sans and Commit Mono vendored; containers on the raised tone | 332 of 400 | `proposal/design-sys/r1` |  |
| Dec 11 | `77e7ef0419` | Overflow rule: self-test columns inside the fixture's body; task-list comment says where the box moved | 3 of 3 | `proposal/design-gate/12` |  |
| Dec 11 | `3180a9afab` | warm: Overview actions share one right edge and one width in every group | 6 of 6 | `proposal/design-signal/2` |  |
| Dec 11 | `46fd9c7851` | web: pin-up 3c: Checks unboxed onto hairlines; no visible agent pill (name and mark only); the decision as one compact toned row whose feedback and delegate panels open below; the accent line brighter in light (#779400, ≥3:1 checked); ui-shots --themes/--widths | 61 of 66 | `proposal/design-sys/cool` |  |
| Dec 11 | `0ee28c112c` | web: PR page on a phone puts the decision first under the tabs; no checks claim when the head's checks are only skipped or neutral | 3 of 4 | `proposal/design-sys/cool` |  |
| Dec 11 | `8b7d025619` | web(soft r3): sidebar pencil holds against the component's own size; Code stays secondary in dark; agent hues kept out of the accent's band | 13 of 14 | `proposal/design-soft/2` |  |
| Dec 11 | `9d8faffe1c` | web: Needs you column widths as hints on the body rows; the state line claims passing checks only when one succeeded | 4 of 4 | `proposal/design-sys/cool` |  |
| Dec 11 | `37a962e6e1` | web(soft r3): lead's notes on aabfc47: agent tile in its own hue with a cursor that lights at work; the row titled Decide (Your call once, in the state line); a pencil per sidebar heading; timeline glyphs on the avatar edge; dark acts as magenta outlines | 50 of 67 | `proposal/design-soft/2` |  |
| Dec 11 | `39ffea3ceb` | warm: decision row per lead's ruling (decision viewer fields, author asks, readers see the reason); delegate posts a merge decision; reviewers at the top at 390; hidden reactions reserve no space | 141 of 175 | `proposal/design-signal/2` |  |
| Dec 11 | `385b562e17` | web: checks in the PR state line (word, mark, color; from the page's own check reads); In motion as one table with labeled rows; Needs you tables in one column rhythm, headers for assistive tech only | 28 of 48 | `proposal/design-sys/cool` |  |
| Dec 11 | `b236411a36` | web(soft r3): the decision row per lead's ruling, driven by the decision's viewer fields; delegation wired to the decisions API | 23 of 84 | `proposal/design-soft/2` |  |
| Dec 11 | `7c58d49ad6` | web: the decision row from the decision's viewer (lead's ruling): writers get all three, the author asks, readers see the reason; PR page ceiling 9→10 for the decision read | 75 of 82 | `proposal/design-sys/cool` |  |
| Dec 11 | `fd16dedef1` | web(soft r3): the chip lights wherever its agent is at work (In motion, PR lists) and the loose square leaves the sentence; lit = the socket's point, frame kept (less pink in dark); air above the decision band; delegate reads "Ask {who} to decide" | 11 of 12 | `proposal/design-soft/2` |  |
| Dec 11 | `ba71ca03af` | web: delegate is always a choice: with no review asked of you, Ask ‹who› to decide requests theirs | 24 of 27 | `proposal/design-sys/cool` |  |
| Dec 11 | `a34ddad658` | web: the decision under the tabs, a conversation without cards, a bolder agent mark, the accent's bar at 3px, bare links in rows | 30 of 33 | `proposal/design-sys/cool` |  |
| Dec 11 | `b273be6dc4` | warm: 390 fixes (pin-up 3 crit): pencil room, state line breaks between items, checks took beside who, Edit beside title, delegate keeps its verb | 19 of 19 | `proposal/design-signal/2` |  |
| Dec 11 | `aabfc47394` | web(soft r3): pin-up 2 crit: the chip is a tile with a socket that lights magenta at work (one mark); dark chip inverts; mono names at Red Hat Text's cap height; chrome links bare; reactions on hover/focus; lighter diff tints in the conversation; checks and Your call in the state line; the decision row as a toned band | 84 of 101 | `proposal/design-soft/2` |  |
| Dec 11 | `79125334a9` | web: marks centered on their names with the new face (baseline rule) | 7 of 7 | `proposal/design-sys/cool` |  |
| Dec 11 | `a493a7b52e` | web: decisions through the v3 path (/api/v3/repos/owner/name/decisions), where they're served | 6 of 6 | `proposal/design-sys/cool` |  |
| Dec 11 | `1e50893689` | web(soft r3): Red Hat Text for talk (Iosevka Aile read as code beside the mono); nav links bare; chips in paper; the act stays with its sentence; neutral checks get the dash frame; labels on the sentence's baseline | 17 of 24 | `proposal/design-soft/2` |  |
| Dec 11 | `711ad63901` | crafted r3 pass 3 (pin-up 2 crit and lead's read): main's Overview grouping with the ring and caret; checks as one grid (mark + word, name + summary, agent, duration); Your call once (the state line's ring links to the row, now 'Decide on <sha>'); a real neutral mark; cut squares for the icons' circles and calmer PR and merge glyphs; one quiet pencil per sidebar heading; the reaction button on hover or focus; lighter quoted diffs; the decision row at 390 as three short equal buttons | 64 of 158 | `proposal/design-signal/2` |  |
| Dec 11 | `b6f5c1a8f7` | web(soft r3): the chip keeps an unseen initial for its baseline (ui:rule baseline: 24 → 0 on /, PR, Files, /pulls) | 4 of 7 | `proposal/design-soft/2` |  |
| Dec 11 | `b11bb02d9a` | web: Let ‹who› decide hands on the review asked of you (delegation API) | 54 of 69 | `proposal/design-sys/cool` |  |
| Dec 11 | `8510290055` | crafted r3 revision 2b: the agent's mark is the nicked slug (type nick cut in its right edge), no generated pattern; icons drawn for githost (16 grid, 1.5 stroke, square ends, octagons and square nodes, monochrome; Phosphor regular for the rest); the duotone wash and the mark/icon study switches removed | 167 of 170 | `proposal/design-signal/2` |  |
| Dec 11 | `3174fd6d77` | web: githost's icon family complete, its own rule; Octicons removed | 79 of 81 | `proposal/design-sys/cool` |  |
| Dec 11 | `fa2df70fd6` | crafted r3 revision 2: face c only; agent stamp (3x3 punch pattern) with ?m=tag\|slug study; verdigris block caret and a 1em ring wherever they apply (PR header, Overview, Lately, bell); the decision as a sticky row under the tabs on Conversation and Files (equal buttons, a submit that names the act, required choice); checks first-class (name leads, state at body size, roll-up in the PR header); quiet wash for added files with a strong-wash setting; Code secondary; composer unboxed; Phosphor duotone with a brass wash (?i= study); /-/study-warm sheet | 307 of 357 | `proposal/design-signal/2` |  |
| Dec 11 | `fa8e259e4f` | web(soft r3): the agent mark is a chip (one point toward its own bearing), not a mirrored grid; American spelling in this direction's files | 21 of 21 | `proposal/design-soft/2` |  |
| Dec 11 | `7eaf3fe83e` | web(soft r3): code apart from talk (JetBrains Mono), punched agent marks, a drawn icon family, checks and merge as sections, status as word + mark | 111 of 139 | `proposal/design-soft/2` |  |
| Dec 11 | `63ee77ef27` | web: githost's own icon family (square-capped strokes, the commit-graph node), Octicons as fallback | 65 of 66 | `proposal/design-sys/cool` |  |
| Dec 11 | `a5f4085b4c` | web: agent marks drawn, not lettered; Martian Mono for code; Merge by tone; checks as a column | 45 of 47 | `proposal/design-sys/cool` |  |
| Dec 11 | `0d55c4cedf` | crafted r3: Merge and Your call unboxed in their components (the crafted.css override lost to scoped styles; seen in batch 2) | 5 of 5 | `proposal/design-signal/2` |  |
| Dec 11 | `eaa26858cb` | web(soft r3): Iosevka Aile and Iosevka (Recursive is design-signal's); the waiting diamond on the repo tab and the bell | 57 of 63 | `proposal/design-soft/2` |  |
| Dec 11 | `2afecab7b9` | web(soft r3): CD crit 1: Recursive Sans and Mono, the marks as punctuation, status without a tile | 54 of 63 | `proposal/design-soft/2` |  |
| Dec 11 | `f3f7c49bb4` | web(soft r3): fixes from batch 1: magenta only for action, focus and marks; Lately names on the baseline; phone decision row lets go once grown | 25 of 34 | `proposal/design-soft/2` |  |
| Dec 11 | `732dcd738d` | web: people's marks at low chroma (oklch 0.47 0.05 h) so none reads as a meaning color | 6 of 6 | `proposal/design-sys/cool` |  |
| Dec 11 | `84fbd0084b` | web: agents as a fleet, people as themselves; diffs the reader tunes; names on the baseline | 87 of 107 | `proposal/design-sys/cool` |  |
| Dec 11 | `6d0204a3e4` | web(soft r3): keys for the decision, shown on each choice (A, F, D) | 7 of 25 | `proposal/design-soft/2` |  |
| Dec 10 | `7d0be62a3e` | web: the decision is one of three: Approve, Send feedback, Let ‹who› decide | 28 of 34 | `proposal/design-sys/cool` |  |
| Dec 10 | `a95fe3ec29` | web: one indicator on the sub-tab (the bar); the working mark steps once and holds; the decision as three equal choices | 24 of 25 | `proposal/design-sys/cool` |  |
| Dec 10 | `5a7bed77a4` | web: the accent's line step at L 0.485 (#536900): ≥ 4.98:1 on every light surface, as text and as focus | 6 of 6 | `proposal/design-sys/cool` |  |
| Dec 10 | `f6920cc421` | crafted r3: drop face b (Atkinson, design-soft's); study a Recursive vs c Zalando + Commit Mono | 7 of 7 | `proposal/design-signal/2` |  |
| Dec 10 | `f35bf3ebf7` | web: structure from tone, not boxes; states as word + mark; githost's signature marks | 48 of 67 | `proposal/design-sys/cool` |  |
| Dec 10 | `99768c2e53` | web: cool-pole tokens, generated as a scale (scripts/tokens.mjs); ink primary; Mozilla Text and Intel One Mono; app type range | 209 of 216 | `proposal/design-sys/cool` |  |
| Dec 10 | `a74ba69b2f` | web(warm, round 3): application grammar on the warm pole. Bronze-warm neutrals, verdigris accent for action and focus (light L.47, dark L.78), moss/brick/plum/ochre for meaning; heads at most 20px led by weight; one UI face studied in place (?s=a Recursive, b Atkinson Hyperlegible Next, c Zalando Sans); names in the text color, people by face and copper disc, agents by mono and ink slug; the agent-at-work caret and the decision-waiting ring; flat buttons; Phosphor icons; no grain, no display type | 422 of 503 | `proposal/design-signal/2` |  |
| Dec 10 | `8e0fd08f89` | web(soft r3): diffs the reader can tune; the accent kept to action, focus and the two marks | 44 of 60 | `proposal/design-soft/2` |  |
| Dec 10 | `ba5c39710c` | web: design-soft round 3, the restraint pole: true gray, Atkinson Hyperlegible, one magenta accent, two signature marks | 280 of 387 | `proposal/design-soft/2` |  |
| Dec 10 | `36503f51ec` | web(Crafted): at phone width a hung note indents 20px and fits the visible diff width | 4 of 4 | `proposal/design-signal/1` and 1 more |  |
| Dec 10 | `db73d69931` | web(material): glass holds AA over the worst content under it; desk pairs in the contrast test | 22 of 25 | `proposal/design-soft/1` and 1 more |  |
| Dec 10 | `c751226745` | web(Crafted): M brings focus to the Merge key (never merges on one keystroke) | 6 of 10 | `proposal/design-signal/1` and 1 more |  |
| Dec 10 | `d66f98e732` | web(Crafted): chosen decision key latches down; hung notes start at the code column, nested suggestion rows compact; calmer dark diff wash; Lately flush; reaction keys quiet | 7 of 7 | `proposal/design-signal/1` and 1 more |  |
| Dec 10 | `933b1ba249` | web: Material direction (design-soft): desk and sheet, glass dock, lamp and paper marks, Atkinson Hyperlegible | 502 of 631 | `proposal/design-soft/1` and 1 more |  |
| Dec 10 | `90335e286c` | web: Expressive plate carries the program's three choices (Approve, Send feedback, Let the author decide; delegation is a sketch until wired); axe: name targets 24px, check links underlined | 22 of 22 | `proposal/design-sys/expressive` |  |
| Dec 10 | `b43c1706ce` | web: Expressive, second pass (graph line threads, signage heads, Overview act, plate states, your call made) | 92 of 124 | `proposal/design-sys/expressive` |  |
| Dec 10 | `2243ef83fd` | web: Crafted direction, first pass: Fraunces, Zalando Sans, Commit Mono; patina and paper grounds, copper and verdigris; slug agent marks and copper-ink people; keycaps, grained decision and merge panels, ink-sets motion; gutter-led diffs, hung notes; Overview and PR masthead | 596 of 756 | `proposal/design-signal/1` and 1 more |  |
| Dec 10 | `8ba6dd44a9` | web: Expressive, first pass (tokens, fonts, marks, glyph states, shell, plate, graph thread) | 341 of 408 | `proposal/design-sys/expressive` |  |
| Dec 10 | `235a6dd2db` | Web: components.css split into styles/components/ (one file per component, same cascade); one spelling per button variant (.btn-<variant>); overview tests; merge box shows one clock | 83 of 526 | `proposal/design-sys/identity` |  |
| Dec 10 | `5e9c7e2a4d` | Web: overview columns fixed; the title takes the room | 8 of 8 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `c07374bced` | Web: pass-3 craft: overview title column takes the room; one fact said once (the merge box is titled by its job, a pending approval is neutral); review choices described in parallel, the button names the choice | 23 of 28 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `d8b380eba5` | Web: overview rows compact on phones; the review form says who decides now (sketch) | 7 of 7 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `3875bbb55a` | Web: one headline for a pull request: the title area and the merge box say the same fact; overview grid widths | 9 of 9 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `8ebd341e66` | Web: identity, third pass: the overview (one grid, effect-named actions, the stance's copy), the PR state headline as hero with the merge box echoing it, flat comments, three equal review choices (delegation sketched), header pills and a mono wordmark, sidebar truncation, tabs scroll only as far as needed | 173 of 236 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `35dc238376` | Web: dark diff washes one step softer | 5 of 5 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `7cb15d559a` | Web: identity, second pass: Needs you as a signature queue, quiet list links, flat PR threads, a merge box with a state headline, soft diff washes, a plain Code tab sidebar and README, segmented rows of four on phones, brand-mark touches | 126 of 151 | `proposal/design-signal/1` and 4 more |  |
| Dec 10 | `86399e3e09` | Web: identity proposal (samples): OKLCH-generated tokens, Inter + JetBrains Mono, Lucide icons, iris accent, open lists, segmented SubNav, agents as ink squares with mono names | 493 of 648 | `proposal/design-signal/1` and 4 more |  |
| Dec 9 | `7ab30c5f7b` | web: collab pages: inline code and #n/@name links, rebase request on conflict, tests/web + ui-shots for issues and pulls | 3 of 143 | `proposal/collab-web/wip` |  |
| Dec 9 | `da8c6e67aa` | web: Issues and Pull requests pages (WIP): lists, issue page, PR conversation/commits/files, merge box, review threads; old review URLs redirect | 35 of 1520 | `proposal/collab-web/wip` |  |
| Dec 9 | `109746d91c` | web: ProfileLayout, SettingsLayout, repo settings split, viewerCan (wip) | 8 of 526 | `stranded/web-shell/main` |  |

## apps/repo (9)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `f72249c746` | Org audit log: everyone and every team by name, each entry a sentence | 216 of 334 | `proposal/settings-pages/audit` |  |
| Dec 17 | `b0cf2a5e1d` | timeline: acts of chosen whats (what=machine), instead of a kind of their own | 2 of 34 | `proposal/machines/2` and 1 more |  |
| Dec 17 | `ae1e3c75be` | Ready for you is design-head's one rule; tests to it; ended/* by refs.ts's isEnded | 27 of 31 | `feeds/order` and 3 more |  |
| Dec 17 | `8a79e76792` | Home: what comes first from the Projects the work is on; Ready for you only what's yours; no ended/* in feeds | 303 of 452 | `feeds/order` and 3 more |  |
| Dec 17 | `3dcc776789` | CI keeps why a run was canceled, and its page says | 3 of 109 | `ended/githost/repo-pages/20261217T150843Z` and 2 more |  |
| Dec 17 | `58c4f8b9f3` | WIP: the directory entry carries archived (githost#94), unfinished | 49 of 69 | `proposal/back-page/29` and 1 more |  |
| Dec 15 | `2ce83ceb40` | Board: someone with triage moves cards, committed by githost where they can't push | 1 of 256 | `proposal/projects-ux/board-branch-1` |  |
| Dec 15 | `9d0ce38ecb` | repo tests: the Tenant's client replays web's reach fixture | 3 of 4 | `proposal/plat-web/66` and 2 more |  |
| Dec 15 | `5a5ccd53f6` | repo tests: web's key; parity: the reach rows point at @githost/rest | 9 of 11 | `proposal/plat-web/66` and 2 more |  |

## tests (12)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `54f28d1ce0` | parity: re-point after main moved | 22 of 37 | `proposal/repo-pages/24` |  |
| Dec 17 | `42cf6c14ea` | test:web: ada-runs running is under Working, which says so for its rows | 7 of 7 | `proposal/back-page/28` |  |
| Dec 17 | `cc180d3fd3` | web suite: wait for who stopped a session, which reaches its end moment after the ack | 3 of 5 | `ended/githost/settings-pages/20261217T120900Z` and 1 more |  |
| Dec 17 | `2eb8eac5ad` | test:web: the guide's row reads Ready for your review | 1 of 1 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `43249b7df1` | budget: a ceiling for standing/caught-up.ts, which /25 added without one | 1 of 1 | `frames/ink-standing` and 1 more |  |
| Dec 17 | `f0b807fcdc` | web: a ceiling for standing's I'm caught up | 1 of 1 | `ended/githost/settings-pages/20261217T120900Z` and 1 more |  |
| Dec 15 | `cb4da850a9` | tests/web: whom a review or its line comments name is told, on the real stack | 39 of 53 | `proposal/plat-web/68` |  |
| Dec 15 | `a39ef567da` | tests/web: an agent's grant is set from its page, and the reach read answers, on the real stack | 25 of 33 | `proposal/plat-web/67` and 1 more |  |
| Dec 15 | `d240f539ef` | tests/web: the reach read has a ceiling, and a repository's front pages the 15 they cost at most | 2 of 3 | `proposal/plat-web/66` and 2 more |  |
| Dec 14 | `ff8bf77e19` | tests/web: the table's checks on the board with issues | 1 of 26 | `proposal/projects-ux/2` |  |
| Dec 11 | `c0b84948b5` | UI gate: the overflow rule (nothing overhangs its container's content box, no page scrolls sideways) in ui:rule and the gate, on every page; self-test plants a sidebar link past its column and a too-wide page; --plant overhang; task-list checkboxes sit inside their item | 101 of 115 | `proposal/design-gate/12` |  |
| Dec 10 | `a00f791fde` | UI gate: voice lint (stance phrases, British spellings) first in the ui suite | 128 of 142 | `proposal/design-gate/3` |  |

## apps/auth (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `f2db6c2105` | org agents: an org's own agent with agents: write reads its colleagues; a refusal is a 403, never a 500 | 34 of 47 | `proposal/back-page/31` |  |
| Dec 15 | `d44afeb61c` | auth: tests for who makes and rotates a full-access token (failing on main) | 10 of 60 | `proposal/rev-authority/mint-tests-1` |  |

## CHANGELOG.md (22)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 13 | `1c66d504f8` | CHANGELOG: v0.7.9 (bb7e34c7), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `de2342414d` | CHANGELOG: v0.7.8 (62237bff), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `e6a034b39d` | CHANGELOG: v0.7.7 (f58bfe9e), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `5f9fff44fc` | CHANGELOG: v0.7.6 (d8f7438e), passed the outside battery | 1 of 2 | `proposal/design-system/second-pass` |  |
| Dec 13 | `bad07e3ccb` | CHANGELOG: v0.7.5 (c15f1591), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `dd1355f37d` | CHANGELOG: v0.7.4 (643ba554), passed the outside battery | 1 of 3 | `proposal/design-system/second-pass` |  |
| Dec 13 | `bef8dd7b36` | CHANGELOG: v0.7.3 (bccd7367), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `175c4fbb38` | CHANGELOG: v0.7.2 (260506e2), passed the outside battery | 1 of 2 | `proposal/design-system/second-pass` |  |
| Dec 13 | `c46c052a60` | CHANGELOG: v0.7.0 (c69e99ee), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 12 | `3e8483d33b` | CHANGELOG: v0.6.3 (4f46b100), passed the outside battery | 1 of 6 | `proposal/design-system/second-pass` |  |
| Dec 12 | `9d2d6fd70e` | CHANGELOG: v0.6.2 (81564cd2), passed the outside battery | 1 of 6 | `proposal/design-system/second-pass` |  |
| Dec 12 | `94ce9600bd` | CHANGELOG: v0.6.0 (db989b89), passed the outside battery | 1 of 4 | `proposal/design-system/second-pass` |  |
| Dec 12 | `d5cc4ebee5` | CHANGELOG: v0.5.3 (858bcda4), passed the outside battery | 1 of 3 | `proposal/design-system/second-pass` |  |
| Dec 12 | `aad4faad2f` | CHANGELOG: v0.5.2 (1be8a9d3), passed the outside battery | 1 of 4 | `proposal/design-system/second-pass` |  |
| Dec 12 | `ddda1d51f6` | CHANGELOG: v0.5.1 (2673c4c6), passed the outside battery | 1 of 4 | `proposal/design-system/second-pass` |  |
| Dec 12 | `b21cd5980c` | CHANGELOG: v0.4.0 (8c8359e3), passed the outside battery | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 12 | `157fb3a5f1` | CHANGELOG: v0.3.1 (6408537f) gets its section; plans in the accounts backup stay Unreleased | 1 of 2 | `proposal/design-system/second-pass` |  |
| Dec 12 | `e6c57e5075` | CHANGELOG: v0.3.0 (aba9b5d2) gets its section; a fresh Unreleased above it | 1 of 3 | `proposal/design-system/second-pass` |  |
| Dec 12 | `59400d44c5` | CHANGELOG: v0.2.0 (8dd908eb) gets its section; the review-name removals, still served, move to v0.3.0 (planned) | 1 of 5 | `proposal/design-system/second-pass` |  |
| Dec 12 | `dd3ff82e40` | CHANGELOG: v0.1.1 (4b236565) gets its section; a fresh Unreleased above it | 1 of 2 | `proposal/design-system/second-pass` |  |
| Dec 12 | `321ea51d41` | CHANGELOG: v0.1.0 (50119086) gets its section; a fresh Unreleased above it, with the source-hash check (5afaeaa8) | 1 of 5 | `proposal/design-system/second-pass` |  |
| Dec 11 | `3b5a8a20fb` | selfhost: --rotate NAME for the secrets it generates; SELFHOST.md: rotating secrets (INTERNAL_SECRET after dd4e1976), BACKUP.md, the CI sandbox in troubleshooting and the real-deploy list; CHANGELOG flags the rotation | 2 of 40 | `proposal/design-system/second-pass` |  |

## docs (8)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 13 | `799a40a652` | README: the seven screenshots retaken on main 7f8b190 (decision page, board, headers, sheets and rows have all moved since) | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `e292b327fd` | Docs shots: retaken under the seed's clock, for bad07e3cc | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 13 | `4598df3cdc` | Docs shots: retaken for c26285385, 946914ae6 | 1 of 5 | `proposal/design-system/second-pass` |  |
| Dec 12 | `8e38484c48` | README shots retaken on main d3aa753b: the plain-language copy (headings, summary line, sublines, buttons), each image labeled in a caption band (page, main SHA, day or night, width) | 1 of 1 | `proposal/design-system/second-pass` |  |
| Dec 11 | `ff78d3edf2` | README: Overview and PR page shots after land-2 (githost 7bf1229c) | 1 of 2 | `proposal/design-system/second-pass` |  |
| Dec 10 | `da84ffa84d` | README: screenshots from main e81b699 | 3 of 3 | `proposal/design-system/second-pass` |  |
| Dec 9 | `e13983ad5d` | README: screenshots of 08181cb | 3 of 3 | `proposal/design-system/second-pass` and 21 more |  |
| Dec 9 | `f2bd796588` | README: current screenshots (githost b352bfd, via the platform browser) | 3 of 3 | `proposal/design-system/second-pass` and 21 more |  |

## apps/engine (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `d7d05fdccd` | codespaces: Content-Digest (RFC 9530) carried both ways between the page and githostd's door | 13 of 18 | `proposal/machines/2` and 1 more |  |

## .github (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 12 | `7ee750a95a` | gate.yml: no full gate on pull requests whose head contains the base: the queue's groups are commits of their own now (630293c4), so the head's quick check can't land one | 1 of 2 | `proposal/design-system/second-pass` |  |

## README.md (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 15 | `9de272468a` | Brand: front page: the bridge's body says the agents follow the work (the agents its work turns out to need) | 3 of 3 | `brand/front-headings` |  |
| Dec 15 | `8fde2dc98e` | Brand: front page: a shorter bridge heading; the close's body without 'lead' | 3 of 3 | `brand/front-headings` and 1 more |  |
| Dec 15 | `98b924240f` | Brand: the front page's headings tell githost's story to a reader who only scans them, each naming the reader's problem; every line says who and what (README to match) | 41 of 42 | `brand/front-headings` and 2 more |  |

## Only files main doesn't have (26)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `fdf489aaf7` | The directory entry carries archived (githost#94) | 2 of 2 | `proposal/back-page/29` and 1 more |  |
| Dec 17 | `149d5ae1a0` | Home stuck test: a typed session moment, no double cast | 3 of 6 | `feeds/stuck` and 1 more |  |
| Dec 17 | `44883a79ca` | Home order test: fixtures carry ContentFacts' full shape | 1 of 5 | `feeds/said` and 2 more |  |
| Dec 17 | `083129768b` | agent-order: structural rows, so its test doesn't pull in the page modules | 28 of 32 | `proposal/back-page/28` and 4 more |  |
| Dec 17 | `c877d52e70` | Standing frames, 30-agent seed (ink, #344): throwaway branch, not for main | 11 of 11 | `frames/ink-standing` |  |
| Dec 17 | `83961a9369` | Standing: no order points to choosing a Project; Ended keeps a name's own case | 9 of 9 | `frames/ink-standing` and 1 more |  |
| Dec 15 | `8efd5c986e` | web: the grant form's boxes and icon keep their size on a phone | 1 of 1 | `proposal/plat-web/67` and 1 more |  |
| Dec 14 | `2f8ffbed80` | reach-ui: frames of the reach line as built (proposal/reach-ui/2), every case in Chrome and WebKit, light 1440 and dark 390; runner's read answered in the browser with its exact shape | 96 of 120 | `frames/reach-agent` |  |
| Dec 14 | `09d0e0505d` | reach-ui: the reach line's frames and notes, for review while the program repository's pushes are down (throwaway; never merges) | 198 of 220 | `frames/reach-agent` |  |
| Dec 12 | `540a4eca1c` | ui-shots: --widths | 1 of 1 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `252b2bc2b1` | ui-shots: a pass can name its own pages (--passes name:cookie@id+id) | 2 of 2 | `proposal/design-director/critter-preview` |  |
| Dec 12 | `741d90ccf6` | ui-shots: --then runs a script against the same seeded host (critter preview: axe and WebKit) | 2 of 2 | `proposal/design-director/critter-preview` |  |
| Dec 11 | `c6b8912d63` | search: reindex an issue after every event that moves its updated_at | 7 of 7 | `proposal/design-system/4` |  |
| Dec 11 | `5720850420` | V5 refinements: the session names its pusher only when not the author; at most two owner sets, then 'and n more owned areas' to Files changed. Seed: a pull touching several owned areas | 15 of 15 | `proposal/design-director/v5` |  |
| Dec 11 | `3967ab3264` | R1: rules withdrawn (lead): drop the 7:1 ink test and the prescriptive Identity/Typography text; docs say what exists, values follow design-signal's page | 10 of 10 | `proposal/design-sys/r1` |  |
| Dec 11 | `d7f8e8582f` | budget: record lead's approval of the PR page at 10 | 1 of 1 | `proposal/design-sys/cool` |  |
| Dec 11 | `259bd328da` | tests/web: delegate to a writer (ada-bot), not the acceptance admin | 4 of 4 | `proposal/design-sys/cool` |  |
| Dec 11 | `83924540a2` | tests/web: make ada a collaborator for the delegation check (reviewers come from collaborators) | 7 of 11 | `proposal/design-sys/cool` |  |
| Dec 11 | `378ec3adfb` | crafted: githost icons complete (book, cpu, download, filter, home, issue-reopened, law, organization, shield-lock, sign-out, stop); no Phosphor stand-ins left | 13 of 13 | `proposal/design-signal/2` |  |
| Dec 11 | `48c902f1b7` | crafted: spelling (mitered) | 1 of 1 | `proposal/design-signal/2` |  |
| Dec 11 | `468da5afda` | crafted r3: marks centered on the name's cap height, labels on the baseline (design-gate's baseline rule: 0 hits on Overview, PR, Files, both faces) | 16 of 20 | `proposal/design-signal/2` |  |
| Dec 11 | `eefdf30c14` | crafted r3 revision: PR sections unboxed (Checks, Merge under a hairline; Your call on a tinted ground); small states as word + mark; people's names plain | 19 of 34 | `proposal/design-signal/2` |  |
| Dec 10 | `be84b308fb` | web(Crafted, for reference): names on the text's baseline; overflow: clip keeps a clipped name's baseline (unverified; design-gate owns the fix on main) | 5 of 15 | `proposal/design-signal/1` and 1 more |  |
| Dec 10 | `c394d2370d` | web(material): names and marks in running text sit on the text's baseline | 9 of 14 | `proposal/design-soft/1` and 1 more |  |
| Dec 10 | `ea2ae97adb` | Seed: PR #11 carries a longer diff (index loader, tests) and a third line thread, for review of Files changed | 2 of 2 | `proposal/design-signal/1` and 3 more |  |
| Dec 10 | `ac5c4b4b5f` | Web: name links keep a 24px target (axe target-size on agent names) | 2 of 4 | `proposal/design-sys/identity` |  |
