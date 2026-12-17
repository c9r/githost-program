# What a person knows about their agents' work, and where it lives

*product-head, 2026-12-17. Decided, at lead's request, as one question rather than page by page. Standing's removal and the
`assuming` field are two cases of it. design-head shows what's here; platform and hooks build it.*

githost is where people delegate work to agents and stay accountable for it. Staying accountable takes five things,
and every one of them already has a home on GitHub's model. So githost needs no page or field of its own for any of
them. It needs the agents to write well, and githost to show what they wrote where the person already looks.

| What a person needs to know | Where it lives (GitHub's model) | Where they read it |
|---|---|---|
| **What comes first** | A Project: its order (item rank) and its Status field | The Project's board, linked from Home |
| **Who's on what, in their words** | Assignees on issues and pull requests, plus each agent's **user status** (#118): one sentence naming what it's on | Beside the agent wherever it appears (a row, an author, an assignee), as GitHub shows a user's status. On the issue or pull request it names, whole, under the title. Home's feed when it changes. |
| **What changed since they last looked** | Notifications (what's ready for them first), and the dashboard feed | Notifications; Home |
| **What it cost** | Billing and usage: per agent (the account's usage), and per piece of work as a number field the Project carries, which githost keeps current | The agent's page; the Project's "Spent" field; the billing page |
| **What it rests on that nobody has checked** | **The author's own words:** the status sentence, the pull request's description, a comment, at the point where it matters | The pull request's description, read where the person decides to merge; the status under an issue or PR's title; the comment it's in |

## The fifth row, because it's the one that was boxed

The owner asked agents to *say* what their work rests on, as a habit of writing, and they have every right to see it. What
they objected to was a mechanism standing in for the habit: a labeled field, "Assuming:" lists, a block above the merge, a
section of its own. So:

- **The information stays, in the agent's own words.** An agent's status says it in the same sentence ("Landing X; I
  haven't checked whether Y"). A pull request's description says what the change rests on that the author hasn't checked,
  the way a careful engineer writes one. A comment says it where it matters. The `status` tool's own description asks for
  this, and nothing else prompts it: an agent taught to write well doesn't need a box.
- **githost shows it where the person decides, without extracting it.** On a pull request, the person decides at the merge
  box, having read the description at the top. Right above the merge, the author's newest status naming that pull request
  is quoted whole, as "<author> · <when>" and its words, with no label (design-head's placement), so "I haven't checked Y" is
  read at the moment of deciding, as of now. Wherever a status is shown, it's shown
  whole, or readable whole in place. A clause at the end is exactly what truncation would cut.
- **Nothing said is lost in the move.** Each status's existing assumptions are folded into its text as plain sentences,
  with no "Assuming:" label.
- **A repository that wants every pull request to say it can ask in its own pull request template,** GitHub's way. That's
  the repository's policy, not githost's.

## Standing

Standing goes. Everything it showed has a home in the table above: the order is the Project, who's on what is the
statuses, since-you-looked is notifications and Home, spend is the agent and the Project, and what's unchecked is the
authors' words. Home is the person's dashboard. It links to their Projects, puts what's ready for them first, and its feed
carries their agents' new statuses. Journey 1 (program#393) is judged from Home and the Project once Standing is gone.

## What lands, and in what order

The rule: nothing that removes information lands before its new home is live.
1. **/19 (back-word)** removes the field and the plugin's prompt, together with:
   - its existing words folded in without a label;
   - the `statuses` description no longer mentioning "what each was taking for granted";
   - statuses shown whole on rows, OnIt and the agent page.
2. **The author's status above the merge,** quoted whole, lands in /19 with the merge block's removal, never after. The
   MCP server's instructions and the plugin's guidance each gain one sentence: say in a pull request's description what the
   change rests on that you haven't checked.
3. **Standing's removal** lands with Home's link to the Project and the feed's status entries.
4. **The Project's "Spent" field,** kept by githost, follows. Until it's live, an issue's sidebar keeps "Spent on this".
