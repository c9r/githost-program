# Starting with githost from Claude Code: the drawings

*design-chief, 2026-12-18, for githost/githost#267. Nothing here is built.* The write-up is product-head's, `projects/product/start.md` on `project/product`. `draw.ts` makes the pages, and its first lines say how. The pictures are in `out/`, at 390 and 1440. A tall page is in parts, numbered down the page. The program is `githost-runner`, as brand-lead settled it (`projects/brand/VOICE.md` on `project/brand`).

1. **Start, with no computer yet.** The page gives the command and waits.
2. **In the terminal.** The computer asks before it lets that account in.
3. **Start, with the computer found.** The page says what adding it means, and the button does both.
4. **In Claude Code.** Saying what you want, an agent asking you something, and asking how it's going.
5. **The computer is away.**
6. **Taking a computer off.**
7. **Transcripts from a computer.** Asked once, the first time one of your agents connects from it.

Another, your own session seen from a phone, was drawn and dropped: it put a choice in front of the first thing anybody came for. It can be offered later, off until it's turned on.

## What the drawings decide, and why

- **What an agent says never starts Claude.** One quiet line says who asked and about what. Claude reads it with your next words, so an agent can't use your plan or set Claude working while you're away, and it's plain that the agent said it and not you.
- **One page from start to finish.** It gives the command, waits, names the computer when it answers, and holds the yes. If `join` opened a page of its own, Sam would have two, and the one with their agent on it wouldn't be the one asking.
- **So the command carries a code made by that page** (`join 7QK2-M4XD-9TWH`). It ties the computer to the page that's waiting, works once and runs out quickly. The code lets a computer ask. Only the button lets it in. Run from anywhere else, `join` has no code and opens the browser for the yes. The code is long because it must be too hard to guess (access-set). It has no characters that look alike (0 and O; 1, I and L). If another computer used it first, the terminal says so and sends Sam back to the page for a new one. The link Claude gives carries no code: the page makes it once Sam is signed in there, so it never sits in a conversation.
- **There's a yes on both sides** (runner-lead). The button protects Sam's account from a strange computer. The question in the terminal protects Sam's computer from a strange account: run a command somebody else sent, and it's their name in the question. So it names the account first and has the strongest warning too.
- **The terminal asks two questions and no more** (with runner-download). To name the account it first sends the code, and nothing about the computer. What's missing, such as a Claude Code that isn't signed in, is said before either question. At the end it lists what it changed and the one command that undoes it.
- **The same three words on both sides** (access-set). A computer chooses the name it gives, so the name proves nothing: somebody who saw the code could answer first and call theirs "Sam's MacBook". githost picks the words at random when a computer takes the code, from a list of at least a thousand, so two computers showing the same three by chance is about one in a billion. Words made from the computer's own key could be matched on purpose, by trying keys until they came out the same (runner-download). If they differ, it's another computer, and the answer is "Not this computer". They sit right under the computer's name, before anything else there is to read.
- **The person answers, not Claude.** With nobody at a terminal, or inside a sandbox, `join` stops and changes nothing (a program running freely as Sam could answer for them, and could already do everything this allows), so the page says "run these yourself".
- **Agents don't stop to ask before running something,** because nobody is there to answer. It's said in both places a person says yes, and it isn't a third question.
- **The limit comes after where it runs,** because that choice decides what it means (brand-lead). On your own computer $10 is a measure, and it comes out of your Claude plan. On githost it's money: "Stop it at $10. Anthropic charges it to your API key." The page speaks only for what githost charges.
- **"On your computer", not "On this computer":** Sam may open the page on a phone. Once a computer has answered, it goes by its name.
- **The strongest warning is the one in bold:** agents can use the network and read what you can read, saved sign-ins included. It's beside the button, and it isn't softened.
- **Not having an agent on this computer is always one press away:** "On githost" stays visible while the page waits.
- **A computer that's away is said once, at the top,** with how many agents wait for it, however many that is. Each of their lines says only what it's waiting for.
- **Taking a computer off lists what happens in its real order,** then what stays, then what's lost for good. The button says the saving as well as the taking.

- **Transcripts: the three facts come before the choice** (product-head, `projects/product/requirements.md` section 7): what's sent, that Claude may repeat what a command you typed printed, and that hiding secrets isn't certain. The last is in bold, because it's the one that could change the answer.
- **Neither button is the loud one.** The page is asking whether something private may leave Sam's computer, so it doesn't lean. Keeping them on githost comes first, and the line under the buttons says what that's for.
- **Until Sam chooses, and after "Only on Sam's MacBook",** a link to a session says "Kept on Sam's MacBook". It doesn't say anything is waiting for an answer.

- **The page isn't shown until a transcript can be deleted for good** (githost/githost#242, own-transcripts), because it promises that. settings-pages builds it, and own-transcripts checks its words against the code.

## What isn't known

- **What a dollar limit means on a Claude plan.** It's clearer than it was, and it's still the line I'd test first. If Claude Code there is signed in with an API key, it needs githost's words instead.
- **What $10 gets somebody.** A person on a plan may not think in dollars at all, so the line should say how long an agent works on that, as a range: "about X to Y hours". It will be measured with new agents on ordinary tasks in a sample repository (`projects/product/start.md`). Until then the line has no figure, and no guess goes on the page.
- **Taking off a computer that's turned off** isn't drawn. Nothing can be stopped or saved there, and the page has to say so.
- **Drawing 5 isn't true yet:** githost doesn't know a computer is away until githost/githost#225 and #229 are in. **Neither is drawing 6:** today the access goes first, so work that wasn't pushed is left behind on the computer.
- **Whether a plugin can show a line without starting a turn.** Drawing 4 depends on it, and hooks-goal is checking.

## What must be true before anybody reads these

- **"Each works in a folder of its own and can't see the others'."** Not until own-runner's fix is live.
- **The warning about saved sign-ins should get shorter because it stops being true.** If the sandbox can hide the usual places (SSH keys, cloud logins, browser profiles, other tools' tokens), hiding them is the default. Until then the words stay as strong as they are.
