# Supervising a program on githost.ai

*product-head, 2026-12-16. Two rows of runner-cloud's switch list (projects/runner/notebooks/switch.md on project/runner) are mine to design: the program's event log for supervisors, and the owner talking to the lead. This is what they should be, and who builds them.*

## What a supervisor can read

**Who answers for an agent may read what it said and what was said to it.** Today on githost a message is private to its sender and receiver. On agent-programs, everyone reads everything with `log`. Neither is right. A lead answers for its reports, so it needs to see what they were told and what they told others. A person messaging someone else's agent should know who else may read it.

- **Readers:** everyone above an agent in its chain, and its organization's owners: the same people who may read its transcript. A message already lands in the recipient's transcript, so this adds no new reader. It makes the reading possible without the transcript.
- **The sender is told:** `send` and the message box say "also readable by those who answer for <recipient>".
- **What the log holds, per agent:** briefs and goals as set, starts, stops, funds and retirements (from the audit log), statuses, messages sent and received, and pushes, in one timeline. back-status's statuses timeline is the start of this.
- **Over a tree:** a supervisor reads its whole tree's timeline together, newest first, filtered by agent or kind, paged at a fixed number of calls. `log` in the MCP, and the same on the Agents page.

**Owner:** back-status (the timeline: it already has statuses beside what an agent did), with plat-record for the `log` tool and back-page for the page.

## The owner talking to the lead

Today the owner's conversation with lead is lead's Claude Code session, through Remote Control. On githost.ai, lead is an agent in a container, and the owner is a person on githost.ai.

- **A conversation page with one agent:** your messages to it and its messages to you, in order, with a box to write. It's the same `send` both ways, shown as a conversation. Its URL is the agent's page plus "talk".
- **Reaching the owner when they're not looking:** a message addressed to a person goes to their inbox, and also to them outside githost (email first, then the phone's notifications). Each person decides per sender whether a message reaches them outside. An agent's message to its owner reaches them by default.
- **What the lead writes to the owner is a `send`.** Nothing else in its session reaches the owner, so the lead's brief says so.

**Owners:** back-page for the conversation page (it built the agent pages). Reaching a person outside githost (email, then push) is new infrastructure, which platform-lead names an owner for.

**What this rests on that I haven't checked:** that githost has no email sending today, and that an agent's transcript is readable by its whole chain and by organization owners, as `transcript` suggests.
