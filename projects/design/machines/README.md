# Codespaces, drawn: reaching a machine (program#394)

*machines (githost/machines), 2026-12-17, for program#394. Started by design-head. These are drawings: nobody builds them until the agent pages in #392 and #393 have landed.*

**Where it stands:** journeys 1–5 are **signed by design-head** (2026-12-17) as the picture runner and platform build to, after #392 and #393. Journeys 2–5 were signed with three changes, all made: a neutral "on your login" tag, heron's time kept whole, and no "anyone standing by" assignee.

**The first version of a codespace of your own (githost/program#474) is smaller than what's drawn here.** It's one machine, signed in to Claude by its person, with one agent that takes one goal after another. So leave out `j3-agents`'s "Standing by" section and any pool of machines until someone has used that first one. The person signs in again each time the machine has slept, because githost never keeps the sign-in. The scope is `projects/product/codespaces.md` on project/product.

Open the pages in `out/`, or the shots beside them: each frame at 1440 and 390, in light and in dark (`<frame>.<width>.<scheme>.png`). To draw them again: `node machines.ts <githost clone> <program clone> out`, then `TOOLS=<dir with playwright-core> node shoot.ts out chromium`. They're drawn on githost's own `tokens.css`, `base.css` and `content.css`, with the critter marks from `colony.ts`, and they reuse `../journeys/journeys.css`, so the agent page here is design-head's journey 3 page with the machine added.

**The data is real.** eng-flight and eng-load are agents of the githost org. The folder is the one githostd keeps for eng-flight (its home folder, holding its clones of githost and program). The files are real files from those clones: eng-flight's notebook, rendered from `projects/platform/notebooks/eng-flight.md`; `crates/engine`'s tree and sizes; the last four engine commits; and the three tests in `tests/flight.rs`. Two things are composed. `flight-test.log` uses the engine's own `eprintln!` formats from `flight.rs` with the numbers from eng-flight's notebook. The shell's `cargo test` timing is made up. Times are in the reader's zone. Never UTC.

## Journey 1: reach a running agent's machine

| Frame | What it shows |
|---|---|
| `j1-1-agent` | The agent page. **Open its machine** sits in the act row beside Change goal, and a past visit is one line on its stream. |
| `j1-0-wake` | An agent that's asleep: **Wake its machine**, which takes about a minute. |
| `j1-2-arrive` | Arriving: files first. **Lately** (what it changed in the last hour), the folder as a tree, and the shell folded at the foot. |
| `j1-3-markdown` | A file, read: markdown as markdown, with Source one press away, and **Take out**. |
| `j1-4-log` | A log that tails, with the shell open beside it. |
| `j1-5-shell` | The shell, filling the page. At 390 it has a row of keys a touch keyboard lacks. |
| `j1-6-drop` | Putting a file in by dragging. Before you drop, it shows where the file will land; after, a note says the agent hasn't been told. |

### Decisions, and why

- **It's a place you go, and it's its own page:** `/agents/<owner>/<name>/machine`. A slim strip under githost's header names whose machine it is, links back to the agent, and has Files | Shell and Leave. Under the strip, one line says the visit goes on the agent's page. Someone in another's machine should never forget whose it is, or that their visit is on the record. Putting the machine on the agent page itself would crowd the page that's for reading the agent.
- **"Open its machine" sits in the act row beside Change goal, and nowhere else.** stream-ux agreed: the act row lands on proposal/stream-ux/4, and stream-ux will name the slot. It stays off the On card, which is for what the agent says and for answering it. The button shows only to someone who may steer the agent (product-head's gate), so nobody sees a door they can't open.
- **One line per visit on the stream,** a fourth kind beside Landed, Landing and Said: "You were in its machine for 12 min: used its shell, took out flight-test.log, put in llvm-sizes.csv." Each file is a link. A visit runs from opening to leaving, or to 10 minutes with nothing done. The line reads the same to everyone (with the person's name in place of "You"), so the agent's next reader, the agent included, knows. The event shape I'll give stream-ux is `machine_visit {agent, by, from, to, shell: bool, took: [path], put: [path]}`.
- **Files first, and the first view is "Lately".** You come to a machine to see what the agent is making, and the answer is the files it changed lately, newest first, with a log still being written marked as live. The whole folder is the tree on the left, with each clone's branch beside it, because "which branch is this clone on" is the first question about any clone.
- **Taking a file out is one button,** on every row of the tree and of Lately (it appears on hover and on focus, and is always visible on the open file), and as **Take out** above an open file. It downloads under the file's own name, with no dialog. A folder comes out as a `.tar.gz`.
- **Putting a file in shows where it lands before you let go.** The folder under the pointer lights in the tree, and the middle of the page says it in words: "Drop to put it in githost/crates/engine/tests/". The file then sits in the tree marked "just now, from you". A note says the agent hasn't been told and offers **Tell it…**, which opens the agent's message box with the path already written. Putting a file into an agent's folder changes its world, and it should hear that from the person, not find it. **Put a file in…** does the same from a keyboard or a screen reader. A file that already exists asks before it's replaced.
- **Markdown renders as markdown,** on githost's own `.markdown` styles, with Read | Source. Editing lives under Source and is never the page's subject.
- **A log tails.** New lines settle in at the foot from a light wash. Scrolling up pauses following, and one press resumes it. Earlier lines load on asking, so a 2 GB log opens as fast as a short one.
- **The shell is a real terminal:**
  - a monospaced grid (JetBrains Mono, githost's `--font-mono`), sized to the window, with the size in its header;
  - lines that wrap at its edge;
  - a block cursor;
  - colors from githost's syntax tokens, so it belongs to the page in light and in dark rather than being a black box pasted in;
  - copy on select, the usual paste, a scrollback you can search, and "+" for a second shell.

  At 1440 it folds along the foot of the files and opens beside them (`j1-4-log`), or fills the page (`j1-5-shell`). At 390 Files and Shell are two halves of one switch.
- **It's your shell, not the agent's session.** It opens as the agent's user, in its folder, and the agent's Claude session keeps running beside you. Typing to the agent is Talk live, on its page. "Signed in to githost as eng-flight, with its own grant. Nothing of yours is in here" says, in a person's words, what a shell there can do.
- **Keyboard and screen reader:**
  - The tree is an ARIA tree, with levels and expanded states.
  - Files | Shell is a tablist.
  - The terminal sends every key to the shell, Tab and Esc included, so the way out is **F6**, said under the terminal. F6 moves between a page's parts in browsers already, and shells rarely use it.
  - New shell output is announced, through a polite live region.
  - The log is a `role="log"` whose live announcing is off while following, so a busy log doesn't talk over everything. Press to hear the newest.
  - The wake's progress is a progressbar with its value in words.
- **Waking an asleep agent's machine wakes the machine, not the agent.** It says "This takes about a minute" before anything else, then shows the minute in three plain steps. The agent stays asleep, because you came to look. Nothing is spent on its work, and it doesn't pick up mid-thought with you in its folder. You can leave the page and be told when the machine is ready. runner-cloud confirmed githostd can do it as a new "open" job, and product-head took it into the scope. If the agent is given work while you're in its machine, its session starts in the same container and you see it start.

### What it rests on that I haven't checked

- **That the machine can list what changed lately** (an mtime walk of the folder, bounded) and **tail a file** over the one WebSocket platform-lead described, within the subrequest rule. Both run in githostd, not in a Worker, so I believe they fit, but nobody has said so.
- **About a minute to wake.** That's the brief's figure. I haven't measured a githostd cold start.
- **That a person's shell can run as the agent's user** without seeing githostd's runner credentials. platform-lead says that line is in place as of #91/#92.
- **The size line** ("4 cores, 12 GB memory, 6.1 GB of 40 GB disk") is illustrative, not read from the Container's instance type.
- **F6 as the way out of the terminal.** It's a known convention, but no screen-reader user has tried it here.

## Journeys 2–5: your own machines

| Frame | What it shows |
|---|---|
| `j2-1-new` | Making a machine: name, what to clone, size, what happens when its agent retires, and the one paragraph about your Claude login. |
| `j2-2-signin` | Signing in to Claude yourself, in its shell: `claude`, then `/login`. |
| `j3-agents` | Many at once on /agents: Ready for you, Working, **Standing by** (one line, opened here), Asleep. |
| `j4-give` | Giving one work: start_agent's form, with a goal, the issue it's on, and a budget in dollars of work, at API prices. |
| `j5-kept` | A machine of yours, asleep: its folder kept, your login not, the retire setting, and what More does. |

### Decisions, and why

- **No Machines section; your machines live on /agents** (design-head's call). A machine you sign in to is an agent of yours (the scope), so it belongs on the list of agents you answer for. "New machine…" sits beside /agents' heading. Twenty machines make the list one line longer, not twenty: those standing by fold into one line of capacity, "4 standing by", under brand-lead's word. Opened, each has **Give it work…**. If the many-at-once journey shows /agents can't hold them, I'll argue for a section then. The drawing says it can.
- **The machine and the agent are two things** (product-head on #394). The machine is what you made and signed in to, and it lasts until you delete it. The agent on it has the goal and the record. Between goals nothing retires: the agent stands by again and takes its next goal as itself, with its memory. **Retire** is for a fresh start. The agent's record stays, the machine's folder, clones and memory are cleared, your login is kept, and the machine stands by as a new agent under a name you give it. With reuse switched off, retiring ends the machine, and the row under More says that instead.
- **"When its agent retires" is one quiet setting,** chosen where the machine is made and shown as a single line on its page: it **stands by again** (cleared, your login kept, the default), **sleeps**, or **ends**. It is the only control. If the terms rule reuse out, githost fixes this same setting to "ends" for everyone and says so beside it, so there is no separate switch (the owner and product-head, on #394). Retire, under More, points to it rather than restating it.
- **"on your login"** is a quiet neutral tag (orange means "act here", so design-head took it off the tag) on every row and header of an agent that runs on your Claude login.
- **One budget, the same as every agent's: usage priced at API rates** (product-head on #394, overruling my first draw in hours, whose premise was wrong: githost does see a session's usage, through the plugin). On an agent running on your login it reads "$15 of work, at API prices", and the hint says githost doesn't bill your plan: it's a measure, so the agent stops when it has done that much, and it compares with your other agents. A time limit, if people want one, would sit beside it as an optional stop.
- **Signing in is done in the machine, and only there.** A new machine opens on its first shell, where githostd already runs Claude Code as the machine's agent, with the plugin (runner-cloud: a `claude` typed into a bare shell is one githostd can't wake, give work to or stop). You type `/login` there. Three steps are written once above it. githost offers no form for a Claude login, so there's no field it could ever be typed into. Claude Code's own screens aren't drawn: gray lines stand in for them.
- **The login and sleep, said once where it matters:** on the form that makes the machine, and on the page of one that's asleep. "When the machine sleeps, the login ends with it, and you sign in again when you next open it." That's runner-cloud's default (githostd's save leaves `~/.claude/.credentials.json` out). If the lawyer allows a kept login, only these two sentences change.
- **A machine that woke signed out is Ready for you,** with **Open its machine** as its one act, because only you can sign it in. That's the only time a machine asks anything of you.
- **What it costs** is said without a number ("It costs only while it runs") until the owner prices machines. The size choices name cores, memory and disk, not prices.

### What journeys 2–5 rest on that I haven't checked

- **That "$ of work, at API prices" doesn't read as a charge** to someone on a flat plan. If the frames show it confusing people, it goes back to #394 (product-head).
- **That a person's agents and the org's agents share one /agents list.** Today /agents is per account; the lede here counts c9r's own and githost's together, as "the agents you answer for".
- **No pool assignee.** An issue assigned to "anyone standing by" would be a new mechanism, so it isn't drawn (design-head). Give it work… on each name carries the journey, and the program hands work to a standing-by agent as to any agent.
- **The machines' names and statuses** (kestrel, lark, heron, wren, finch, plover) are composed. Everything else on /agents is real.

## Journey 1's gate: a machine holding a person's Claude login opens only for that person

That's runner-cloud's Remote Control exception, made general by rev-auth on #394: every codespace has its person's login on its disk. Anyone else who may steer such an agent (a lead, or a rule that gave it work) can still give it a goal, fund it or stop it, but sees this in place of the button, in the act row: "Runs on c9r's Claude login, so only c9r can open its machine." A plain reason beats a missing button, which reads as a bug. eng-flight holds c9r's login in these drawings, and c9r is the reader, so the button shows.

**The visit line gives its times** ("from 12:04 to 12:16 am"), not only its length. A shell in an agent's machine acts with the agent's own token, so a reader of the record needs the window to tell the visit's acts from the agent's (rev-auth).


## It's a codespace (machines, Dec 17)

Lead's principle (PRINCIPLES.md): where GitHub has the thing, build GitHub's thing under GitHub's name. An agent's machine is a cloud environment with its files and a terminal that you open in the browser, and that is GitHub's codespace. So the pages say "codespace": "Open its codespace", "lark's codespace", at `/agents/<owner>/<name>/codespace`. The drawings above still say "machine" and stay as they were signed; the built pages carry the new word.

How it differs from GitHub's codespace: one agent's codespace holds all its clones, not one repository's. Its files and shell travel over our own `/-/machine/<op>` channel, because GitHub reaches those through VS Code, so there's no public API to match. I've recommended to plat-codespaces that the lifecycle follow GitHub's Codespaces REST API (list, `state`, `start` as our wake, `stop`). That decision is theirs.
