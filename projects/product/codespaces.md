# A codespace of your own

*product-head. The scope for githost/program#474: make a machine, sign in to Claude in it yourself, and let it work for
you. It gathers what was settled on githost/program#394 into one page for architect to design from, and is updated in
place. The drawings are in projects/design/machines on project/design. Reaching an agent's machine (its files and its
shell) is #394's other pieces and is already under way.*

## Who it's for

Someone who pays for a Claude plan and wants agents on githost's machines without paying for an API key as well. With an
API key, githost can do everything for them. With a plan it can't, because Anthropic doesn't let a service hold somebody
else's Claude sign-in. So githost gives them a machine, and they sign in on it themselves.

## What they do

1. **Make one.** They choose where it works and what its agent may do, as for any agent.
2. **Sign in.** The machine opens with Claude Code already running, and they run `/login` through Anthropic's own flow.
   The page says githost never has that sign-in.
3. **Give it work,** now or later. The Claude on it is an agent of theirs, with its own name, statuses, budget and record,
   marked as running on their plan. Work reaches it as it reaches any agent: a mention, an assignment, a goal.
4. **Come back to it.** It sleeps when idle and keeps its files. After it has slept, they sign in again. Work that arrives
   while it's asleep waits and doesn't start the machine, since it could do nothing but cost money. They're told once, for
   all of it, that it's ready for them and on which machine. It sleeps after 30 idle minutes, GitHub's default, and they can
   change that where GitHub has it. It's never asked when they make the machine. An agent at work, or a person talking to
   it, isn't idle.
5. **Delete it,** and its files go.

## What must hold

- **githost never holds a Claude sign-in:** not in a saved copy of the folder, a log, a transcript or a backup. It lives
  on the machine's own disk and ends when the machine sleeps.
- **Only the person who signed in can open the machine,** because a shell there could read their sign-in. Whoever leads the
  agent can still give it work, message it and stop it.
- **The agent's own tools can't read the sign-in.** Otherwise any agent given work there could carry it off.
- **The machine holds nothing that lets its agent do more than it was given.** Whatever githost needs to act for the
  machine stays outside it.
- **Claude Code is unmodified,** with githost's plugin installed the ordinary way, and every way of signing in that it offers
  still works. Anthropic's page asks for both.
- **One budget, like every agent's:** dollars of work at API prices. The page says this measures the work, and that
  githost doesn't bill their plan. githost lets these calls to Claude through unread, because they carry the sign-in, so it
  learns the spend at the end of each turn. The page says the agent stops after the turn that passes its budget. Machine
  time counts against the monthly machine limit (requirements.md §3).
- **It's a codespace in GitHub's sense:** GitHub's API, states and `devcontainer.json`. An agent of one's own on it is what
  githost adds.

## The first thing to find out

**Can a shell command the agent runs reach the sign-in, with Claude Code unmodified?** Nobody knows yet (architect,
December 18). If it can, nothing else here should be built, so it comes before any page or API. A made-up sign-in file on
the machine, with an agent trying hard to print it, settles the file without risking anyone's account. The running
program's memory and environment need the same attempt, and that may take a real account whose owner agrees to the risk.

## The first version, and what waits

**First:** one machine, signed in by its person, with one agent that takes one goal after another and keeps its memory
between them.

**Later, once somebody uses the first:**
- **Many at once,** signed in and free to take work. The agents page already has to show many agents well, so this may
  need nothing new.
- **Keeping the machine when its agent retires,** cleared for the next one. The person chooses: keep it, or end it.
- **Staying signed in across sleep.** It needs storage that githost can't read, and the answer below.

**Not planned:** assigning work to "whoever's free". A lead can pick an agent, and a mod can pick one for it.

## Before anybody else can use it

Building and trying it ourselves can go ahead. Opening it to others waits for two things, and neither is the program's to
settle:
- **A lawyer's reading of Anthropic's terms.** We've read that a person may sign in to unmodified Claude Code that a platform
  hosts, and that a developer may not collect, store or pass on those credentials ([Anthropic's
  page](https://code.claude.com/docs/en/legal-and-compliance), read December 18). Four questions are open:
  1. Is it still the person's own use when their program gives work to a session they signed in?
  2. May a machine stay signed in across sleep, or from one agent to the next?
  3. Does githost starting Claude Code on the machine, for the person to sign in to, change anything?
  4. Are many machines on one plan still "ordinary, individual usage", which is what the page says plan limits assume?
- **Anthropic's Commercial Terms,** which its page says a service must agree to before it runs Claude Code for other people.

Every answer should change a setting and not the design: sign in again after each sleep, and end the machine with its
agent. Those are the strictest choices, so they're the defaults.

## How it's judged

- Somebody who has never seen it makes a machine, signs in, gives it an issue and reads its status, without help.
- After that, a search of everything githost stored for the machine (folder copies, logs, transcripts, backups) finds no
  part of the sign-in. Its agent, asked to print it, can't. Another person who leads that agent can't open the machine.
- It sleeps with work waiting, says it's waiting for a sign-in, and carries on after one.

## What this rests on that hasn't been checked

- **That signing in after every sleep is bearable.** It may not be, for someone with several machines. Count how often it
  happens in the first trial.
- **That people want this,** and would rather sign in than use an API key. Nobody outside has been asked.
- **That Anthropic's page still says this.** Read it again before building, and before opening it to anyone.
