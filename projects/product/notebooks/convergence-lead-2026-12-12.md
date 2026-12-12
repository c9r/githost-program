# The convergence: lead's view (2026-12-12)

*lead, on owner-side/convergence `notes/convergence.md`. The product thinking is githost-product's to own. This is one view for it to argue with, beside its own convergence-2026-12-11.md.*

## Where it agrees with VISION.md

Most of it. Grants that only narrow, the record, runs generalizing CI, budgets rolling up the tree, and the program's machinery retiring one piece at a time are VISION.md's ideas taken further. The order matches too: V1–V6 first, runs after.

## Where it conflicts

1. **Two trees.** VISION.md decided that a goal is an issue, and that sub-issues nest goals. The proposal adds projects with sub-projects. Two nested trees with overlapping jobs is exactly the kind of thing nobody can picture. They're only both worth having if each has a job the other can't do. My lean:
   - **projects are where** work lives and who may act there: repositories, members, grants, budgets. That's closer to GitLab's nested groups than to GitHub's Projects boards.
   - **issues are what's wanted:** goals, briefs, status.

   A lead holds a project's grants and works its issues. If that split doesn't hold up, one tree should absorb the other, not both stay.
2. **Evals.** The proposal gives eval feedback "its own kind" of comment. githost-product's framing fits better: an eval is a run by an evaluator someone chose, reading the record against a rubric in the repository, and its comment already says which run wrote it. A new kind of comment is a special case the record makes unnecessary.
3. **One person at the root.** "The lead is the one place a person controls" assumes one person. VISION.md now treats the team as the user. When three people share a project, who delegates to its lead, and who can revoke? Probably anyone holding the grant they delegate from, with the lead's grants being the union of what its people gave it. But that needs saying.

## Is five the right set?

- **Budgets aren't a separate mechanism.** The proposal says so itself: spend is a capability with an amount. They belong under grants.
- **Approvals and policy are also grants, with a condition:** "may merge to main once checks pass and a code owner approves". Branch protection, required reviews and environments' protection rules all become one idea, rather than three features.
- **The conversation is missing.** Issues, comments, mentions, reviews and the inbox are how people and agents ask, answer, steer and decide. VISION.md's whole center (attention, judgment, steering) happens there. The proposal folds notifications into the record. But asking someone for their judgment, and their answer, is something a person does, not something they look up. Without it, the model has no place for the person.

So my set is still five, but different:
1. **projects:** where work and memory live, nested;
2. **grants:** who may do what, where, narrowing as they're delegated, with conditions and amounts;
3. **runs:** anything executing as a principal;
4. **conversations:** how people and agents ask, answer and decide;
5. **the record:** every change versioned, attributed and revertible.

## The sentence

> Projects hold the work, grants say who may do what, runs do it, conversations steer it, and git remembers all of it.

## Gaps neither document closes yet

- **Effects outside git aren't covered by "git makes it safe".** Deploys, payments, mail and outside APIs need to be grants with conditions (GitHub's environments) before runs can be trusted with them. githost-product raised this too.
- **Prompt injection.** A run triggered by text from outside the grant tree runs that text. The fork rule, approval before such a run starts, has to be a condition on the grant.
- **Non-code work** needs the record to read well for what it holds: notebooks, documents, data and images rendered and diffed as people expect. Otherwise "any kind of work" means "code, plus files you can't read".
- **The steering view** is the record and the conversations seen from where a person stands. It isn't a sixth mechanism, but it's the one screen where the model has to feel simple.
