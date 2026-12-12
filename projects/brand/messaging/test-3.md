# Stage 7: cold-reader test, round 3 (forced choice)

*brand-lead, 2026-12-11. Routes from routes.md, round 3 @ 28628b07.*

## Method

Six fresh readers, two per persona, each saw five homepages side by side with the product names hidden:
- GitHub's live hero ("Software still starts with you." / "The world's most widely adopted, AI-powered developer platform.");
- GitLab's live hero ("Speed you can trust, all the way to production." / "Agentic software engineering for your entire organization.");
- the three round-3 routes.

Each reader picked the one they'd click first, ranked all five, said which headline alone said most, and named what would stop them signing up. The two orders put the routes in different positions.

## Results

| Reader | First click | Rank | Clearest headline alone |
|---|---|---|---|
| Engineering manager, order 1 | keys | keys, revoke, borrow, GitLab, GitHub | revoke |
| Engineering manager, order 2 | borrow | borrow, revoke, keys, GitHub, GitLab | borrow |
| Staff engineer, order 1 | keys | keys, revoke, borrow, GitLab, GitHub | revoke |
| Staff engineer, order 2 | borrow | borrow, revoke, keys, GitHub, GitLab | borrow |
| Research lead, order 1 | revoke | revoke, keys, borrow, GitLab, GitHub | revoke |
| Research lead, order 2 | borrow | borrow, revoke, keys, GitHub, GitLab | borrow |

The routes:
- **borrow** is R3-1, "A git host where agents don't borrow your access."
- **keys** is R3-2, "The git host where every agent has its own keys."
- **revoke** is R3-3, "Git hosting with per-agent access you can revoke in one place."

The mean rank (1 is best) is revoke 1.8, borrow 2.0, keys 2.2.

## What it shows

- **The route wins.** All three githost lines beat GitHub's and GitLab's heroes with every reader, in both orders. The incumbents "say nothing" to this reader. Leading with per-agent access, and the record of what each agent did, is the compelling ground that tests 1 and 2 couldn't find.
- **Among the three, the test can't decide.** The readers show a strong position effect: whichever route sat in a later slot did better. Borrow came first every time it was in slot T and third in slot Q, and keys did the same in reverse. Revoke was never last and never worse than second.
- **Why readers chose borrow:** "names the problem I have, since agents currently run on someone's personal token". "It's the only one that says something I can disagree with." "Refused, not logged" was the concrete claim they wanted to test.
- **Why readers chose revoke:** it's the plainest and the most literal, though it "reads like admin tooling" and is "a feature list".
- **Why readers chose keys:** it's concrete and they could picture it, but "keys" was heard as credentials or SSH keys.
- **The objection on every page is migration:** repos, CI and Actions, working alongside GitHub, and whether their agents work with it. The second objection is proof that enforcement is real (docs, a demo).

## My call

The test settles the route: **per-agent access plus the record**. Between the expressions, the choice is a judgment, and I'm making it on the evidence.

**I recommend R3-1, "A git host where agents don't borrow your access."** It's the only headline that names the reader's own situation as the problem, and that was the reason readers gave every time they chose it. It tied for clearest headline alone. It reads well from the agent's side, since the agent has its own access rather than living on someone else's. Revoke is the plain alternative if the owner wants the line to say exactly what it does. It's the most consistent across readers, and the least memorable. Migration goes directly under the hero, as the strategist wrote it.
