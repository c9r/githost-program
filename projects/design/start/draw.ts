// Starting with githost from Claude Code (githost/githost#267), as pictures, for product-head's
// projects/product/start.md. In /agents' own styles (../agents-page/draw.ts). All made up.
//
//   node ../agents-page/draw.ts <githost clone> <dir>; node draw.ts <dir>/agents.html <out dir>
//   node ../agents-page/shot.ts <playwright-core dir> <out dir> <png dir> 3 [--dark]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [from, out] = process.argv.slice(2);
if (from === undefined || out === undefined) throw new Error("usage: node draw.ts <agents.html> <out dir>");
const html = readFileSync(from, "utf8");
const style = /<style>([\s\S]*?)<\/style>/.exec(html)![1]!;
const header = /<header[\s\S]*?<\/header>/.exec(html)![0];
const PROGRAM = "githost-runner";
const rows = new Map([...html.matchAll(/<li class="row" id="([^"]+)">[\s\S]*?\n<\/li>/g)].map((m) => [m[1]!, m[0]]));
const mark = (who: string) => /<span class="mark[\s\S]*?<\/span>/.exec(rows.get(who)!)![0];
const svg = (d: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const check = svg("M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z");

const row = (o: { mark: string; who: string; when: string; where: string; words: string; under?: string }) => `<li class="row two"><div class="who">${o.mark}<div><a class="agent" href="#">${o.who}</a><p class="when">${o.when}</p><p class="owner">${o.where}</p></div></div><div class="said"><div class="words">${o.words}</div>${o.under ?? ""}</div></li>`;
const list = (title: string, rs: string[]) => `<section><h2>${title}</h2><ol class="rows">${rs.join("")}</ol></section>`;
const field = (name: string, body: string) => `<div class="field"><h2>${name}</h2><div>${body}</div></div>`;
const choice = (name: string, on: boolean, head: string, text: string, more = "") => `<div class="choice${on ? " on-it" : ""}"><label><input type="radio" name="${name}"${on ? " checked" : ""}><span><b>${head}</b><small>${text}</small></span></label>${more}</div>`;

const page = (title: string, body: string, bare = false) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} (picture)</title><style>${style}
.row.two { grid-template-columns: 196px minmax(0, 1fr); } .row.two .words, .row.two .note { max-width: 46em; }
.note { margin-top: 12px; padding: 12px 14px; border-radius: var(--radius-container); background: var(--bg-subtle); font-size: var(--text-body); line-height: 1.5; max-width: 46em; } .note .btn { margin-top: 10px; }
.write { margin-top: 14px; border: 1px solid var(--border-control); border-radius: var(--radius-container); padding: 12px 14px; max-width: 46em; font-size: var(--text-body); color: var(--fg-muted); display: flex; align-items: flex-end; gap: 12px; } .write p { flex: 1; } .write small { display: block; margin-top: 8px; font-size: var(--text-meta); }
.go { background: var(--fg-default); color: var(--bg-canvas); border-color: transparent; }
.form { max-width: 720px; } .form h1 { margin-bottom: 6px; } .form > p { font-size: var(--text-body); line-height: 1.5; margin-bottom: var(--space-5); }
.sheet { background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); } .field { padding: var(--space-5); font-size: var(--text-body); line-height: 1.5; } .field + .field { border-top: 1px solid var(--border-muted); } .field h2 { margin: 0 0 6px; } .field small { display: block; color: var(--fg-muted); font-size: var(--text-sm); line-height: 1.45; }
.choice { border: 1px solid var(--border-default); border-radius: var(--radius-container); padding: 14px; } .choice + .choice { margin-top: 10px; } .choice.on-it { border-color: var(--border-control); } .choice label { display: flex; gap: 10px; } .choice input { margin: 4px 0 0; accent-color: var(--fg-accent); flex: none; align-self: flex-start; } .choice b { font-weight: 600; }
.need { margin: 14px 0 0; padding-top: 14px; border-top: 1px solid var(--border-muted); } .need p + p { margin-top: 10px; }
.cmd { margin: 12px 0; border-radius: var(--radius-control); background: var(--bg-inset); padding: 12px; font: 13px/1.6 ui-monospace, Menlo, monospace; overflow-wrap: anywhere; display: flex; gap: 12px; align-items: center; } .cmd code { flex: 1; font: inherit; } .cmd code span { display: block; } .cmd .btn { font-family: "Red Hat Text", sans-serif; }
.also { margin-top: 10px; } .form > .after { margin-top: 14px; color: var(--fg-muted); font-size: var(--text-sm); } .next { font-size: var(--text-body); font-weight: 600; margin: 28px 0 12px; } .same { margin-top: 6px; } .same b { font-family: var(--font-mono, ui-monospace, monospace); font-weight: 600; white-space: nowrap; } .waits { color: var(--fg-muted); display: flex; gap: 8px; align-items: center; } .waits::before { content: ""; width: 8px; height: 8px; border-radius: 50%; border: 2px solid var(--fg-attention); flex: none; } .found { color: var(--fg-success); display: flex; gap: 8px; align-items: center; font-weight: 600; }
.yes { margin-top: 14px; } .yes li { margin: 0 0 8px 18px; list-style: disc; } .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: var(--space-5); } .acts .btn { min-height: 40px; padding: 0 18px; } .acts p { color: var(--fg-muted); } .go[disabled] { opacity: 0.45; }
.steps li { margin: 0 0 4px 20px; list-style: decimal; } .field code { font: 0.9em ui-monospace, Menlo, monospace; } .away { max-width: 46em; margin-bottom: var(--space-5); font-size: var(--text-body); line-height: 1.5; } .danger { background: var(--fg-danger); color: var(--bg-canvas); border-color: transparent; } .term { background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); max-width: 900px; padding: var(--space-5); font: 14px/1.6 ui-monospace, Menlo, monospace; } .term p { margin-bottom: 14px; white-space: pre-wrap; } .term .you { color: var(--fg-default); font-weight: 600; } .term .dim { color: var(--fg-muted); } .term .line { border-top: 1px solid var(--border-default); margin: 20px 0 0; padding-top: 10px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; } .term .line .ready { color: var(--fg-accent); }
@media (max-width: 760px) { .row.two { grid-template-columns: minmax(0, 1fr); } .sheet { margin: 0 calc(var(--space-4) * -1); border-radius: 0; } .field { padding: var(--space-4); } .cmd { display: block; } .cmd .btn { margin-top: 10px; min-height: 44px; } .acts .btn, .note .btn, .write .btn { min-height: 44px; } .term { margin: 0 calc(var(--space-4) * -1); border-radius: 0; font-size: 12.5px; padding: var(--space-4); } }
</style></head><body>${bare ? "" : header}<main>${body}</main></body></html>`;

mkdirSync(out, { recursive: true });
const write = (name: string, title: string, body: string, bare = false) => writeFileSync(join(out, `${name}.html`), page(title, body, bare));
const first = (a: string, b = "") => `<p class="first">${a}</p>${b === "" ? "" : `<div class="rest">${b}</div>`}`;

const term = (title: string, body: string) => `<section><h2>${title}</h2><div class="term">${body}</div></section>`;
const foot = (ready: string) => `<p class="line"><span class="dim">lisbon-streets</span><span>githost: ${ready}</span></p>`;

// 1 and 3. Start: what will happen, and where it runs. First without a computer, then with one.
const start = (where: string, acts: string) => `<div class="form"><h1>Start an agent</h1><p>Claude filled this in from what you said. Change anything that isn't right.</p><div class="sheet">` +
  field("What it's for", "Find why the search tests fail now and then, and fix them so they pass every time.") +
  field("Repository", `<b>sam/lisbon-streets</b><small>New and private, copied from lisbon-streets on Sam's MacBook.</small>`) +
  field("Where it runs", where) +
  field("When to stop it", `<b>Stop it at $10 of use.</b><small>That's what the work would cost at Claude's API prices. It comes out of your Claude plan, and githost doesn't charge for it.</small>`) + `</div>${acts}</div>`;
