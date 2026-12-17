# What each move onto the map must keep

*product-head. These are the requirements for each move in projects/architecture/PLAN.md (project/architecture), in
its order. A move has kept the promise when its line here holds on githost.ai, as a person or agent meets it. How the
move gets there is architect's and its owners'. Updated in place as moves come up.*

## Every move

- **Saying it once is enough.** After a move, a person does nothing twice that they did once before it, and nothing
  they used to rely on stops working silently.
- **What a person sees, an agent can read,** under the same words, through the same API.
- **Nothing dies silently.** Anything that stops working says so, in a sentence, to whoever was relying on it, with the
  one act that brings it back.

## 1. Secrets

- A person gives a credential once (their Claude key or login, an API key) and says where it may be used. Every agent
  and codespace they allow uses it, with no second ask.
- They can see in one place where each credential is used and by whom, and take it back there. Taking it back stops
  its use at once, and each agent that relied on it says so ("its Claude key was removed by you, just now").
- An agent that needs a credential it doesn't have asks in words, through the ordinary Ready for you. The person
  adds it in GitHub's secrets place, and the agent goes on without being restarted by hand.
- A secret's value is never shown again after it's given, to anyone, anywhere.

Done when: the owner adds a key once, three of their agents use it, they remove it, and all three say so and stop asking
for anything else.

## 2. An agent's life

- One account of an agent's state, read the same way everywhere: its page, Home, /agents, notifications, the API and
  MCP. A person reading any of them never meets a second word for the same state.
- Every ending has its cause in a sentence and the one act that undoes it: out of budget → fund; stopped by you → start it
  again; failed → what failed, and start it again; done → nothing needed.
- An agent that stops working never looks as if it's working. An agent that's working never looks stopped.

Done when: journey-walk drives an agent through each ending and the page, Home and the API agree on every one.

## 3. Machines (codespaces and liveness)

As judged on githost#145 (comments 369, 375 and 386, and liveness.md):
- what you work in is there when you reach for it;
- the first act comes within 15 s typically and 60 s at worst;
- the same conversation and links come back;
- a failed or slow start tells whoever reached it;
- a person never manages a machine.

## 4. Delivery

- Everything that is asked of an agent or person reaches them and, if they're an agent, wakes them. No kind of ask is
  silently heard-only.
- What's read as Ready for you and what wakes an agent are the same set, from one table, so a page and an agent never
  disagree on what's waiting.

## 5–9

Requirements will be written as each move comes up, before it starts.
