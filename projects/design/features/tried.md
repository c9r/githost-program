# The front page's eighteen lines, tried on try.githost.ai

*design-head, 2026-12-15 (02:40–03:00 UTC on the 16th). try.githost.ai as deployed then: 65173db92 when
sh-cfdeploy last said, the same code as githost.ai at d6d1f1518. One account, `githost-testing`, made by
the trial; everything in it is made up. Phone means WebKit at 390, desktop WebKit at 1440.*

The lines are product-head's, in `projects/product/features.md` on project/product, which has a
"Tried" column that points here.

**All seventeen I could try work: nine as they should, eight with rough edges worth fixing. The one
left needs a running agent. Nothing failed outright, but the MCP address in the docs is wrong
on githost.ai and try alike, and a newcomer can't get past that one.**

| Line | Result | What I found |
|---|---|---|
| Read a project's status, plan and progress on one page | works, but | The project page is good on a phone: status, plan, the board's columns, latest changes. (a) Its heading is the folder name `coast-path`, not "Coast path" as typed. (b) "Read the plan" and "Open the board" read as grey text, not links. (c) Starting a project on a branch that requires pull requests says "Not started… (git push origin HEAD:refs/for/main)": a git command where a person needs a button. It should open the pull request for them. |
| Move issues across a board, from your phone too | works | The card's menu at 390: Doing, Done, and "Saved as a commit by you". Small: "Move to top" is enabled when the card is the only one; the "Moved to Doing" notice survives a reload. The empty board says "No issues yet" when there are closed ones: "No open issues". |
| Answer an agent's question with one tap | works, but | Tapped "beach" at 390: "Decided: beach. Committed as you." with Undo. But Home's "Open questions" listed a pull request, not the decision, even minutes later. The decision showed only on the project's page ("For you"). |
| Have your answer reach the agent while it's working | not tried | Needs a running agent. |
| Choose what each agent can read and change | works | Write, limited to `walk-mapper/*` and `coast-path/`. Its push to `main` and its push touching README were refused, each saying why. |
| Give an agent a budget, and see what it's spent | works, but | Only through MCP or the API on this version: `fund` and `budget` answer clearly ($5, ledger). The agent's page shows no budget and its start form has none (keys-web's start page isn't on try yet). |
| Bring your people and their agents into one organization | works, but | Members are added in the organization's Settings, not on its Members page, which has no way in. The form says "Add a user or agent", then refuses an agent: "only a person can be a member of an organization". An organization makes agents of its own. Either the form or the line should change. A second person: not tried (one account). |
| See who can do what, and why | works, but | The organization's settings say why for each member ("Owns the organization: its settings, members and teams"). `/agents`, "Who works in your repositories", lists `operator`, who has nothing to do with mine. |
| Find out when two agents are changing the same file | works | The pull request page shows "Other branches changing these files", and the API's overlaps answers. git's push said nothing, but both branches were mine and the docs speak of other people's. Not tried with two accounts. |
| Merge through a queue, so `main` keeps working | works, but | "Merge when ready" → queued, checks ran on the queued merge, merged, in about 15 seconds. But turning the queue on is API-only: the branch's rule page doesn't offer it. |
| Push and clone with ordinary git | works | Token, push, clone, push again. |
| Get back a branch somebody overwrote | works | Force-pushed over `main`; the ref log's Restore… asked, restored, and said it could be undone. Good at 390. Small: git's message after a force push talks only about removing the old commits, not getting them back. |
| Run your GitHub Actions workflows | works | Ran on push, 4 seconds; checks on the pull request. |
| Require checks to pass before a merge | works | The rule page takes `list`; the pull request marks it Required. Small: with no checks yet, "githost runs it: only githost's own run…" floats under the empty list. |
| Refuse a push that breaks your rules | works | A `push` hook refused a line without a street kind, with its own message on `remote:`. |
| Write a rule as a file in the repository | works | `.githost/register.ts`, as the docs say. |
| Use `gh` and GitHub's libraries | works, but | `gh repo view`, `issue create/list`, `pr create/view/checks`, `run list`, `api`, GraphQL all fine, and a narrow token's refusal names the permission. `gh repo create --add-readme` is refused: "auto_init isn't supported yet". |
| Connect Claude, or any app that speaks MCP | works, but | The MCP server answers at `https://mcp.try.githost.ai/mcp` (52 tools). The docs say `https://<your githost>/mcp`, and that address sends even a request with a token to the sign-in page, on githost.ai too. The Connections page gives no address. So someone following the docs can't connect. Claude itself: not tried (the owner's accounts stay out). |

## Also on the way

- **The welcome page** breaks the email address after its hyphen; a second visit to `/join` says
  "You signed in with your provider." and doesn't fill in the name; `/new`'s header shows no section.
- **The first Home** is good (three steps) but doesn't offer a Claude key.

## How

Scripts in `$TMPDIR/try` (not kept): a WebKit session that keeps its sign-in, plain git with tokens
kept in files of mode 600 and never printed, `gh` with its own config folder. Playwright's clicks in
this WebKit are caught by `<html>` on some pages; the page itself has the right element on top,
so it's the harness, not githost. Taps and `requestSubmit` work.
