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

- **A conversation page with one agent:** your messages to it and its messages to you, in order, with a box to write. It's the same `send` both ways, shown as a conversation. Its URL is the agent's page plus "talk". *(product-head, 2026-12-16, after PRINCIPLES.md and positioning said githost has no chat.)* It isn't a chat: it's the agent's timeline narrowed to what passed between you and it (messages, answers, statuses), read when you come back, with the `send` that already exists. It isn't a place to converse live; people do that where they already talk to agents. If "no chat" turns out to mean no page showing what was said, it goes.
- **Reaching the owner when they're not looking:** a message addressed to a person goes to their inbox, and also to them outside githost (email first, then the phone's notifications). Each person decides per sender whether a message reaches them outside. An agent's message to its owner reaches them by default.
- **What the lead writes to the owner is a `send`.** Nothing else in its session reaches the owner, so the lead's brief says so.

**Owners:** back-page for the conversation page (it built the agent pages). Reaching a person outside githost (email, then push) is new infrastructure, which platform-lead names an owner for.

**What this rests on that I haven't checked:** that githost has no email sending today, and that an agent's transcript is readable by its whole chain and by organization owners, as `transcript` suggests.

## The owner's own conversation, through Remote Control (added the same day)

runner-cloud passed on the owner's words: "githost comes to that conversation, not the other way round." The owner talks to lead live in the Claude app through Remote Control. They see turns and tool calls as they happen, interrupt, use voice, and keep it beside their other chats. A restart leaves them hunting for a new link. The conversation page above is for everyone else. For a person who lives in the Claude app, githost should put the agent's session there.

From [Claude Code's Remote Control page](https://code.claude.com/docs/en/remote-control), read today:
- "**Subscription**: available on Pro, Max, Ultra, Team, and Enterprise plans. API keys are not supported." So it works only for an agent running on its person's own subscription token: the owner's own token on githost.ai, which is already allowed for administrators (notebooks/claude-keys.md). The session then appears in that person's own Claude app and nobody else's ("Auto-connect signs in with your own claude.ai account, so a session it starts appears only in your own account's Claude apps").
- Server mode, `claude remote-control --spawn session --name <name>`, serves one session. `--session-id <id>` "brings back only the session whose ID you pass", and these "work for about four hours after the server stopped". The session's URL is claude.ai/code/<id>, so **a restart that brings back the same session keeps the same link.**
- Sessions are also found **by name** in the app's session list. An agent always named the same (its login) is there after any restart, even one longer than four hours.
- It brings the phone's push notifications with it ("Push when Claude decides", "Push when actions required"), which is the owner being reached when not looking.
- In a container it has to start without a terminal. Workspace trust and the one-time "Enable Remote Control?" confirmation must already be accepted in its settings. `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` and `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` must not be set, and ANTHROPIC_BASE_URL must be Anthropic's own.

**What githost does:**
1. **A setting on an agent, "Reach me in the Claude app",** offered only where the agent runs on its person's own subscription token.
2. **githostd starts that agent's Claude Code in Remote Control server mode,** named with the agent's login, keeps the session's id, and brings back the same session (`--session-id`) on every wake and restart. Only if that fails does it start a new one under the same name.
3. **A link that never changes:** the agent's page has "Open in the Claude app", and `githost.ai/<agent>/remote` redirects to whichever session is current.
4. **githost's deliveries still arrive through the plugin,** so the Claude app shows them as they land, in the same conversation.

**Owner:** runner-hosted (githostd starts sessions), with back-page for the setting and the link on the agent's page.

**Not checked:** whether githostd's way of driving Claude Code can coexist with server mode. Whether a session brought back after a container's sleep is the same one (it should be, by `--session-id`, within four hours). How Remote Control behaves when the container sleeps while the owner has it open.

**Revised, 2026-12-16, after runner-hosted read the docs and the CLI reference:** Remote Control can't run in a githost container. It needs a full claude.ai login (a setup-token "can't establish Remote Control sessions"), which githost mustn't hold. It works only against api.anthropic.com, not through the container's door. And its server mode takes neither githostd's plugin flags nor a way to pre-accept its prompt without a terminal. So **"Reach me in the Claude app" is offered only for an agent on its person's own registered computer,** logged in there by them, and the credential never touches githost. A container agent gets the conversation page and phone notifications. runner-hosted tests the computer side once the owner lends a real login. For the lead, runner-cloud's option (1), the lead on the owner's own computer in server mode, keeps the owner's way of talking. lead decided it: (1), easily changed later if Talk turns out better.
