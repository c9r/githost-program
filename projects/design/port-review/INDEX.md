# Port review

port-review compares each web page ported to the new system against today's `main`, for design-head.
Per page: Chrome (screencast frames) and WebKit, light 1440 and dark 390, every state the porter lists,
pixel diff then eye, `pnpm ui:rule` on the port. Sheets in `sheets/`.

Already decided (not relitigated): raw/archive under /<owner>/<repo>/; /join, /join/claim, /join/refused,
/connect replace old sign-in paths; cursor lists use the commit log's Previous/Next; branch picker says
"The first 100 branches · View all branches" when capped; an expected stop waiting on someone is
attention, never danger.

| Page | Porter | Port SHA | Main SHA | Verdict | Asked for | Sheet |
|---|---|---|---|---|---|---|
| /settings/profile | web-account | 1e597d6da | e1f3f72bd | same (signed by port-review); persistence and ui:rule to redo on serve:system | none | sheets/settings-profile/ |
| Branches | plat-web | project/platform 3dac8f240 | e1f3f72bd | header fixed in plat-web/33 (b8a3bf241, waiting on merge); Deleted branches + spacing arrive with the main→platform sync | recheck after /33 + sync | sheets/branches/ |
| /pulls, /issues, /issues/5 | web-collab | 4e04f0ec3 | e1f3f72bd | same (signed) after fixes; hint waits on the platform sync (main's c8cb59b1c); agent naming decided (builder-1 for ada), recheck | naming | sheets/collab/ |
| /orgs, teams, runners (lists, pages, register) | web-account | d028c9ae4 | e1f3f72bd | same (signed); runner pages at 390 wait on the platform sync (main's 4dcf4caf9) | none | sheets/account-orgs-runners/ |
| /orgs/acceptance/people | web-account | d028c9ae4 | e1f3f72bd | order matches main at web-account/4 1f5a1e9a0 (signed) | none | sheets/account-orgs-runners/ |
| front, /notifications, /notifications/[id] | web-home | ac427affa | e1f3f72bd | same (signed); 3 intended changes accepted by design-head; Unread counts messages in web-home/4 (recheck) | recheck /4 | sheets/home/ |
| /search, repo search | web-home | 3fdd0e4ce | e1f3f72bd | superseded by web-home/4 0ac6250cb (hold lifted) | none | sheets/search/ |
| /settings/agents | web-account | 1f5a1e9a0 | cd3b3cf4a | same apart from (a)–(f), decided by design-head; 390 footer fix in web-account/6 (sign web on it); switches once /6 has the footer fix and the flash's "It can do whatever <agent> is granted." line | recheck /6 | sheets/settings-agents/ |
| issues/new | web-collab | fb3f04038 | cd3b3cf4a | layout matches; the port falls back to the plain form (no Project, Done-when template or commit) until gap repo-record (plat-actors); recommended to design-head: hold until it closes. WebKit after the build hold | design-head: hold? | sheets/issues-new/ |
| /pulls, /[org], issue search, repo search | web-home | 0ac6250cb | cd3b3cf4a | both engines. Search signed, design-head's hold lifted (WebKit clean). /[org] signed (strangers see the public face; /no-such-org 404 on both). /pulls signed once agentShown fixes "ada/builder-1 for ada". /grace waits on the profile port | agentShown | sheets/home/ |
| /settings/agents (/6), /settings/watching, /settings/tokens | web-account | cd7429c0c | cd3b3cf4a | both engines: footer fixed, flash says the reach (signed); nit: "Expires in 90 days" should be a date. Watching signed (Deleted repositories better than main). Tokens same; no "No expiration" and no Rotate sent to design-head, recommend accept | design-head: (1) (2) | sheets/settings-agents/ |

| pull/3 (Conversation, Files, Commits), queue, decision | web-collab | e48797c8f (/4) | cd3b3cf4a | both engines; fixes asked: diff syntax highlighting missing, agent full name in sentences; decision option bodies to check | web-collab: 1–3 | sheets/collab4/ |
| Home, Activity, Actions list/run/job | web-home | c68136a19 (/6) | cd3b3cf4a | both engines: Home, Activity, Actions list signed (naming with agentShown); run page held on ci-control, job page on ci-logs (design-head) | agentShown | sheets/home6/ |
| tokens (warning), org settings (plan, billing), invitation, notifications, billing, /new | web-account | 5020bddd6 (/7) | cd3b3cf4a | both engines; tokens, notifications, billing, /new signed by eye (main serves without billing); asked: "renews June 27, 58970", agent invitations offering Accept, full names in sentences; (a)–(d) yes by design-head | web-account: 1–3 | sheets/settings-agents/ |
| Actions run (failed, queued), job log | web-home | 4531ce992 (/10) | cd3b3cf4a | both engines: matches main (re-run, cancel, log); ci-control and ci-logs closed; design-head lifted the holds (switch with /10); Approve on ci-approve, downloads on ci-log-download | none | $TMPDIR run only |
| /repos, repo people, General, access, branch rules, Watching | web-account | 94f61302c (/8) | cd3b3cf4a | both engines; signed: General (delete copy), people + fallback, branch rule; asked: PR count missing on settings tabs, past expiry on invitations, "Write · and push", cursor pager Newest/Older, empty later page; design-head: /repos header + "at least N" accepted, /repos waits on row-facts-1, deleted watch wording accepted until watch-purge | web-account: 1–5 | $TMPDIR run only |
| same, recheck | web-collab | 001459772 (/4) | cd3b3cf4a | both engines, signed: names in sentences, option bodies; highlighting goes through DiffHl but the stand-in has no tokens (confirm on serve:system); asked: Pull requests count missing on the decision page, "from ada" vs main's display name | web-collab: 2 nits | $TMPDIR run only |
| same, recheck | web-account | 2c205eb04 (/7) | cd3b3cf4a | both engines, signed: renews January 1, 2027; agent invitation is an attention flash with Decline only; "builder-1" in sentences | none | $TMPDIR run only |
| Home decision cards (ask, merge) | web-home | 06598d238 (/8) | cd3b3cf4a | both engines; layout right; asked: "ada/builder-1 for ada" head and "Asked by ada/builder-1" should be bare builder-1; no `question` line (title carries it); review and run kinds not rendered by the stand-in, asked for a seed | web-home: naming, kinds | $TMPDIR run only |
| Home decision cards (ask, merge, review, run) | web-home | 8ae34e515 (/9) | cd3b3cf4a | both engines, signed: "Asked by builder-1 for ada"; an asker with no account shows the file's name unlinked (stand-in's "Grace Hopper"), accepted; activity head waits on agentShown | agentShown | $TMPDIR run only |
| pull/3 merge box overlaps (named, "Someone", "and others") | web-collab | 0839a155d (/6) | cd3b3cf4a | both engines, signed; nit: "1 later reply … See them" should be "See it" | web-collab: nit | $TMPDIR run only |
| job raw log link; run 13 Approve (fork) | web-home | 5f96b1361 (/12, /11) | cd3b3cf4a | both engines; raw log link signed (matches main); Approve asked: "not yet approved" badge danger → attention, "someone who can approves", "Started/Took" on an unstarted run, "runner is reading the workflow" while waiting (judged by eye, main has no fork run) | web-home: 1–4 | $TMPDIR run only |
| same, recheck | web-home | ea6e702df (/12) | cd3b3cf4a | both engines, signed: attention label, "who can write to it", Queued without Took, "No jobs until it's approved."; raw log route | none | $TMPDIR run only |
| acceptance/legacy (one push): commits, tides.md, blame, c3 | plat-web | 1729aa636 (/35, with /34) | cd3b3cf4a (main side after pr-type) | both engines: nothing reads Dec 8 but the push line; signed at b992b7766: rows, file page and blame read "Nov 10"/"Oct 6", blame "Rhea Moon · Oct 6 · pushed by builder-1", c3 shows moons.md added; may land (design-head) | none | sheets/legacy/ (b992b7766) |
| Activity (feed payloads, agentShown), Home card, run "Triggered by", Actions list | web-home | 41a7ea19d (/13) | cd3b3cf4a | both engines; Activity signed; Actions list asked: Actor filter missing (regression since /6), fork run's danger icon → attention, no "0 s" for an unstarted run | web-home: 1–3 | $TMPDIR run only |
| same, recheck | web-home | bbcd1a9c7 (/13) | cd3b3cf4a | both engines, signed: held run attention with queued time, no duration; Actor filter hidden (design-head: accepted until ci-run-actor); merge push folded; nit: side list counts 6 events for 5 rows | web-home: nit | $TMPDIR run only |
| Home, Activity, /pulls (authorShown, revision) | web-home | b0938f6ec (/13) | cd3b3cf4a | both engines, signed: "builder-1 needs to update…", "revision 3" past the first, Home's activity head "builder-1 for ada"; agentShown holds (Home, Activity, /pulls, run Triggered by) closed | none | $TMPDIR run only |
| /pulls naming | web-home | 87a84f277 (/13) | cd3b3cf4a | both engines, signed by eye: "builder-1 for ada", "builder-1 needs to update the branch with main" (plat-web has a code fix: waitOf must compare the full login) | none | $TMPDIR run only |
| commit rows (CommitWho order) | plat-web | 5f368a5b5 (/37) | cd3b3cf4a | both engines, real times, signed: "Rhea Moon · 21 d ago · pushed by builder-1" in history and file latest | none | $TMPDIR run only |
| session pages (live s2, ended s1) | web-account | 05ea2cd94 (/11) | cd3b3cf4a | Chrome only (restart cut WebKit); read well; asked: "builder-1's session" in the sentence; s3–s5 (asleep, unreachable, out of budget) to come; plat-web sent /11 back on code | web-account | $TMPDIR run only |
| projects: overview, board, all (board, list), card, 404 | web-collab | f88542ae9 (/8) | cd3b3cf4a | both engines; main 404s on csv, judged by eye; board, overview, lists, 404 signed; asked: card timeline uses full login in sentences, board header order (description first), "1 done" | web-collab: 1–3 | $TMPDIR run only |
| session pages incl. asleep, unreachable, out of budget | web-account | c76e89076 (/11; e6c9bb78c approved by plat-web) | cd3b3cf4a | both engines, by eye (main unseeded), signed: asleep neutral + Wake, unreachable danger with banner (a fault), out of budget attention + Fund…; s5 matches main (no banner), s3 was the stand-in's line type (fixed in test at ad7f17415, src unchanged) | none | $TMPDIR run only |
| projects fixes: board header, card timeline, "1 done", pull #3 | web-collab | fd70027f3 (/11) | cd3b3cf4a | both engines, signed: header description → status → count, timeline "builder-1 moved this…", comment head "builder-1 agent for ada", overview "1 done · on the board"; failed-move copy, read-only viewer and empty column still to come | web-collab: failed-move copy, viewer, empty column | $TMPDIR run only |
| /agents Users from Tenant.users; session acts | web-account | 53b923e90 (/11) | cd3b3cf4a | both engines; asked: keep the viewer's own row (main has it), "old-bot for ada" on the revoked row, seed a base-role member to frame "Writes every repository in acme"; plat-web sent back on 4 must-fixes | web-account: 1–3 + plat-web's | $TMPDIR run only |
| pull 2 queued (queueEntry) | web-collab | 6efae2657 (/13) | cd3b3cf4a | both engines, by eye (main merges #2 at once); signed pending plat-web's dequeue fix; nit: "when its turn comes" twice in the box | web-collab: nit | $TMPDIR run only |
| /agents Users (fix forward) | web-account | 70a155c5b (/13) | cd3b3cf4a | both engines; viewer row, "old-bot for ada", every-repository line fixed; signed with design-head's "· administers …" and the baseline fix (/14) | web-account: verb | sheets/agents-users/ |
| agent and person profiles, credentials card | web-account | 7e77e9fd9 (/12) | cd3b3cf4a | both engines, by eye (main 404s builder-1 profile); sent back: token row layout, full name in sentences, Since disagrees with /agents joined, admin sees no tokens on grace; plus plat-web's must-fixes and design-head's decisions | web-account | sheets/profile/ |
| board empty column, reader; pull 2 queued (fixes) | web-collab | 85e873364 (/13) | cd3b3cf4a | both engines, signed: "None" as main, reader has no Add column/+/Move/Settings, queue line reworded | none | $TMPDIR run only |
| Settings › Agents, org Agents (feedAgents) | web-account | 6490d17f4 (/14) | cd3b3cf4a | both engines; org Agents signed (same as main); Settings › Agents asked: revoked last, names as main ("ada/builder-1 Builder"), revoked row keeps "created Nov 3", repo count agrees with profile; /agents grace clause still 2px low until "· administers …" is one run | web-account: 1–4 | $TMPDIR run only |
| agent and person profiles, round 2 | web-account | e961e19d2 (/12) | cd3b3cf4a | both engines; token rows, short names, identity block, dates, admin token list + sign-out signed; asked: revoke confirm to design-head's exact copy (title "Revoke builder-1?", link unbroken), grace "Repositories 0" vs /agents grants | web-account: 1–2 | sheets/profile/ |
| Overview (with project record), repo Pull requests (recent pushes) | plat-web | aa4f388d9 (/41) | cd3b3cf4a | both engines, by eye (main has no csv project/recent push); banner, record sections, About "100+" signed; asked: "builder-1 for ada"/"builder-1" not "ada/builder-1" in Overview rows and activity; file list and /tree held on tree-commits (design-head) | plat-web: naming; tree-commits | $TMPDIR run only |
| profiles, round 3 | web-account | bb7e4c211 (/12) | cd3b3cf4a | both engines, signed: confirm is design-head's final (#334674; my quote was the superseded one), link nowrap; grace Repositories 1, other-Tenant grants under gap person-repos; nit to design-head: button "Yes, revoke them" when it made others | none | sheets/profile/ |
| Settings › Agents, /agents (round 2) | web-account | a685e9942 (/14) | cd3b3cf4a | both engines, signed: revoked last, names as main, "created Nov 3", "· administers …" one baseline, "joined Nov 3" | none | sheets/agents-users/ |
| Code front page and folders with last commits (tree-commits closed) | plat-web | 5666a02f9 (/44) | cd3b3cf4a | both engines, TIMES=real; signed: each row's message and date as main, "older" for build.sh past the walk, folder head "Builder One · 6 d ago · pushed by builder-1", src matches main (~2k px); still asked from /41: "ada/builder-1" in Recent activity and Open pull requests should be "builder-1" / "builder-1 for ada" | plat-web: naming | sheets/tree/ |
| /agents admin list, org description, revoke button | web-account | 88577f803 (/15) | cd3b3cf4a | both engines; every-person list, "In N repositories", "Revoke all 3" signed; asked: Description input full width (truncates at 1440 and 390); description placement on /<org> to design-head (recommend under the name in the identity card) | web-account: input; design-head: placement | sheets/org/ |
| releases list, release page | plat-actors | b7a177dc2 (releases-pages-1) | cd3b3cf4a | both engines, TIMES=real, main seeded with --releases (seed-mirror); Latest, Draft badge, asset rows, "Browse the files at v0.1" match main; footer not exercised (2 releases); nit: draft with no notes leaves an empty band | design-head signs from frames | sheets/releases/ |
| Overview naming; ref log | plat-web | af50a3980 (/42 incl. /45), /42 now 2d2566864 | cd3b3cf4a | both engines, TIMES=real; /45 signed ("builder-1 pushed to #3", "by builder-1 into main"), so Overview, /tree, Code front page are signed whole; /log matches main (kept tip, Restore…, Older); nit Who "builder-1" fixed in 2d2566864 | none | sheets/reflog/ |
| Branches kept tip; release with no notes | plat-actors | 07e5a411d (stand-in-kept-1, in /42 tip) | cd3b3cf4a | both engines, main seeded --kept/--releases; deleted old-idea row matches main (muted, "Deleted by ada … · was … · kept until …", Restore… only); no-notes draft has no band | design-head signs | sheets/branches/, sheets/releases/ |
| org page description in card, settings field | web-account | 7e251768e (/16) | cd3b3cf4a | both engines; description in card, muted; badge/Updated gap; full-width field, Save in footer; long two-sentence description wraps (text set in frame: stand-in doesn't persist); note: at 390 the avatar centres on the 4-line block | design-head signs | sheets/org/ |
| /organizations/new: empty, reserved, taken; made with base still Read | plat-retire | 8d571285f0 (org-new-1) | cd3b3cf4a | both engines; empty form = main (36 px); refused states port-only (stepsOn) and read like main; base-read success flash on the new org; reserved copy is main's own (pre-existing, technical) | design-head signs | sheets/org-new/ |
| profile mark top-aligned at 390 | web-account | b86960690 (/17, on /16) | cd3b3cf4a | webkit dark 390: org with long description, grace with none, builder-1; mark level with the name in all three; signed (design-head's follow-up) | none | sheets/org/*-17-* |
| pull pages, queue, decision, repo pull list (waitOf fix) | web-collab | fe4d6b3e1 (/9) | cd3b3cf4a | both engines, signed: draft "builder-1 is still working on it", "Review requested from you", queue place; pull/2 differs only by main's seed (merged at once) | none | $TMPDIR run only |
| /agents (Users and agents); Access cap; restore flash | web-account | e31bd5ccd (/10) | cd3b3cf4a | both engines; Access and flash signed; /agents asked: "ada/builder-1 for ada", "joined January 1, 1970", Users omits the viewer's administrator row; design-head: count as main, paging accepted, agent rows without repositories accepted until agent-repos; switches once 1–3 are fixed | web-account: 1–3 | $TMPDIR run only |
| restore pages (own, org, confirm) | web-account | d6341a438 (/8) | cd3b3cf4a | frames to design-head (sheets/restore/); accepted without "by" until gap deleted-by; Confirm copy accepted; mid-delete as "Being deleted…" if knowable, else attention flash (/9 does the flash; list can't know in advance) | recheck /9 | sheets/restore/ |
| /8's pages and restore, recheck | web-account | c3b752c49 (/9) | cd3b3cf4a | both engines, signed: /8's points 1–5 fixed, restore dates in full, 409 an attention flash (drop "Not yet.", design-head); /repos held on row-facts-1; suggested: lead with the owner cap as attention when it leaves no access | web-account: "Not yet." | $TMPDIR run only |

## design-head's decisions on ported pages
- 2026-12-15, agent names: "builder-1 for ada" wherever "for <owner>" follows; "ada/builder-1" only where the name
  stands alone (mentions, assignee chips). Told web-collab, web-home, web-account.
- 2026-12-15, notifications (web-home): accepted (2) messages and notices page with everything, "n+" on a full page;
  (3) no Organizations filter, invitations list with account notices; (4) /notifications/<id> redirects to the page.
- 2026-12-15, /settings/agents (web-account): (b)–(f) accepted. (a) accepted with main's safe default: the first and
  restored token, shown once in the flash, expires in 90 days with a new token's default scopes, and the flash says
  "Expires <date> · change it in Tokens". The page doesn't switch until auth mints them so.
- 2026-12-15, /settings/agents (a), reversed by design-head after plat-retire's case: the first and restored token stays
  full (no auth change). An agent is githost's unit of reach, its token is bounded by its grants, and a narrow first
  token only makes the person mint a second at the first grant. A leak is bounded by the 90-day expiry and by
  revoking the agent. Condition: the flash says "It can do whatever <agent> is granted. Expires <date> · change it in Tokens."
- 2026-12-15, tokens (web-account/6–7), design-head verbatim: "Agent tokens have no 'No expiration' option: accepted by
  design-head, 2026-12-15, on condition that every token row and the agent's Credentials card show the expiry date, that
  the date reads as an attention warning in the token's last two weeks, and that the docs or the row's hint say to
  generate the new token before revoking the old one." Also accepted: a token's deleted repositories read "a deleted
  repository" / "N deleted repositories"; Watching groups in the Inbox's order.
- 2026-12-15, Actions (web-home/6): the run page's switch waits on gap ci-control (Re-run, Cancel), the job page's on
  ci-logs (no log on the web at all). The Actions list, Home and Activity aren't held. Told platform-lead.
- 2026-12-15, issues/new (web-collab/3): held until gap repo-record closes (plain issues aren't issue files).
- 2026-12-15, web-account/7 (43ddcddb3), design-head: yes to (a) team settings without plan and billing, (b) member paging
  and "at least N" teams, (c) invitation 403/422 copy as attention, with "Add <agent>'s person, <person>, instead." where
  known, (d) "at least 100" mutes, and "and N more" in token scopes.
- 2026-12-15, repository delete (web-account/8), design-head: say what's true, and propose a restore page to
  platform-lead. "Deleting removes acme/orbit for everyone at once. For 90 days it can be restored and its name stays
  taken; after that it's gone for good." Until the web can restore, add "an administrator can restore it through the
  API". Keep main's type-the-name confirmation.
- 2026-12-15, restore (gap repo-restore), design-head: no API route restores, so the interim line is "Restoring it isn't
  offered here yet." The restore page is web-account's default: "Deleted repositories" in Settings › Repositories
  (person) or the org's settings, newest first, "Deleted <when> by <who> · restorable until <date>", Restore… behind
  Confirm, offered only to those who could have deleted it; the success flash links to the repository. Frames to
  design-head before it lands.
- 2026-12-15, dates on code pages, design-head: the commit's author date, never the push time. Flag any page on either
  side that shows push time as "when it changed".
- 2026-12-15, relative dates, design-head: the abbreviated row form ("21 d ago", "2 h ago") stays the site's standard;
  the full date is on hover, and the spelled-out form (relativeWords) belongs beside a long date. Past a month a row
  shows the day ("Nov 10", with the year when not this year). Blame leads with the author ("Rhea Moon · Oct 6 · pushed
  by builder-1").
- 2026-12-15, /agents Users list (web-account/10), design-head: held until gap viewer-people closes, as /repos is
  held. A true heading doesn't rescue it: people look there for a teammate with access through a team, or themselves,
  and those are the missing ones. Agents may switch alone if Users stays served as on main.
- 2026-12-15, restore pages: signed by design-head from sheets/restore/.
- 2026-12-15, commit rows, design-head: blame's order everywhere, port and main: "Rhea Moon · 21 d ago · pushed by
  builder-1" (date beside the author, so it never reads as the push date). plat-web (port), pr-type (main); fix forward.
- 2026-12-15, agent profile Credentials card (web-account/12), design-head: "Manage tokens…" to /settings/tokens?for=<agent>
  accepted, with each token's expiry on the card (warning in its last two weeks) and "Revoke <agent>…" beside it, straight to
  revoking the agent behind Confirm (main's emergency stop stays one click away). Revoked card links to Restore.
- 2026-12-15, project board (web-collab/11), design-head: header order description → status → count is fine (main to
  follow). Failed move: "That card isn't on this board any more, so it wasn't moved. Here's the board as it stands."
- Tooling note: compare.ts masks past relative times as "3 hours ago" on both sides. design-head read the mask on
  legacy's c5 row as a bug. Date reviews now run with TIMES=real, and frames sent for a date call go out unmasked.
- 2026-12-15, /agents Users (web-account/11, 53b923e90), design-head: yes to a single role line when a person holds one
  role on every repository, naming the source: "Writes every repository in acme". Keep the viewer's own row (main has
  it; "finding yourself in the list is one of the reasons people open it").
- 2026-12-15, /agents Users (web-account/13), design-head: keep the dot, verb in the second clause, lowercase after
  the dot: "Writes every repository in acceptance · administers acceptance/atlas". /13 signed with that.
- 2026-12-15, profiles (web-account/12), design-head: credentials card shown to whoever auth lets list the tokens
  (the person included). Rotate lives in Settings › Tokens via "Manage tokens…"; the way back for a revoked agent is
  Restore in Settings › Agents. Revoke is a decided change: the agent and the agents it made, offered to its person,
  org owners and admins. Confirm: "Revoke builder-1? Everything it holds stops working at once, and so do the 2 agents
  it made: scout, ledger-bot. You can restore it from Settings › Agents." (names, count past three). An admin on a
  person's profile sees their tokens; rotate/revoke there waits on gap admin-cut-off. An agent's repositories hidden
  from you: "Only repositories you can see are listed here." once under the list. A person's repository count and
  tab stay (or get a gap).
- 2026-12-15, agent identity block (web-account/12), design-head: match main since design-system b739de5fd: "for ada"
  under the name; "Made by" only when someone else; "Limited to" only when it names someone besides the person.
- 2026-12-15, plat-web/41, design-head: folder header open-pulls counter accepted; About "100+" accepted until ref-counts
  closes; tree-commits holds the Overview file list and /tree (last commit message and date per entry). Frame against
  main's file list since 7993e13d5 once it lands.
- 2026-12-15, releases (plat-actors b7a177dc2), design-head: signed from sheets/releases/; fix after: no notes → no
  empty band. Org description (web-account/15): in the identity card under the name, muted; out of the main column;
  "Repositories" heading flush with the column; gap between "Private" and "Updated…"; full-width Description input.
- Tooling note: a magenta strip under a frame is the capture padding a page shorter than the viewport, not the page.
- Tooling: compare.ts route steps can be port-only ("stepsOn": "port"), and take "goto" and "text" (replace an
  element's text to check wrapping). seed-mirror has --releases and --kept.
- 2026-12-15, design-head signed from 16e849ea1: plat-actors stand-in-kept-1 (deleted-branch row, no-notes
  release); web-account/16 (fix after: top-align the avatar with the name at 390); plat-retire org-new-1 (fix after,
  port only: '"settings" is reserved: choose another name.' and '"x y" can't be an organization's name: use letters,
  digits, ".", "-" and "_", starting with a letter or digit.'; never echo the validator's "login: …").

## The switch: main against old main (from 2026-12-15, after 1b1c9a187)

Frames before the trim are at 241e74b42 (the sheets/ paths above resolve there). From now on frames stay in $TMPDIR.

How: old main is the githost clone at dc0c9a141 (1b1c9a187^2) served by scripts/serve.ts and seeded by seed-mirror;
main is either the stand-in (`run`, as before) or, for Projects and the demo story, the real system via
`serve-pair --demo-system` (main's scripts/demo-system.ts serves and seeds itself), against old main's own seed-demo.

- Blocker: main's `pnpm demo:system` fails. At b1d480fda seed-system 403s minting rhea's full-access token; plat-fetch's
  seed-link-1 (f9f866830) fixes that and then 404s at POST /api/v3/orgs/geo/repos (seed-system.ts:246). Sent back.
- Walk 1 (stand-in, 18 routes, both engines). Same as old main: tags, commits, blob, blame, branches with the kept
  tip, releases, signed-out 404 with Sign in, a stranger on an org (Overview only), /atlas for readers.
  Gaps, sent to platform-lead (web-account and web-collab aren't running):
  1. "revoked" where old main capitalized "Revoked" (e39d8a3b3): /agents, an agent's chip, /settings/tokens.
  2. A revoked agent's Session block ("It's revoked, so it can't start a session.") is gone (b739de5fd).
  3. A revoked token reads its expiry, not "Revoked 7 d ago".
  4. builder-1 "joined Jan 1" on /agents (a zero time?) where its profile says Nov 3.
  5. Issue timeline "ada assigned ada/builder-1" (old: "builder-1").
  These five are with plat-web (platform-lead, via design-head). Check each against old main as it lands.
- Blocker cleared: plat-fetch's first-owner-1 (an org's founder unknown to /user/orgs; a new repo's 404 on read-back)
  plus seed-link-1 let `pnpm demo:system` seed to the end; on main from fed6af0e2.
- Projects on projects-ux's miniseed (main e8009acc9, then 8891f20e0; ines/orbit against old main's acceptance/orbit),
  both engines, light 1440 and dark 390. Same as old main apart from data:
  - board and lanes; the views tabs; the dirty dot with Discard and Save at the tab row's end, with nothing in the
    toolbar moving; typo query (Ignoring, Did you mean, Nothing matches); suggestions as you type;
  - the project page; the phone Filter menu; the reader (views-ux's pat) gets Copy link with no Save, no + and no
    Add column; ines/plain's built-in Board; the roadmap's zooms, popover and keyboard (the readout covers the row
    above while lifted, as on old main).
  - Fell short: at 390 the layout switch dropped to its own row as words, because main's SubNav lost old main's
    `<span class="subnav-label">` (cf4fff255), which ProjectsPage's phone rule hides. Fixed by projects-ux in 73370bf0d.
  - Not a defect: miniseed's Blocked reads "A state only some projects use". Its root has no blocked state, and the
    rule is the same one that marks old main's Waiting.
  - The project page's path is /<owner>/<repo>/projects/projects/geocoding on both sides. Whether it should read
    /projects/geocoding is noted for after the deploy.
- Tooling: compare.ts routes take portPath and portAs (the sides' fixtures differ), "oidc:<user>" sign-in through the
  system's mock IdP, "views" (only some viewports), and steps "type" (key by key) and "press" (focus, then keys).
  serve-pair stops the side that started when the other fails to start: it used to leave that side running.
- Seed outage: main's demo:system 401'd on every git request after builds-3 (443427b37, A-615: git's cached seal sent
  to auth, which only opens seals addressed to it). Reverted in 6712338b4; plat-fetch's ff2cb35db carries the relanding.
  My bisect agreed: 75786e7f4, before builds-3, seeds and pushes.
- Projects on the real seed (demo:system at 6712338b4, geo/orbit as ines) against old main: within 0.1% on most
  views; SubNav fix (73370bf0d) confirmed at 390. Fell short, sent to projects-ux:
  1. One agent in two lanes: "builder-7 · 1" and "ines/builder-7 · 2" where old main has "builder-7 · 3".
  2. Blocked (from billing's schema.yaml) reads "A state only some projects use" with no + on the root board; old main
     lists it as the board's own state. Cutover runbook lost its NEXT there. Possibly the record's schema reads (A-524).
- plat-web/54 on main d1a64ea33 (stand-in) against old main: all six gaps closed (Revoked capitalized, the revoked
  agent's Session block, "Revoked 15 d ago · Never used", joined Nov 3, "assigned builder-1", the commit page's two
  lines). Small follow-ups sent: the push line lacks "to main"; issue sidebar's Assignees reads "ada/builder-1" where
  old main had "builder-1" (design-head's call); a cross-reference reads "Someone mentioned this".
- Tooling: serve-pair runs each side in its own process group and stops the whole group, then waits for it to empty, so a
  side whose leader exits by itself (demo-system when its seed fails) no longer leaves workerd and the engine running.
- Walk 2 (stand-in, main d1a64ea33) signed by design-head: the ref picker, /repos, Home, a commit's lines, a pull's
  commits, notifications, watching, and the signed-out 404 match old main or are the port's signed design. The front
  page's open signup is on purpose. One gap went to platform-lead: /join signed out with nothing pending says "You
  signed in with your provider". design-head: redirect to /signin and don't render the form.
- projects-ux's fixes (ec28bf79e) re-walked on the real seed at main 020e5df60: one builder-7 lane, Blocked the root's
  own column. Every view at 390 and table and roadmap at 1440 match old main. Left as a nit: a card's "Part of …" line
  wraps one word later than on old main.
- History rewrite pending (author addresses, names removed): every githost SHA above changes. Update this record's
  SHAs from agent-programs' map when it comes, the switch section first.
- Record pages on the real seed (main 020e5df60), with an unticked checklist and a both-sides change added identically
  to each side ($TMPDIR tool record-extra.ts, run before compare). Same as old main: the Overview (/record 301s to
  it), both decisions, the board's diverged card word for word, the issue page's checklist, sidebar and comment box,
  and the signed-out 404. Sent to projects-ux:
  - An agent named by its full login in an issue file isn't resolved: "Opened by ines/planner" with no agent chip
    and a person's default avatar; Children mix "ines/builder-7" and "builder-7". Old main has "planner [agent]".
  - Convert to issue never renders, on either side. withConvert matches a literal checkbox string and returns the
    HTML untouched when it doesn't match. Not a port regression, but the feature is unreachable.
- compare.ts takes a "hover" step.
- Date hovers (stand-in, main 020e5df60; compare.ts TITLES=1 logs each side's time text and title): commits, pulls,
  issues, releases and /agents hover the full date as old main does. Sent to platform-lead: blame's chunk date isn't
  a <time> (no hover), and blame's header lost "· Markdown".
- With this, the SWITCH reminder rows are walked: agents at 390 and capitalized states; signed-out pages, 404 sign-in
  and the chip gap; PageHeader on a phone; agents, tokens and a revoked agent; ref picker and branch lists; releases;
  mutes; silent cuts; dates and push lines; and a7bf6a54b, abbab4b5b and b57174f48 (tests only). Open: the fixes
  above, /join, and projects-ux's two issue-page items, all after the rewrite.
