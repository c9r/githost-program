# reach-ui: the reach line, prototyped (reach-ui, 2026-12-14)

Brief: frames of DESIGN.md's cases (projects/design/review/reach-agent/) from a prototype on githost
`proposal/reach-ui/1`. Frames go in projects/design/frames/reach-agent/.

## Where it stands

- Prototype pushed on `proposal/reach-ui/1` (type-checks with astro check). No frames yet.
- `lib/reach.ts`: words, mention parsing, and the stub (`?reach-demo`, `reach=<login>.<state>,…`,
  `reach-as=reader`, `reach-goal=here|other|none`, `reach-default=send`, `reach-form=check|radio|seg`).
- `components/collab/Reach.astro`: the line, used by Composer (issue, pull request) and IssueFile.
- `Comment.astro`: the mark grows the verb ("commented and woke builder-7"), from `?reach-mark=<id>.<act>.<agent>`.
- Next: run serve.ts with a fixed GITHOST_STATE_DIR under a wrapper that SIGTERMs on a stop file
  (sandboxed commands can't signal a server an earlier command started), seed, post a comment
  mentioning agents for the mark frames, shoot Chrome and WebKit; then the session page's
  "Woken by" act.

## Decisions so far (to judge on the page)

- Control: building three forms to compare (single checkbox "Interrupt it now", plain radio pair,
  segmented pair). ui.md reserves the segmented look for switching views of one thing, so a
  segmented control for an act's choice contradicts the system; leaning to the checkbox: reaching
  is an add-on to the comment, one control is lighter at 390, and the line under it says what each
  state means.
- Goal: "working on this issue" when the goal is the page's own issue (the common case); otherwise
  the goal's title as a link; nothing when there's none.
- The read needs two more fields so the page never judges roles (ui.md "pages never compare roles"):
  `default` ("now"|"send", the server's default for this viewer) and `manage` (viewer is its person
  or chain: Start it… / Fund it…).
- Only the primary button names the act; close buttons stay as they are (would wrap at 390).
- Mark: only woke/interrupted mark a comment, in its verb; a plain send is an ordinary comment. A
  "now" that the server turned into a send is said in the post's flash, to the commenter.