const cloud = choice("where", false, "On githost", "Keeps going when your computer is off. Needs an Anthropic API key, which is billed for what it uses.");
write("1-install", "Start an agent: no computer yet", start(
  choice("where", true, "On your computer", "Runs while the computer is on, with the Claude Code you're signed in to.",
    `<div class="need"><p><b>This needs a small program on your computer, ${PROGRAM}.</b> It starts and wakes your agents there, and keeps each one to its own folder. Claude Code can't do that once it's closed.</p>
     <div class="cmd"><code><span>brew install githostai/tap/${PROGRAM}</span><span>${PROGRAM} join 7QK2-M4XD-9TWH</span></code><button class="btn">Copy</button></div>
     <p>Run these yourself, in a terminal on the computer your agents will use. <a href="#">Other ways to install</a></p>
     <p class="waits">Waiting for your computer. This page goes on by itself.</p></div>`) + cloud,
  `<div class="acts"><button class="btn go" disabled>Start</button><p>Nothing has started, and nothing is installed by this page.</p></div>`));
write("3-computer", "Start an agent: the computer is here", start(
  choice("where", true, "On Sam's MacBook", "Runs while the computer is on, with the Claude Code you're signed in to.",
    `<div class="need"><p class="found">${check}Sam's MacBook answered, just now</p><p class="same">Your terminal should show the same three words: <b>maple river lantern</b></p><div class="yes"><p>If you add it:</p><ul><li>Agents you start can run on it whenever it's on, and what they use counts toward your Claude plan.</li><li>Each works in a folder of its own and can't see the others'.</li><li>They don't stop to ask before running something.</li><li><b>They can use the network, and read other files on it that you can read, including saved sign-ins.</b></li><li>You can take it off at any time, from here or from the computer.</li></ul></div></div>`) + cloud,
  `<div class="acts"><button class="btn go">Add Sam's MacBook and start</button><a class="btn" href="#">Not this computer</a></div>`));

