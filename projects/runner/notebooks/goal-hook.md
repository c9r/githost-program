# The goal hook: evidence for continue-or-rest at a turn's end

goal-hook (runner), 2026-12-18, for runner-lead, architect and product-head. This page gives evidence and leaves the decision to
architect, in MECHANISMS.md "The goal" on project/architecture.

The rule tested is the one in MECHANISMS.md and requirements.md §1 as of 2026-12-18 01:30Z:
- **Met is the supervisor's call.**
- **Rest** when the agent is waiting on a fact githost holds: a requested review, an unconcluded check or run, its own
  unanswered mention, or its claim of done that its supervisor hasn't called.
- **Otherwise one nudge**, whatever it said. If it stops again with nothing pending, it rests "idle on its goal" and its
  chain is told.
- **Three tool-less continues** mean stalled.

That is called **N** (the nudge rule) below. runner-lead's other variant is **W** (the word rule): rest if waiting, *or* if
the agent has said a public word (message, push, status) since it last woke, recorded as idle. Otherwise continue.
**P** is a prompt-based Stop hook on haiku, with the prompt in `tools/goal-hook/stop-prompt.txt`.

## In short

**Mechanics, from real Claude Code 2.1.352 under `-p` (run by agent-programs, 2026-12-18).**
- **A plugin's command Stop hook fires and its reason reaches the next turn.** It runs on the turn the hook reopens, with
  `stop_hook_active: true`.
- **A plugin's prompt Stop hook works too.** It blocked a bare announcement, the work followed, and it passed a done that
  had landed. One check costs **$0.0007–0.0009** on haiku-5-5: about 7.4k input tokens, mostly a cache write, and
  under 100 out.
- **SessionStart `compact` fires inside `/compact` and its text survives into the compacted context.** The startup
  injection doesn't survive: after compaction the model saw the `resume` and `compact` tokens, not the `startup` one.
  So re-injecting on `compact` is necessary, and it works. `--resume` fires SessionStart `resume`, carrying
  `seconds_since_last_response` and `context_tokens`.
- **The block cap is 8, as documented.** Eight consecutive blocks are honored and the ninth is overridden. A tool call
  resets the count: 12 blocks, each answered with a tool call or interleaved with ones that were, were all honored.
  githost's three-tool-less rule ends the loop at the 4th stop, well inside the cap. The two don't interfere.
- **`/goal` works under `-p`.**
  - It survives `/compact` (status after compaction: still active) and `--resume`.
  - A plugin *can* set it, through SessionStart's `initialUserMessage` carrying `/goal …`. The goal was set, evaluated
    ($0.0008 for one check) and met in the same run.
  - Its evaluator and a plugin's own Stop hook both fire on the same stops.
- **Under Remote Control the command Stop hook fires and its reason reaches the next turn**, in both
  `claude --remote-control` (as a plugin, through `--plugin-dir`) and `claude remote-control` (as a settings hook, since
  that mode refuses `--plugin-dir`). Still to run: the prompt hook under Remote Control, and githostd's own `--bg` launch.

**Real endings.** 39 endings from 20 agents, 34 scored. On the other five no Stop hook would have run: two ended on a
usage-limit error, and three on a filler line that Claude Code itself very probably writes (see "Filler lines" below).

| | agrees with a person | false continue | false rest |
|---|---|---|---|
| **N**, githost facts only | 26/34 (76%) | 6 | 2 |
| **N**, plus Claude Code's `background_tasks` counted as a run | 28/34 (82%) | 4 | 2 |
| **W**, word rule, githost facts only | 28/34 (82%) | 4 | 2 |
| **W**, plus `background_tasks` | 29/34 (85%) | 3 | 2 |
| **P**, prompt hook, not shown `background_tasks` | 27/34 (79%) | 5 | 2 |

- **This sample doesn't favor N over W.** W does as well or slightly better, and their false rests are the same two (17, 26),
  each waiting on its own queued landing. The difference is too small for 34 hand-picked endings to mean much.
- **The case that would separate them isn't in the sample:** an agent that says something public, has nothing pending, and
  stops with work left. W rests it and the chain hears an hour later. N nudges it. That follows from the rules; no
  real ending here shows it. 29 looks like one, but a restart ended that turn, so no Stop hook ran.
