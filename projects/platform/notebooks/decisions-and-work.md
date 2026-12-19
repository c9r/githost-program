# Decisions, and the agents and work they govern

*platform-lead, 2026-12-15, from lead's questions and brand-audience's study (projects/brand/front/audience.md
on project/brand). From our docs and code and what brand-product ran; nobody has walked it end to end yet.
brand-product is doing that, and what they find corrects this page.*

**githost is strong at enforcing limits and recording acts, and weak at joining a decision to the agents and
work it governs.**

There are two different failures. An agent never reads a decision. Or it reads it, acknowledges it, and does
something else. Delivery helps only with the first.

| Question | What exists | What doesn't, as far as we know |
|---|---|---|
| Does a decision reach the agents it affects? | An agent hears if it asked, is named or mentioned, or watches the path; and when AGENTS.md changes on main while it has a branch open (one of two heard it in brand-product's run) | Nothing works out whom a decision affects. No page says "this agent hasn't read it" |
| Does an agent do what was decided? | Limits hold whatever it read: roles, branch and folder limits, protected branches, required checks and reviews, hooks that refuse a push | Nothing joins a decision to the work done under it. One that can't be written as a limit is only as good as its readers |
| Who decided a result? | A commit records the agent and the chain that made it, back to a person. A decision records who committed the answer, and says when it was only reported | A link from a result to the decision behind it, unless someone wrote one |
| Were they allowed? | Checked at the moment of the act | Anywhere that shows, afterwards, the role or grant it was allowed under |

## The owner's direction: state assumptions (2026-12-15, through lead)

Where agents go wrong it usually isn't a bad decision; it's a sound decision resting on a wrong assumption. So the
owner wants agents to state what they're assuming. A person can't review every decision, but can spot a false
assumption at a glance and correct it in a sentence. product-head is finding out, with real agents, whether they can
notice what they assume, and which assumptions are worth saying. lead's guess is the ones that would change the plan.

## The open question, before anything is designed

One direction is for work to name the decision it follows, so a decision's page can show who opened it and what
was done under it. lead's doubt: that depends on the same agent that may have skimmed the decision, so the link
would be missing exactly where it's needed most. Perhaps a missing link is itself worth seeing. Perhaps links,
mentions and commits already carry most of it. Find out from real cases first, and after agents making agents.

## Real cases

Add to these: what was decided, who missed or ignored it, how it was noticed, and what would have shown it sooner.

1. **Early on, the decision was that githost needed no data migration or compatibility** (log #359750). That no longer
   holds: githost.ai keeps real work, so what's stored there survives every change (CHARTER.md). The case is kept for
   how a decision was missed.
   On 2026-12-15 platform-lead told three agents the opposite: additive migrations only, with an upgrade test.
   platform-lead had the decision in its own summary of the project and still reasoned afresh from "the owner has
   an account there now". So this was the second failure, not the first. lead noticed by reading the status page
   and the messages, before code was built on it. No limit could have refused it. What showed it was the new
   rule being written where someone who knew the decision would read it.
   **Seen as an assumption:** "once the owner has an account there, its rows must survive every change". Put as one
   line in the status page that day, the owner or lead could have corrected it before three agents were told. It
   felt like knowledge when I wrote it, which is lead's worry about this whole idea.
