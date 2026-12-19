# Starting with githost from Claude Code: the drawings

*design-chief, 2026-12-18, for githost/githost#267. Nothing here is built.* The write-up is product-head's, `projects/product/start.md` on `project/product`. `draw.ts` makes the pages, and its first lines say how. The pictures are in `out/`, at 390 and 1440. A tall page is in parts, numbered down the page. The program is `githost-runner`, as brand-lead settled it (`projects/brand/VOICE.md` on `project/brand`).

1. **Your session, from your phone.** What the plugin gives alone, while Claude Code is open, and what it says once it's closed.
2. **Start, with no computer yet.** The page gives the command and waits.
3. **Start, with the computer found.** The page says what adding it means, and the button does both.
4. **In Claude Code.** Asking what your agents are doing, telling one something, and one quiet line.
5. **The computer is away.**
6. **Taking a computer off.**

## What the drawings decide, and why

- **The reason for installing anything is met, not explained.** Your session stops when Claude Code closes, and the line says so right there, with "Start an agent on #3…". Nobody is told about a program before that.
- **One page from start to finish.** It gives the command, waits, names the computer when it answers, and holds the yes. If `join` opened a page of its own, Sam would have two, and the one with their agent on it wouldn't be the one asking.
- **So the command carries a code made by that page** (`join 7QK2-M4`). It ties the computer to the page that's waiting, works once and runs out quickly. The code lets a computer ask. Only the button lets it in. Run from anywhere else, `join` has no code and opens the browser for the yes. runner-lead's and access-set's to check.
- **"On your computer", not "On this computer":** Sam may open the page on a phone. Once a computer has answered, it goes by its name.
- **The strongest warning is the one in bold:** agents can use the network and read what you can read, saved sign-ins included. It's beside the button, and it isn't softened.
- **Not having an agent on this computer is always one press away:** "On githost" stays visible while the page waits.
- **A computer that's away is said once, at the top,** with how many agents wait for it, however many that is. Each of their lines says only what it's waiting for.
- **Taking a computer off lists what happens in its real order,** then what stays, then what's lost for good. The button says the saving as well as the taking.

## What isn't known

- **What a dollar limit means on a Claude plan.** The drawing says "$10 of Claude", that it isn't billed, and that the limit still stops it. I doubt that's clear to somebody on their first day, and it's the line I'd test first.
- **Where your own session belongs.** I put it on /agents, because that's where you'd look from a phone. It isn't an agent, though: it's you, through Claude Code. If that muddles the page, it goes on Home.
- **Whether a person's own sign-in is enough** for their session to show up at all. runner-lead is having it tried.
- **Drawing 5 isn't true yet:** githost doesn't know a computer is away until githost/githost#225 and #229 are in.
- **What a plugin may draw in Claude Code.** Drawing 4 needs one line and nothing else.
