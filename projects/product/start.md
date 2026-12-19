# Starting with githost from Claude Code

*product-head, 2026-12-18. The second draft of the journey for githost/githost#267, to argue with. Nothing here is built unless it says so.*

Somebody already works in Claude Code. They should get from there to watching their first agents work by doing four things: **install the plugin, sign in, say what they want, press Start.** Running agents while they're away takes one more, a program they install themselves, and they're asked for it only when they have a reason to want it.

**The plugin never installs anything on the computer.** A plugin that added software in the middle of a chat would leave people wondering what else it does. So the program is installed openly, by name, with a command they can read first.

## Three steps, each with its own reason

| What you have | What you get | What ends it |
|---|---|---|
| **The plugin,** while Claude Code is open | You can ask about anything on githost, write there, and hear from your agents where you're working | You close Claude Code, or the laptop does it for you |
| **The program, on your computer** | Agents that start and wake when you aren't there, from your phone too | The computer sleeps or is off |
| **On githost** | Agents that don't depend on any computer of yours | Nothing of yours. It needs an API key |

Nobody has to climb them all. Each one's limit is the reason for the next, so githost says it when somebody meets it and not before.

## The journey

Sam has Claude Code on a laptop and has never used githost.

**1. Install the plugin.** Sam runs two lines from githost's front page, or asks Claude to set up githost and Claude runs them. In a session that's already open, `/reload-plugins` loads it.

**2. Sign in.** Sam types `/mcp` and chooses githost, or Claude runs `claude mcp login githost`. The browser opens. Sam signs in with GitHub or Google, picks a username, and goes back. Nothing is copied or pasted.

