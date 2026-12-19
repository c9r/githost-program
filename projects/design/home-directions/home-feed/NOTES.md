# home-feed's direction

`node draw.ts` writes a page per case of ../data.ts; with `PW` set it also takes each first screen at 390 and 1440.
Light only: the direction that's built gets both.

**The idea.** The page opens with the answer in words, then says what's wrong with what's being done about it. Everything
else sits under that in two columns: the work itself (what they put first, what got done) and, beside it, what's there
to look at and what it costs.

- **One line per thing to put right, not per fact.** index-builder's commit broke harbor/host's main and index-builder
  then stopped, so that's one problem with one act. Two lines would hide that the agent who'd fix it can't.
- **Red is for what nobody has in hand; amber for what someone is on,** with their own words and a plain button.
- **Problems sit side by side at 1440,** so three of them don't push the work off the first screen.
- **What couldn't be read is said once, in the opening,** with Reload. A good day with a part missing says "Going well,
  as far as this could read", never plain "Going well".
- **A stop someone chose isn't a problem,** so log-trim isn't listed, and it isn't counted as working either.
- **With no Project,** each agent the person leads is there with what it's doing, in its own words. An empty card
  telling them to make a Project was the first thing on the page before.
- **On a phone** the opening names the first two things ready, since their section is below the first screen.
- **A usual day is the median of the seven before.** With the mean, one expensive night hides the next expensive day.

**Rests on, unchecked:** that a lead is told after 30 minutes of nobody on a failing main (designed, not built), and that
restarting index-builder is the right first act there, when it might be to ask another agent.
