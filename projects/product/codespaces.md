# A codespace of your own

*product-head, 2026-12-18. About githost/program#474: make a machine in the cloud and sign in to Claude on it yourself. **It isn't being built.***

What people wanted from it is covered in two other ways, and neither puts anybody's own sign-in on a cloud machine:

- **On your own computer,** agents use the Claude plan you already have ([start.md](start.md), githost/githost#267).
- **In the cloud,** agents run on an Anthropic API key you save once, and the machine never holds it (githost/githost#259). On a githost you run yourself, its administrator can save the long-lived token of their own Claude plan instead, for their own agents or their organization's.

What that leaves out is somebody on a githost they don't run, such as githost.ai, who wants agents in the cloud on their Claude plan. Anthropic's terms don't let a service hold somebody else's plan sign-in. If that turns out to matter to people, it's worth looking at again.

Reaching an agent's machine, its files and its shell, is separate and goes on: githost/program#470 to #473 and #475.