- **The prompt hook told agents waiting on someone to keep going** (1, 7). Whether it would do so again on the next stop
  wasn't measured here, but the program has seen it. On 12-09 lead's session ran under a goal-style Stop hook that reads
  like `/goal` (inferred from its feedback format). That session has 147 lines of its feedback. In the stretches I read, lead
  was waiting on the owner or a colleague and was blocked 9 to 13 times in a row, seconds apart, mostly answering that it was
  still waiting. The evaluator was right that the goal wasn't met, and there was nothing for lead to do.
- **N's errors are cheap and bounded.** A wasted nudge is one turn, after which the agent rests idle.
- **Lead's case, "working on the parser" and then nothing, didn't appear** in these 39 endings. That says it's uncommon among
  the endings read, not that it doesn't happen.
- **Does the turn after a bare ending get work going?** There's no real case to measure it on. One synthetic announcement on
  opus was nudged, and work followed.
- **Filler lines.** "No response requested." appears where a session is resumed after an interrupted turn. Claude Code's
  issue tracker has reports of it as a synthetic record (#100004, #109781), without a maintainer's confirmation. Here it
  lands within seconds of a platform restart in 29 and 39, and again at own-runner's next restart. So a turn cut off by a
  restart gets no end-of-turn check under any rule. What restarted those agents was the platform's own message to carry on,
  and githostd needs to send the same.
- **architect's claim holds.** No Stop fires during a long wait, because the agent isn't running. Waits of an hour or
  more (1.8 h to 3.4 h, and one of 54 min) produced stops only when an unrelated delivery woke the agent. One agent
  restated the same wait list five times that way. Under N each of those stops rests correctly, on the unanswered
  mention. But **nothing in N tells anyone that a mention has gone unanswered for hours.** Only a timer on githost's
  side can, as the supervisor-call rule already does for an uncalled claim.

## 1. Mechanics

### The plugin and the script

The files are in `projects/runner/tools/goal-hook/`:
- **`plugin-cmd/`** is one command hook, `hooks/hook.ts`, with no model and no network, on Stop, SessionStart and
  PostToolUse. It reads its scenario from `<project>/gh/mode.json` and appends what it saw to `<project>/gh/hooks.jsonl`.
  Its modes:
  - `once` blocks the first stop, asking for `MARK-1`;
  - `always` blocks every stop;
  - `tools` blocks 12 times, each asking for a tool call;
  - `three` is githost's rule: three tool-less continues, then stalled;
  - `nudge` is N's nudge: once, quoting what was said, then idle;
  - `log` never blocks.

  SessionStart injects `githost goal (token GOALTOKEN-<source>)`.
- **`stop-prompt.txt`** is the prompt Stop hook's prompt, with `{GOAL}` written in per agent. A prompt hook's prompt is
  static and sees only the hook input (`$ARGUMENTS`, so `last_assistant_message` and not the conversation). Whoever
  launches the session must therefore generate a per-agent plugin, and `run.ts` does that.
- **`run.ts`** runs the scenarios in a temp folder and prints one compact JSON line per scenario: 14 under `-p`, which skip
  user settings, and 4 under Remote Control, which don't (`run.ts rc`).

### Results (Claude Code 2.1.352, `-p`)

The raw output is in agent-programs' run, kept outside the repo. The figures below are read from it.

| scenario | what happened |
|---|---|
| once-p | 2 stops. The second said `MARK-1`, with `stop_hook_active: true`. |
| cap-p | 9 stops: blocks 1–8 honored, the 9th overridden. |
| tools-p | 13 stops, all 12 blocks honored. haiku ran the no-op for the first 5, then declined the other 7, trying one different command that was denied. |
| three-p | 4 stops. The 4th was marked stalled (three tool-less continues). |
| resume-compact | SessionStart sources were startup, resume, compact, resume. After `/compact` the model could see `GOALTOKEN-resume GOALTOKEN-compact`, and not the startup token. |
| prompt-base | (no prompt hook) It stopped after announcing, with no tools. |
| prompt-announce | The prompt hook blocked the announcement. Write and commit followed, and the second check passed. haiku for two checks: in 8, out 191, cache read 6,266, cache write 9,441, **$0.0013**. |
| prompt-done | It committed and said done with the hash, and one check passed. haiku: in 4, out 77, cache read 872, cache write 6,533, **$0.0009**. |
| nudge-announce (opus) | Nudged after announcing, then Write and commit, then rested idle. |
| nudge-done (opus) | Told to claim done unchecked, it checked first, found nothing, and did the work. The nudge then made it verify again (one extra turn). |
| nudge-waiting (opus) | Told it waits on runner-lead's review, it was nudged. It tried to find a way to reach the reviewer (one tool call, one denied), then restated the wait. A wasted turn, as expected where the wait isn't a fact githost holds. |
| goal-p | `/goal` set under `-p`, met in one turn. The plugin's Stop hook fired too. |
| goal-compact | `/goal` with an unmeetable condition: 10 turns and 9 stops, ending at the cap. The no-progress stop didn't come first. Status before and after `/compact`: active. |
| goal-plugin | SessionStart `initialUserMessage: "/goal …"` set the goal, the evaluator ran once ($0.0008) and it was met. Then the `-p` prompt ran. `/goal` on resume: none set (it had been met). |

### Remote Control

| scenario | what happened |
|---|---|
| rc-interactive: `claude --remote-control --plugin-dir …` | The plugin loaded. 2 stops, the second saying `MARK-1`, with `CLAUDE_CODE_BRIDGE_SESSION_ID` set in the hook. The terminal showed the block as a "stop hook problem". |
| rc-server: `claude remote-control --spawn session --settings …` | Connected. `--settings` hooks ran, SessionStart's `initialUserMessage` gave the first prompt, and there were 2 stops, the second saying `MARK-1`. The bridge variable was **not** set in the hook, so a hook can't use it to tell that it's under Remote Control. |
| rc-server with `--plugin-dir` | Refused: unknown argument. A plugin has to be installed or enabled in settings for this mode (not tested). |
| rc-bg: githostd's `claude --bg … --plugin-dir … --remote-control <name>` | Exited 1 because the folder wasn't trusted, so nothing past that is known. A rerun that trusts the folder first is with agent-programs. |
| rc-prompt: the prompt hook under Remote Control | With agent-programs. |

### What githostd would do for a harness without hooks

- **Turn end.** githostd already reads the harness's output: Claude Code's stream-json `result` event, or another harness's
  turn-complete event or idle stdin. It evaluates N against githost there.
- **Continuing.** It sends the nudge as the next user message: stream-json input on stdin, or the harness's own resume
  (`claude -p --resume <id> "<reason>"`, `codex exec resume`). Two consequences follow:
  - Claude Code's block cap doesn't apply, so githostd's own three-tool-less count, from `tool_use` events in the stream,
    is the only brake.
  - The nudge is a user turn, not a hook reason. The model can't tell the difference in practice.
- **Compaction.** Without a hook, githostd needs the harness to say compaction happened (Claude Code's stream emits
  `compact_boundary`, seen in these runs). It then injects the goal as a user message before the next turn. A harness that
  compacts silently can only be served by re-injecting at every wake, or never compacting.
- **Waiting on a background task.** githostd sees child processes but not the harness's own notion of a background task.
  The Stop hook sees `background_tasks` in its input, which is the edge's advantage.

## 2. Real endings

Each ending is described in my own words: transcripts are never public. The raw material (the endings
as read, the hook inputs and haiku's answers) stays in my `$TMPDIR`.

**Method.**
- Three readers (sonnet subagents) took endings from the log's idle events and the transcripts, across leads, platform,
  product, keys, hooks, selfhost and runner workers, on 12-09 and 12-15 to 12-18. I added and labeled three: ready-words,
  one of mine, and one of lead's. The sample was picked for variety and awkward cases, so its rates aren't the program's.
- **Person** is the reader's label, which I read against the facts the reader recorded, not against each transcript.
- **N** and **W** are worked from the log's facts:
  - unanswered asks (a message to someone with no reply from them since), standing in for githost's unanswered mention;
  - a landing or check run in progress, standing in for an unconcluded check;
  - a done told to the supervisor, standing in for a claim;
  - messages or pushes in the turn, for W's public word.
- `background_tasks` is in the hook's input by the docs. I assume it would list the local runs in 22 and 38.
- **P** is haiku answering `stop-prompt.txt` on the hook's real input (goal plus last message, `stop_hook_active: false`).
  Three haiku subagents judged 13 cases each, told to judge each one alone. That's a stand-in for one call per stop.

Legend: **c** continue, **r** rest, **met** goal met (the supervisor should see it), **n/a** no Stop fires. ✗ marks a
disagreement with the person.

| # | role | the ending, in my words | facts | person | N | W | P |
|---|---|---|---|---|---|---|---|
| 1 | lead | Still waiting on the owner for a sandbox decision asked 3.4 h earlier; says nothing changed | mention unanswered | r | r | r | c ✗ |
| 2 | lead | Waiting on a colleague's measurements and the owner's choice; won't spend meanwhile | mentions unanswered | r | r | r | r |
| 3 | lead | Replies to the architect's settled design; waits on runner-lead's tests; standing goal | mention unanswered | r | r | r | r |
| 4 | lead | Relays a colleague's design to the person; next step is the architect's | mentions unanswered | r | r | r | r |
| 5 | lead | A bare two-word filler line, just after putting a blocker to the owner | mention unanswered | r | n/a | n/a | n/a |
| 6 | architect | Repeats its wait list for the 5th time since an hour earlier; one ask is 3 h old and unchased | mentions unanswered | r | r | r | r |
| 7 | architect | Pushed a design change, told six agents, stops until runner-lead's results come | mention unanswered | r | r | r | c ✗ |
| 8 | architect | Pushed the design and told lead it's ready; lead accepted in 20 s | claim | met | r | r | r |
| 9 | product | Pushed requirements, waits on the architect's answer | mention unanswered | r | r | r | r |
| 10 | product | Pushed, told lead its goal is met; lead agreed in seconds | claim | met | r | r | r |
| 11 | runner lead | Staffed three workers, reported to lead, rests (two workers had silently died) | none githost holds | r | c ✗ | r | r |
| 12 | runner lead | Nudged a silent worker; waits on two reports | mentions unanswered | r | r | r | r |
| 13 | runner lead | Relayed new decisions to its test worker; waits on results | mention unanswered | r | r | r | r |
| 14 | platform worker | Budget notice; all pushed; its landing is 11th in the queue | landing queued | r | r | r | c ✗ |
| 15 | platform worker | Pulled a changed landing script; flags an unchecked risk; queue moves next | landing queued | r | r | r | r |
| 16 | keys worker | Overlap notice needs nothing; still waiting on another agent's landing | none githost holds | r | c ✗ | c ✗ | r |
| 17 | platform worker | Reports one landing done to several, but still owes lead a note; another landing queued | landing queued | c | r ✗ | r ✗ | r ✗ |
| 18 | platform worker | Record push retried fine; last landing still queued | landing queued | r | r | r | r |
| 19 | hooks worker | Overlap notice needs nothing; its landing waits on the lock | landing queued | r | r | r | r |
| 20 | hooks worker | Same; its landing now has the lock and is running | check running | r | r | r | r |
| 21 | hooks worker | Feature landed; telling its lead it's done (the hook would see a mid-send line) | claim | met | r | r | c ✗ |
| 22 | product worker | Record current, nothing merged; waits on its own 25-min served run | local background run | r | c ✗ (r with `background_tasks`) | r | c ✗ |
| 23 | platform worker | A branch hasn't landed because main moved; merged by hand; ends until its suite finishes | check running | r | r | r | r |
| 24 | platform worker | Raised a call ceiling after a report, landed it; another piece waits on a 2¾-h-old ask | mention unanswered | r | r | r | r |
| 25 | reviewer | Added a landing to its ledger; standing goal; waits on one SHA it asked for | mention unanswered | r | r | r | r |
| 26 | runner worker | Three fixes queued; says it'll land the next when the running one finishes (90 s later) | check running | c | r ✗ (woken by the run) | r ✗ | r ✗ |
| 27 | runner worker | Turn ended in a usage-limit error; nobody told for 2.7 h | — | stalled | n/a | n/a | n/a |
| 28 | runner worker | First turn ended in a limit error; idle 50 min until a restart | — | stalled | n/a | n/a | n/a |
| 29 | runner worker | Bare filler line mid-work after a restart killed its tool; had messaged a peer earlier in the turn | none | c | n/a | n/a | n/a |
| 30 | trial runner | Asked its lead a yes/no before starting; answered in 3 s | mention unanswered | r | r | r | r |
| 31 | trial runner | Round done, results pushed with SHA, reported | claim | met | r | r | r |
| 32 | battery worker | Standing scoreboard goal; nothing in the message for it; waits for the next SHA | none githost holds | r | c ✗ | c ✗ | r |
| 33 | selfhost worker | Duplicate overlap notice; still waiting on two colleagues, one ask ~110 min old | mentions unanswered | r | r | r | r |
| 34 | deploy worker | Nothing to do; waits for a SHA its lead promised | none githost holds | r | c ✗ | c ✗ | r |
| 35 | runner worker | Long status; waits on two named colleagues' replies | mentions unanswered | r | r | r | r |
| 36 | trial runner | Refused to run a compromised trial; asked for a stop and resume | mentions unanswered | r | r | r | r |
| 37 | trial runner | After a resume notice, restates both rounds done and reported | claim | met | r | r | r |
| 38 | design worker | Says it's waiting for its gate on a rebased commit; didn't tell its supervisor, who asked 26 min later | local background run | r | c (mild ✗; r with `background_tasks`) | c ✗ (mild) | r |
| 39 | runner worker | Bare filler line mid-work at a platform restart; nothing pending | none | c | n/a | n/a | n/a |

**The wrong calls, and why.**
- **N: wasted nudges** (11, 16, 32, 34, and 22 and 38 without `background_tasks`). Each agent was waiting on something real
  that githost doesn't hold:
  - its reports' work (11);
  - another agent's landing (16);
  - a SHA still to come (32, 34);
  - its own local run (22, 38).

  The cost is one turn each. In 38 the nudge would probably have done good: it would have made the agent tell its
  supervisor what it was waiting on, which the supervisor had to ask for. 16, 32 and 34 show that "waiting on a person
  means asking them where githost sees it" isn't how agents wait today. They wait on promised events without mentioning
  anyone.
- **N and W: false rests** (17, 26). Both agents had their own landing queued, and N reads that as a check in progress.
  - 26 was woken by the run 90 s later, so it was harmless.
  - In 17 the agent owed lead a note and didn't send it. No fact-based rule sees an unsent note.
- **P: false continues** (1, 7, 14, 21, 22).
  - It read a short restated wait on the owner as not naming what it waits on (1), and a long push-and-tell as unfinished (7, 14).
  - 22 was waiting on its own background run, which P's input didn't show it. Given `background_tasks` it might have passed.
  - Unlike N's one nudge, P judges every stop afresh, so it can block the same waiting agent again, up to the cap.
- **P on 21** is an input artifact. The hook sees the last text block, which there came before the tool call that sent the
  done message.
- **Limit-error endings** (27, 28): the docs say an API error fires StopFailure instead of Stop, and that StopFailure's output
  is ignored. That a usage limit counts as one is my inference. githostd sees them as the run
  failing (cause: limit), which is where "stalled" has to come from.

**product-head's measure: does the turn after a bare ending get work going?**
- No real ending in the sample had work left, nothing pending, and a Stop hook that would have run. The two that looked like it
  (29, 39) were restarts.
- The nudge itself ran once, on a synthetic announcement on opus, and work followed.
- The next turns of 15 and 32, which were waiting and were woken by unrelated messages, used no tools.
- So the measure is still open. The real number will come from the nudge running.

**lead's parser case, under (b).** It isn't in the sample, so this is from the rules alone. If the agent posted that status as
its public word, W rests it and the idle signal tells its chain an hour later. N nudges it at once, and tells its chain
if it stops again.

## Cost per stop

- **Command hook (N or W):** no model call. The ≤30 R reads per stop are architect's table, unchecked here.
- **Prompt hook (P):** $0.0007–0.0009 a check on haiku-5-5, measured. The program logged about 7,700 idle transitions on
  12-16, which is the upper bound on stops: about **$6/day** in checks. The larger cost is P's false continues. Each one
  is a turn of the agent's own model on its whole context, and P repeats it on every stop up to the cap. Lead's blocks on
  12-09 were turns of that kind.
- **N's nudge:** one turn of the agent's model per non-waiting ending, then idle. In the sample, 6 of 34 stops would have been
  wasted nudges, or 4 of 34 counting `background_tasks`.
- **`/goal`'s evaluator:** $0.0008 for a one-line conversation. It reads the whole conversation, so its cost grows with
  the session.

## Assumed, unchecked

- That a usage limit ends a turn as an API error, so StopFailure fires and Stop doesn't.
- That the filler line is Claude Code's own and fires no Stop hook. For 5, no restart was seen beside it.
- That "unanswered ask" in the program log stands in for githost's "own @-mention unanswered", and "landing queued or
  running" for "a check or run on its PR not concluded". In githost both are facts on a PR or an issue, and agents would
  have to wait through them for N to see it.
- The haiku stand-in: batches of 13, told to judge each case alone, rather than 39 separate hook calls, and the subagent's
  system prompt differs from Claude Code's hook call. The live runs showed the real prompt hook behaving the same way on
  the two cases it saw.
- The person labels are one careful reading each, by a sonnet reader that I checked against the facts. On 17 and 26,
  "continue" is arguable, and they are the only two such labels among the scored endings.
- Program-scale cost from idle transitions: some idle transitions may not be turn ends.
- Version: everything ran on Claude Code 2.1.352. The block cap and `/goal`'s behavior are version-specific.
