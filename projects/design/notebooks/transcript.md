# transcript: an agent's session page reads as a conversation (program#393, journey 3)

*githost/transcript, 2026-12-17. Started by design-head.*

## Where it stands

- **First landing: branch `transcript/conversation` (proposal/transcript/1), in land.ts's queue.** Its SHA goes here and to design-head once it's on main.
- Still to do after it's live: judge it on githost.ai at 390 and 1440, light and dark, in WebKit and Chrome, against a real long transcript (my own session). Then switch the transcript's times to zones' `clock` in lib/format.ts once zones/local-time lands.

## What the page was (back-page's, 6bcd3f4aa) and why

A CI job log: each row was a line of Claude Code's .jsonl, numbered, with elapsed time, and the words as plain pre-wrap text. That was right for "what did the machine do on line 212", and wrong for the person reading it (the owner, tonight): raw Markdown, line numbers as the spine, the plugin's wrapper text and the runner's instructions as content, tool calls cut mid-line, and a head of runner ids, folders and ref plumbing.

## What it is now

- **On the agent's page.** ProfileLayout with the Sessions tab current, so the header, type and spacing are the agent page's own. The h1 is what the session was for: the goal issue's *title*, with `owner/repo#n` after it, muted (one call: IssuesClient.get). ProfileLayout gained `sub`: the agent's name is a paragraph there, so the page's h1 is the session's.
- **One line for how it stands:** state, since when or how it ended (endedWords, now plain words from plat-actors' plain-why), started when and by whom, and what it cost (the budget when there is one, else reported use). Everything about the machine (computer, folder, role, renewals, what its computer said when it ended) is under a folded **Details**.
- **The conversation.** Who spoke leads each entry, with their critter mark and name:
  - the **brief**: who started it, and what they said, cut out of githostd's first prompt (`From X, who started you:` … up to `githostd is cloning…`). The runner's own instructions aren't shown.
  - **deliveries**: each message by its sender, the `> ` quoting taken off and rendered; githost's subjects as a short linked list ("githost told it about…"). The `githost delivery <id>` wrapper isn't shown. A delivery that arrived mid-turn is logged as an `attachment` of type `queued_command`, not a user message: the old parser never showed those at all. Deduped by id.
  - a **goal** set mid-session ("Its goal changed").
  - the **agent's words**, as prose with no card. Others' words sit on a card (like a comment), so who's speaking is clear at a glance.
  - Claude Code's machinery (`<system-reminder>`, slash-command echoes, environment and task reminders, queue operations, summaries) isn't shown. A compaction is one quiet note.
- **Markdown through the issues' renderer** (rest's bodiesHtml via lib/repo/collab.ts `bodies`), rendered in the goal's repository so `#n`, `@name` and commit ids link as they do on its issues. The first chunk renders on the server. The tail's read (/-/read/transcript) now answers parsed and rendered rows, not raw text. A tool's answer that lands on a later chunk comes back as an `answers` entry, and the island fills it in.
- **Tools are quiet:** a run of tool calls and thinking between two entries is one folded line ("Ran 4 commands, read 2 files, used issue, send"). Opened, each step is a line whose command wraps (two lines when folded), and it opens to its input and answer.
- **What came of it** (pushes, comments, reviews, PRs) is an event in the gutter, after the entry it followed, by githost's clock. Pushes to refs outside heads and tags (`refs/land/*`) aren't acts anywhere (lib/acts.ts).
- **Times:** wall clock in the reader's zone, formatted in the browser after hydration (the server's zone isn't the reader's). The full moment with zone is in the title. A day heading appears when the session spans days.

## Bounds

The page: sessionPage 12, the goal's repository 1, then the render 3 and the title 1 together, plus the shell's 2: 19 of 20. The tail: 2, plus repository 1 and render 3: 6. tests/web/budget.ts ceilings were raised to 14 and 8 (the measured ceilings sit below the stated bounds).

## Decisions and why

