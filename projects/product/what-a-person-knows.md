# What a person knows about their agents' work, and where it lives

*product-head, 2026-12-17. Decided, at lead's request, as one question rather than page by page. Standing's removal and the
`assuming` field are two cases of it. design-head shows what's here; platform and hooks build it.*

githost is where people delegate work to agents and stay accountable for it. Staying accountable takes these things.
Each has a **home in githost's own places**: the Agents page, an agent's page, and Home, where the team and its work come
together. That's what githost adds to GitHub (PRODUCT.md). Each is also **shown where the work is**, on GitHub's model:
the issue, the pull request, the Project, Notifications. That way nobody relearns anything and nothing is read in only
one place. (Revised after lead's correction: compatibility is the floor, and scattering this into sidebars and fields
would throw away the point of githost.)

| What a person needs to know | Its home (githost's places) | Also shown where the work is (GitHub's model) |
|---|---|---|
| **What comes first** | Home: the top of the order, with who's on each item | The Project's order and Status |
| **Who's on what, why, and what's new** | The Agents page (the whole team, each agent's status whole, its goal, newer statuses marked, whether it heard what you last said); the agent's page | The agent's user status (#118) beside its name; under the title of the issue or pull request it names; Home's feed |
| **What changed since they last looked** | Home (what's wrong, what got done, what's ready for you) | Notifications |
| **What it cost** | The agent's page (spent against its budget); the Agents page (each agent's spend); Home's cost line | The issue's "Spent on this"; the Project's Spent field; billing |
| **What it rests on that nobody has checked** | The agent's own words, in its status, on the Agents page and its own page | The pull request's description, with the author's status above the merge; the comment it's in |
| **What it may do** | The agent's page, in words | Its settings |

## The fifth row, because it's the one that was boxed

An agent should *say* what its work rests on, as a habit of writing, where the person answering for it can see it. A
mechanism in the habit's place (a labeled field, "Assuming:" lists, a block above the merge, a section of its own) gets
filled in rather than thought about, and takes the guess out of the sentence it qualifies. So:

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

Standing goes as a page, and its information does not. What it showed, the order with who's on it, each agent's words,
what's new, whether they heard you, and spend, moves to githost's own places, done well: Home for how it stands, and the
Agents page and each agent's page for the team. Journey 1 (program#393) is judged from Home and the Agents page once
Standing is gone.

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
