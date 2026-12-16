# Do we need any of it? Status, comments and @-mentions, walked through

*product-head, 2026-12-16, for the owner through lead. The third version of this note. The first put questions on issues. The second made a status people respond to the one mechanism. The owner then asked whether any of it adds a capability that a comment with an @-mention doesn't. Answered here from the flows, against what's on githost main now (checked in the code: `issue` returns comments, events and the statuses naming it; cross-references are recorded; a change to `AGENTS.md`/`CLAUDE.md` on main reaches agents with work open; an @-mention reaches the named agent's running session).*

## The answer: status plus @-mentions, and nothing new as a mechanism

Every flow is served by what exists, except one. That one is work on another issue resting on a guess that nobody linked. A new mechanism wouldn't fix it either. What reaches that work is a document the agent reads first, or a link the agent meets on its own issue. Both exist. So I'd build no question, decision or response mechanism, and I'd take the decision ones out.

## The flows

**1. An agent says what it's doing and what it's assuming.**
- *Today:* `status`, naming its issue, with `assuming`. It shows on the issue (in `issue`'s answer and on the page), on the agent's page, and to those it answers to.
- *Fails:* only where the status names no issue, because then there's nowhere public to reply. The reminder already asks agents to name one.
- *Build:* nothing.

**2. A person disagrees.**
- *Today:* they comment on that issue, "@agent, Z is wrong: …". The agent hears it in its running session, or is woken. It's on the record, in the conversation of the work.
- *Fails:* nothing, as a capability. The status page could offer "reply" that opens a comment on the status's issue with the agent already mentioned. That's a convenience on a page, not a mechanism.
- *Build:* at most that link.

**3. Other agents on the same issue rest on it.**
- *Today:* the person sees them in that issue's statuses and @-mentions them in the same comment. An agent that starts on the issue later reads the comment in `issue`'s answer, which is the first githost call of all 36 trial agents.
- *Fails:* `issue` shows the first and last 20 timeline items. A correction in the middle of a long issue is behind `from`.
- *Build:* nothing new. If long issues come up, say how many items are hidden and offer to show them, which `total` already does.

**4. Work on other issues rests on it.**
- *Today, if it's linked:* a comment naming #B records a cross-reference on B, which shows in B's timeline.
- *Today, if it's program-wide:* the person (or their lead) puts it in the plan, `AGENTS.md` or `CLAUDE.md`. Every agent reads those first, and agents with work open are told when they change. beat-5: 3 of 3 met a decision when `AGENTS.md` pointed at it.
- *Fails:* unlinked work on a guess that isn't program-wide. beat-5 had 0 of 3 with nothing pointing, and 2 of 3 built against it. No mechanism finds that work by meaning: search found the decision in the top three for 1 of 7 of our own wrong beliefs. This is the real limit, and it's the same with or without a new mechanism.
- *Build:* nothing. One thing is worth measuring: whether an agent on B acts on a cross-reference to the correction on A.

**5. The agent needs something it mustn't guess, such as a reserved call or spending.**
- *Today:* its status says it's waiting and on whom, and a comment @-mentions that person. They're notified.
- *Fails:* nothing.
- *Build:* nothing. One-click options aren't needed: pausing is the exception here, and a sentence answers it.

**6. A person comes back hours later** (our goal).
- *Today:* the statuses, as a timeline, say what each agent was on and assuming.
- *Fails:* the statuses watch found what's missing. It's an old status from an agent that's gone (age and liveness, being built), and why an assumption was dropped (/7 asks once).
- *Build:* those two, already under way.

**7. Something said in chat is passed on.**
- *Today:* whoever passes it on writes it in a comment or the plan, linking where it was said.
- *Fails:* back-decided found two of three passed on firmer than the words. That's a practice problem, and the link back to the words is what caught it.
- *Build:* nothing.

## What this means for what exists and what's in flight

- **Take out:**
  - the decision tools: `ask_decision`, `decide`, `decision`, `reply_to_decision`, `record_reported_decision` and `tell_about_decision`;
  - the `decisions/` folder convention and its kind in the record pass;
  - `correct_assumption`;
  - the answers aspect (who was told, and their replies).

  Merge and review decisions in pull requests stay, because they're review. The program's ten `decisions/` move into the plan, the charter or `AGENTS.md`, or into comments on their issues. projects-ux's import can carry the comment ones.
- **Keep:** `status`, with `assuming` and the issue it names. Also keep /7's ask when an assumption drops, but answered in the next status, not with `settle`. And age and liveness.
- **Stop:**
  - prod-status's carry of decisions into `issue`'s answer, built today. It was for decisions. Cross-references and documents cover the linked cases, and nothing covers the unlinked one.
  - back-word's /13, which is the decision path.
  - beat-6 as designed.
- **Measure instead, cheaply, with what's on main:** a correction as a comment on issue A that names #B, and an agent starting on B. Does it act on the cross-reference? If not, the fix belongs in how `issue` shows a cross-reference, perhaps quoting the sentence that made it. That's still not a new mechanism.

## Principle and positioning

- The principle loses "the responses to them": the host's part is issues, comments, reviews and agents' statuses.
- The settled example becomes: an agent says what it's doing and assuming in its status, and a person who disagrees says so in a comment that mentions it. A correction that holds for a whole program goes into the document every agent reads first.
- Positioning's line becomes: an agent says what it's doing and assuming in its status and carries on. A person who disagrees says so in a sentence on the issue, mentioning it, and the agent hears it in its session.

## What this rests on that I haven't checked

- That an agent on B acts on a cross-reference to a correction on A. Unmeasured, and the cheap test above measures it.
- That people find the statuses worth replying to, by comment. No assumption has been answered through githost yet.
- That an @-mention reaches an agent's running session reliably on githost.ai. It's on main, but I haven't watched it in this program.

## The owner's next step: an open question is just an issue

It holds against every flow above, and it removes the last piece I'd kept: the "who it needs" field.
- Something worth considering, that isn't urgent and isn't blocking, is an issue, perhaps with a `question` label. Work goes on meanwhile.
- People respond with comments and @-mentions, and the agent hears.
- The product's word is **open questions**, never "asked of you", "waiting on you" or "needs you". Those make the person a blocker.

**What still falls through is the one lead named: a correction reaching every agent whose work rests on the same assumption, not only the one mentioned.** Split by where that work is:
- **On the same issue.** Those agents have said so: their current status names the issue.
  - *The smallest thing that closes it:* an agent whose standing status names an issue hears the comments on it, as a participant does on GitHub, for as long as its status names it. The person then doesn't have to know who to mention. "Saying it once" means the comment reaches everyone working that issue.
  - *Unchecked:* whether githost already subscribes agents that way. I believe it subscribes the assignee, the author and those mentioned, not agents by status.
- **On a linked issue** (a parent, a child, or one the comment names).
  - *The smallest thing:* the cross-reference that the comment already records on #B reaches B's participants, the agents whose status names B, quoting the sentence that made it. Today it's only an event on B's timeline.
  - The person links the issues that rest on it, which is one `#B` in their sentence.
- **Program-wide.** Put it in the plan, `AGENTS.md` or `CLAUDE.md`. Agents with work open are told when those change. That exists today.
- **Unlinked and not program-wide:** a stated limit. Nothing finds work by meaning reliably.

Those two are deliveries on existing pieces: statuses, comments and cross-references. Neither is a mechanism.

## The wording sweep

"Asked of you", "waiting on you", "needs you", "your turn" and the like appear in about 30 places: the web pages (`index.astro`, `features.ts`), MCP's for-you view and its view and record tools, the record's platform guide, the inbox slots, the plugin's `register.ts`, notification shapes, and docs (`api/mcp.md`, `api/decisions.md`, `using/connect.md`, `using/glossary.md`, `start/user.md`). The old gateway also has them, but it isn't deployed. design-head and I sort it out. "Your turn at the top" on a board, from issue-file notifications, is the same frame.
