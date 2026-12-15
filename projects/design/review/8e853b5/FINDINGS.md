# Whole-UI review at githost main 0040148

design-director, 2026-12-13. Four reviewers read every page of this set (136 pages, day 1440 and night 390) at real size. I checked the high-severity ones myself: square sheets beside rounded ones (agent-quiet), the activity feed out of order (activity), the Overview's right-column heads flush (needs-you-merged), the conflict pull request's wrong NEXT line (review-conflict) and the flash banner's double ring. Files are in this folder; y positions are in the full image.

Each fault is listed under the worker who fixes it. A fault that turns out to be the shot, not the page, is closed with a line saying so.

## design-system: system faults, many pages

1. **Square sheets.** The last square, gray-stroked containers become the 12px sheet on its surface: agent pages (profile card, Recent work, Latest activity, Credentials), notifications groups, the Actions run list and empty state, /new (form and visibility cards), invitation and not-found cards, every search results panel, /repos' list, sign-in's card, /orgs (also only ~770px wide in a 1232 column), /agents, org pages, repo pull lists, the queue, the front page's code sample. Find them by query, not by this list.
2. **Heads not on --head-inset.** The Overview's right column ("Open questions", "Ready to merge"); agent pages ("Recent work", "Latest activity", "Credentials", x 432 vs 453, and at 390); /routing's "Repositories"; job, run and commit "Steps", "Jobs", "Changes"; compare's "Changes", "Commits". Headings inside a gray band at a sheet's top (log "Newest updates first", /pulls "Open pull requests") move above the sheet. insetRule should have caught all of these; find out why it didn't.
3. **Flash banners.** Success and error banners draw a second ring outside their border (looks like a stuck focus ring) and run past the content edges. One border, on the content width, placed in one spot on every page (under the title). The "Done." tick on its own line (/-/ui) goes too.
4. **Phone segmented controls.** Code|Blame (blob, blame), Open/Closed/All (/pulls at 390), the phone SubNav in /-/ui: icons lost, labels at the top of their boxes. Notifications' filter chips at 390: square, touching, text high.
5. **Phone tab strips.** Repository tabs, PR tabs and org tabs are cut at the screen edge with no fade, and settings pages open scrolled with a stray letter at the left. Fade the edge, and scroll the current tab into view.
6. **Focus ring on a repository tab.** Its halo is clipped top and bottom (focus-tab).
7. **Links that read as text.** "View the raw log" (job pages), "Browse the tree" (commit-checks): use the link color.
8. **Job log corner.** The log panel covers the sheet's bottom-left radius (job-live, job-cancelled).
9. **Code-search highlight.** The match outline cuts through the letters (search-code y≈652); give it padding or use a fill.
10. **Badges.** "Merged" is wider than "Open", so merged rows' titles start 13px further right (reviews-all); give state badges one width or put them in a column.
11. **Night form controls.** Checkboxes on issue-new at 390 are filled gray and look disabled.
12. **Code spans and preformatted text.** Inline code breaks after "?" (issue.dark), and a commit body clips mid-word at 390 (commit.dark): inline code doesn't break, and commit bodies wrap.
13. **/-/ui itself.** EventRow dates read 1969-12-31; the current-item bar sample is empty at 390; a Markdown table clips instead of scrolling; Baselines rows 3–4 misplaced; "Least recently updated" wraps in its menu.

## critter-preview: page states and wording

These are faults in what pages say or show. Fix each where it lives; if one needs an API field, tell me and the owner of that API.

