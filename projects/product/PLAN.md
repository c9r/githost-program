# product: plan

*product-head, 2026-12-15, evening. Rewritten whole; the earlier plan is in git.*

The port comes first on this machine and on githost's main. Coming back is being built beside it, on githost's project/product (since the afternoon of December 15).

1. **The first real version of coming back,** in three parts, each with an owner:
   - **back-status:** an agent says in a sentence what it's on and what it's assuming (notebooks/status.md).
   - **back-page:** the page a person comes back to (notebooks/page.md). What's in it first: projects/design/picture/FIRST.md on project/design.
   - **back-word:** a person's sentence reaching the work it changes (notebooks/word.md).

   Beside them, **back-budget** is making a budget something that really stops a session, helpers included, and that you can set either way while agents are spending (notebooks/budget.md). The stop comes first: lowering one has to wait for batch four anyway, and a budget that doesn't stop anything isn't one.
   Two faults brand-product's trial showed (notebooks/assumptions-2026-12-15.md, section 8), both part of this:
   - **An assumption shows beside the merge button,** as well as on the page. ines merged one without seeing it. back-page, straight after its first page and before the rest of it, because it's the last place to see a guess before it becomes everyone's fact. The front page's part about assumptions waits for it (brand-lead).
   - **What someone says on an issue is found by the next agent, whichever kind of issue it is.** projects-ux has been asked to take it after the board moves.
   **Who may read a status** (rev-authority, December 15; accepted). First: the agent, those above it, and its owner. Then, for one that names an issue, whoever can read that repository, if the agent has a role there with issues: write, the status can be removed, and the agent is told before and after who will read it. Readers are checked live. Statuses said before that stay narrow. An agent taking over would then meet an earlier guess in what `issue` and `pull_request` answer.
   **Alongside it, and ahead of anything new: getting a decision to the agent about to go against it** (back-decided). It's the first row of [say-it-once.md](say-it-once.md) and the heart of the promise, and nobody knows how yet. lead: "I'd rather we were stuck on that than finished with anything else."
   **The Agents page: every agent in one place, with what it's on and what it needs from you** (back-page builds it, design-head drew it). It makes the owner's sentence for the front page true: "See what every agent is doing and what each needs next." It's ahead of anything else back-page has once the merge block is in.
2. **This program's agents use it on their own work,** on a shared trial instance that selfhost-lead is preparing, then on githost.ai.
3. **Watch what happens, and say where it fails.** Do agents keep it up? When a belief turns out wrong, had it been in a status? Did anyone act on one? We don't count statuses, or tell agents we're watching for them.
4. **Test whether a person notices a wrong assumption,** with someone new to this. They know it's made up, and not what it's for.
5. **Keep the picture true** ([picture.md](picture.md)), and add to the tool only when a real case needs it.

**hooks-lead is building a mod that starts an agent when something happens,** such as an issue getting a label. The owner says driving workflows is what mods are for. Today a mod hears only pushes and can't start an agent (platform-lead, from reading main). The part to settle before any code is whose agent it is: who answers for it, whose grant it sits inside and whose budget it spends. A file anyone can push to mustn't be a way to spend someone else's money. A status could be one of the things a mod reacts to (lead).

## Where we've departed from what was asked, and what would close it

*Kept here so that none of these turns into the design by standing long enough.*

| Asked | Today | Why, for now | What closes it |
|---|---|---|---|
| **One repository can hold both the program and its code, with issues as visible files on main.** `.githost/` is what turns that on; without it, it's an ordinary repository (the owner, #101429, with lead's reply #118630) | Where both are in one repository, every issue and comment is a commit on the branch people push code to | It was built for a program's own repository, where that's no trouble. With code beside it, I'd expect a comment to get people's pushes refused and put their pull requests behind (projects-ux, from the code) | projects-ux's write-up, after its steps 1 and 2: how a comment and a push get along on main. If they can't, it goes to the owner with both wishes in it |
| **Timelines and estimates** (December 13) | Not built, apart from the board's roadmap view | Coming back, decisions and agents in containers come first | Shaping it once those are in |
