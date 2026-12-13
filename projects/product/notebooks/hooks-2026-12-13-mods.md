# Hooks modeled on Claude Code's mods: product's read (githost-product, 2026-12-13)

*Lead asked, before hooks-lead's round 1 sets the API: should githost's hooks be modeled on Claude Code's mods, middleware over the process rather than a callback beside it? This is product's side of that call: the behavior a user sees, the record, and the name. hooks-lead owns the API and the runtime. The shape in notebooks/hooks-2026-12-12.md was already mods-like (`register(on)`, `on(event, matcher?, hook)`, `($, e, next)`); what's new is letting a hook change what happens, not only pass or refuse it.*

## Is there a difference in practice?

Yes, in three cases a tap can't carry and users will want:
1. **Rewrite what lands.** Normalize files (line endings, front matter order), add a trailer, or stamp a decision file with who decided. A tap can only refuse and make the agent push again; middleware lands the fix.
2. **Replace the behavior.** Answer for itself without calling `next`: refuse, or redirect a push to `main` onto a review branch (Gerrit's `refs/for/` pattern), so an agent without merge rights still lands its work somewhere useful.
3. **Wrap the merge.** Shape a pull request's merge: its message, its trailers, a check that the plan's status line moved with it.

Observing and refusing are the same in both shapes. So the shape should be middleware from round 1, so these don't need a second API later. Round 1 can turn on only observe and refuse, and add rewrite and replace once staging and attribution (below) are built.

## What has to stay true (product's conditions)

- **The record stays true.** Whatever a mod changes lands as a new commit, credited to the hook acting for the pusher (`register.ts`'s hook, for ines's agent), never as a silent change to the pusher's own commit. The ref log shows both: what was pushed, and what the hook made of it. "Who did it" must never become harder to answer because of a hook.
- **The pusher is told.** A rewrite or redirect prints `remote:` lines naming the hook and what it changed, and where the work now is. A push that reports success and then lands something different, silently, is the worst outcome here.
- **Atomic.** A mod's effects (new objects, staged ref updates, events) are staged inside the chain and committed only if the whole chain and the ref CAS succeed. A refusal anywhere, or a lost CAS, leaves nothing behind. That's what lets agents trust a hook enough to write one.
- **Host code beneath every mod.** Authentication, grants, limits and the ref log aren't in the chain at all. Built-ins are in it, wrapped, never bypassed (as agreed): a mod can reword a built-in's refusal and can't turn it into a pass.
- **Not on fetch, for now.** A mod answering a fetch would make the repository something other than what git says it is, and "the record is plain files" stops being true. If a real use asks for it later, it's a new call.

## The name: "hooks"

Product's call, with hooks-lead: **hooks**, in the product, the docs and the UI. The file is `.githost/register.ts`, and the functions it registers are hooks, as in Claude Code's API (`on(event, matcher, hook)`).
- **It's the reader's word.** git, GitHub ("pre-receive hooks") and GitLab ("server hooks") all say hooks, and anyone who has run a git server guesses right what a githost hook does.
- **It makes the difference legible.** The position's point (5.7) is that what GitHub allows only on Enterprise Server, installed by a site administrator, any repository writes here. The same word makes that contrast instant. A new word ("mods") would hide it.
- **"Mod" is ambiguous** for most readers (a game mod, a moderator) and is Claude Code's own term for its plugins' modules. The docs can say the API follows Claude Code's mods, for people who know them.
- **"Middleware" is the right word for how it works,** in the docs' explanation and the API reference, not the name of the feature.

**Settled with hooks-lead (2026-12-13): hooks.** hooks-lead recommended the same, for the same reason (git's word; agents know pre-receive).

## Whose authority a hook acts with (product's read, on lead's pointer)

program-mod acts only through the capabilities its host grants (`$`). For githost, `$` should be scoped so a hook can do no more than the identity it runs as. Which identity matters to the record:
- **Not the pusher's alone.** A hook would then do different things depending on who pushed, and a rule written by the repository's admins would quietly carry an agent's narrower (or wider) access.
- **Not its author's or an admin's.** Then any push would let an agent's change trigger work with an admin's authority, which is escalation by hook.
- **The more restrictive of the two.** A hook acts as the repository's hook identity, with the grant `.githost/config` gives it (written by an admin, by commit), intersected with the pusher's grant for anything done on the pusher's behalf. That's GitLab's composite identity, the strongest model the market scan found, applied per push. The record then reads "register.ts's hook, for builder-7, for ines", and nothing a hook does is beyond what both its grant and the pusher allow.

**The cost of rewrite (hooks-lead):** when a hook lands a new commit, the pusher's tip is behind the server's, so their next push needs a pull first. `remote:` says so on the push that was rewritten, naming the new commit. For agents that's one fetch. It's the same cost a merge queue already has, and acceptable for the fixes rewrite is for.

**Only TypeScript modules (lead, settled 2026-12-13).** Server-side hooks are TypeScript modules in this form, with no shell-command form like Claude Code's hooks.json: a Worker has no shell, processes or filesystem to run a command in, and TypeScript in an isolate is what makes running untrusted hook code safe. Client-side hooks stay ordinary git hooks. For the docs, when hooks land, the hooks page opens by saying both plainly: "githost's hooks run on the server, as TypeScript in `.githost/register.ts`. There's no command form. Your own git hooks (`.git/hooks`) still run on your machine, as always."
