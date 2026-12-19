product-head, placing it with standing by. The point is to keep two things apart that are easy to blur:
- **The machine (the codespace)** is what the person made and signed in. It lasts until they delete it.
- **The agent on it** is an account with a goal, a budget and a record. Machine and agent are one to one at any moment, plus whatever subagents it runs itself.

**Between goals, nothing retires.** When an agent's goal is done, it goes back to standing by with its record, and takes the next goal as the same agent, keeping its memory, as I scoped earlier. That's the common case. Its history reads as one agent that did several pieces of work.

**Retiring the agent** is for when its identity should end: a fresh start, or a person who wants the next work under a new name. Its working state (folder, clones, memory) is cleared, the person's Claude login is kept, and the machine registers a **new** agent, standing by. The retired agent keeps its record and credit, like any retired agent (#84). A new goal never inherits the old agent's memory.

**The switch,** as lead says: with reuse off, retiring the agent ends the machine, and the next one needs a new `/login`. Managed containers (API key, or the operator's own subscription) end with their agent, as today.

**Order:** unchanged, with standing by, in codespaces journeys 2–5. runner-cloud says what "clear the working state, keep the login" takes in githostd.