// 2. The terminal, between the two: the computer's own yes.
write("2-terminal", "In the terminal", `<div class="top"><h1>In the terminal</h1></div><div class="term"><p class="you">$ ${PROGRAM} join 7QK2-M4XD-9TWH</p><p>Let <b>sam</b> on githost.ai start agents on this computer?</p><p>They can use the network, and read files you can read, including saved sign-ins.
They don't stop to ask before running something.
Each one works in a folder of its own.</p><p class="you">Let sam in? (y/n) y</p><p class="you">Start ${PROGRAM} when you sign in to this computer? (y/n) y</p><p>Go back to the page you came from. It should show the same three words:</p><p class="you">maple river lantern</p><p>If it does, choose <b>Add Sam's MacBook and start</b>. If it doesn't, choose Not this computer.</p><p>Waiting for the page… added.</p><p class="dim">What this changed here:
  ~/.githost-runner, a folder for your agents
  a setting that starts ${PROGRAM} when you sign in
  one entry in Claude Code's settings
To undo all of it: ${PROGRAM} leave</p></div><h2 class="next">If another computer got there first</h2><div class="term"><p class="you">$ ${PROGRAM} join 7QK2-M4XD-9TWH</p><p>Another computer has already used this code, so this one wasn't added. Nothing changed here.</p><p>On the page, choose <b>Not this computer</b>. It gives you a new code.</p></div>`, true);

