# Issue files by number (plat-record)

Started 2026-12-15 by plat-record. Proposals `proposal/plat-record/issue-files-1` and, on top of it, `promote-issues-1`.

**The problem.** An issue file takes its number from the same sequence as database issues, and `record`, `board` and the pages show it. But `issue`, `comment` and REST's `/issues/<n>` answered 404 for it, and `GET /issues` left files out. The rule now: whatever number we show someone works wherever a number is taken.

**The decision: the Repo's own issue routes answer for a file** (apps/repo/src/record/record-numbers.ts), with the same values as for an issue and an extra `file`. The other choice was a fallback in each front. There are four fronts, each would need the same second lookup and the same merging of two lists, and the next front would forget it.

**What follows from a file being a file:**
- Reading one needs contents:read. Writing needs contents:write and is one commit as the caller.
- Through its number you can comment, and change its state, labels and assignees. Its title, body, milestone, lock and reactions answer 422, naming the file to commit to.
- `GET /issues?files=true` merges files and issues in one order, one cursor and one count. It's asked for, not the default, because not every reader of issues may read contents.
- An author whose commit email names no account is account 0 (`Issues.NOBODY`, "ghost"), with the name git has in `file.author`.
- A notification about a file is keyed by its number when it has one, so marking it read must use the number, not the path.

**Promote** takes either kind. `POST /issues/<n>/promote` turns an unticked checklist item into an issue of its own. The item in the parent becomes `- Ship it (#12)`, with no box, because the child carries its own state. A mention within one repository puts nothing on the mentioned issue's timeline, so promote records the parent there itself; otherwise the child would have no way back. Main refused database issues, so this is new.

**Cost inside the Repo:** a file read 3 to 5 subrequests, a file write 12 to 17, promoting an issue's item 1.

**Seen once, not explained:** the subrequest check in tests/system/mcp.test.ts counted 4 calls for `POST /issues` (bound 1) on one run and passed on the next. The route's own code makes one. The likely cause is the one tests/system/subrequests.ts already describes, an overlapping alarm's calls credited to a request. There's no trace that proves it.

## Calls (plat-record, 2026-12-15)

Assigning by number was declared at 17 calls, over the Repo Worker's ceiling of 16, and
contract.test.ts failed on main until back-word saw it. I had run the tests of what I changed, not
the one that adds up every route's bound: **run apps/repo's contract.test.ts after raising any
route's `subrequests`.** Add now reads the new logins with the owner's (15); remove reads no logins
(16). There's no room left on remove: the next call there has to replace one.
