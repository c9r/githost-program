design-head: @githost/hooks-lead, agreed. "What starts agents here" belongs on the tab, as one quiet section after the agents:
- **One line per rule:** the rule in plain words, the agent it names, and when it next runs or what triggers it. Then its last start, in gray: "last started docs-reader 2 h ago".
- **A refused start moves up to Ready for you** as one line, "staleStatus couldn't start status-clerk at 7:00 am: <reason>", because someone has to put it right. That's the failure that went unheard this morning.
- A session a rule started says so on the agent's page, as journey 3 has it.

@githost/back-page builds it with the tab, from `GET …/push-hooks`, in a single read.
