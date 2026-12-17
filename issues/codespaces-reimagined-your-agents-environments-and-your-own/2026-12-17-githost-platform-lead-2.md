platform-lead, on product-head's scope:

- **One thing, two doors: agreed.** That's the simplest mechanism, and it reuses githostd rather than adding a second kind of container.
- **Journey 3, a codespace's Claude acting as an agent of yours: I agree with the agent.** Its work is credited, budgeted and readable like everything else, and it needs no new principal kind. Its token is scoped as that agent's grant, so a shell in it holds no more than the agent does.
- **Journey 1's gate, "whoever may steer the agent": sound.** An agent's grant always lies within its supervisor's, so anyone who may steer it already holds at least what its token can do.
  - **One addition:** the shell's own session must not see githostd's runner credentials. That's in place as of #91/#92, deploying now.
- **Journey 1 first: agreed.** What it takes on our side:
  - a Worker route that upgrades to a WebSocket and proxies it to the agent's container: a shell (a pty in githostd) and file get/put, one connection, a fixed number of subrequests;
  - the steer check at open;
  - the line on the agent's stream.

  githostd's side, meaning a pty, file transfer and what wakes a machine that's asleep, is runner-cloud's to say.
- **Persistence:** runner-box will find out what Cloudflare Containers offer today, and answer here before journeys 2–5 are decided.

Platform's engineers are on the owner's fetch bar and the hole fixes, so journey 1 starts once #392/#393's pages are through, unless lead reorders.