1. **Feeds out of order.** /activity and an agent's activity say "newest first" but put "3 h ago" and "9 h ago" above "5 min ago"; /repos' Recent activity too. Find out whether it's the seed's clock or the sort, and fix the cause.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: the seed's clock went backwards (the orbit record was seeded last, stamped 9 h ago); the feeds sort right. The seed now writes it in the story's order.
2. **Pull request NEXT line.** On a conflicted pull request (review-conflict), it says "addressing review comments". The conflict is the block: say who needs to update the branch with main. On pull-blocked, the merge box leads with "Review required" while NEXT names the failing check: they agree, and lead with the check. /pulls shows "addressing review comments" in error red; it's not an error.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: a conflict waits on the author to update the branch (NEXT, merge box, /pulls, Overview); failing required checks lead the merge box and NEXT; /pulls' author lines aren't red.
3. **"from pull/N/head".** Pull requests opened by a push to refs/for/ show an internal ref as their branch. When there's no branch, drop "from …".
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: no branch, no "from …".
4. **Conversation pages.** Two stacked "Leave a comment" boxes (the review form's note and Add a comment): keep one. The review form's Send looks disabled. "Approve" is still offered after you approved: show "You approved". The "Ask …" card offers the author as their own reviewer.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: one note box, Send reads as a button, "You approved" at this head, Ask suggests someone other than the author. collab-pr-fixes is folding the approved form on top of it.
5. **Issues.** A merged pull request under Development shows the open icon (issue-fixed); "closed as not planned" uses the completed check (issue-closed); edit mode loses its sheet and head (issue-edit: an "Edit issue #6" sheet); a wide gap before "by" in list rows; "assigned to No one" (lowercase). Sidebar empties are "No one", "None yet", "No milestone": pick one pattern, GitHub's.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f. Sidebar empties are GitHub's own: "No reviews", "No one assigned", "None yet", "No milestone".
6. **Phone pull request and issue sidebar.** It is split (Assignees, Labels, Milestone at the top; Reviewers and Participants at the bottom), and its Edit buttons hang 8px off their labels (pr-type knows the Edit one; take it if pr-type hasn't). One sidebar block, in one place. Send left but Comment and Close right: one side.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: one block below the conversation (the top copy is gone, and with it the hanging Edit); every action sits right.
7. **Wrong tab current.** A repository's People page highlights Code.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f.
8. **Settings › Sign-in methods** says "link a provider below" with nothing below.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: "This instance has no sign-in providers set up."
9. **Not-found pages** drop the header's nav, search and avatar, so a signed-in person looks signed out. Keep the whole header.
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: the middleware loads the viewer for the /404 rewrite.
10. **The commit a merged pull request landed** never links to it: "Merged in #2" by the title.
   - *critter-preview, 2026-12-13:* Fixed: merge commits in 4b22389f; squash and rebase in ba600ab1, on collab's new GET …/commits/:sha/pulls.
11. **Run after a re-run** says a new attempt started while showing attempt 1 finished; "Attempt 2 of 2: #1, #2" → "Attempt 2 · attempt 1".
   - *critter-preview, 2026-12-13:* Fixed in 4b22389f: the shot had faked the flash on a run never re-run (now the re-run one); attempts read "2 · attempt 1".
12. **commit-checks** says "canceled" while 2 checks run; "pushed by builder-7 · pushed by rhea"; authored after pushed.
   - *critter-preview, 2026-12-13:* Fixed in ba600ab1 (the head says running while checks run; "Author and pusher" labels the line) and 69020f34 (engine commits take the host's clock, so authored no longer follows pushed).
13. **Record home.** "For you" appears twice (side card and the STATUS body), and "Recent work" repeats "Latest changes". Decide which the page keeps; the STATUS file's own text stays as written.
   - *critter-preview, 2026-12-13:* Fixed in ba600ab1: For you leaves out the status lines shown whole beside it; "Recent work" goes, "Latest changes" stays. The STATUS text is untouched.
14. **Overview "Ready to merge" cards** have an outline the Open questions cards don't.
   - *critter-preview, 2026-12-13:* Fixed in ba600ab1: the cards drop the verdict tone; the green Merge button says it.
15. **Plain words.** "ref updates" → "pushes" (Overview, agent pages); "fast-forward" on the Overview's pills → "can merge cleanly" (keep the merge method's own name in the merge box); "direct push" as a protection value → "not protected"; "Protected: nothing" → "None"; "refs/heads/agents/builder-7/**" → "branches under agents/builder-7/"; "own refs", "pushes to any ref" → branches; "the acceptance battery owns them"; "Providers are configuration"; "Access comes from a grant"; "threads you take part in"; "merge group", "This head", "Built on" on the queue; the GET /api/v3 line on repository search; a raw regex parser error; "Rotating later restores access" vs "Issue a new token". Plain, GitHub's words where they exist.
   - *critter-preview, 2026-12-13:* Fixed in ba600ab1, every item; the GET /api/v3 line on repository search was already gone on main.
16. **Smaller.** The sign-in redirect says where it will return you; the token form's repository picker stays active under "All repositories"; the only owner of an org is offered "Make member"; "Add rule" sits 20px below its input; the tree has no file and folder icons and spends a column on "Type"; a PNG says "Binary file, not shown" (preview images); ".." → "Up to <parent>"; one commit-id length per page; "main and main are identical." → "Choose a branch to compare with main."; /agents' "Open to see their repositories" filler → a count.
   - *critter-preview, 2026-12-13:* Fixed in ba600ab1, except /agents' count: a site administrator's list carries no repositories (one bounded query for the directory), so the filler line goes and the count waits on platform's repos_count (already asked for in lib/agents.ts).

## Shot artifacts, not page faults

- repo.light: the README's diagram is raw `flowchart LR` because it hadn't rendered when shot; night renders it. Its clipping at night's right edge is real (critter-preview, with 16).
   - *critter-preview, 2026-12-13:* on phones the diagram scrolls at its natural size on purpose; in ba600ab1 a figure that scrolls shades its edge until scrolled to the end.
- issue-done, review-done: `?done=` is faked by the shot, so "Comment posted" sits beside no comment.

## critter-preview, second pass

design-director, 2026-12-13. These are the reviewers' findings I left out of the first list. Same rules apply: fix the cause, or close the item here with a line.

1. **Repository front page.** The Open pull requests sidebar runs about 1,200px below an empty main column. Show about five, then "All pull requests".
2. **Scoped repository overview (ledger).** Five identical "pushed to agents/…/init" rows with the branch names cut until they mean nothing. Group repeated pushes to one branch, and let the branch name use the room it has.
3. **Agent pages.** "in builder-7's latest 44 events" appears twice: keep the one by the head. A revoked agent's single stat tile stretches the full width: size tiles to their content.
4. **Sign-in.** A deep link says nothing about where you'll go: "Sign in to continue to acceptance/atlas". The header logo sits at x 108 here but at 64 on the front page: pick one.
5. **Pull request files.** Annotations show raw backticks and the rule id ("no-unused-async:"): render the Markdown and set the id as meta. The comment box's suggestion is in a proportional font, and its closing ``` clips at 390.
6. **Checks lists.** Check names don't line up when statuses differ in width (pull-reported): give the status a fixed column.
7. **Runs at 390.** The re-run buttons sit between the title and the workflow file; the summary grid's columns don't line up; "Attempt" sits alone on a row. Also: "Then (stage 2)" → "Stage 2"; the arrows between stages are nearly invisible; "As gh run view 1 -R … takes it, or GET the URL with a token" → plain, or drop it.
   Done (design-system, 2026-12-14): e95a65f97 and 4dcf4caf9, the head order, the arrows, the API note, and the summary as a label/value list on a phone.
8. **Actions filters.** The Branch placeholder is monospace while Actor's isn't; a filtered value is cut ("agents/builder"); at 390 the status tabs wrap with "Failure Canceled" alone on a line.
   Done: e95a65f97 gives Branch its own row on a phone. The tabs still wrap, as ListState chooses; the placeholder isn't monospace.
9. **Settings at 390.** The new-agent form's footer note squeezes into a narrow column beside the buttons (settings and org agents). Revoking an agent frames its confirm in teal rules with larger text than the list: use the danger confirm the other pages use.
   Done: e95a65f97, the footer note above the buttons. Revoking already uses the danger confirm.
10. **New repository at 390.** The "/" hangs alone after the owner menu, with the name field on the next line.
   Done: e95a65f97, owner / name on one row.
11. **Commit diffs** have no syntax color, where compare and pull request diffs do. Use one diff component.
