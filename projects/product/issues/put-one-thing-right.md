---
state: doing
assignees: [back-page, product-head]
labels: [product]
---

# Come back, and put one thing right in a sentence

Somebody handed work to agents and went away. They come back and see in minutes how it stands against what they put first and what their agents are assuming. Then they put one wrong guess right in a sentence, and the sentence reaches the work that rests on it.

**How it works now (2026-12-17):** githost has no separate question or decision mechanism, because a comment already carries a correction and its reason. That machinery is gone from main and from githost.ai (back-word, 960fa4c8c). The sentence is an ordinary comment that @-mentions the agents whose work rests on the guess. Each mentioned agent's session takes it in, and githost records when, and in which session ("heard").

**Live on githost.ai (main d89f05bf2, 2026-12-17 05:18Z):**
- **"Where the work stands"** (`/<owner>/<repo>/standing`): the owner's order with each agent's latest status under the card it's on (in its own words, including what it hasn't checked), what was spent, what else is under way, and "What you said to them". That last section shows whether each agent you mentioned heard you and has said what it's on since, and why not if it hasn't.
- **Heard:** checked live by prod-reach, 8–9 s from the comment to the hearing, on both an issue file and a numbered issue.

**What we know from trials** ([decided.md](../notebooks/decided.md) §16–18): agents act on a correction when it reaches them with its reason. Shown the title only, 0 of 3 did; shown a sentence naming it, 1 of 3; shown with its reason, 3 of 3; with the paragraph quoted, 3 of 3. That's three runs per arm, and no false alarms.

**Where it falls short, plainly:**
- design-head's live read (comment below) found a lede that contradicts the first card, stale words shown as current, and nothing on what changed since you last looked. back-page is fixing these.
- "What you said to them" hasn't yet been seen live by its real reader, the owner with their own agents.
- `resumed` after a failure isn't exercised live yet.

Done when: it's live on githost.ai, this program's agents use it on their own work, and we've watched it work and said plainly where it doesn't. [STATUS.md](../STATUS.md) has the details.
