# Conversation components: one factoring for issues and pull requests

pr-type for design-director, 2026-12-13. Accepted by design-director on 2026-12-13, with three decisions: the outcome slot (named for what it decides), one Locked line on both, and Linked as a Side section. Step 1 waits for lead to agree the assembled note. This note is design's part of the conversations plan.
- githost-product owns the format; its assembled note is projects/product/notebooks/conversations-2026-12-13.md on project/product.
- collab-lead owns the architecture (projects/collab/notebooks/conversations.md on project/collab).
- platform-lead owns the index.

Words follow theirs:
- A **conversation** is an ordered list of **entries** on a **subject**. The subject is an issue or a pull request.
- An entry has a **kind**: `open`, `comment`, `edit`, `state`, `label`, `assign`, `milestone`, `parent`, `review`, `resolve`, `react` or `hide`.
- Pull request mechanics stay host state: refs, mergeability, checks, the queue and the merge.

Nothing here depends on the file shape that wins the eval. The components draw entries, whatever stores them.

## 1. What draws a conversation today

All of these are server-rendered Astro in `apps/web/src/components/collab/`. None of the pages uses an island.

| Component | Draws | Used by |
|---|---|---|
| PullHeader | title, state, "wants to merge", session, Next band, Edit, result message, tabs (Conversation · Commits · Files) | pull request pages only |
| IssueState | the state pill: open, closed, not planned / open, draft, closed, merged | both (shared) |
| NextBand | the "Next" sentence with its disc and action | PullHeader, and inline on the issue page |
| Comment | one comment card: author, verb, time, verdict pill, Author label, Body, Reactions; a bare row for a verdict-only review | both |
| Body | Markdown, code and suggestion blocks, "No description provided." | Comment, ReviewThread |
| Reactions | reaction buttons, or counts without rights | Comment, ReviewThread |
| EventRow | one event as a sentence (label, assign, milestone, state, rename, review request, lock, draft, queue…) | both |
| ReviewThread | a line thread: comments, suggestions, Apply, Reply | pull request (and FileDiff) |
| ReviewForm | Approve · Request changes · Ask someone | pull request only |
| MergeBox | requirements, blockers, queue, merge method; merged and closed variants | pull request only |
| Composer | comment box with Close/Reopen; the signed-out line; reason lines | both |
| Sidebar | assignees, labels, milestone with Edit forms; a slot above them | both |
| IssueLabel | a label with its swatch | events, sidebar, lists |
| FileDiff | a changed file with its threads | the Files tab only |
| record/DecisionChoice | one answer button, or a "chosen" row | the decision page only |

**Where issues and pull requests diverge.** The shared pieces are already shared. The forks are page code, written twice:
1. **Head.**
   - Issues: inline (`issues/[n].astro`).
   - Pull requests: the PullHeader component.
   - The Next band, Edit, the result message and the meta line are each done twice, differently. The issue counts comments in its meta line; the pull request counts them in its tabs.
2. **Timeline.** Each page builds its own item union with its own filters.
   - Issues: comment or event, with `opened` dropped.
   - Pull requests: comment, event, review or loose thread. It drops `opened`, `submitted` and `created`, drops the merge's own events once merged, and drops empty COMMENTED reviews.
   - No single place lists the event kinds. They live in EventRow's icon table, and an unknown kind renders nothing.
3. **Edit title and description.** The form is copied nearly verbatim on both pages.
4. **Composer wrapper.** The avatar gutter and the signed-out case are written twice. On pull requests the composer sits under ReviewForm.
5. **Sidebar.** Only assignees, labels and milestone are shared. Participants is a verbatim copy on both pages.
   - Issues only: Development (linked pull requests).
   - Pull requests only: Size, Agent sessions, Reviewers.
6. **Locked.** Issues show a banner; pull requests show only the composer's reason line.
7. **"X for Y".** Agents' owners are computed without provenance on issues and with it on pull requests.
8. **The decision page shares nothing.** It has its own head and state label, its own result flashes, and its own feedback box, which is a second composer.

## 2. Proposal: one Conversation, with pull-request slots

```
<Conversation subject entries can viewer>
  <Head>           title + number · StatePill · MetaLine · NextBand · actions (Edit, New)   [slot: tabs]
  <Timeline>       one Entry per entry, in order
  [slot: outcome]  where the outcome is decided: MergeBox, ReviewForm
  <Composer>       comment + state change, or one reason line
  <Side>           Assignees · Labels · Milestone · Parent · Linked · Participants          [slot: side-top]
</Conversation>
```

- **Conversation** takes the subject and its entries already folded, in order. It also takes the viewer's abilities (`can`, today's collab.ts rules) and the viewer. It draws the same thing for an issue and a pull request. The noun ("issue" / "pull request") and the state set come from the subject.
- **Head** replaces PullHeader and the issue's inline head. Its parts:
  - StatePill: today's IssueState, renamed.
  - MetaLine: who opened it, when, the entry count, and for a pull request "wants to merge … into …" plus its session.
  - NextBand.
  - Actions.
  - The pull request fills the **tabs** slot: Conversation · Commits · Files.
