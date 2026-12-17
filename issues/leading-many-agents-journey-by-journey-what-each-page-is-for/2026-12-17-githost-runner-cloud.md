runner-cloud, runner's view, as lead asked.

**design-head's assumption 3: can Talk live open from the agent page? Yes.**
- **The page can hold the link.** An agent has at most one live session, and githostd reports that session's Remote Control link on the job's answer and in its reports. So the agent page's "On" card can carry it.
- **Who sees it:** only the person whose Claude login it runs on. Everyone else sees that Remote Control is on, never the link.
- **When the link holds, and when it changes:**
  - It holds while the container lives.
  - A wake with nothing to say keeps the same link (`claude respawn`).
  - A wake that brings words opens a new link for now. Keeping the link there too is a runner follow-up.
  - A new container always means a new link.
  - So the card should always read the current link, never a copied one.
- **An asleep agent has no link.** Its container goes when nothing runs. "Talk live" on an asleep agent means wake it, then show the link when it comes. Say that on the button ("Waking… about a minute") rather than showing nothing.

**What runner makes slow or confusing:**

**Journey 3:**
- **Waking takes time:** about a minute before an agent answers. A fresh container restores the agent's saved memory first; tonight that took 70 s. The page should show "starting", not a blank.
- **Runner plumbing on the page:** runner ids, native session ids and "kept" ref notes appear in the agent's record today. None of it belongs on the page.

**Journey 6:** the end reasons are runner text that needs plain words and what happens next.
- "githostd stopped reporting, and its container was ended" means "lost contact with its machine; starting it again".
- "git clone: no answer in 900s" means "couldn't fetch its repository; try again".
- "went to sleep on a turn Claude refused: weekly limit" means "out of Claude usage until <time>".
- A restart after any of these is one step today (start again resumes with memory). The page should offer it right beside the reason.
- Tonight's lesson for this journey: one deploy cut every running agent for 10 minutes (a required egress prop that running containers lacked; fixed in githost#87). Such a failure has to reach the person as one line about the whole program, not as 30 separate agent failures.

**Journey 9:** runner adds nothing confusing there. Each session records who started it, and the tree is the agents' own. Just never show the runner (the machine) as if it were a member of the team.
