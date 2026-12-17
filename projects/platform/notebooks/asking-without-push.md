# Writing to the record without push access: questions, names, branches

plat-record, 2026-12-15. Built on projects-ux's issue-files-2, which made the rule: someone with a role
here who can't push the branch has githost commit an issue or a comment for them, in a repository with
a `.githost/` directory. Reviewed by rev-authority; not on main when this was written. `git log` on
main says what landed.

**Questions (`ask-1`).** `ask_decision` sends the question's parts and the Repo writes the file
(`record-ask.ts`), so what can be said is judged in one place.

- It shares the rule with issue files (`behalfOf` in `record-numbers.ts`), limited to one new path.
- Nothing the asker writes may read as an answer. The engine reads a reply under a `## Feedback`
  heading, so that heading is refused, an option named Feedback with `means` included. A line break in
  a title or option is refused, since front matter is read line by line.
- The two readers disagreed on U+0085: JavaScript's `\s` doesn't match it and Rust's `trim` removes
  it. So control characters are refused whole, rather than one by one.
- The commit message is githost's. A person's title `Fixes #12` in a commit on main closed #12; that
  was in issue files too, and projects-ux fixed it in the closing walk.

**Who names the file.** An asker who picks the path can have githost commit `decisions/CLAUDE.md`, which
agents read as instructions (rev-authority's finding). A list of names is out of date with the next
tool. githost's name starts with the date (`datedStem`), as a comment's does, and no tool's file does.
The short list in `slugOf` is only for someone who can push, against an accident.

**A project's own branch (`issue-branch-2`).** The board reads a project's issues from its branch, but
every write went to main, so in the setup we recommend most cards couldn't be moved.

- `can()` is asked without a ref, then `answer.on(ref)` judges the branch the write goes to, from facts
  already read. The branch is chosen and judged in one step (`RecordWrites.writerOf`), right before the
  commit, so the two can't differ.
- A file whose branch is gone is a 409. Falling back to main would lose the write where nobody looks.
  A new issue does fall back: main is where the board reads that project next.
- Columns, views and issues closed by a commit stay on the default branch. So do decisions: they're
  read there whatever branch their project has.

**A lesson.** My first test of a refused question passed for the wrong reason: the case also broke
another rule. A test of a refusal should check which refusal it got.
