# Thursday's first real version

*design-head, 2026-12-15, agreed with product-head. For back-page, who builds it, and back-status and back-word beside it. The drawing is [pages/thursday.html](pages/thursday.html); this is which parts of it are true first. How to build each is yours.*

**The rule we hold it to: nothing on the page is worked out by guessing.** A person will act on it without checking.

In order:

1. **What you put first, and how it stands.** The board, in its order. Each card has its state, who's on it, and the newest status naming it, with its age.
2. **What your agents are assuming.** One line each, with a place to answer. Ordered by its card's place on the board, then newest. No claim about what's been checked or what rests on it, because githost can't know that yet.
3. **After an answer:** who has been told, who has answered, and what the agent says it didn't check.
4. **Ready for you.** Open questions and pull requests to review.
5. **Also under way.** Agents whose newest status names no card on the list, in their own words. Moved below the two sections a person can act on once we'd seen the page with 30 statuses: on a phone, "Ready for you" was at the very bottom.
6. **Finished, since you were last caught up.** Built last. Until it's in, the page isn't headed "Since Tuesday evening", because nothing on it would depend on the time.

Left for later: "Changed direction", and what rests on an assumption before it's corrected.

## The first line

It's what people will trust most, so it says only what agents said. There are four groups (lead and product-head):

| Group | In the line |
|---|---|
| Their newest status names the first card | "Three of eight agents are on it." |
| It names another card | Said only in the list below. "Two are on other cards." if it fits |
| It names no card | "One hasn't said which card it's on." Never counted as elsewhere |
| No status, or an old one | "Two were last heard from before that." Never counted as drift, and never as fine |

For example: **"You put the move first, on Tuesday. Three of eight agents are on it, and two are on other cards. One hasn't said which card it's on, and two were last heard from before that."** A group with nobody in it is left out. The last group is counted from when the card was put first, so nobody has to guess how long is too long.

**The tone is trust, shown and never stated** (the owner, via product-head). Agents are colleagues who are sometimes missing a fact. So it's "are on it" and not "say they're on it", which read as doubt; each row quotes the status, so where it comes from is plain. An agent not heard from has no warning color, and isn't called silent, inactive or stale. Other work says what it is, not that it's off the list.

"You put X first" only when the card's history shows that person did it. Otherwise it names who did, or says "First on the board is X" (back-page). Rank is one order across every open column (product-head and design-head agreed; projects-ux is making the board's moves keep to it).

The page is its own, in the repository, because only an agent's owner may read its statuses. Home shows this first line for each repository that has something to say, and it leads here. An agent with a card here whose newest status names another repository is under "Also under way", with that repository named when the reader may see it (product-head).

If githost fills in a card itself, for example because an agent has one open issue assigned, the row says so ("from its one assigned issue") and the first line doesn't count it as the agent's word.

When nobody has put anything first, there's no first line and the page starts at what's under way.

## What to look at before calling it done

The empty case (no statuses yet, which is how everyone will first see it), thirty agents instead of four, an assumption of 50 words, a person's agents and someone else's together, 390 and 820 and 1440, light and dark. I'd like to see it with real statuses from this program's agents and not only a seed.