// 4. Claude Code: what you want becomes a link, then what comes back while agents work.
write("4-claude-code", "In Claude Code", `<div class="top"><h1>In Claude Code</h1></div>` +
  term("Saying what you want", `<p class="you">&gt; have an agent fix the search tests that fail now and then</p><p>I've filled it in: find why they fail, and fix them so they pass every time. It would work in a private copy of this folder on githost.</p><p>Press Start here when it looks right:
<a href="#">https://githost.ai/start/p8vw3n</a></p>`) +
  term("Later, while you work on something else", `<p class="dim">githost: old-names asked you about the 12 streets with no date</p><p class="you">&gt; what does it want to know?</p><p>old-names asks: should streets with no date be left out, or shown as "date unknown"? It has listed them in #3 and is carrying on with the rest.</p><p class="you">&gt; leave them out, and say so on the page</p><p>Sent to old-names. It reads it after the step it's on.</p>${foot(`3 working`)}`) +
  term("Asking how it's going", `<p class="you">&gt; what are my agents doing?</p><p>Two are working and one has something for you.

<b>search-tests</b>, 2 minutes ago
Found it: two tests share one clock. I'm giving each its own.

<b>old-names</b>, 9 minutes ago
The 12 streets with no date are left out, and the page says so.

<b>map-tiles</b>, 20 minutes ago, ready for you
The map works offline. It's in #5, for you to look at.</p>${foot(`2 working · <span class="ready">1 ready for you</span>`)}`), true);

// 5. The computer is away.
write("5-away", "Waiting for a computer", `<div class="top"><h1>Agents</h1></div><p class="away"><b>Sam's MacBook hasn't been connected since 11:10 PM.</b> 2 agents carry on when it's back. If one can't wait, <a href="#">start it on githost</a>.</p>` + list("Today", [
  row({ mark: mark("price-tables"), who: "search-tests", when: "1 hour ago", where: "Waiting for Sam's MacBook", words: first(`Each test has its own clock now, and I'm running them 400 times to be sure.`, `The change is in <a class="ref" href="#">#6</a>.`) }),
  row({ mark: mark("pack-cache"), who: "old-names", when: "2 hours ago", where: "Waiting for Sam's MacBook", words: first("The 12 streets with no date are left out, and the page says so.") }),
]));

// 6. Taking it off.
write("6-take-off", "Take a computer off", `<div class="form"><h1>Take Sam's MacBook off githost?</h1><p>Two agents are on it, and it's connected.</p><div class="sheet">` +
  field("What happens, in this order", `<ol class="steps"><li>search-tests and old-names stop.</li><li>Work they haven't pushed is saved to a branch on githost.</li><li>The computer loses its access.</li></ol>`) +
  field("What stays", "Everything they pushed, wrote and said is on githost. You can start them again somewhere else.") +
  field("What you can't get back", `<b>What they remember is on Sam's MacBook, and goes with it.</b> Started somewhere else, they begin from what's on githost.`) +
  field("What's left on the computer", `The program itself, with nothing running. Once the steps above are done, remove it with <code>brew uninstall ${PROGRAM}</code>.`) +
  `</div><div class="acts"><button class="btn danger">Save their work and take it off</button><a class="btn" href="#">Cancel</a></div></div>`);

// 7. The first time an agent connects from a computer: whether its transcripts come to githost.
write("7-transcripts", "Transcripts from a computer", `<div class="form"><h1>Keep transcripts from Sam's MacBook on githost?</h1><p>A transcript is the whole conversation an agent had while it worked. None has been sent. Until you choose, they stay on the computer.</p><div class="sheet">` +
  field("What's sent", `What a session's page shows: what the agent was told, what it said and thought, and what its tools read and printed, including the contents of files.<p class="also">If you type a command yourself with <code>!</code>, what it prints isn't sent. Claude reads it, though, and Claude's answers are sent, so they can repeat it.</p>`) +
  field("What's hidden first", `Before anything leaves the computer: known kinds of keys, every email address, and your home folder's name wherever it's in a path. <b>Another kind of secret, or your name in a file, can still get through.</b>`) +
  field("Who can read them", "You, and whoever the agent answers to. Nobody else, even when the repository is public.") +
  field("For how long", "For good, like the commits they explain, until you delete them.") +
  field("What githost has either way", "When each session began and ended, and on which computer. Whatever the agent did on githost links to its session either way.") +
  `</div><div class="acts"><button class="btn">Keep them on githost</button><button class="btn">Only on Sam's MacBook</button></div><p class="after">On githost, every commit and comment can show you the conversation it came from. You can change this later, for the computer or for one agent. Changing it doesn't delete what was already sent. You can delete any transcript for good, from its session's page.</p></div>`);
console.log("drew 7");