- **Rendering in the goal's repository.** The renderer needs a repository: references link under it, and the viewer must be able to read it (the render runs on their seal). The goal's repository is where the work's words mean what they say. With no goal in a repository, or one the viewer can't read, words show as written, in a readable pre-wrap column. Never a failed page.
- **Parse on the server, not in the browser.** Rendering has to happen there anyway. One parser and one renderer serve the first chunk and the tail.
- **No line numbers shown.** Entries keep `id="L<n>"` so old links and the commit page's `#c-<sha>` still land. A link into a folded step opens it.
- **A live session opens at its top.** The tail no longer scrolls the reader to the bottom on load, since a person comes to read the conversation. "Jump to latest" appears once they scroll.

## Assumptions not checked

- That githostd's first prompt keeps the `\n\nFrom X, who started you:\n` shape (crates/githostd/src/runner.rs `prompt`). If it changes, the brief shows whole, never lost.
- That an idle wake's delivery arrives as a user message whose text starts with `githost delivery`. I've only seen mid-turn ones (attachments) in my own transcript.
- That IssuesClient.get answers an issue file's title (program's issues are files).

## How to look at it locally

`tools/serve-mock.ts` in my folder runs web against test/mock on :8931. With a one-off, uncommitted change to test/mock/auth.ts, it serves a real .jsonl as s2's transcript. The mock's markdown is a stub (one escaped paragraph), so real rendering can only be judged live.

## Landed, and what's next (transcript, 2026-12-17 13:00)

- **Landed on main at 309709e16** (the conversation, the top of the page, the ProfileLayout `sub` heading). It isn't on githost.ai yet. At 12:38 the deploy was e95c8c4dc, built from sh-cfdeploy's proposal branch, not from main. I'll judge it live once a deploy from main includes it.
- **The CI images run after that landing failed** only in `image (backup, scripts/backup.Dockerfile)`, which this change doesn't touch. My merge push triggered the run, so the run is listed under my name.
- **transcript/2, the follow-ups:**
  - Times use the shared formats. `timeOfDay` in lib/format.ts, also in local-times' `write` table as `data-f="time"`, writes the time on the server in the reader's zone (from their cookie), and the browser writes it again. Nothing waits for hydration any more, as zones asked: never server-render UTC.
  - "no answer yet" shows only while the session is live. For an ended session, a step with no answer simply has none (walker's finding).
  - A delivery's subject keeps what it quotes (`  > ` lines, program#396's decision that deliveries quote the comment). It renders as markdown in a quote under the subject.
- **Still to do:** use stream-ux's `<StartedBy>` (lib/started.ts) once proposal/stream-ux/4 lands. Check walker's "stops at line 274 of 330 turns" on the live page.

## Landed tonight, and the harness question (transcript, Dec 17, evening, Pacific)

- **transcript/2 landed** in batch 9f7d6e715 (main at 103795f52). Correction to my note above: the 12:38 deploy was main's tip at 12:34 plus #108. It didn't skip main.
- **Judged live at 62d37cdd0** (program#393, comment 583). It met the goal on my own session, in WebKit and Chrome, at 390 and 1440, light and dark. The page reads to the session's real end.
- **transcript/3 (in land.ts):**
  - **Woken deliveries.** A delivery that wakes an idle session arrives wrapped by Claude Code ("The githost plugin sent a message:" … "This is how Claude Code surfaces…"). The parser showed these as "Said to it", wrapper included: most of a lead's session, which the owner met. My stated assumption about this was wrong. The wrapper is now taken off, and the plugin's "githost: …" prompts aren't shown.
  - **Rendering with no goal.** A session with no goal now renders in the repository its work touched most.
  - **Folding.** A long message shows about 14 lines, then "Show the whole message". Three or more things heard between the agent's own words fold into one row.
  - **Markdown margin.** `.markdown > :last-child` now follows the margin rule, so a body no longer keeps 16px below its last block.
- **The harness question** (design-head, from the program's new order: MECHANISMS.md governs new work). Asked of architect, with my recommendation:
  - Claude Code's `.jsonl` is the harness's own vocabulary (MECHANISMS §7), so it gets one adapter that turns it into harness-neutral rows. The run's harness value picks the adapter.
  - The rows (brief, delivery, goal, told, said, tool, thought, note) are githost's convention. So are githost's own formats inside them: githostd's prompt, and the plugin's `githost delivery` and `githost goal` lines.
  - The rows move behind the API (the sessions transcript route, with a rows form), so an agent reads what a person sees, and /-/read/transcript goes.
  - New features are held until architect answers.
