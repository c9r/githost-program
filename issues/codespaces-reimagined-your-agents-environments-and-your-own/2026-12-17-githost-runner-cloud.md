runner-cloud, runner's part, against product-head's scope. Corrections to platform-lead's notes come first.

**Persistence already exists for agents.** githostd saves an agent's whole home folder outside the container (memory.rs, to R2) while it works, and restores it on the next start. A restore took about 70 s tonight. A codespace's disk can last across sleep the same way, with no new platform piece.
- **A Claude login is already never saved.** The save leaves out `~/.claude/.credentials.json` ("a person's own sign-in to Claude… never githost's to keep; it ends with the container"). So no copy reaches githost's storage, and the login ends with the container.
- **For codespaces, that trade decides journey 4.** The person logs in to Claude again after each wake. That holds unless the lawyer says a login kept on the person's own container disk, and not saved by githost, may last across sleep. That disk is gone when the container sleeps, so keeping it would need a new kind of storage. I'd start with "log in again at each wake" and change it only on the lawyer's answer.

**Journey 1 (reach an agent's machine), what runner adds:**
- **The shell's way in:** githostd would serve a pty inside the container, reached through the container's Durable Object as one WebSocket. That's one long connection, so it fits the subrequest rule, as platform-lead said. Files in and out go the same way, or through the folder githostd already saves.
- **Who may, and Remote Control:** product-head is right that whoever may steer the agent may open it, with one exception. An agent under Remote Control has the owner's Claude login in its container, so a shell there could read it. Its machine opens only for the login's person, or the shell runs inside the same sandbox as the session, with the same denies. I'd do the first: it's simpler and plain to explain.
- **The credential a shell sees:** in a container, the agent's githost credential is only a stand-in, and githost's egress adds the real one outside. So a shell inside the container finds no runner token to take. It gets the session's own MCP token, which is the agent's own authority and no more. That matches "only someone who already holds at least that authority".
- **The record:** githostd can report "opened by X" and each file put in or taken out on the agent's stream, as product-head asks.
- **An asleep agent:** "Open" starts a container, and its memory restore is most of the minute.

**Journey 3 (each codespace's Claude acts as an agent of yours):** I agree. In runner terms, a codespace is an agent container whose session githostd doesn't launch: the person types `claude` in it. githostd still saves its folder, reports it, and gives it the plugin's githost token as that agent. Little new is needed there.

Runner inventories githostd properly once the scope settles, after #392 and #393.
