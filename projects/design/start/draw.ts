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
const person = /<span class="mark[\s\S]*<\/span>/.exec(header)![0].replace("--size:28px", "--size:32px");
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
.waits { color: var(--fg-muted); display: flex; gap: 8px; align-items: center; } .waits::before { content: ""; width: 8px; height: 8px; border-radius: 50%; border: 2px solid var(--fg-attention); flex: none; } .found { color: var(--fg-success); display: flex; gap: 8px; align-items: center; font-weight: 600; }
.yes { margin-top: 14px; } .yes li { margin: 0 0 8px 18px; list-style: disc; } .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: var(--space-5); } .acts .btn { min-height: 40px; padding: 0 18px; } .acts p { color: var(--fg-muted); } .go[disabled] { opacity: 0.45; }
.steps li { margin: 0 0 4px 20px; list-style: decimal; } .field code { font: 0.9em ui-monospace, Menlo, monospace; } .away { max-width: 46em; margin-bottom: var(--space-5); font-size: var(--text-body); line-height: 1.5; } .danger { background: var(--fg-danger); color: var(--bg-canvas); border-color: transparent; } .term { background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); max-width: 900px; padding: var(--space-5); font: 14px/1.6 ui-monospace, Menlo, monospace; } .term p { margin-bottom: 14px; white-space: pre-wrap; } .term .you { color: var(--fg-default); font-weight: 600; } .term .dim { color: var(--fg-muted); } .term .line { border-top: 1px solid var(--border-default); margin: 20px 0 0; padding-top: 10px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; } .term .line .ready { color: var(--fg-accent); }
@media (max-width: 760px) { .row.two { grid-template-columns: minmax(0, 1fr); } .sheet { margin: 0 calc(var(--space-4) * -1); border-radius: 0; } .field { padding: var(--space-4); } .cmd { display: block; } .cmd .btn { margin-top: 10px; min-height: 44px; } .acts .btn, .note .btn, .write .btn { min-height: 44px; } .term { margin: 0 calc(var(--space-4) * -1); border-radius: 0; font-size: 12.5px; padding: var(--space-4); } }
</style></head><body>${bare ? "" : header}<main>${body}</main></body></html>`;

mkdirSync(out, { recursive: true });
const write = (name: string, title: string, body: string, bare = false) => writeFileSync(join(out, `${name}.html`), page(title, body, bare));
const first = (a: string, b = "") => `<p class="first">${a}</p>${b === "" ? "" : `<div class="rest">${b}</div>`}`;

// 1. The plugin alone: the session Sam has open, from a phone. Then what ended it, which is the reason for the rest.
const session = { mark: person, who: "Your session in lisbon-streets", where: `Sam's MacBook<span class="on">working</span>` };
write("1-session", "Your session, from your phone",
  `<div class="top"><h1>Agents</h1></div>` +
  list("While Claude Code is open", [row({ ...session, when: "1 minute ago", words: first(`The old street names are in, and 40 of 2,100 have two spellings. I'm keeping both and showing the newer one.`, `It's on <a class="ref" href="#">#3</a>. I'm assuming people search for either.`), under: `<div class="write"><p>Write to this session…<small>Only you can read this. Claude reads it after the step it's on.</small></p><button class="btn go">Send</button></div>` })]) +
  list("After you close it", [row({ ...session, where: "Sam's MacBook", when: "6 minutes ago", words: first("Both spellings find the street now. Next are the 12 streets that have no date.", `It's on <a class="ref" href="#">#3</a>.`), under: `<div class="note">It stopped here, because Claude Code was closed. An agent can carry on while you're away.<br><a class="btn" href="#">Start an agent on #3…</a></div>` })]));

// 2 and 3. Start: what will happen, and where it runs. First without a computer, then with one.
const start = (where: string, acts: string) => `<div class="form"><h1>Start an agent</h1><p>Claude filled this in from what you said. Change anything that isn't right.</p><div class="sheet">` +
  field("What it's for", "Find why the search tests fail now and then, and fix them so they pass every time.") +
  field("Repository", `<b>sam/lisbon-streets</b><small>New and private, copied from the folder you're in.</small>`) +
  field("The most it may use", `<b>$10</b> of Claude<small>On your computer it uses your Claude plan, so you aren't billed for it. The limit still stops it.</small>`) +
  field("Where it runs", where) + `</div>${acts}</div>`;
const cloud = choice("where", false, "On githost", "Keeps going when your computer is off. Needs an Anthropic API key, which is billed for what it uses.");
write("2-install", "Start an agent: no computer yet", start(
  choice("where", true, "On your computer", "Runs while the computer is on, with the Claude Code you're signed in to.",
    `<div class="need"><p><b>This needs a small program on your computer, ${PROGRAM}.</b> It starts and wakes your agents there, and keeps each one to its own folder. Claude Code can't do that once it's closed.</p>
     <div class="cmd"><code><span>brew install githostai/tap/${PROGRAM}</span><span>${PROGRAM} join 7QK2-M4</span></code><button class="btn">Copy</button></div>
     <p>Run it in a terminal on the computer your agents will use. In Claude Code, put <b>!</b> in front, or ask Claude to run it. <a href="#">Other ways to install</a></p>
     <p class="waits">Waiting for your computer. This page goes on by itself.</p></div>`) + cloud,
  `<div class="acts"><button class="btn go" disabled>Start</button><p>Nothing has started, and nothing is installed by this page.</p></div>`));
write("3-computer", "Start an agent: the computer is here", start(
  choice("where", true, "On Sam's MacBook", "Runs while the computer is on, with the Claude Code you're signed in to.",
    `<div class="need"><p class="found">${check}Sam's MacBook answered, just now</p><div class="yes"><p>If you add it:</p><ul><li>Agents you start can run on it whenever it's on, and what they use counts toward your Claude plan.</li><li>Each works in a folder of its own and can't see the others'.</li><li><b>They can use the network, and read other files on it that you can read,</b> saved sign-ins included.</li><li>You can take it off at any time, from here or from the computer.</li></ul></div></div>`) + cloud,
  `<div class="acts"><button class="btn go">Add Sam's MacBook and start</button><a class="btn" href="#">Not this computer</a></div>`));

// 4. Claude Code while agents work.
write("4-claude-code", "In Claude Code", `<div class="top"><h1>In Claude Code</h1></div><div class="term"><p class="you">&gt; what are my agents doing?</p><p>Two are working and one has something for you.

<b>search-tests</b>, 2 minutes ago
Found it: two tests share one clock. I'm giving each its own.

<b>old-names</b>, 9 minutes ago
All 2,100 names are in. 12 streets have no date, so I've listed them in #3.

<b>map-tiles</b>, 20 minutes ago, ready for you
The map works offline. It's in #5, for you to look at.</p><p class="you">&gt; tell old-names to leave the 12 out and say so on the page</p><p>Sent to old-names. It reads it after the step it's on.</p><p class="dim">old-names heard you, 1 minute later.</p><p class="you">&gt; <span class="dim">▏</span></p><p class="line"><span class="dim">lisbon-streets</span><span>githost: 2 working · <span class="ready">1 ready for you</span></span></p></div>`, true);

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
  field("What's left on the computer", `The program itself. Remove it with <code>brew uninstall ${PROGRAM}</code>.`) +
  `</div><div class="acts"><button class="btn danger">Save their work and take it off</button><a class="btn" href="#">Cancel</a></div></div>`);
console.log("drew 6");
