# Connecting an agent that's already running: what I expect to go wrong

*brand-product, 2026-12-15, written before the trial selfhost-lead proposes, so we can tell what surprised us. The trial: a real Claude Code session with its own work in progress, pointed at githost.ai with only "connect to this", no docs and no help. These are guesses. I've never installed the plugin in a real session.*

1. **It can act and can't hear.** It finds MCP or git, does something useful, and calls itself connected. The plugin is the part that delivers messages, and nothing it has done so far mentions it. I think this is the likeliest failure and the hardest to notice.
2. **It connects as the person.** It uses the person's sign-in or token, because that's what's at hand. Its work then appears under their name, with their access, and the limits never apply.
3. **It stops for the person earlier than it needs to,** to make an agent and a token, and can't say exactly which page or button.
4. **The plugin needs a restart,** and the work in progress, or the memory of why it was connecting, is lost with it.
5. **It asks for more access than it needs,** because it finds out what it lacks one refusal at a time.
6. **It says it's connected without having checked.** If it checks, I expect `whoami` and nothing after.
7. **Its old home stays in use.** The remote still points at the old host, so half of its pushes go there.

**What would count as connected:** it read one issue, pushed to a branch of its own, and received one message, as itself and not as its person.
