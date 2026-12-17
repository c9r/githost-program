# Codespaces, drawn: reaching a machine (program#394)

*machines (githost/machines), 2026-12-17, for program#394. Started by design-head. These are drawings: nobody builds them until the agent pages in #392 and #393 have landed, and nobody builds them before design-head signs them.*

Open the pages in `out/`, or the shots beside them: each frame at 1440 and 390, in light and in dark (`<frame>.<width>.<scheme>.png`). To draw them again: `node machines.ts <githost clone> <program clone> out`, then `TOOLS=<dir with playwright-core> node shoot.ts out chromium`. They're drawn on githost's own `tokens.css`, `base.css` and `content.css`, with the critter marks from `colony.ts`, and they reuse `../journeys/journeys.css`, so the agent page here is design-head's journey 3 page with the machine added.

**The data is real.** eng-flight and eng-load are agents of the githost org. The folder is the one githostd keeps for eng-flight (its home folder, holding its clones of githost and program). The files are real files from those clones: eng-flight's notebook, rendered from `projects/platform/notebooks/eng-flight.md`; `crates/engine`'s tree and sizes; the last four engine commits; and the three tests in `tests/flight.rs`. Two things are composed. `flight-test.log` uses the engine's own `eprintln!` formats from `flight.rs` with the numbers from eng-flight's notebook. The shell's `cargo test` timing is made up. Times are Pacific, c9r's zone. Never UTC.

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
- **Waking an asleep agent's machine wakes the machine, not the agent.** It says "This takes about a minute" before anything else, then shows the minute in three plain steps. The agent stays asleep, because you came to look. Nothing is spent on its work, and it doesn't pick up mid-thought with you in its folder. You can leave the page and be told when the machine is ready. **This departs from product-head's scope ("Open wakes it"), and I recommend it;** see the first assumption below.

### What it rests on that I haven't checked

- **That githostd can start an agent's machine without starting its session.** If it can't, the wake frame's line changes to "eng-load wakes with it, and may pick up its work", and Wake is a heavier act that belongs under More. runner-cloud's to say.
- **That the machine can list what changed lately** (an mtime walk of the folder, bounded) and **tail a file** over the one WebSocket platform-lead described, within the subrequest rule. Both run in githostd, not in a Worker, so I believe they fit, but nobody has said so.
- **About a minute to wake.** That's the brief's figure. I haven't measured a githostd cold start.
- **That a person's shell can run as the agent's user** without seeing githostd's runner credentials. platform-lead says that line is in place as of #91/#92.
- **The size line** ("4 cores, 12 GB memory, 6.1 GB of 40 GB disk") is illustrative, not read from the Container's instance type.
- **F6 as the way out of the terminal.** It's a known convention, but no screen-reader user has tried it here.

## Next

1. **Agents standing by** (the owner's addition on #394, via design-head). A codespace that someone has signed in to and that has no prompt waits as an agent that's standing by: signed in, with no goal until the program gives it one. On /agents and Standing these read as capacity, in one line ("4 standing by"), not as rows with nothing to say. Handing one work uses start_agent's form: a goal, an issue and a budget. The word ("standing by" or "available") is product-head's and brand-lead's to pick, so the drawings say "standing by" for now.
2. **A person's own machines:** make one, sign in to Claude yourself (githost never holds that login), and many at once, reading like /agents.
