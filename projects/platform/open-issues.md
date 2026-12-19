# What's true of each open issue

*issue-triage, 2026-12-18. Each open issue in githost/githost, then githost/program from the newest, judged by reading
githost main at `d31608962e`. Nothing here was run. The first 54 are below; the other 131 of githost/program follow.*

**How to read it**
- **Finished:** main's code does it. The date is the UTC day of the commit that brought it, not the day it was deployed.
- **Partly:** what's left is named. **Still true:** main doesn't do it. **Overtaken:** a later design replaces it.
- **Not sure:** reading didn't settle it, and what would is named.
- A comment saying "on main" wasn't taken as proof: two pieces said to be built aren't reachable on main (#112, #114).
- "Branch" is a githost branch on :7711 with the work, not on main. I looked at its commits, not whether it works.

## githost/githost

| # | What's true | How I know, and what's left | Whose |
|---|---|---|---|
| 153 | **Still true** | `assignable` (`apps/repo/src/tenant/reach/reach-ops.ts`) stops at 500 kept or 2,000 checked, by id, before any name filter. Retired agents no longer use up places. | platform, with design |
| 151 | **Finished 2026-12-19** | Retiring hands open work to the creator and ends the reviews it asked for (`agent-work-ops.ts` `handBack`; `593e90f26e`, 12-18); the creator gets one notice (`76dc447f08`, 12-19). Archived repositories leave the review lists (`c90632e021`, 12-19). Notifications is #94. | platform |
| 146 | **Finished 2026-12-19**, in code | `157f1d3365`: `suspend_agent`, `unsuspend_agent`, `cancel_session`, "Start it again", and a skipped schedule says its agent is stopped. The live walk the issue asks for before closing isn't recorded. | platform |
| 135 | **Still true** | `apps/web/src/lib/account/on-tenant.ts` turns a 403 or 404 into null, and Home then says "Hasn't said what it's on." Only a few places say a read failed. No test fails each start page's reads that I found. | design |
| 134 | **Still true** | Retiring clears organization and team rows (`ingest-ops.ts` `account/retired`), not Project roles. Harmless: the role gives a retired agent nothing. Branch `gone-agent-roles`. | platform (projects-api) |
| 133 | **Finished 2026-12-17** | `dd8024ef7a`: the creator is admin, older Projects by migration, the organization's owners too, and linking takes write on the repository. | platform |
| 131 | **Finished 2026-12-17** | `8b6d4b704d`: `log::Poster` posts parts off the step's loop and says what it dropped. It reaches jobs with a runner image that has it; I didn't check which image is live. The suspected cause was never confirmed from a runner's stderr. | runner |
| 128 | **Still true** | No `since` or per-agent count in `statuses` (`apps/mcp/src/tools/status-tools.ts`). Branches `agents-by-status` and `home-statuses` are near it. | platform |
| 127 | **Still true** | `commit_files` writes `session: null` (`commits-ops.ts`). Comments, issues and reviews answer no session of their author's. | platform |
| 126 | **Finished 2026-12-19** | Funding resumes (`77c66abd1f`, 12-17), seen live that day. The page's form works for an agent too (`13218766a1`, 12-19). | platform |
| 119 | **Still true**, being built | No bot identity for mods on main. Branch `feat/mods-bot`. | hooks |
| 118 | **Still true** | No `changeUserStatus` on main. Branch `proposal/plat-userstatus/1`. | platform |
| 114 | **Partly** | The totals are kept (`usage-cause-ops.ts`, `GET /spend/rules`) and `RulesHere.astro` exists, but no page shows it. Left: put it on the Agents tab. | hooks, design |
| 112 | **Still true** | Main leaves out `performed_via_github_app` (docs/api/v3.md says so), has no `/apps/{slug}`, and messages carry no program name. Branch `platform/parity-10`. | platform |
| 105 | **Finished 2026-12-17** | `8c0982ab5e`: anyone may message anyone, and a grant left out over REST is the maker's own. Reading statuses across an organization, added in its comments, isn't done: that's #103. | platform |
| 103 | **Still true**, with a wider rule | Only the agent, its chain and the owners read its statuses (`views-ops.ts` `requireAgentReader`). The design now says everyone it works with does. Branch `proposal/plat-actors/statuses-open-1`. | platform |
| 99 | **Partly**; the first half overtaken | `scripts/land.ts` is gone. "Changes requested" blocks a merge, but only where the branch's rule requires reviews. Left: a red main reaches people only as a summary on the gate's run, with nobody told who's on it. | platform |
| 98 | **Still true** | MCP `issue` answers the whole body every time, with `from` as an offset and no "since I last read". Reading to the end does now mark it read. | platform |
| 96 | **Partly** | Done 2026-12-17: lines quote each author (`e73a491d20`), and only what's ready for an agent wakes it (`43619e9d77`). Left: the issue read, which is #98, so this can close into it. | platform |
| 95 | **Still true** | The overlap fold has no step that drops a branch main already holds; only a close, a delete or going stale does. Branch `hooks/overlap-2` redesigns it. | hooks |
| 94 | **Partly** | Review lists leave archived repositories out (`c90632e021`, 2026-12-19). Nothing in the Inbox or notify code knows a repository is archived. | platform |
| 93 | **Still true; goes with issue files** | `issues-http.ts` still answers "an issue file has no subscriptions yet". | platform |
| 89 | **Partly; the rest goes with the file board** | Projects are on main, but the board keeps its own `board_rank`. Removing it is step 9 of the rebuild. | platform, design |
| 88 | **Still true** | `standingWith` answers only for the Project owner's own repositories, so others' items stay redacted. | platform |
| 86 | **Not sure** | `requireCreator` (`agents-ops.ts`) makes an agent the creator of what it makes, and did before this was filed. So those agents may have been made with a person's credential. Settle it: make one over REST with an agent's own token and look at `agents`. | platform |
| 85 | **Still true** | Nothing on main shows a page as another person sees it. It needs a product decision first. | product |
| 80 | **Finished 2026-12-17** | `d01119a50c`: only the agent's own acts (`ACTS_ABOUT`, `status-around-ops.ts`). | platform |
| 77 | **Partly** | Done 2026-12-17 (`09bc052c90`): a stuck agent's message reaches its person and chain. Left: why a grant took 25 minutes to arrive during a deploy, which no comment explains. | platform |
| 76 | **Finished 2026-12-17** | `0bd38b93cb`: `gate.yml` restores main's build; only the nightly run saves it now. No clean cold-against-warm time was ever recorded. | runner |
| 71 | **Finished 2026-12-17**, then replaced by #146 | Ending a session and stopping an agent are separate acts. | platform |
| 68 | **Finished 2026-12-17** | Size kept (`96b21a2068`), byline and width fixed and seen live. The failing check was real, and left as it was by agreement. | platform |
| 66 | **Still true** | Nothing in `apps/engine/src/grants.ts` names a flight. It's a second line of defense: the client never holds the grant. | platform |
| 58 | **Finished 2026-12-17** | `0f37304e1b`, with its test in `closing.test.ts`. | platform |
| 50 | **Not wanted any more** | A one-time live check. Its result isn't on the issue; program#379 is where the question lives. | product |
| 44 | **Still true** | `packages/github-shapes/src/repos.ts:127` is still `size: 0`. | platform |
| 40 | **Finished 2026-12-16** | `45edb4089f`: a branch counts only what it changed, and another history counts nothing. | hooks |
| 33 | **Still true** | A retried delete still answers 409 `gone`, and a test expects it. Closing it as intended is also an answer. | platform |
| 29 | **Still true** | No recent sign-in is asked for anywhere in auth. | platform |
| 28 | **Finished 2026-12-16** | `b94a81f364`: a scan due goes ahead of a rewrite. Seen live that day, and on githost/program the next. | platform |
| 27 | **Not sure** | The writer now acts through `canStill` on the recorded landing (`pushhooks-effects.ts`), not the old code. I didn't establish whether that uses the chain as it is now. Settle it: a test that reassigns the lander, then fires the hook. | platform, hooks |
| 21 | **Partly** | Done: `waiting_on`, watch shapes, connector reads, `show_open` links, 404 for an unknown `from`. Left: docs/using/mods.md:548 still says "admin's push". Not checked: a view tapped from a second connection, and a burst arriving as two deliveries. | platform |
| 20 | **Finished 2026-12-17** | Every listed gap is in the code; the last was a release edit's `changes` (`af71d009cd`), without the old body, as its comment says. The "still being settled" lines weren't checked. | platform |
| 19 | **Partly; mostly overtaken** | Provenance, retire and board-card items are done. The decision items go with decisions, which the design removes. Not sure: the authority item kept off the issue; rev-auth's record would settle it. | platform |
| 18 | **Partly** | What I checked is done, the last on 2026-12-19 (`c90632e021`). Left: a pull request whose head is behind its base still opens (program#388). The "still being settled" lines weren't checked. | platform |
| 16 | **Still true; goes with issue files** | `IssueFile.astro` has no edit for title or text, and a file "takes no reactions". | platform, design |
| 10 | **Finished 2026-12-19** | Filters, live logs, artifact link, cache bytes, job key and the cancel reason are in the code, the last in `c90632e021`. A credential over 256 characters is still refused; I read that as a limit, not a gap. | platform |
| 8 | **Finished 2026-12-19** | Blockers named, readers can comment-review, 422 for an unreadable fork, code owners asked (`c90632e021`). | platform |
| 7 | **Finished 2026-12-17** | Invitations reach the Inbox (`b41a359a63`, 12-16), a failed run tells who started it, and `subject.url` is GitHub's. | platform |
| 1 | **Still true** | The `RunnerDomain` stub is still exported. It waits on every instance having deployed the stub, which selfhost's deploy record would show. | selfhost, platform |

## githost/program

Four older ones that read like live security or data-loss faults were checked first. All four are fixed on main.

| # | What's true | How I know, and what's left | Whose |
|---|---|---|---|
| 405 | **Still true** | `/agents/tree` has changed since, but it's done only when design has judged the rebuilt page whole, and no such judgment is on the issue. | design |
| 378 | **Finished 2026-12-16** | `eb64378e1c`: only hosts this instance answers on are refused, not its subdomains. | keys |
| 355 | **Finished 2026-12-16** | `55033c1bee` refuses the push; `refs-ops.ts` refuses it through the API. | platform |
| 204 | **Finished 2026-12-15** | `dab64566ba`: secrets and the repository's private key are sealed under `DATA_KEYS`, outside storage. Rotation and what an export carries weren't checked. | platform |
| 7 | **Finished 2026-12-15** | `7fb2d73c96`: a job's token can't change workflows, hooks or `.githost/config` (`JOB_SCOPE`, `path-gate.ts`). | platform |
