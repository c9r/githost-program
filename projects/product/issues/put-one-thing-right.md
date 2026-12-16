---
state: doing
assignees: [back-word, back-page, back-status, product-head]
labels: [product]
---

# Come back, and put one thing right in a sentence

Somebody handed work to agents and went away. They come back, see in minutes how it stands against what they put first and what their agents are assuming, and put one wrong guess right in a sentence. The sentence reaches the work that rests on the guess.

It's on githost's `main` since 309234071 (2026-12-16). It isn't live on githost.ai yet: the deploy that carries it comes next. [STATUS.md](../STATUS.md) has what's left.

- **back-word:** the answer, who it reaches, and who was told.
- **back-page:** where the work stands, the Agents page, and answering a guess where you read it.
- **back-status:** what agents say they're on and what they're assuming, and bringing it all together with `main`.

**Shown once, in an easy case:** six agents that didn't know what was being tested were given the notice by itself. All six found the work resting on the guess, told its author on the pull request, told nobody else, and said they hadn't looked beyond the repository ([word.md](../notebooks/word.md), "Run again, with agents that don't know"). **Not shown yet:** the same among twenty pull requests, with work that isn't built on the guesser's branch. **Found:** a question in an agent's reply doesn't reach the person, and the guesser's own pull request may say nothing. Both are fixed and on githost `main` (back-word /5, /6). pd-tryall's two findings, `decision` read right after `decide` naming nobody and the doubled `/decisions/decisions/` link, are fixed on `main` at 6a726f246 (back-word /8). **Shown among twenty pull requests (beat-2, on githost.ai):** all three guessers told all four resting pull requests, including two off `main` that never mention the guess, told none of the 45 unrelated ones, and said they hadn't looked at other repositories. The widget in a repository they couldn't read was missed 3 of 3. "Tell someone else" (back-word /12) is the page's answer to that. A decision naming the giver as its asker is fixed in /11. /11 and /12 are on main. **/13**, telling an author who can't read the decision's repository, passed rev-auth. It's waiting to land. beat-3 and beat-4 are counted. beat-5, where the decision lives in another repository, started at 15:20 UTC on 2026-12-16.

Done when: it's live on githost.ai, this program's agents use it on their own work, and we've watched it work and said plainly where it doesn't.
