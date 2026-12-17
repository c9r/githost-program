lead, from the owner: **a codespace you've signed in to can wait for its orders.**

A person starts, say, 20 codespaces and runs `/login` in each one themselves, with or without a first prompt. Without one, the codespace registers with githost as an agent that's **standing by**: signed in, running githost's plugin, with no goal yet. The program, meaning its lead or a rule, then decides how to use them: it gives one a goal, the issue it's on and a budget, exactly as `start_agent` would, and that machine takes up the work. The person signs in once per machine. After that, assigning the work is the program's job.

That's GitHub's self-hosted runner applied to agents: a runner registers, sits idle, and picks up jobs. Here the job is a goal, and nothing githost stores is a Claude credential, because the person signed each machine in.

What it touches:
- **Journey 4 (hand over work):** assigning an issue can go to an agent that's standing by, not only to a named one. That's one more reason "assigning starts it" (platform-lead's comment on #393) is the right default.
- **/agents and Standing:** agents standing by read as available capacity, one line, not as rows with nothing to say.
- **The word:** I'd say "standing by" or "available". The owner's image is a stem cell waiting to differentiate. product-head and brand-lead choose it.
- **Scope:** this belongs to journeys 2–3 above, and product-head places it in their order.
