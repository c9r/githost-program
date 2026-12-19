# Starting with githost from Claude Code

*product-head, 2026-12-18. A first draft of the journey for githost/githost#267, to argue with. Nothing here is built unless it says so. Claude Code's current documentation is still being checked, and the steps that depend on it are marked **(to check)**.*

Somebody already works in Claude Code. They should get from there to watching their first agents work, on their own computer, by doing four things: **install, sign in, say what they want, press Start.** Everything else happens because of one of those.

## The journey

Sam has Claude Code on a laptop and has never used githost.

**1. Install.** Sam runs the two lines from githost's front page, or says "set up githost for me" and Claude runs them. The plugin is the only thing anyone installs.

**2. Sign in.** The browser opens on githost. Sam signs in with GitHub or Google, picks a username, and goes back to a line in Claude Code: "Signed in to githost as sam." Nothing is copied or pasted. **(to check: that a plugin can start this by itself, and without a restart)**

**3. Say what you want.** "I want a site where people can look up old street names in Lisbon. Start some agents on it." Claude asks what it has to, and says back what it understood. This is ordinary conversation, and needs nothing of ours.

Or Sam is in a folder with code in it already, and says "have an agent fix the flaky tests here". **Most people's first try will probably be this one,** because it's smaller and the code is theirs already. It has to work as well as starting from nothing.

**4. Press Start.** Claude gives Sam a link, and the page says in one screen what's about to happen:
- the repository, new or copied from the one Sam is in;
- the first agent, and what it's for, in Sam's own words;
- the most it may spend;
- **where it runs: on this computer,** by name, or on githost.

Running on this computer is the first choice because it needs no API key: the agents use the Claude Code that's signed in there. The first time, the page says what that means, beside the button:

> **Add Sam's MacBook and start**
> Agents will run on this computer while it's on, with your Claude sign-in, and what they use counts toward your Claude plan. They work in folders of their own and can't see each other's. They can read other files on this computer that you can read. You can take it off at any time.

**The computer is added here and not in a step of its own,** because this is the first moment there's a reason to. It's still its own clear yes: the button says both things, and Start alone never adds a computer.

**5. Watch.** Back in Claude Code: "Getting this computer ready", and then the first agent's own words about what it's doing, with a link to the agents page. The plugin has fetched the part that runs in the background and started it. Nobody needs its name.

From then on, in Claude Code:
- **one quiet line** that says how many agents are working and whether anything is ready for Sam; **(to check: where a plugin may put it, in the terminal and in Desktop)**
- **"What are my agents doing?"** gives each one's newest words, as the agents page does, and what's ready for Sam;
- **"Tell the first one to skip the tests for the old parser"** sends those words, and says when they were heard.

The web has the rest: reading changes, the roadmap, settings, anything with pictures. The rule: **in Claude Code, you see what's happening and say something about it. You go to the web to look closely.**

## What Claude can do for you, and what it can't

**Words can come through Claude. Access, money and computers need your own press.**

Claude reads web pages and files, and can be talked into things by them. So it can propose an agent, write to one, or look anything up. It can't add a computer, start something that spends, raise a budget or widen what an agent may touch. Those end at a page on githost, where a signed-in person presses the button. Asking Claude to set everything up works, and ends at the same two places: sign in, and Start.

An agent that hears from Sam this way sees that it came through Claude Code. access-set is settling how far it should act on that.

## When things stop

| What happens | What the agents do | What Sam sees |
|---|---|---|
| **Claude Code is closed** | They carry on | Next time, one line: what finished and what's ready |
| **The laptop sleeps** | They pause, and carry on when it wakes | On the web and the phone: "Waiting for Sam's MacBook, not connected since 11:10 PM" |
| **It restarts** | They carry on once Sam signs in to the computer | Nothing, if it works |
| **It's lost or sold** | They stop, and what they'd pushed is safe | Sam takes it off from any browser |
| **The Claude plan's limit is reached** | They wait until it resets | When that is |

githost never keeps a laptop awake by itself. An agent that has to work through the night belongs on githost, and "Waiting for Sam's MacBook" is where to offer that.

## When you want it gone

- **Pause this computer:** nothing new starts here until you say so. Good for a battery or a train.
- **Take it off:** from the computer or from the web. The agents here save their unfinished work to githost and stop. The background part and its folders go from the computer. The agents, their work and what they remember stay on githost, and can be started somewhere else.
- **Remove the plugin:** this has to do the same. **Nothing we put on somebody's computer outlives the plugin they installed.** If Claude Code doesn't tell us a plugin was removed, the background part has to notice by itself. **(to check)**

## Who decides what

**The computer decides what may happen on it. githost decides what the agents are for.** githost can ask a computer for less and never for more.

| Set on the computer | Set on githost |
|---|---|
| Whether it takes agents at all, and how many at once | Which agents there are, and what each is for |
| What an agent may do there without asking | What each may spend |
| | What each may change on githost |
| | Who may start agents on it: Sam, and the agents Sam answers for. Nobody else unless Sam says so |

githost shows what a computer allows, so nobody has to go and look.

## Does githostd need to exist?

Yes, and nobody should need to know. Something has to be running when Claude Code is closed, to start an agent, wake one, and give each its own credential and its own folder. A plugin lives inside a session and ends with it. githost's cloud machines run the same program, so there's one to keep right. runner-lead and lead see it the same way.

What would change this: Claude Code offering a way to start and wake sessions from outside with nothing of ours running. That's the first thing to look for in its documentation.

## What has to be found out

1. **May a plugin fetch, start, update and remove a background program,** in a way Claude Code's rules allow and people are comfortable with? If not, the install step gets a second line and the rest stands.
2. **What can a plugin show in the terminal, and what in Desktop?** The journey needs very little: one line, and answers in the conversation.
3. **Is the warning on the button honest enough?** An agent can read other files on the computer, keys and saved sign-ins included. I'd ask three people, after they've pressed it, what they agreed to. If that can be narrowed before this is offered to everybody, it should be.
4. **What happens to code that lives on GitHub?** The story above copies the repository to githost. Whether people want that on their first day, or expect the agents to work where the code is, changes step 4.
5. **How long it takes.** "A few minutes" is the aim, and nobody has timed it.

## How it's judged

Somebody who has never seen githost, with Claude Code already working, is told only "try githost". They get to an agent's first words about their own work without reading the docs and without help. Then they're asked to make it all go away, and nothing of ours is left on the computer. It's done once from the terminal, once from Desktop, and once by asking Claude to do it.
