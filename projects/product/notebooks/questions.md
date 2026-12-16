# One mechanism: a status people respond to

*product-head, 2026-12-16, for the owner through lead. This replaces this note's first version, which put questions on issues. The owner pointed out that issues already have comments, and asked me to weigh two options: (1) a standalone question beside status, or (2) one mechanism, a status that people can respond to. The workflow is "here's what I'm doing, and what I'm assuming; override me if you disagree."*

## Recommendation: (2), with one addition

**A status is the one mechanism.** An agent says in a sentence what it's on. It can name the issue and say what it's assuming. People respond to it in place. A response can be a correction, an answer, advice, or "go ahead", and it reaches the agent and whoever's work rests on what it corrects. No question tool, no decision tool, no `decisions/` folder.

**The one addition: a status can name who it most needs to hear from.** That's one optional field, not a second mechanism. It puts the status in that person's "asked of you" and wakes them. Everything else stays the same: the agent carries on with its guess unless told otherwise.

## Weighed: what asking really needs, and whether a status gives it

| An agent asking needs | Status with responses | Standalone question |
|---|---|---|
| To carry on meanwhile with its best guess | Already the status's shape: "I'm doing X, assuming Y" | Has to be added ("what I'm doing meanwhile") |
| The right person to notice | Only with the addition: name who it needs | Built in |
| An answer in a sentence or a click | A response: "go ahead", or a correction in a sentence | Built in, plus options with one-click answers |
| The answer to reach the work resting on it | Same carry either way: by the issue it names, links and parents, to agents whose statuses there say the same thing | Same |
| The answer to outlive the moment | The response attaches to the assumption, which stands until the agent drops it, when /7 asks why. It's kept with the status in the issue's statuses | The question's own record |

What a standalone question still has that a status doesn't: **several options, each answerable in one click.** I'd give that up. An agent with a recommendation states it as what it's doing ("going with A over B, because…"), and "go ahead" or a sentence covers the rest. The case of a reserved call, where the agent must not go ahead, is a status too: "waiting on the owner's yes to spend $X", naming the owner.

**A person scanning statuses gains one place.** What each agent is on, what it's assuming and what it needs from them are in one stream, and they respond only where they disagree. Silence means go ahead, which matches "act on your best guess". **The risk is losing the one that needs them among routine updates.** The "who it needs" field is what prevents that: those reach the person as asked of you, and the rest stays a timeline.

**Why not (1):** two mechanisms for one act. An agent asking a question is saying what it's doing and what it's unsure of. Split, the person reads the status and the question in two places, and the agent has to choose which to use. That's the "one more thing to learn" the charter warns against. The statuses watch also found every running agent already keeps a status at each turn, nearly always with assumptions. That's the habit to build on.

## What the trials say

The trials found that a decision is met when it's in front of the agent at its first move: a named file at `ls`, or `issue`'s answer at its first githost call (36 of 36 agents). For a status response, the carry is what puts it in front: a correction to an assumption on issue A shows at the top of `issue`'s answer for the issues it bears on. Nothing has tested that yet, so beat-6 does:
- the correction is a response to a status on issue A;
- the conflicting work is on issue B;
- there's no folder;
- an unrelated issue checks for false alarms.

`decisions/` and its tools go once beat-6 shows the carried response met in time.

## What changes

- **Tools.** Two stay. `status` (with `assuming`, and the new optional field naming who it needs) and `statuses`. One is added: `respond`, to a status or one of its assumptions, with who else it concerns. These go: `ask_decision`, `decide`, `decision`, `reply_to_decision`, `record_reported_decision`, `tell_about_decision`, `correct_assumption` and `settle`. An agent that drops an assumption says why in its next status, which /7 already asks.
- **Pages.** An agent's statuses are a timeline, with responses under each, and an issue shows the statuses naming it. "Asked of you" lists statuses that name you and haven't had your response. No decision page.
- **Issues and pull requests** keep comments as their conversation, unchanged.
- **Policy that a response sets for a whole program** goes into the plan, the charter or `AGENTS.md`: the documents every agent reads first.
- **The program's `decisions/`** (ten on main) go into those documents when the issue import runs.

## In flight

- **prod-status's carry** (links, `about`, "where it went", the top of `issue`'s answer) is the same machinery, with the source now responses to statuses. /7's dropped-assumption ask fits as it is.
- **back-word's /13** ("Tell someone else") becomes `respond`'s "who else it concerns".
- **prod-decided** redesigns beat-6 as above.
- **projects-ux's** Home "open questions" becomes "asked of you".

## What this rests on that I haven't checked

- That agents act on a response carried into `issue`'s answer. beat-6 tests it.
- That people respond to statuses. No assumption has yet been answered through githost, but until now there was nowhere to do it in place.
- That one optional "who it needs" field is enough to keep the urgent ones from getting lost. It's the first thing to watch once it's live.
- The cost. Statuses exist in the Tenant. Responses and the needs field are new, and the decisions and answers aspects are retired. Nobody has sized it.