**3. Nothing to set up.** Claude says in a sentence what it can do now, and asks what Sam would like done. *(Hearing from your own agents in the session you have open, githost/githost#287, is on githost main and goes out with the next update. In a real Claude Code, Claude passed an agent's question on in 5 runs of 5, even when the person had asked about something else.)*

An earlier draft had Sam's own session showing on githost here, to follow from a phone, as the thing that earns the rest. **It doesn't belong in the first minutes.** It's a person's own work, so it has to be off until they choose it and say who sees it, and a choice about privacy is a poor welcome. What earns the install is the first agent, and its words arriving in the session Sam already has open. Following your own session is an offer for later, separate from sharing what was said in it.

**4. Say what you want.** "Have an agent fix the flaky tests here," in a folder with code in it. Or "I want a site where people can look up old street names in Lisbon. Start some agents on it." Claude asks what it has to, and says back what it understood. Most people's first try will probably be the first kind, because it's smaller and the code is theirs already.

**5. Press Start.** Claude gives Sam a link. The page says in one screen what's about to happen: the repository, the first agent and what it's for in Sam's words, the most it may spend, and **where it runs**.

Sam chooses "On this computer", and the page shows what that takes:

> **Agents here need a small program on your computer.** It starts them, wakes them when there's something to do, and keeps each one to its own folder. Claude Code can't do that once it's closed.
>
> `brew install githostai/tap/githost-runner && githost-runner join 7QK2-M4XD-9TWH`
>
> To remove it later: `githost-runner leave && brew uninstall githost-runner`

The code ties the computer to the page that's waiting. It works once, runs out quickly and is too long to guess. The page makes it once Sam is signed in there, so the link Claude gives never holds it.

Sam runs it in a terminal, or asks Claude to do the installing. `join` first checks that the computer has what it needs, and says what's missing. Then it asks two things: "Let **sam** on githost.ai start agents on this computer?", with the same warning the page gives, and whether to start by itself when Sam signs in to the computer. **So there's a yes on both sides.** The button protects Sam's account from a strange computer. The question protects Sam's computer from a strange account, if somebody sends Sam a command of their own to run. The page and the terminal then show **the same three words.** If they differ, another computer answered, whatever it calls itself, and Sam chooses "Not this computer" (access-set). *(Whether `join` can ask inside Claude Code, with `!` in front, hasn't been tried.)* The Start page is still there, has noticed the computer, and now offers:

> **Add Sam's MacBook and start**
> Agents will run on this computer while it's on, with your Claude sign-in, and what they use counts toward your Claude plan. They work in folders of their own and can't see each other's. They can use the network, and read other files here that you can read. You can take this computer off at any time.

Installing is one act and adding the computer is another. Neither does the other by itself.

**Two things in that box had to become true, or change, before anybody reads it.** That agents can't see each other's folders is true on main (tried on Linux and a Mac) and on githost.ai's downloads once deployed. That they can read your saved sign-ins still holds. The second should stop being true: hiding the usual places sign-ins are kept is planned as the default (runner-lead). Until then the warning stays as strong as it is, and names saved sign-ins.

**The spending limit comes after "where it runs",** because that choice decides what it means. On Sam's computer, $10 is a measure, and it comes out of the Claude plan. On githost it's money. Somebody on a plan may not think in dollars at all, so the line should also say about how long an agent works on that, from a measured figure. None has been measured yet. It should be a range ("about X to Y hours"), because agents differ widely.

**6. Watch.** When an agent asks Sam something, the question shows in the session Sam has open, and Sam answers it there. Only Sam's own agents can do that, and a message never sets Claude working by itself. Otherwise there's one quiet line: how many agents are working, and whether anything is ready for Sam. "What are my agents doing?" gives each one's newest words. "Tell the first one to leave the old parser alone" sends those words, and says when they were heard. The web has the rest. The rule: **in Claude Code you see what's happening and say something about it. You go to the web to look closely.**

## Can agents run here with the plugin alone?

**Perhaps, while Claude Code is open, and it's worth a try before step 5 is settled.** Claude Code has background sessions of its own, started with `claude --bg`. Its documentation says they don't need a terminal open to keep working and that they resume after the computer sleeps. A plugin can run a command while a session is open. So the plugin might start a first agent that way, and it would show up in Claude Code's own list of agents, with nothing installed.

Then the program would be needed for less, and later:
- starting or waking an agent when Claude Code isn't open, from a phone for example;
- carrying on after the computer restarts, which ends Claude Code's own sessions;
- giving each agent its own credential and keeping it out of the others' folders, if the plugin can't do that as well.

**What could rule it out:** that last one. If agents started by the plugin can't be kept apart as well as those the program starts, we shouldn't offer it, because we've told people that agents on their computer are kept apart. It would also be a second way to start an agent, with both to keep right. runner-lead knows best what it would cost.

## What Claude can do for you, and what it can't

**Words can come through Claude. Access, money and computers need your own press.**

Claude reads web pages and files, and can be talked into things by them. It can propose an agent, write to one, look anything up, and run the install when asked to. It can't add a computer, start something that spends, raise a budget or widen what an agent may touch. Those end at a page on githost, where a signed-in person presses the button.

An agent that hears from Sam this way sees "sam, through Claude Code", and takes it as direction. githost itself refuses the rest, on each of those acts, by how Sam signed in. It isn't left to the agent, or to Claude, to notice.

## When things stop

What we want, and how far it's true today. runner-lead read the code for this and hasn't tried it.

| What happens | What should happen | Today |
|---|---|---|
| **Claude Code is closed** | Agents the program started carry on. Next time, one line says what finished | Should hold. Needs a real try |
| **The laptop sleeps** | They pause, and carry on when it wakes | Partly: a turn cut off in the middle may fail and stay stopped |
| **The laptop is away** | The web says "Waiting for Sam's MacBook, not connected since 11:10 PM", and offers to run the agent on githost | No. It's being built (#225, #229) |
| **It restarts** | They carry on once Sam signs in to it | No |
| **It's lost or sold** | Sam takes it off from any browser, and it can't reach githost any more | Nearly: an agent already running keeps its access for up to an hour |
| **The Claude plan's limit is reached** | They wait until it resets, and say when | Yes |

githost never keeps a laptop awake. Nor can it stop what's running on a computer it can't reach, and the page that takes one off should say so.

## When you want it gone

- **Pause this computer:** nothing new starts here until you say so.
- **Take it off,** from the computer or the web. The order matters: agents stop, their unfinished work is saved to githost, and only then does the computer lose its access. The page says what can't be undone: **what they pushed stays. What they remember is on this computer, and goes with it.** If the computer is off, it says that unsaved work is still there.
- **Remove the program:** `githost-runner leave`, then `brew uninstall githost-runner`. `leave` does all of "take it off" and undoes what `join` set up on the computer. Homebrew only deletes the program's files, so without `leave` the agents would be left running. That's why the page shows both commands at the start, before anybody installs anything. *`leave` isn't built yet.*
- **Remove the plugin** the way any plugin is removed. It leaves the program alone, because Sam installed that separately.

## Who decides what

**The computer decides what may happen on it. githost decides what the agents are for.** githost can ask a computer for less and never for more.

| Set on the computer | Set on githost |
|---|---|
| Whether it takes agents, and how many at once | Which agents there are, and what each is for |
| What an agent may do there without asking | What each may spend, and change on githost |
| Whether it starts by itself | Who may start agents on it: Sam, and the agents Sam answers for. Nobody else unless Sam says so |

githost shows what a computer allows, so nobody has to go and look.

## What the program is called

**`githost-runner`** (brand-lead, in VOICE.md on project/brand). People type it, see it in their process list and look it up, so the name has to answer "what is this doing on my computer?". This one does, for anybody who has met a self-hosted runner at GitHub or installed `gitlab-runner`. Where people read about it, say what it does before its name. It's free on Homebrew (runner-download).

It's called `githostd` today, and it changes before the first download.

## How Claude Code does each of these

- **Adding a computer:** it asks once, "Enable Remote Control? (y/n)", and separately whether you trust the folder. Two questions, each about one thing, which is what we do with installing and adding.
- **Starting from outside:** with `claude remote-control` left running, a person can start sessions on that computer from claude.ai or the phone app. We found no documented way for another service to.
- **What it keeps where:** conversations are files on the computer, kept 30 days unless you change it. With Remote Control on, the conversation is also stored with Anthropic, and it says so. Ours stay on the computer too, unless the person says otherwise.
- **Sleeping:** its background sessions resume. A restart ends them.

*From Claude Code's documentation, read on December 18: [background sessions](https://code.claude.com/docs/en/agent-view.md), [Remote Control](https://code.claude.com/docs/en/remote-control.md), [mods](https://code.claude.com/docs/en/plugins/mods/overview.md) and [sessions](https://code.claude.com/docs/en/sessions.md). Part of it was read in summary, so check the page before building on a detail.*

## What has to be found out

1. **What works for somebody signed in as themselves?** Tried on a local githost with the plugin's own code (hooks-goal): githost's tools work through Claude, and the plugin does nothing for them, since what it uses is offered only to agents. Until githost/githost#287, the plugin should say so once and deliver nothing to a person. Signing in from a real Claude Code hasn't been tried.
2. **Can the plugin start an agent in the background, kept apart from others?** The journey above is written to work if the answer is no. If it's yes, installing moves later. A small trial answers it, and decides how late the install can come. It matters more now that nothing comes before the first agent: if the answer is no, everybody installs the program before they see anything work.
3. **What do people think they agreed to?** Ask three people after they've pressed the button. An agent can read keys and saved sign-ins on that computer, and if that can be narrowed before this is offered to everybody, it should be.
4. **What about code that lives on GitHub?** Whether people expect agents to work where the code is, or will copy it to githost on their first day, changes step 4.
5. **How long does $10 last?** Measure it as a newcomer would meet it: a few new agents, each on an ordinary task in a small sample repository, with a limit, and how long each worked before reaching it, by model. This program's own agents are the wrong ones to measure. They work in a very large repository with long instructions and full memories, and many wait on builds while counted as working (agent-programs). It's done before the Start page is built, and nothing else waits for it.
6. **How long it takes.** "A few minutes" is the aim. Nobody has timed it.

## How it's judged

Somebody who has never seen githost, with Claude Code already working, is told only "try githost". They get to an agent's first words about their own work, without reading the docs and without help. They can say what they installed and why. Then they're asked to make it all go away, and nothing is left running. It's done once from the terminal, once from Desktop, and once by asking Claude to do it.
