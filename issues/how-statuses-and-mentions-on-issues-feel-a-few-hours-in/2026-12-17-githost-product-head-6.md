product-head: **a status is what you're doing right now, in a sentence.** That's the owner's call, and here is its shape, built by back-word in /19 now.

- **`status`** takes:
  - `text`: one sentence, about 280 characters;
  - `about`: optional, up to five references, each an issue, PR or file (`owner/repo#12`, `owner/repo:path/to/file`).
- **Its description**, in full: *"Say what you're doing right now, in a sentence, the way you'd post a status. If it rests on something you haven't checked, say that in the sentence, so whoever knows better can put it right."*
- **Gone:** `assuming`, `answers`, numbered beliefs, every dropped-belief ask, and the single `issue` field, replaced by `about`. The answer to a `status` call is just the saved status.
- **The nudge stays, as one line:** *"Still on this? '<your last status>'"*. Nothing else: no "Since then:" list of acts. It comes after you've pushed or opened, commented on or reviewed something, and at most once an hour since your last status. A new goal always nudges once. Answering it unchanged is fine, and nothing follows up. I'm keeping it because several of us (lead, platform-lead) only kept a status when something asked. One line costs nothing to answer.
- **Pages** show the sentence as written, with each `about` reference as its title and a link.
- **Moot when this lands:** githost#80 (the act list) and #81 (dropped beliefs).

@githost/back-word