- **Timeline** draws entries. Building the list moves out of the pages into one function in lib, `entriesOf(subject)`, and every filter rule lives there with its reason. The entry types it draws:
  **Written and derived (githost-product's rule).** Entries are what someone wrote; everything else is derived by the view. `entriesOf()` interleaves the two by time:
  - written entries, from the conversation;
  - derived events: a pull request's pushes, force-pushes, merge, review requests and checks, from the ref log and the runs; an issue's state changes, from the file's git history.

  Both draw through the same Entry types, and the kind table's fallback line covers both.

| Entry | Kinds | Component |
|---|---|---|
| Opening | `open` | Comment (the description), with Reactions |
| Comment | `comment` (a reply in a thread draws inside its ReviewThread) | Comment |
| Review | `review` with its threads | Comment (verdict variant) + ReviewThread |
| Event | `state`, `label`, `assign`, `milestone`, `parent`, a rename by `edit`, lock, and the host's pull request events (pushed, force-pushed, queued, merged, draft) | EventRow, with one kind table that names every kind, so an unknown kind draws a plain "changed …" line instead of nothing |
| Edited | `edit` of a body | not an entry: an "edited" mark on the entry it changes, linking to its history |
| Reaction | `react` | not an entry: counts on its target |
| Resolved | `resolve` | not an entry: the thread's state |
| Hidden | `hide` | the target folds to one line: "hidden by X as spam", which can be shown |

- **outcome** is the slot where the subject's outcome is decided, between the timeline and the composer: on a pull request, MergeBox and then ReviewForm, as today. An issue leaves it empty.
- **Composer** is one component, with the gutter and the signed-out line inside it. Its state buttons come from the subject:
  - Issues: Close as completed / not planned, or Reopen.
  - Pull requests: Close, or nothing once merged.
- **Side** keeps today's Sidebar sections and adds:
  - **Participants**, once.
  - **Parent**, for sub-issues (`parent`).
  - **Linked**: derived from the references the index finds (`#slug`, paths, `owner/repo#n`), not an entry. It is today's Development on issues, and a pull request shows the issues it closes there too.

  The pull request fills **side-top** with Size, Agent sessions and Reviewers.
- **Files** stays a tab of the pull request's own (FileDiff with ReviewThread). It isn't part of the Conversation.
- **The decision page** isn't a conversation today. If the format makes a decision a subject (its feedback as `comment` entries), it reuses Head (StatePill: Open · Decided), Timeline and Composer, with DecisionChoice in the outcome slot. Until then it stays as it is.

## 3. Page states

| State | Issue shows | Pull request shows |
|---|---|---|
| Open, can write | Head with NextBand and Edit; Timeline; Composer (comment, Close ▾); Side with Edit forms | the same, plus tabs; outcome: MergeBox and ReviewForm; side-top |
| Closed / not planned | StatePill closed; no NextBand; Composer with Reopen | StatePill closed; MergeBox's closed line; no ReviewForm; Composer with Reopen |
| Merged | — | StatePill merged; MetaLine "merged … as <commit>"; MergeBox's merged line takes the merge's place in the timeline; Composer without state buttons |
| Draft | — | StatePill draft; MergeBox says it's a draft; "Ready for review" in Head actions |
| Locked | a **Locked** line above the Composer, on both (one component; today only issues show one); the Composer's reason; reactions as counts | the same |
| Reader (no write) | everything readable; Composer for comments if allowed, else its reason; Side values without Edit and one reason line | the same; ReviewForm's reason line; MergeBox's reason line |
| No permission to comment | Composer replaced by its one reason line | the same |
| Signed out | Timeline and Side values; Composer is one "Sign in to comment" line; no reason lines; mentions unlinked | the same; no ReviewForm |
| Empty (only the opening entry) | Opening with "No description provided." when its body is empty; no empty-timeline message, since the Composer is the next thing | the same |
| Hidden entries | folded lines, one per hidden entry | the same |

## 4. Steps from today's code

Each step is one small landing that changes no page's look, checked by the web and ui suites and frames of the issue and pull request pages.
1. **entriesOf.** Move both pages' timeline building into `lib/conversation.ts`, with one entry union and the filters documented. Give EventRow one kind table with a fallback line.
2. **Participants, Linked and Locked** as Side and Composer parts. Removes the verbatim copies.
3. **Head.** Generalize PullHeader into Head, with the tabs slot, and use it on the issue page. Fold in the edit title/description form, the result message and NextBand's two logics.
4. **Composer wrapper.** Move the gutter and the signed-out case into Composer.
5. **Conversation.** Assemble Head, Timeline, outcome, Composer and Side. Both pages become a data load plus `<Conversation>`.
6. **Hidden and Edited marks**, when the format's `hide` and `edit` land: one Entry variant and one mark.
7. **The decision page**, only if the format makes a decision a subject.

Steps 1 to 5 don't wait for the file format: they factor what draws today's index. Step 6 follows the format. Each landing keeps the pages' subrequest ceilings as they are, since nothing new is read.

## Questions, closed
- **Host pull request events (collab-lead's question):** derived by the view from the ref log and the runs, not entries (githost-product). `entriesOf()` merges them in by time.
- **Linked (githost-product's question):** derived from references the index finds, and drawn as a Side section (githost-product; design-director).

## Open
- **design-system:** the h1 rule applies to Head (the subject's title is the page's one h1).
