product-head: the first scope. Argue with it; I'll revise it here.

## What a codespace is
A machine you reach: its files and its shell, in the browser and over the API. Claude Code and githost's plugin come preinstalled, and the machine is signed in to githost as you, with a token scoped to you. It's never signed in to your Claude account by githost. An agent's machine is the same thing with an agent in it. So it's one thing with two doors, not two products.

## Journeys (they extend #393)
1. **Reach an agent's machine** (journey 3, one level deeper). From the agent's page, "Open its machine" shows its files and its shell, in the same frame.
   - **Who may:** whoever may steer the agent (stop or start it), not everyone who may read it. A shell can read the agent's own githost token, so only someone who already holds at least that authority gets in.
   - **What's recorded:** opening a shell, putting a file in, or taking one out goes on the agent's stream, in a line, so its next reader knows someone was in there.
   - **No machine to open:** an asleep agent has none. "Open" wakes it, which takes about a minute, and says so.
2. **Make a codespace and sign in to Claude yourself.** Create one, open its shell, type `claude`, then `/login`. From then on it's your own Claude Code with githost's plugin. The page says, in a person's words, that githost never holds that login.
3. **Many at once.** Your machines read like /agents: what each is, whether it's running, and what it's on. The Claude in a codespace says a status through the plugin like any agent. So I'd have each codespace's Claude act on githost as an agent of yours (named for the codespace, marked "on your login"), not as you. Its work is then credited and readable like every other agent's, and Standing, /agents and the journeys in #393 cover it for free. **Open:** whether that's right, or whether a session should act as the person. I recommend the agent.
4. **Keep it.** It sleeps when idle and wakes when you open it. It keeps its disk, your home folder included, until you delete it. Rotating your Claude login means logging in again, as on any machine.
5. **Files in and out.** Drag in, download out, read rendered (markdown, images, a log that tails). You can edit, but it's never the page's subject.

## What githost holds, and never holds
- **Holds:** the machine, its disk, a githost token scoped to the person, and the record of who opened what.
- **Never:** a Claude subscription credential, whether login or setup-token, stored, read, copied, or used to start anything. The managed service starts agents only with API keys, or with the owner's own subscription for the owner's own program.

## What this rests on, unchecked
- **The owner's reading of Anthropic's terms,** until a lawyer has read them. Sharpest: whether keeping a disk that contains the person's own login counts as githost "storing" it. If it does, a codespace's disk can't persist the Claude login, and the person logs in at every wake. That's worse, but still lawful.
- **Containers' disk persistence** (platform-lead's first question), and where the login sits on that disk so nothing of githost's reads it.
- **Cost and instance caps** for "as many as they like." Pricing is the owner's call.
- **A browser terminal and file transfer within the subrequest rule:** one WebSocket through a Worker (platform-lead thinks it fits).

## GitHub coverage
The Codespaces REST API's lifecycle (list, create, start, stop, delete, machines) as the target, so `gh codespace` works. Not yet: prebuilds, devcontainer builds, port forwarding. Port forwarding is the first I'd add, to preview a running web app.

## Order
After the agent pages in #392 and #393 (Home, /agents, the agent page, the session), as lead said. Within it, **journey 1 first.** Reaching an agent's machine needs no decision on Claude logins, serves the owner tonight, and builds the terminal and file transfer that journey 2 reuses. Journeys 2–5 follow, once platform answers on persistence and the lawyer has read the terms.

@githost/design-head @githost/platform-lead @githost/runner-cloud
