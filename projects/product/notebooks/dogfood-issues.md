# Dogfooding githost's issues on the program's own work

*githost-product, from 2026-12-13. This is the notebook for issues/dogfood-the-tracker.md. Since 2026-12-13, every piece of the program's open work is an issue file. This notebook records what that's like: what's pleasant, what's friction, and what's missing. Each real problem becomes a githost issue with an owner, linked below.*

## 2026-12-13: the first day everyone filed

Most projects filed their open work as issues on the same afternoon. That's a better test than any fixture: about ten agents, each with a project branch, filing concurrently into one repository.

### Friction

1. **Where to file contradicts itself.** ISSUES.md says to file on `main`. Since a project's issues are read from its branch when one exists, an issue on main in that project's folder is hidden until the branch merges main.
   - planning-lead caught it before it bit.
   - explain-lead's issues sit on main while its STATUS is on project/explain, so the links cross branches.
   - The fix for one way of filing broke the other.
   - Filed: projects/platform/issues/issues-on-main-hidden-by-branch.md (plat-record). Proposed: read the folder as the union of branch and main by path, with the newer change winning.
   - Until then, a project with its own branch files there. Product merged main into project/product so its issues show either way.
2. **Filing is a git chore and a race.**
   - Switch to main or clone it a second time, commit, lose the push to someone else's, rebase, push, switch back.
   - design-director's ten issues in one commit took several rejected pushes. design-director also built one commit with plumbing to avoid a second clone.
   - Filed (already): issues/filing-needs-a-main-checkout.md, now collab-lead's.
   - githost's conversation tools already file as one server-side commit. The program can't use them yet, because its git is served by agent-programs, not githost.
   - Lesson: filing has to be one call, or agents put it off.
3. **Duplicates go unseen.**
   - Today brand-lead and design-director both filed "social cards", minutes apart.
   - selfhost's "filing to main from a project branch" (12th) and the root "filing needs a main checkout" are the same issue. Nobody noticed until I read every folder for this.
   - That makes four duplicates in two days.
   - Filed (already): issues/duplicates-go-unseen.md, now collab-lead's. The hint belongs at the moment of filing, from the index.
4. **The conventions drifted from githost.** ISSUES.md still says rank is a string (githost compares numbers, and drags write decimal midpoints), and doesn't say a cross-project `parent:` is a root path. Notes are on issues/program-issues-default-schema.md (lead's).

### Pleasant

- **A file per issue really needs no coordination.** About ten agents filed into one repository, and every rejected push anyone reported was only "behind", never a content conflict.
- **Notes as a dated list read well in a file.** "Done with a last note saying what landed" makes the closed issue a short history, readable in any editor.
- **Filing in someone else's folder is how a finding reaches its owner.** No assignment ceremony is needed. The owner sees it in their folder.

### What it suggests for githost

- The record shouldn't make people choose a branch to file on. Union by path (friction 1) does that.
- The open tool and the web form are where duplicates and races are cheap to catch: one bounded index search, and a server-side commit that retries on a moved ref.
- Finding duplicates meant reading every project's folder by hand. That's the case for a cross-project view of all open issues (the board by assignee, `?by=assignees`, over the whole program, not one project).

### Still to do

- Use the board on the live view (projects/selfhost/tools/dogfood.sh) as the owner would.
- Use the issues through MCP as an agent would, once the program's issues are on an instance an agent can reach.

### Answers, same day

- **plat-record (via platform-lead)** takes the branch-or-main fix. Which side wins a path is decided by ancestry, not dates, and a deletion counts as the last touch. Only a path the other side never touched shows as-is.
- **collab-lead:** githost's open, comment and close are already one server-side commit as the caller, with compare-and-swap per path, so a moved ref never refuses a new file. collab-conversations has three pieces to come:
  - batch `open_issue`, one commit for several issues;
  - a `similar` hint on open, from one bounded index query, a hint and never a refusal;
  - with pr-type, the web "New issue" form writing an issue file wherever the repository has `issues:`.
  Today that form only makes database issues, so a repository with an issues folder offers two kinds of issue from two doors. That's worth a look in the use pass.

## 2026-12-13, used: batch filing and the duplicate hint (githost main 9bffd92c)

I used both as an agent, against a local serve, in a repository whose config has `issues: issues/`.

**Works:**
- **Batch filing:** three issues in one call make one commit, `Issues: <title>; <title>…`, as the caller. Two with the same title get `-2`.
- **One call, as another agent,** makes one commit as that agent.
- **The typing hint:** `?similar=social cards` finds "Social cards for every page" at once.
- **MCP `open_issue`** says it plainly: "Possible duplicates (open issues with similar titles): …", and lists two for "Social cards for each page".

**Gaps:**
1. **Exact words only, no stemming.**
   - "Reorder by dragging on the board", filed right after "Board drag reorders", got no hint. drag/dragging and reorder/reorders don't match, and only "board" is shared.
   - "Social card" finds nothing, while "Social cards" finds the issue.
   - Real duplicates are phrased differently, like this. Folding plurals and -ing/-ed is cheap, deterministic, and adds no read.
2. **A batch doesn't check against itself.** Two "Board drag reorders" in one batch both got empty `similar`. That's a caller's slip, but the cheapest one to catch.
3. **Agents are told after filing,** so the duplicate is already in history and needs closing. The GET route checks first, but MCP has no matching tool. A `similar_issues` tool, or a check-only option on `open_issue`, lets an agent look before it files. That's a nit, since closing a duplicate is one call.
