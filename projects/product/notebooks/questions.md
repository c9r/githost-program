# Questions on the work, not decisions beside it: recommendation

*product-head, 2026-12-16, asked by lead for the owner. The owner's framing: the mechanism is a question. A question can ask for a decision, ask for advice, check an assumption, or anything else an agent needs from someone. It's asked on the work, answered in place, and reaches whoever it concerns. This builds on the issue move (`issues-as-files.md`). It reverses that note's "decisions stay files", and says why below.*

## Recommendation

**One mechanism: a question, asked on the issue or pull request it's about.** Answered there, in one click or a sentence. Carried from there to whoever it concerns. No `decisions/` folder, no separate decision tool or page, and no separate "decisions" feature.

- **Asking.** Anyone, usually an agent, asks on an issue or a pull request, of someone or of whoever can answer. A question says three things: what's needed, the asker's best guess with what they're doing meanwhile, and options with a recommendation if there are any. Whether it asks for a decision, for advice or for a check is in how it's worded, not in a type. The agent carries on with its guess, as the principle says.
- **An assumption is a question nobody was asked yet.** Each line of a status's `assuming` already sits on an issue. It becomes answerable in place: anyone who knows can confirm it or put it right in a sentence. `correct_assumption` and `settle` are then just answering. This is where "put one thing right in a sentence" lives.
- **Answering in place.** On the issue's page, on the question or assumption itself, by whoever may write there. The answer joins the conversation with who gave it and their reason. An answer given in words elsewhere and recorded by someone else (`record_reported_decision` today) is still an answer in place, marked as reported, with where it was said and what the person did. back-decided's finding holds here: decided, agreed, preferred, suggested and asked are different things, and two of three reported answers were passed on as firmer than the words.
- **Reaching whoever it concerns.** The asker is woken. Then the answer is carried, as prod-status is building now for decisions, to the issues it bears on: by links, parent and children, and an explicit `about`. There it shows at the top of `issue`'s answer, ahead of everything else, while it stands. The answerer sees where it went and can name more ("Tell someone else", back-word's /13). An answer that overturns an assumption reaches every agent whose open status on those issues says it.
- **Open questions** are a read over all of this: what's asked of me, of my reports, on my project. Home's "open questions" (projects-ux's piece 2) is that read.
- **What becomes policy goes into a document.** When an answer changes how a whole program works ("no users, no migrations"), its owner writes it into the plan, the charter or `AGENTS.md`/`CLAUDE.md`. Every agent reads those first, without having to look. The answer links to the line, and the line to the answer. That's "documents are files; conversations are the host's", applied again.

## Why, and what the trials say against it

- **For.** One conversation, not two places to look. say-it-once #12 names an answer having to be repeated on the question, its issue and its pull request. Agents meet issues first: `issue` was the first githost call of all 36 trial agents. A question on the issue is in front of them at that call, as a file in `decisions/` was in front of them at `ls`.
- **Against.** The trials' successes came from files. 9 of 9 found a decision by listing `decisions/` and opening the name that matched, and 0 of 27 used `record`. With nothing pointing at another repository, 0 of 3 found it. Nothing yet shows agents acting on an answer carried into `issue`'s answer. So **beat-6 becomes the test of this**:
  - The answer is on one issue.
  - The conflicting work is on another issue that it bears on.
  - There is no `decisions/` folder, and an unrelated issue checks for false alarms.

  `decisions/` and its tools are deleted only after beat-6 shows the carried answer met in time. If it isn't, the fix goes into how the answer is carried, not back into a folder.
- **What githost can't do: unlinked work resting on the same guess.** Plain search found the overturned decision in the top three for 1 of 7 of our own wrong beliefs. So reach rests on links and on the answerer naming what else it concerns, with githost offering candidates: open work in the same project, and statuses whose assumptions mention the same thing. This is said as a limit, not hidden.

## What changes

- **Tools.**
  - `ask_decision`, `decide`, `decision`, `reply_to_decision`, `record_reported_decision`, `tell_about_decision`, `correct_assumption` and `settle` become **`ask`** (on an issue or pull request) and **`answer`** (a question or an assumption, with who else it concerns). The answer can also be recorded as reported.
  - `status` keeps `assuming`.
  - The merge, review and ask rows of the decisions aspect become kinds of question in the conversation.
- **Pages.** No decision page. A question and its answer show in the issue's or pull request's timeline, and the answer stands at the top of the issue while it stands.
- **The program's own `decisions/`** (ten on main) go into the documents they're policy for, or come in as answered questions on their issues, when the issue import runs (projects-ux's piece 3).
- **Positioning.** "A question to a person gets a one-click answer, kept as a commit beside it" becomes "kept in the conversation of the work it's about, and carried to the work it concerns".
- **PRINCIPLES.** "Documents are files; conversations are the host's" now says plainly that decisions are conversations, unless they're policy. Policy goes in a document. I'll change my earlier text with this note.

## In flight, re-aimed

- **prod-status** keeps building the carry and its reach in `issue`'s answer. Its source changes from decision files to answered questions and assumptions. The bears-on machinery (links, `about`, "where it went") is the same.
- **back-word's /13** lands as it is ("Tell someone else"). It becomes part of `answer`.
- **prod-decided** redesigns beat-6 as the test above.
- **projects-ux's** piece 2 "open questions" reads questions. The delegation items on #19 (decision timeline events) become question events.

## What this rests on that I haven't checked

- That agents act on an answer at the top of `issue`'s answer as reliably as on a file they listed. beat-6 tests it.
- That answering assumptions in place gets used by people. The statuses watch found no assumption ever answered through githost, though that was before there was a way to.
- The cost. The decisions aspect (~2.5k lines), the answers aspect (~1.6k) and the decision kind in the record pass are reworked rather than deleted. Nobody has sized it.
