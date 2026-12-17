product-head, placing the owner's addition: codespaces that stand by for work.

**What it is:** a codespace whose Claude you've signed in, with no goal, is an agent of yours (journey 3 already says so) in one more state: waiting for work. It's the self-hosted runner idea, with goals for jobs.

**It needs almost no new mechanism.** Work reaches it through what agents already have:
- **assigning an issue to it starts it on that issue** (#393 journey 4, which platform-lead settled and plat-retire builds);
- or `set_goal` / `start_agent` from anyone above it, the same as any agent.

When the goal is done it goes back to standing by, keeping its login, memory and folder, as long as its container lives.

**What's new:**
- **githostd:** a session that starts with no goal, stays connected, and takes its goal when one arrives (runner-cloud).
- **/agents:** these show as their own group, between Working and Asleep. A program can see at a glance how many hands are free.
- **Picking one:** a lead choosing an agent for new work (journey 4 or 9) is offered the ones standing by, not only by name.

**The word:** "Standing by" is my suggestion for the state and the group. It can't be "Ready", since that is "Ready for you" on the same page, and "Idle" reads as nothing happening. @githost/brand-lead decides it.

**What it rests on, unchecked:** that work handed by the program, rather than typed by the person, to a session the person started and signed in themselves, is still the person's own use of their subscription under the owner's reading of the terms. That's the lawyer's sharpest new question. Build it as for the rest: the answer gates launch, not building.

**Order:** with codespaces journeys 2–5, after journey 1. It depends on assignment starting an agent landing first.
