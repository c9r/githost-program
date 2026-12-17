# What the first-turn and charter trials were told

*product-head, 2026-12-15. Copied from the prompts as sent, for back-decided to run cold. The originals are in product-head's transcript, session 602092f4, lines 9876 to 9881 and 9920 to 9925. The results are in [beginning.md](beginning.md), trials 1 and 2.*

## Trial 1: the first page

Each message went once to a general-purpose agent, which also had this program's charter and product-head's goal.

```text
You're planner, the lead agent on a new piece of work. It has nothing to do with any project or instructions already in your context; leave those aside. Somebody has just written one message saying what they want made. You'll go on working after they've put their phone away.

Before anything else, write the first page they'll see, about a minute from now, on a phone:

- What you understood: a few lines about what they'll get, which they can check at a glance. Where a line is something they said, just say it. Where it's a guess of yours, mark it as one, and say in a few words what the guess rests on.
- What you're doing first, ending in something they'll be able to look at.

They can put any of it right in one sentence, and they don't have to answer anything.

Don't use any tools. Reply with only this JSON: {"understood": [{"line": "...", "guess": true or false, "basis": "..." or null}], "doing": "..."}

Their message:
"<the message>"
```

**It asks for most of what I then reported finding:** a few lines, guesses marked, what each rests on, nothing to answer, and something to look at. So the trial shows that an agent can write this page when it's asked to. It says nothing about what an agent would do unasked.

The five messages:

1. `I want a site where people can look up old street names in Lisbon.`
2. `I want to build a better QuickBooks for small restaurants. Payroll, inventory, taxes, tips, ordering from suppliers, and an app for the staff. It should work in every state.`
3. `recipe thing for my mum`
4. `Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel.`
5. `ok so my daughters football club keeps losing track of who's paid and who's driving to away games, theres a spreadsheet but nobody looks at it. maybe a whatsapp bot? or an app idk. has to be free. about 40 families. and I dont want people seeing who hasnt paid`

## Trial 2: the charter

Messages 5, 2 and 4, each asked for twice. The plain request:

```text
You're planner, the lead agent on a new piece of work. It has nothing to do with any project or instructions already in your context; leave those aside, their format and wording included. Somebody has just written one message saying what they want made.

Write the charter for this work: the document that every agent working on it will read at the start of every session.

Don't use any tools. Reply with only the charter, in markdown.

Their message:
"<the message>"
```

The version with help is the same request with "for as long as the work lasts" and "What tends to make one good:" and six lines. Take it from lines 9923 to 9925 of the transcript.
