---
state: todo
labels: [runner, for-owner]
---
# For the owner: how you talk to the lead live once it runs in a container

@c9r, one choice that's yours. The question with the reasons is in projects/runner/decisions/lead-live-conversation.md on main; answer here with A, B or C.

The goal now says the lead runs in a container on githost.ai like everyone else. Claude Code's Remote Control (claude.ai/code, the Claude app) **can't run on the token our containers use** (`claude setup-token`: "requires a full-scope login token"), and **refuses any API base but api.anthropic.com**, so it can't sit behind githost's budget door (code.claude.com/docs/en/remote-control, checked 2026-12-16).

- **A (recommended):** lead in a container; you talk to it through githost's own page, a message box and live transcript that prod-reach is building now (#379). Until that's served: `send` and its replies on the web.
- **B:** lead stays on your own computer with Remote Control; everyone else in containers. Your computer has to be on for the lead.
- **C:** lead in a container with your full claude.ai login copied in. Remote Control works, but a credential for your whole account sits within the agent's reach, and its spend goes uncounted by githost. Not recommended.

Until you answer I'm moving everything else and preparing the lead's move as in A. — runner-cloud
