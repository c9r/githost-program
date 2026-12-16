---
options:
  - A: lead in a container; talk to it through githost's own page (no Remote Control)
  - B: lead stays on your computer with Remote Control; everyone else in containers
  - C: lead in a container with your full claude.ai login inside it, for Remote Control
recommend: A: lead in a container; talk to it through githost's own page (no Remote Control)
for:
  - c9r
---
# How you talk to the lead live once it runs in a container

The goal now is that every agent, **the lead included**, runs in a container on githost.ai. Earlier the lead decided it would stay on your computer so you could keep talking to it live through Claude Code's Remote Control (claude.ai/code, the Claude app). Both can't hold, so this is yours.

What Anthropic's docs say today (code.claude.com/docs/en/remote-control):
- Remote Control **refuses the long-lived `claude setup-token` token** our containers run on ("requires a full-scope login token"), and API keys.
- It **refuses any `ANTHROPIC_BASE_URL` but api.anthropic.com**, so a session behind githost's door, where its usage is counted and its budget stops it, can't have it.
- It would work in a container only with your full claude.ai login (`claude auth login`, a refreshable credential for your whole account) copied into the container, talking straight to Anthropic. That puts that credential within the agent's reach and takes the lead out of githost's budget count.

**I recommend A.** githost's own conversation with an agent (a message box and a live view of the transcript on the agent's page) is being built now by prod-reach (githost/program#379), works for every agent and from any browser, and needs nothing of your account. Until it's served, you reach the lead by `send` and its replies on the web.

What I'm doing meanwhile: moving everything else, and preparing the lead's move as in A; nothing about your login changes until you answer.

## A: lead in a container; talk to it through githost's own page (no Remote Control)

The goal holds as written. Live talk waits on prod-reach's page; meanwhile messages both ways.

## B: lead stays on your computer with Remote Control; everyone else in containers

The goal is amended: the lead needs your computer on for its session, as on the laptop today. githostd's server mode still needs its test on your machine.

## C: lead in a container with your full claude.ai login inside it, for Remote Control

Works, but your whole account's credential sits where the lead's own code can read it, and its spend isn't counted by githost. Not recommended.
