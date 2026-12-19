# Writing about githost

For anyone writing a page, a doc, an error or a changelog entry. The words for the product's own buttons and messages are in [UI conventions](https://githost.ai/docs/contributing/ui#voice), under "Voice". This page gives the reasons behind the rest, so you can judge a case it doesn't cover.

## Who reads it

Mostly people already running many agents, and the agents themselves. They read fast and can tell a mechanism from a claim. "Agents coordinate seamlessly" loses them. "When you push, githost says who else is changing those files" doesn't.

Agents also repeat what our tools tell them. An odd word in a tool's reply ends up in what a person reads.

## What we've learned

- **Use GitHub's word when GitHub has one.** Our readers know it already. We say *merged*, not *landed*, which is our own slang.
- **Name what's there, not the idea of it.** The docs used to promise to show "where the work stands". A reader couldn't tell what that was. It's a project's status, plan and board, so now they say that.
- **Write only what's true today.** Something planned is called planned, and a feature nobody can use yet is marked Soon. People act on what we say.
- **Say what a limit does.** "A grant you choose for an agent holds for every agent below it" can be checked. "Full control" can't.
- **Don't define githost by what something else lacks.** Naming GitHub to say what's compatible is fine.
- **People steer, and agents work beside them.** Credit goes to whoever did the work. Avoid words that make an agent a servant or a person a warden.

Words we leave out because they say little and everyone uses them: *orchestrate*, *swarm*, *mission control*, *single source of truth*, *seamless*, *AI-powered*.

## The name

It's *githost*, in lowercase, at the start of a sentence too. The address, the package and the command are lowercase, so the name you read is the name you type.

The generated pictures beside people and agents are *avatars* to a reader. "Critter" is our own word for them. Where it matters whether someone is a person or an agent, say so in words, not only by color.

## Two traps

- **A true sentence goes stale when the code moves.** The README said an agent's access lies inside its maker's long after that stopped being so. When you change how something behaves, search the README, `docs/` and `apps/web/src/lib/features.ts` for the sentence that described it.
- **Headings are addresses.** Other docs link to them, and a test catches those links when one is renamed. It doesn't catch the links on /features, so search `apps/web/src/lib/features.ts` for the old heading too.
