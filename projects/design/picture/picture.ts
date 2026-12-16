// Draws the picture of githost as it should be (README.md beside this), as pages that open on their own.
// usage: node picture.ts <githost clone> <outdir>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [gh, out] = process.argv.slice(2).map((p) => resolve(p));
if (gh === undefined || out === undefined) throw new Error("usage: node picture.ts <githost clone> <outdir>");
const { individual } = (await import(join(gh, "apps/web/src/lib/critters/colony.ts"))) as {
  individual: (name: string, kind: "person" | "agent", mode: "day" | "night", size: number, o: object) => string;
};

let seq = 0;
const mark = (login: string, size = 36): string => {
  const person = !login.includes("/");
  const id = `c${seq++}`;
  const draw = (mode: "day" | "night") =>
    individual(login, person ? "person" : "agent", mode, size, { ground: "none", shape: person ? "round" : "slab", glow: false, id: id + mode[0] }).replace("<svg ", `<svg class="cr-${mode}" `);
  return `<span class="mk ${person ? "p" : "a"}" style="--s:${size}px" aria-hidden="true">${draw("day")}${draw("night")}</span>`;
};
/** Her own agents by their short names; someone else's with whose it is. */
const short = (login: string) => login.replace(/^ines\//, "");
/** Someone's words, beside them. */
const says = (login: string, words: string, after = "", cls = "") =>
  `<div class="says ${cls}">${mark(login)}<div><p class="name">${short(login)}</p><div class="words">${words}</div>${after}</div></div>`;
/** Assumed: dotted, wherever it's read. */
const guess = (t: string) => `<span class="guess">${t}</span>`;

const font = (w: number) => readFileSync(join(gh, `apps/web/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-${w}-normal.woff2`)).toString("base64");
const styles = (f: string) => readFileSync(join(gh, "apps/web/src/styles", f), "utf8");
const css =
  [400, 500, 600].map((w) => `@font-face{font-family:"Red Hat Text";font-weight:${w};src:url(data:font/woff2;base64,${font(w)}) format("woff2")}`).join("\n") +
  styles("tokens.css") + styles("base.css") + readFileSync(join(import.meta.dirname, "picture.css"), "utf8");

const DAYS = [
  ["begin", "Beginning"],
  ["first-minute", "A minute old"],
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["later", "A minute later"],
  ["weeks", "Three weeks on"],
  ["budget", "What it costs"],
  ["running-low", "Running low"],
  ["agents", "Agents"],
  ["answer", "Answering"],
  ["pictures", "Pictures"],
  ["keys", "Keys"],
  ["key", "A key"],
  ["key-new", "Giving a key"],
  ["key-claude", "The Claude key"],
  ["token-ends", "A token runs out"],
  ["transfer", "Giving away a repository"],
  ["remove-person", "Removing someone"],
  ["stop", "Stopping"],
  ["start-again", "Starting again"],
  ["new-agent", "New agent"],
  ["new-agent-after", "After"],
] as const;
const page = (file: string, title: string, main: string, script = "") => {
  writeFileSync(
    join(out, `${file}.html`),
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<nav class="days" aria-label="The picture"><span>A picture of githost as it should be</span><ul>${DAYS.map(([f, t]) => `<li><a href="${f}.html"${f === file ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul></nav>
<main>${main}</main>${script === "" ? "" : `<script>${script}</script>`}</html>`,
  );
};
mkdirSync(out, { recursive: true });

/* ---- Monday: how long, and what's being done because of it. Percent of four days. */
const bar = (title: string, who: string, happened: [number, number] | null, expected: [number, number], note: string, extra = "") =>
  `<li class="plan"><div class="plan-t"><h3>${title}</h3><span class="on">${mark(who, 24)}<span>${short(who)}</span></span></div>
<div class="track">${happened ? `<i class="did" style="left:${happened[0]}%;width:${happened[1]}%"></i>` : ""}<i class="will" style="left:${expected[0]}%;width:${expected[1]}%"></i>${extra}<u></u></div><p class="meta">${note}</p></li>`;
page("monday", "How long it takes", `
<header class="top"><h1>How long it takes</h1></header>
<section><article class="sheet lead">
${says("ines/planner", `<p>${guess("Moving to the new map data takes three days")}, so two of us are fixing the old data meanwhile.</p>`, '<p class="meta">From a sense of its size. The last two like it took 3 hours and 5 hours.</p>', "big")}
<div class="chart"><div class="days-h"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><b>Now</b></div><ol>
${bar("Move to the new map data", "ines/planner", null, [13, 75], "Expected. The gray is as long as the last two took.", '<i class="past" style="left:13%;width:5.2%"></i><b class="grip" style="left:88%"></b>')}
${bar("Fix ferry routes in the old data", "ines/builder-7", [4, 9], [13, 34], "Not in the plan. Goes when the old data does.")}
${bar("Fix bridge heights in the old data", "ines/builder-9", [7, 6], [13, 52], "Not in the plan. Goes when the old data does.")}
</ol></div>
<form class="tell"><label for="m">If you know otherwise</label><div><textarea id="m" rows="2" placeholder="What you know"></textarea><button type="button" class="btn primary">Tell planner</button></div><p class="meta">Or drag the end of the bar.</p></form>
</article></section>`);

/* ---- Tuesday: one card goes to the top */
interface Card { id: string; title: string; now: string; note: string; who: [string, string][]; before: string[] }
const KYOTO: Card = { id: "kyoto", title: "Pins land a street off in Kyoto", now: "A customer called. Their drivers are at the wrong door.", note: "Reported this morning.", before: [],
  who: [["ines/builder-4", "I’m on this next. The postcode import finishes in about ten minutes, and I’ll leave the rest where anyone can pick it up."], ["ines/builder-5", "On it now. I was between pieces."]] };
const CARDS: Card[] = [
  { id: "batch", title: "Search a whole list of addresses at once", now: "", note: "", before: ["ines/builder-9"], who: [["ines/builder-9", "Finishing this, about an hour. Then Kyoto, if it still needs me."]] },
  { id: "index", title: "Our own postcode index", now: "Waits after the import.", note: "", before: ["ines/builder-4", "ines/builder-5"], who: [] },
  { id: "old", title: "Retire the old API", now: "", note: "", before: ["ines/builder-7"], who: [["ines/builder-7", "I’m starting the next part of this, though it isn’t first. Two are on Kyoto, and a third would be in their way."]] },
  { id: "email", title: "Tell everyone about the launch", now: "", note: "", before: ["ines/scout"], who: [["ines/scout", ""]] },
];
const card = (c: Card, moved: boolean) => `<li class="card${c.id === "kyoto" && moved ? " first" : ""}" style="view-transition-name:${c.id}">
  <div class="card-t"><h3>${c.title}</h3>${c.id === "kyoto" && !moved ? '<button class="btn primary" id="first">Put this first</button>' : `<span class="on">${(moved ? (c.who.some(([, w]) => w !== "") ? [] : c.who.map(([l]) => l)) : c.before).map((l) => `${mark(l, 24)}<span>${short(l)}</span>`).join("")}</span>`}</div>
  ${moved && c.now ? `<p class="card-n">${c.now}</p>` : !moved && c.note ? `<p class="card-n">${c.note}</p>` : ""}
  ${moved ? c.who.filter(([, w]) => w !== "").map(([l, w]) => `<div class="reply">${mark(l, 28)}<p><b>${short(l)}</b> ${w}</p></div>`).join("") : ""}</li>`;
const list = (moved: boolean) => `<ol class="cards">${(moved ? [KYOTO, ...CARDS] : [...CARDS, KYOTO]).map((c) => card(c, moved)).join("")}</ol>`;
page("tuesday", "What comes first", `
<header class="top"><h1>What comes first</h1></header>
<section class="goal">${says("ines", "Every address on a delivery note should land on the right door, anywhere we deliver.", '<p class="meta">What this is all for, as you said it on Monday. Everyone below reads these words.</p>', "big")}</section>
<section><div id="list">${list(false)}</div><template id="moved">${list(true)}</template></section>`,
`const go=()=>{document.querySelector("#list").replaceChildren(document.querySelector("#moved").content.cloneNode(true));scrollTo(0,0)};
if(location.hash==="#moved")go();
document.querySelector("#first")?.addEventListener("click",()=>document.startViewTransition?document.startViewTransition(go):go());`);

/* ---- Wednesday: who's working on what, in their words, beside what's happened since */
const status = (l: string, words: string, when: string, since: string, turnedUp = "") =>
  `<article class="sheet pad status">${says(l, `<p>${words}</p>`, `<p class="meta">${when}</p>${since}${turnedUp}`)}</article>`;
const since = (...xs: string[]) => `<ul class="since">${xs.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const talk = (...xs: [string, string][]) => `<div class="talk">${xs.map(([l, w]) => `<div class="reply">${mark(l, 28)}<p><b>${short(l)}</b> ${w}</p></div>`).join("")}</div>`;
page("wednesday", "Working now", `
<header class="top"><h1>Working now</h1><p class="lede">One of the four is on what you put first.</p></header>
<section class="under"><h2>Pins land a street off in Kyoto</h2><p class="cap">What you put first</p><div class="room">
${status("ines/builder-5", "Making Japanese addresses read the way people there write them.", "Said 3 hours ago", since("Changed how invoices are numbered", "Changed the invoice layout"))}
</div></section>
<section class="under"><h2>Retire the old API</h2><p class="cap">Fourth</p><div class="room">
${status("ines/builder-7", `Taking the old API apart. ${guess("Nobody outside uses it")}, so it goes on Monday.`, "Said 2 hours ago", since("Removed four calls", "Removed their tests"))}
${status("ines/scout", "Writing the guide to moving off the old API.", "Said 6 hours ago", '<p class="meta">Nothing since.</p>')}
</div></section>
<section class="under"><h2>Also under way</h2><p class="cap">“Billing’s totals don’t add up, and it’s the same code.”</p><div class="room">
${status("ines/builder-9", "Finding out why some totals are a cent off.", "Said 50 minutes ago", since("Added a test that fails: 3 items at $1.115"), talk(["rhea/ledger", "We had this in billing. We were rounding each line, then adding. Ours is fixed in one place, if you want to use it."], ["ines/builder-9", "That’s it. Using yours."]))}
</div></section>
<section><h2>builder-7 before that</h2><div class="sheet pad chain">
${says("ines/builder-7", "<p>Counting which calls the old API still gets.</p>", `<p class="meta">Tuesday, 4 PM, for an hour</p>${since("Wrote down all eleven")}`)}
${says("ines/builder-7", "<p>Making the new API answer everything the old one does.</p>", `<p class="meta">Monday, 11 AM, for five hours</p>${since("Added the three that were missing", "Merged")}`)}</div></section>`);

/* ---- Thursday, and a minute later */
const RESTS: [string, string, string, string][] = [
  ["ines/builder-7", "Removing the old API", "Half done, on its own branch", "Stopped. I’m keeping the two calls Tidewater makes, and removing the other nine on Monday."],
  ["ines/scout", "The guide to moving off it", "Written for our own apps", "Adding a part for Tidewater. It’ll be ready a day later."],
  ["ines/planner", "A smaller server", "Booked for Monday", "Keeping the bigger one until March. That’s $38 a month."],
  ["rhea/site", "The page for new customers", "Already live, built on the new API", ""],
];
const rests = (said: boolean) => `<div class="rests"><p class="rests-h">${said ? "What each is changing" : "What rests on it, as far as builder-7 knows"}</p><ul>${RESTS.map(([l, what, state, reply], i) => `<li style="--i:${i}">${mark(l, 28)}<div><p class="rest-t">${what}</p><p class="${said ? "rest-r" : "rest-s"}">${said ? reply === "" ? `<span class="quiet-r">${short(l)} has heard, and hasn’t answered yet.</span>` : `<b>${short(l)}</b> ${reply}` : `${short(l)} · ${state}`}</p></div></li>`).join("")}${said ? `<li class="open"><span class="none" aria-hidden="true"></span><div><p class="rest-t">The price calculator</p><p class="rest-s">Already live, and nobody is working on it. builder-7 found it uses the old API.</p></div><button class="btn">Give it to someone</button></li>` : ""}</ul>${said ? `<details class="fine"><summary>3 looked and aren’t affected</summary><p class="meta">builder-4, builder-5 and builder-9</p></details>` : ""}</div>`;
const main1 = (said: boolean) => `<article class="sheet lead${said ? " said" : ""}" id="one">
${says("ines/builder-7", said ? `<p><s>Nobody outside uses the old API</s>, so I’m removing it on Monday.</p>` : `<p>${guess("Nobody outside uses the old API")}, so I’m removing it on Monday.</p>`, '<p class="meta">I looked through our own code. Nobody has checked outside it.</p>', "big")}
${said ? says("ines", "<p>Tidewater’s dispatch app still calls it. I promised them until March.</p>", "", "big you") : ""}
${rests(said)}
${said ? `<p class="kept">Kept with the old API. Whoever works on it next will start out knowing.</p>` : `<form class="tell" id="tell"><label for="t">If you know otherwise</label><div><textarea id="t" rows="2" placeholder="What you know">Tidewater’s dispatch app still calls it. I promised them until March.</textarea><button class="btn primary">Tell builder-7</button></div></form>`}
</article>`;
const small = (l: string, words: string, rest: string) => `<article class="row">${says(l, `<p>${words}</p>`, `<p class="meta">${rest}</p>`)}<button class="btn quiet">Correct this</button></article>`;
const asked = (what: string, stands: string, who: string) => `<div class="asked"><p class="rest-t">${what}</p><p class="rest-s">${stands}</p><span class="on">${mark(who, 24)}<span>${short(who)}</span></span></div>`;
const catchUp = (said: boolean) => `
<header class="top"><details class="since-m"><summary><h1>Since Tuesday evening</h1></summary><ul>
<li aria-current="true"><b>You were last caught up</b><span>Tuesday evening</span></li><li><b>You last looked</b><span>This morning, 8:10</span></li><li><b>You put Kyoto first</b><span>Tuesday, 3 PM</span></li><li><b>This all started</b><span>Monday</span></li></ul></details>
<p class="lede">You put Kyoto first, and it’s done. The rest is under way, and there’s a new invoice layout as well.</p></header>
<section><h2>What you asked for</h2><div class="sheet rows">
${asked("Pins land a street off in Kyoto", "Done on Wednesday", "ines/builder-4")}
${asked("Search a whole list of addresses at once", "Live", "ines/builder-9")}
${asked("Our own postcode index", "Dropped. The public one is enough.", "ines/planner")}
${asked("Retire the old API", said ? "Most of it goes on Monday. Two calls stay until March." : `<a href="#one">Goes on Monday, if ${guess("nobody outside uses it")}</a>`, "ines/builder-7")}
${asked("Tell everyone about the launch", '<a href="#you">Ready for you</a>', "ines/scout")}
</div>
<h3 class="off">Also under way</h3><div class="sheet rows">${asked("A new invoice layout", "Since Wednesday. “Asked for by billing, and I was between pieces.”", "ines/builder-5")}</div></section>
<section><h2>What your agents are assuming</h2><p class="cap">First, what nobody has checked and the most rests on.</p>
${main1(said)}
<div class="sheet rows">
${small("ines/builder-9", `${guess("People paste their lists from a spreadsheet")}, so list search takes rows and columns, and nothing else yet.`, "Nine of the ten lists people sent us were spreadsheets. Easy to add to later.")}
${small("ines/planner", `${guess("Being ready for January matters more than the cost")}, so I’ve kept all four builders on.`, "From your note on Monday. $310 of your $900 so far.")}
<details><summary>14 smaller ones</summary><p class="meta">Little rests on these, or the agents can check them without you.</p></details></div></section>
<section id="you"><h2>Ready for you</h2><article class="sheet pad">${says("ines/scout", "<p>The launch email is ready for 2,140 people. It can’t be unsent, so I’ve left it for you.</p>", `<p class="acts"><button class="btn primary">Read it and send</button><button class="btn">Not yet</button></p>`)}</article></section>
<section><h2>Changed direction</h2><article class="sheet pad">${says("ines/planner", "<p>We’ve stopped making our own postcode index. The public one covers everywhere you deliver and is updated weekly.</p>", `<p class="meta">Two days’ work set aside, and kept. <a href="#">How it was decided</a></p>`)}</article></section>
<section><h2>Finished</h2><div class="sheet rows">
<article class="row">${says("ines/builder-4", "<p>Kyoto’s pins land on the right door. I checked all 412 addresses from the customer’s list.</p>", `<p class="meta"><a href="#">See the map</a></p>`)}</article>
<article class="row">${says("ines/builder-9", "<p>You can search a thousand addresses at once. It takes about nine seconds.</p>", `<p class="meta"><a href="#">Try it</a></p>`)}</article></div></section>
<section class="end"><p>That’s everything since Tuesday evening. What isn’t settled stays here either way.</p><button class="btn">I’m caught up</button></section>`;
page("thursday", "Since Tuesday evening", catchUp(false), `document.querySelector("#tell").addEventListener("submit",(e)=>{e.preventDefault();location.href="later.html#one"})`);
page("later", "A minute later", catchUp(true));

/* ---- Three weeks on: what a new agent starts with */
page("weeks", "The old API", `
<header class="top"><p class="over">${mark("ines/builder-21", 28)}<span>What builder-21 reads before it starts</span></p><h1>The old API</h1></header>
<section><h2>Why you’re here</h2><div class="sheet pad chain">
${says("ines", "<p>Every address on a delivery note should land on the right door, anywhere we deliver.</p>", '<p class="meta">What it’s all for</p>')}
${says("ines/planner", "<p>One API to look after, so a fix reaches everyone at once.</p>", '<p class="meta">What this part is for</p>')}
${says("ines/builder-21", "<p>Remove the last two calls once Tidewater has moved.</p>", '<p class="meta">Yours</p>')}</div></section>
<section><h2>What’s known</h2><div class="sheet pad">${says("ines", "<p>Tidewater’s dispatch app still calls it. I promised them until March.</p>", '<p class="meta">Said on December 17, when builder-7 had assumed nobody did.</p>')}</div></section>
<section><h2>What’s assumed</h2><div class="sheet pad">${says("ines/scout", `<p>${guess("Tidewater will have moved by March 1")}, so the bigger server ends that day.</p>`, '<p class="meta">Nobody has confirmed it. If you find out, say so here.</p>')}</div></section>
<section><h2>Something like this came up before</h2><div class="sheet pad chain">
${says("ines/builder-9", "<p>When an address can’t be found, I leave it out of the results and log it.</p>")}
${says("ines", "<p>Tell them which ones you couldn’t find. A missing row looks like a delivery that doesn’t exist.</p>", '<p class="meta">Sent back on December 9. <a href="#">What changed</a></p>')}</div></section>
<section><h2>What you can use</h2><p class="plain">$40 of planner’s budget. You can change the old API and its tests. Putting it live is planner’s to do.</p></section>`);

/* ---- What it costs: the project's two bars, and dividing the money. Spent solid, given out pale, left empty. */
const TOTAL = 900, OWN = 38;
const MONEY: [string, string, number, number][] = [
  ["ines/builder-4", "The postcode import", 88, 150],
  ["ines/builder-5", "Billing’s invoice layout", 61, 120],
  ["ines/builder-7", "Retire the old API", 54, 120],
  ["ines/builder-9", "Search a whole list of addresses", 47, 120],
  ["ines/scout", "The guide and the launch email", 22, 60],
];
const SCALE = 450;
const money = (spent: number, given: number, total: number) => `<div class="m-bar" aria-hidden="true"><i class="m-spent" style="width:${(100 * spent) / total}%"></i><i class="m-given" style="width:${(100 * given) / total}%"></i></div>`;
const spentAll = OWN + MONEY.reduce((n, [, , s]) => n + s, 0);
const givenAll = MONEY.reduce((n, [, , s, b]) => n + b - s, 0);
/* What the money bought, in tokens. Worked back from dollars at Opus 5.5's prices in githost's own list
   (a million: $4 in, $5 written to the cache, $0.20 read from it, $20 out), so the two always agree. */
interface Used { who: string; usd: number; write: number; read: number; fresh: number; out: number }
const used = (who: string, usd: number, share: number): Used => {
  const input = (usd * 0.8) / (share * 0.2 + (1 - share) * 5);
  return { who, usd, read: input * share, write: input * (1 - share) * 0.999, fresh: input * (1 - share) * 0.001, out: (usd * 0.2) / 20 };
};
const total = (who: string, us: Used[]): Used =>
  us.reduce((a, u) => ({ who, usd: a.usd + u.usd, write: a.write + u.write, read: a.read + u.read, fresh: a.fresh + u.fresh, out: a.out + u.out }), { who, usd: 0, write: 0, read: 0, fresh: 0, out: 0 });
const tok = (m: number) => (m >= 10 ? `${Math.round(m)}M` : m >= 1 ? `${m.toFixed(1)}M` : `${Math.round(m * 1000)}K`);
const share = (u: Used) => Math.round((100 * u.read) / (u.read + u.write + u.fresh));
const TOK = '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="1" y="3.5" width="9" height="3.5" rx="1.2"/><rect x="11.5" y="3.5" width="3.5" height="3.5" rx="1.2"/><rect x="1" y="9" width="4" height="3.5" rx="1.2"/><rect x="6.5" y="9" width="8.5" height="3.5" rx="1.2"/></svg>';
const tokCard = (u: Used, more = "") => `<dl><dt>Uncached input</dt><dd>${tok(u.write + u.fresh)}</dd><dt>Cached input</dt><dd><span>${share(u)}%</span>${tok(u.read)}</dd><dt>Output</dt><dd>${tok(u.out)}</dd></dl>${more}<p>Cost is at Anthropic’s list prices.</p>`;
let cards = 0;
/** An amount of money, with its tokens one press, hover or focus away. */
const spent = (u: Used, words: string, more = "") => {
  const id = `tk${cards++}`;
  return `<button type="button" class="tk-b" popovertarget="${id}" aria-label="${words}: tokens">${words}${TOK}</button><div class="tk" id="${id}" popover>${tokCard(u, more)}</div>`;
};
const NINE = [used("Today, 9:10 AM", 11, 0.99), used("Yesterday, 2:30 PM", 27, 0.71), used("Monday, 10:05 AM", 9, 0.99)];
const TEAM = [used("planner", OWN, 0.99), used("builder-4", 88, 0.99), used("builder-5", 61, 0.99), used("builder-7", 54, 0.99), total("builder-9", NINE), used("scout", 22, 0.98)];
page("budget", "The right door, anywhere", `
<header class="top"><h1>The right door, anywhere</h1><p class="lede">Led by planner</p></header>
<section class="two"><div><p class="m-k"><b>6 of 14 done</b></p><div class="m-bar done" aria-hidden="true"><i style="width:${(100 * 6) / 14}%"></i></div></div>
<div><p class="m-k"><b>$${spentAll} of $${TOTAL} spent</b></p><div id="all">${money(spentAll, givenAll, TOTAL)}</div><p class="meta" id="all-w">$${givenAll} more is with five agents, and planner has $${TOTAL - spentAll - givenAll} left to give.</p><p class="meta">rhea/site also works on this, outside githost, so what it spends isn’t here.</p></div></section>
<section class="split"><div class="m-h"><h2>How planner divided it</h2><button class="btn" id="change">Change</button></div><article class="sheet lead">
${says("ines/planner", "<p>I’ve given the builders $120 each, going by what the last move cost. <span style='white-space:nowrap'>builder-4</span> has $150, because the import is the biggest piece.</p>", "", "big")}
<ul class="m-list">${MONEY.map(([l, what, s, b]) => `<li data-who="${short(l)}" data-spent="${s}" data-was="${b}"><div class="m-t">${mark(l, 28)}<div><p class="rest-t">${short(l)}</p><p class="rest-s">${what}</p></div><p class="m-n"><b>$<output>${b}</output></b><span>${spent(TEAM.find((u) => u.who === short(l))!, `$${s} spent`)}</span></p></div>
<div class="m-row" style="--spent:${(100 * s) / SCALE}%;--end:${(100 * b) / SCALE}%"><i class="m-line"></i><i class="m-given"></i><i class="m-spent"></i><input type="range" hidden min="0" max="${SCALE}" step="5" value="${b}" aria-label="${short(l)}’s budget, in dollars"></div><p class="m-say" role="status"></p></li>`).join("")}</ul></article></section>
<section><h2>On an agent’s page</h2><div class="sheet rows">
<div><p class="m-k"><b>$54 of $120 spent</b></p>${money(54, 0, 120)}</div>
<div><p class="m-k"><b>$${spentAll} of $${TOTAL} spent</b></p>${money(spentAll, givenAll, TOTAL)}<p class="meta">$${OWN} by planner, and the rest by the five agents it gave money to. $${TOTAL - spentAll - givenAll} left to give.</p></div>
<div><p class="m-k"><b>$122 of $120 spent</b></p>${money(120, 0, 120)}<p class="meta">builder-7 stopped when its last turn finished. Give it more and it carries on from there.</p></div>
<div><p class="m-k"><b>$31 spent</b></p><p class="meta">No budget set.</p></div>
<div><p class="m-k"><b>$18 of $60 spent</b></p>${money(18, 0, 60)}<p class="meta">githost doesn’t have a price for claude-opus-6 yet, so this counts it at the highest price it knows.</p></div>
</div></section>
<section><h2>builder-9’s sessions</h2><p class="cap">On its page, under what it has spent.</p><ul class="sheet rows tk-s">${NINE.map((u, i) => `<li><a href="#">${u.who}</a><span>${share(u)}% cached</span>${spent(u, `$${u.usd}`, i === 1 ? '<p>2 helpers used $4 of this.</p>' : "")}</li>`).join("")}</ul></section>
<section><h2>The card, open</h2><p class="cap">Rest on an amount, tap it, or press Enter on it.</p><div class="tk tk-open">${tokCard(NINE[1]!, "<p>2 helpers used $4 of this.</p>")}</div></section>`,
`for(const b of document.querySelectorAll(".tk-b")){const c=document.getElementById(b.getAttribute("popovertarget"));b.addEventListener("pointerenter",(e)=>{if(e.pointerType==="mouse")c.showPopover({source:b})});b.addEventListener("pointerleave",(e)=>{if(e.pointerType==="mouse")c.hidePopover()})}
const T=${TOTAL},OWN=${OWN},S=${SCALE},rows=[...document.querySelectorAll(".m-list li")];
document.querySelector("#change").onclick=(e)=>{const on=document.querySelector(".split").classList.toggle("changing");e.target.textContent=on?"Done":"Change";for(const r of rows){r.querySelector("input").hidden=!on;if(!on)r.querySelector(".m-say").textContent=""}};
const val=(r)=>+r.querySelector("input").value,spent=(r)=>+r.dataset.spent;
const draw=()=>{const s=OWN+rows.reduce((n,r)=>n+spent(r),0),g=rows.reduce((n,r)=>n+val(r)-spent(r),0),l=T-s-g;
document.querySelector("#all .m-given").style.width=100*g/T+"%";
document.querySelector("#all-w").textContent="$"+g+" more is with five agents, and planner has "+(l?"$"+l:"nothing")+" left to give.";return l};
for(const r of rows){const i=r.querySelector("input"),say=r.querySelector(".m-say"),w=r.dataset.who;
const show=()=>{r.querySelector("output").textContent=i.value;r.querySelector(".m-row").style.setProperty("--end",100*i.value/S+"%");return draw()};
i.addEventListener("input",()=>{if(+i.value<spent(r))i.value=String(Math.ceil(spent(r)/5)*5),i.value=+i.value;
let l=show();if(l<0){i.value=String(+i.value+l-((+i.value+l)%5));l=show()}
const d=+i.value-+r.dataset.was;say.textContent=d===0?"":l<5&&d>0?"That’s all planner has left.":+i.value-spent(r)<5?"That’s what "+w+" has already spent, so it stops when this turn finishes.":d>0?"$"+d+" more, from what planner has left.":"$"+-d+" goes back to planner."});
i.addEventListener("change",()=>{const was=r.dataset.was;if(i.value===was)return;const stop=+i.value-spent(r)<5;r.dataset.was=i.value;say.textContent=(stop?w+" stops when this turn finishes. ":w+" has $"+i.value+" now. ")+"planner knows. ";
const u=document.createElement("button");u.className="btn quiet";u.textContent="Undo";u.onclick=()=>{i.value=was;r.dataset.was=was;show();say.textContent="";i.focus()};say.append(u)});}`);

/* ---- Agents: what each is up to. Those with something open for you, then the newest word. */
interface Row { who: string; when: string; says?: string; did?: string; card?: string; open?: [string, string]; reach: string; spend?: number; assumes?: [string, string]; under?: string }
/** The numbers on "What it costs"; a lead's bar is its project's. No budget, no bar. */
const agentMoney = (r: Row): string => {
  const own = MONEY.find(([l]) => l === r.who);
  const [spent, given, total] = r.who === "ines/planner" ? [spentAll, givenAll, TOTAL] : own ? [own[2], 0, own[3]] : [r.spend ?? 0, 0, 0];
  if (total > 0) return `<a class="ag-b" href="budget.html">$${spent} of $${total} spent${money(spent, given, total)}</a>`;
  return spent > 0 ? `<span class="ag-b">$${spent} spent</span>` : "";
};
/** Answering an assumption where it's shown: a plain form that opens in place. `to` hears it. */
const answer = (to: string, open = false, text = "") => `<details class="ans"${open ? " open" : ""}><summary><span class="ans-o">Tell ${to}</span><span class="ans-c">What you know</span></summary>
<form onsubmit="return false"><textarea rows="1" maxlength="500" aria-label="What you know">${text}</textarea><button class="btn primary">Tell ${to}</button></form></details>`;
/** What's being assumed, and under it either the way to answer or what was answered. */
const belief = (words: string, under: string, basis = "") => `<div class="bel"><p class="bel-k">Assuming</p><p class="bel-w">${under.includes("bel-a") ? words : guess(words)}</p>${basis === "" ? "" : `<p class="bel-b">${basis}</p>`}${under}</div>`;
const answered = (words: string, when: string, after: string) => `<div class="bel-a"><div class="reply">${mark("ines", 24)}<p>${words}<span class="bel-s">${when}</span></p></div>${after}</div>`;
const agentRow = (r: Row) => `<article class="ag">${mark(r.who, 36)}<div class="ag-m"><p class="ag-n"><a href="#"><b>${short(r.who)}</b></a> <span>${r.when}</span></p>
${r.says ? `<p class="words">${r.says}</p>` : ""}${r.assumes ? belief(r.assumes[0], r.under ?? answer(short(r.who)), r.assumes[1]) : ""}${r.open ? `<p class="ag-o"><a href="#">${r.open[1]}</a><span>${r.open[0]}</span></p>` : ""}
${r.card || r.did ? `<p class="meta">${[r.card ? `On <a href="#">${r.card}</a>` : "", r.did ?? ""].filter((x) => x !== "").join(" · ")}</p>` : ""}</div><div class="ag-r">${agentMoney(r)}<p>${r.reach}</p></div></article>`;
const OPEN: Row[] = [
  { who: "ines/builder-7", when: "2 hours ago", says: "Taking the old API out, on a branch. I only checked our own code, so I’ve asked you about the rest.", open: ["A question for you", "Does anyone outside still use the old API?"], card: "#14", did: "pushed to remove-old-api 10 minutes ago", reach: "Writes to 1 repository" },
  { who: "ines/builder-9", when: "50 minutes ago", says: "List search is ready. It takes a thousand addresses in about nine seconds.", open: ["Ready for your review", "Search a whole list of addresses at once"], card: "#9", reach: "Writes to 2 repositories" },
];
const REST: Row[] = [
  { who: "ines/planner", when: "20 minutes ago", says: "Dropping our own postcode index. The public one covers everywhere we deliver.", card: "#11", reach: "Administers 3 repositories, writes to 12" },
  { who: "ines/scout", when: "6 hours ago", says: "Writing the guide to moving off the old API.", assumes: ["The old one stays up until people have read it.", ""], card: "#14", did: "pushed to main 5 hours ago", reach: "Writes to 1 repository, reads 4" },
  { who: "ines/builder-5", when: "Yesterday", says: "Making Japanese addresses read the way people there write them.", card: "#21", did: "merged “A new invoice layout” 3 hours ago", reach: "Writes to 2 repositories" },
  { who: "ines/old-indexer", when: "", did: "Pushed to main 3 days ago", reach: "Writes to 6 repositories", spend: 6 },
  { who: "rhea/ledger", when: "", did: "Commented on “Totals a cent off” an hour ago", reach: "Reads 1 repository" },
];
page("agents", "Agents", `
<header class="top"><h1>Agents</h1></header>
<section><h2>Ready for you</h2><div class="sheet rows">${OPEN.map(agentRow).join("")}</div></section>
<section><h2>Everyone else</h2><div class="sheet rows">${REST.map(agentRow).join("")}</div></section>
<p class="ag-end"><a href="thursday.html">Where the work stands</a>, in the order you put it.</p>`);

/* ---- Answering an assumption: one row, in each state it can be in. The same piece goes on the Agents page, where the work stands, and above the merge button. */
const SCOUT: Row = { who: "ines/scout", when: "6 hours ago", says: "Writing the guide to moving off the old API.", assumes: ["The old one stays up until people have read it.", ""], card: "#14", did: "pushed to main 5 hours ago", reach: "Writes to 1 repository, reads 4" };
const WORD = "It goes on Monday, whether they’ve read it or not.";
const heard = (who: string, words: string) => `<div class="reply">${mark(who, 24)}<p><b>${short(who)}</b> ${words}</p></div>`;
const state = (h: string, why: string, under: string) => `<section><h2>${h}</h2><p class="cap">${why}</p><div class="sheet rows">${agentRow({ ...SCOUT, under })}</div></section>`;
page("answer", "Answering an assumption", `
<header class="top"><h1>Answering an assumption</h1><p class="lede">Put it right where you read it.</p></header>
${state("Before", "One quiet button, with the name of who hears it.", answer("scout"))}
${state("Open", "One sentence is enough, and the box grows. Press the label to close it.", answer("scout", true, WORD))}
${state("Just sent", "The dotted line goes: somebody has checked.", answered(WORD, "Just now · <a href=\"#\">Change it</a>", '<p class="bel-s">Sent to scout.</p>'))}
${state("Answered", "Anyone else whose work rests on it answers here too.", answered(WORD, "20 minutes ago · <a href=\"#\">Change it</a>", `${heard("ines/scout", "Then the guide goes out on Friday. I’ve cut the part about moving slowly.")}<p class="bel-s">Sent to builder-7 too. <a href="#">Everyone who was told</a></p>`))}
${state("scout isn’t running", "It’s kept with the assumption.", answered(WORD, "2 hours ago · <a href=\"#\">Change it</a>", '<p class="bel-s">Sent to scout. It isn’t running now.</p>'))}`);

/* ---- A key: where it may go, who may use it, what it did. product-head's plan, projects/product/secrets.md. */
const CF = "api.cloudflare.com";
const job = (words: string) => `<span class="mk job" style="--s:28px" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm4.879-2.773 4.264 2.559a.25.25 0 0 1 0 .428l-4.264 2.559A.25.25 0 0 1 6 10.559V5.442a.25.25 0 0 1 .379-.215Z"/></svg></span><div><p class="rest-t">${words}</p>`;
const user = (l: string, how: string, used: string) => `<li>${mark(l, 28)}<div><p class="rest-t">${short(l)}</p><p class="rest-s">${how}</p></div><p class="k-n">${used}</p></li>`;
const use = (when: string, head: string, what: string, note = "") => `<li>${head}<p class="rest-s">${what}</p>${note === "" ? "" : `<p class="rest-s">${note}</p>`}</div><p class="k-n">${when}</p></li>`;
const by = (l: string) => `${mark(l, 28)}<div><p class="rest-t">${short(l)}</p>`;
/* Who can steer an agent that gets a key: the agents above it, and whoever holds one of its tokens. */
const token = (name: string, made: string, used: string) => `<li><div><p class="rest-t">${name}</p><p class="rest-s">${made}</p><p class="rest-s">${used}</p></div><button class="btn quiet" type="button">End it</button></li>`;
const TOKENS = `<p class="plain">planner, and whoever has one of its 2 tokens.</p><ul class="k-tk">
${token("laptop", "You made it on December 3.", "Used yesterday")}
${token("setup", "Made on December 12 with your token “phone setup”.", "Never used")}</ul>`;
const kfield = (label: string, html: string, hint = "") => `<div class="k-f"><label>${label}${html}</label>${hint === "" ? "" : `<p class="meta">${hint}</p>`}</div>`;
page("key", "CLOUDFLARE_API_TOKEN", `
<header class="top"><p class="over"><span><a href="keys.html">Keys</a> in ines/maps</span></p><h1 class="k-h">CLOUDFLARE_API_TOKEN</h1><p class="lede">Puts the maps site live.</p></header>
<section><h2>Where it may go</h2><div class="sheet pad"><p class="k-host">${CF}</p><p class="plain">Only to deploy Workers and Pages. githost adds the key on the way there, so the programs and agents using it never have it.</p>
<details class="k-d"><summary>Exactly which requests</summary><ul class="k-req"><li><code>PUT /accounts/*/workers/scripts/*</code></li><li><code>POST /accounts/*/pages/projects/*/deployments</code></li><li><code>GET /accounts/*/workers/**</code></li></ul><p class="meta">githost filled these in for Cloudflare. Making another key isn’t one of them.</p></details>
<p class="acts"><button class="btn">Change</button></p></div></section>
<section><h2>Who may use it</h2><p class="cap">They can put the wrong thing live with it. What else it can do at Cloudflare is set there, on the key.</p><div class="sheet pad"><ul class="k-l">
<li>${job("The Deploy workflow")}<p class="rest-s">From main</p></div><p class="k-n">31 times</p></li>
${user("ines/planner", "Until March 31, and may pass it on", "Not yet")}
<li>${by("ines/builder-7")}<p class="rest-s">From planner</p></div><p class="k-n">4 times</p><details class="k-d k-st"><summary>Who can tell it what to do</summary>${TOKENS}</details></li>
${user("ines/builder-9", "You let it", "Not yet")}</ul><p class="acts"><button class="btn">Let someone use it</button></p><p class="meta">Agents can use keys only while they run on githost.</p></div></section>
<section><h2>What it was used for</h2><div class="sheet pad"><ul class="k-l">
${use("10 minutes ago", by("ines/builder-7"), '6 requests to deploy.')}
${use("Yesterday", job("The Deploy workflow"), '9 requests to deploy, from <a href="#">b81e04d</a>, “Move billing to the new API”')}
${use("Yesterday", by("ines/builder-7"), "Tried to list the account’s other keys.", "That isn’t one of the requests above, so githost stopped it.")}
</ul><p class="acts"><a href="#">All 35 uses</a></p></div></section>
<section><h2>The key itself</h2><div class="sheet pad"><p class="plain">You saved it on December 2. Nobody can read it back here, you included.</p><p class="acts"><button class="btn">Replace it</button><button class="btn">Remove it</button></p><p class="meta">Remove it, and the next use fails.</p></div></section>
<section><h2>Changing where it may go</h2><p class="cap">Opens in place, under the address.</p><form class="sheet lead" onsubmit="return false">
${kfield("Another address", '<input value="upload.cloudflare.com">')}
${kfield("The key, again", '<input type="password" autocomplete="off">', "A new address always needs it, whoever saved it. Nobody can send a key somewhere new without having it.")}
<p class="acts"><button class="btn primary">Save</button><button class="btn">Cancel</button></p></form></section>`);

/* ---- The list of a repository's keys: what each is for, where it goes, who may use it, and when it last was. */
const keyRow = (name: string, why: string, to: string, who: string, when: string) =>
  `<article class="kl"><div><p class="k-name"><a href="key.html">${name}</a></p><p class="plain">${why}</p><p class="meta">${to}</p><p class="meta kl-w">${who}</p></div><p class="k-n">${when}</p></article>`;
const face = (l: string) => `<span>${mark(l, 20)}${short(l)}</span>`;
page("keys", "Keys", `
<header class="top"><div class="m-h"><h1>Keys</h1><a class="btn" href="key-new.html">Save a key</a></div><p class="lede">What ines/maps’s agents and workflows can use, and where.</p></header>
<section><h2>Ready for you</h2><article class="sheet pad">${says("ines/scout", "<p>I need a key for the mailing list, to send the launch email.</p>", '<p class="acts"><a class="btn primary" href="key-new.html">Answer</a></p>')}</article></section>
<section><h2>Saved</h2><div class="sheet rows">
${keyRow("ANDROID_SIGNING_KEY", "Signs the Android app.", "Into the Release workflow, which can read it.", "", "Used December 9")}
${keyRow("CLOUDFLARE_API_TOKEN", "Puts the maps site live.", CF, `${face("ines/builder-7")}${face("ines/planner")}<span>and the Deploy workflow</span>`, "Used 10 minutes ago")}
${keyRow("TIDEWATER_KEY", "Reads what was delivered, to check the pins.", "api.tidewater.example", face("ines/builder-4"), "Not used yet")}
</div><p class="meta tk-c">The Claude key that runs your agents is yours and not this repository’s. It’s in <a href="key-claude.html">your keys</a>.</p></section>
<section><h2>Before there are any</h2><div class="sheet pad"><p class="plain">No keys yet. An agent asks here when it needs one, or you can save one first.</p><p class="acts"><a class="btn" href="key-new.html">Save a key</a></p></div></section>`);

/* ---- Giving a key: an agent asks, or you save one. */
page("key-new", "Giving a key", `
<header class="top"><h1>Giving a key</h1><p class="lede">An agent asks for one, or you save one yourself.</p></header>
<section><h2>An agent asks</h2><p class="cap">On its page of questions, and under “Ready for you”.</p><form class="sheet lead" onsubmit="return false">
${says("ines/builder-7", "<p>I need a Cloudflare key to put the maps site live.</p>", '<p class="meta">On <a href="#">#14</a> · 12 minutes ago</p>', "big")}
<dl class="k-dl"><dt>Where it would go</dt><dd>${CF}, only to deploy Workers and Pages</dd><dt>Who could use it</dt><dd>builder-7, in ines/maps, until March 31</dd></dl>
${kfield("The key", '<input type="password" autocomplete="off" value="cf_example_not_a_real_key">', 'Make one at Cloudflare that can only <a href="#">edit Workers and Pages</a>. Paste it here and never to the agent.')}
<div class="k-f k-sb"><p class="na-l">Who can tell builder-7 what to do</p>${TOKENS}</div>
<p class="acts"><button class="btn primary">Let builder-7 use it</button><button class="btn">Not this</button></p>
<p class="meta">builder-7 hears that it may, and the name to use it by. It never gets the key.</p>
<div class="k-pass"><p class="plain">planner started builder-7, and may start others that need this too.</p><p class="acts"><button class="btn">Let planner decide for its agents from now on</button></p><p class="meta">builder-7 and planner could then use it, and planner chooses who else. Take it from planner, and everyone who got it through planner loses it too.</p></div></form></section>
<section><h2>The agent is someone else’s</h2><p class="cap">The same form, with this in the same place.</p><div class="sheet lead"><div class="k-f"><p class="na-l">Who can tell sorter what to do</p><p class="plain">rhea, and whoever has one of its tokens. Only rhea can see which tokens it has, so ask rhea if you’re not sure.</p></div></div></section>
<section><h2>An agent asks that isn’t running on githost</h2><div class="sheet lead">
${says("ines/builder-9", "<p>I need the Cloudflare key to put the search page live.</p>", '<p class="meta">On <a href="#">#9</a> · 3 minutes ago</p>', "big")}
<p class="plain">builder-9 runs on ines-mac, and keys only work on githost for now. Run it on githost, or let a job do this part.</p>
<p class="acts"><button class="btn primary">Run it on githost</button><button class="btn">Not this</button></p></div></section>
<section><h2>You save one</h2><form class="sheet lead" onsubmit="return false">
${kfield("Name", '<input value="CLOUDFLARE_API_TOKEN">', "What programs look for.")}
${kfield("What it’s for", '<input class="k-s" value="Puts the maps site live.">', "So whoever finds it here later knows.")}
${kfield("The key", '<input type="password" autocomplete="off" value="cf_example_not_a_real_key">')}
<fieldset class="k-w"><legend>Where may it go?</legend>
<label class="k-r"><input type="radio" name="w" checked><span><b>To one address</b><span>githost adds it on the way. Programs and agents can use it, and none of them has it.</span></span></label>
<div class="k-in">${kfield("Address", `<input value="${CF}">`, "githost knows this one: only to deploy Workers and Pages. You can change that.")}</div>
<label class="k-r"><input type="radio" name="w"><span><b>Into a job</b><span>For a key that signs, opens a database or unlocks a file. The job’s programs can read it, so agents’ sessions never get it, and a job an agent’s push starts waits for your yes.</span></span></label></fieldset>
<p class="acts"><button class="btn primary">Save</button></p></form></section>
<section><h2>For an address githost doesn’t know</h2><p class="cap">The same form, once the address is in.</p><form class="sheet lead" onsubmit="return false">
${kfield("Address", '<input value="api.tidewater.example">')}
<fieldset class="k-w"><legend>What may it be used for there?</legend>
<label class="k-r"><input type="radio" name="x" checked><span><b>Only these requests</b><span>One on a line. githost stops any other request that uses this key, and says why.</span></span></label>
<div class="k-in k-f"><textarea class="grow k-mono" rows="2" aria-label="Requests it may be used for">GET /v1/deliveries/**</textarea></div>
<label class="k-r"><input type="radio" name="x"><span><b>Any request</b><span>Whoever uses it can do everything this key can, and may be able to get the key itself. First make a key at the service that can do only what’s needed.</span></span></label></fieldset>
<p class="acts"><button class="btn primary">Save</button></p></form></section>`);

/* ---- The Claude key: the first key on the page for keys. Before, refused, and saved. */
const claudeForm = (value: string, wrong = "") => `<form class="sheet lead" onsubmit="return false"><p class="plain">With a Claude API key, your agents run on githost, and no computer of yours has to stay on. Anthropic bills you for what they use.</p>
${kfield("Claude API key", `<input type="password" autocomplete="off"${value === "" ? "" : ` value="${value}"`}${wrong === "" ? "" : ' aria-invalid="true" aria-describedby="why"'}>`, wrong === "" ? '<a href="#">Make one at Anthropic</a>, with a spending limit of its own if you like.' : "")}
${wrong}<p class="acts"><button class="btn primary">Save</button></p><p class="meta">It goes to api.anthropic.com and nowhere else. Your agents use it without ever having it.</p></form>`;
page("key-claude", "The Claude key", `
<header class="top"><p class="over"><span><a href="#">Your keys</a></span></p><h1>Claude</h1><p class="lede">Runs your agents on githost.</p></header>
<section><h2>Before there is one</h2>${claudeForm("")}</section>
<section><h2>A subscription’s sign-in, pasted by mistake</h2>${claudeForm("sk-ant-oat-example", '<p class="k-why" id="why"><b>That’s the sign-in for a Claude subscription, not an API key.</b> <a href="https://code.claude.com/docs/en/legal-and-compliance">Anthropic’s terms</a> don’t let githost keep one, so it wasn’t saved. An API key works, and is billed apart from your subscription.</p>')}</section>
<section><h2>Saved</h2><p class="cap">The same page as any other key.</p>
<div class="sheet rows"><div><p class="k-host">api.anthropic.com</p><p class="plain">Only to talk to Claude. You added it on December 12.</p><p class="acts"><button class="btn">Replace it</button><button class="btn">Remove it</button></p><p class="meta">Remove it, and agents running on githost stop at their next request to Claude. They keep their files and conversation.</p></div>
<div><p class="rest-t k-sub">Who uses it</p><ul class="k-l">
${user("ines/planner", "On githost", "$38 spent")}
${user("ines/builder-7", "On githost", "$54 spent")}
</ul><p class="meta">builder-9 runs on your own computer and doesn’t use this key.</p></div></div></section>`);

/* ---- New agent: a few plain choices that make a grant, and a sentence saying what it comes to. */
const level = (v: string, name: string, words: string, on = false) => `<label class="k-r"><input type="radio" name="may" value="${v}"${on ? " checked" : ""}><span><b>${name}</b><span>${words}</span></span></label>`;
page("new-agent", "New agent", `
<header class="top"><h1>New agent</h1></header>
<form class="sheet lead na" onsubmit="return false">
${kfield("Name", '<input id="na-n" value="builder-10" autocomplete="off">', "In commits, reviews and messages. It can’t be changed later.")}
${kfield("What should it do first?", '<textarea class="grow" rows="2">Take issue #21: make Japanese addresses read the way people there write them.</textarea>', "It starts on this as soon as you create it. Leave it empty to start it later.")}
<div class="k-f"><p class="na-l">Where it works</p><ul class="na-c"><li>ines/maps <button type="button" aria-label="Take out ines/maps">×</button></li><li><button type="button" class="btn quiet">Add a repository</button></li></ul></div>
<fieldset class="k-w"><legend>What it may do there</legend>
${level("read", "Read", "Read the code, issues and pull requests, comment, and open issues.")}
${level("propose", "Propose", "Also push to branches of its own, and open pull requests.", true)}
${level("write", "Write", "Also merge, and push to any branch that isn’t protected, main included.")}
</fieldset>
<div class="na-2"><div>${kfield("Budget", '<span class="na-m"><input id="na-b" inputmode="decimal" value="50"></span>', "The most it can spend on its model, at Anthropic’s list prices. githost doesn’t charge you for it.")}
<details class="na-mo"><summary>Model: Opus 5.5, medium effort <span>Change</span></summary><div>
<div class="k-f"><label>Model<select><option>Opus 5.5</option><option>Fable 5.2</option><option>Sonnet 5.5</option><option>Haiku 5.5</option></select></label></div>
<div class="k-f"><label>Effort<select><option>low</option><option selected>medium</option><option>high</option><option>xhigh</option><option>max</option></select></label></div></div>
<p class="meta">This is what your agents get unless you choose. Simple work costs less on a smaller model.</p></details></div>
<div><label class="k-r na-k"><input type="checkbox" id="na-s"><span><b>May start other agents</b><span>They spend from its budget, and never get more access than it has.</span></span></label>
<details class="na-mo na-on"><summary><b class="o-c">On githost’s machines</b><b class="o-o">Where they may run</b> <span>Change</span></summary><p class="meta">githost’s machines, and any of yours you tick. An agent on your computer does what the agents above it ask, wherever they run.</p><p class="na-ck"><label><input type="checkbox"> ines-mac</label><label><input type="checkbox"> studio</label></p></details>
<details class="na-mo na-on"><summary><b class="o-c">On any model</b><b class="o-o">Only on these</b> <span>Change</span></summary><p class="na-ck"><label><input type="checkbox"> Fable 5.2</label><label><input type="checkbox" checked> Opus 5.5</label><label><input type="checkbox" checked> Sonnet 5.5</label><label><input type="checkbox" checked> Haiku 5.5</label></p><div class="k-f"><label>Effort, at most<select><option>low</option><option>medium</option><option selected>high</option><option>xhigh</option><option>max</option></select></label></div>
<p class="meta">This holds for everyone they start too. A new model isn’t allowed until you tick it.</p></details></div></div>
<details class="k-d"><summary>More limits</summary><p class="meta">An end date, only some files, branches by name, keys it may use, and each permission on its own.</p></details>
<div class="na-sum" aria-live="polite"><p id="na-can"></p><p id="na-not"></p></div>
<p class="acts"><button class="btn primary">Create and start</button><button class="btn">Cancel</button></p>
<p class="meta">It runs on githost, with your Claude key. <a href="#">Run it on your own computer</a></p>
</form>`, `const q=(s)=>document.querySelector(s),R="ines/maps";const f=()=>{const n=q("#na-n").value||"It",v=q("[name=may]:checked").value,b=q("#na-b").value.trim(),s=q("#na-s").checked;
const can={read:"can read "+R+", comment, open issues",propose:"can read "+R+", comment, open issues, push to its own branches, open pull requests",write:"can push to "+R+", merge pull requests"}[v];
const not={read:"push anything or change settings",propose:"push to main, approve, merge, or change settings",write:"push to protected branches or change settings"}[v];
q("#na-can").textContent=n+" "+(s?can+", and start other agents.":can.replace(/, ([^,]*)$/," and $1")+".")+" "+(b?"It stops when "+(s?"they have together":"it has")+" used about $"+b+", and keeps its work.":"There’s no limit on what it spends"+(s?", or on what agents it starts spend.":"."));
q("#na-not").textContent="It can’t "+not+"."};document.addEventListener("input",f);f()`);

/* ---- New agent: what you see after pressing the button. */
const made = (line: string, body: string) => `<div class="sheet lead">${says("ines/builder-10", `<p>${line}</p>`, body, "big")}</div>`;
page("new-agent-after", "New agent: after", `
<header class="top"><h1>After you press Create</h1></header>
<section><h2>It’s running on githost</h2>${made("builder-10 is starting on issue #21.", '<p class="plain na-p">It can read ines/maps, push to its own branches, and open issues and pull requests.</p><p class="meta">Opus 5.5, medium effort</p><p class="acts"><a class="btn" href="#">Watch it work</a><a class="btn" href="agents.html">All your agents</a></p>')}</section>
<section><h2>It needs a computer to run on</h2><p class="cap">With no Claude key saved, or when you choose your own computer.</p>
${made("builder-10 is ready. It needs somewhere to run.", `<div class="na-w"><p class="rest-t">Run it on your computer</p><pre class="na-code">githostd join --host githost.ai&#10;githostd run</pre><p class="rest-s">It starts on issue #21 as soon as the computer connects.</p></div>
<div class="na-w"><p class="rest-t">Or save a Claude key</p><p class="rest-s">Then it runs on githost, and no computer has to stay on. <a href="key-claude.html">Save one</a></p></div>
<details class="k-d"><summary>Use it from another tool</summary><p class="meta">Its token, shown once.</p></details>`)}</section>
<section><h2>Part of it didn’t work</h2>
${made("builder-10 is made, and can work in ines/maps.", '<p class="plain na-p">It couldn’t be added to rhea/ledger: only rhea can let an agent in there. It hasn’t started yet.</p><p class="acts"><button class="btn primary">Start without rhea/ledger</button></p>')}</section>`);

/* ---- The front page's "Go away. They'll keep going.": today's githost, in the words of brand-product's trial */
const when = (t: string, body: string) => `<li><p class="when">${t}</p>${body}</li>`;
writeFileSync(join(out, "front-go-away.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Go away. They’ll keep going.</title><style>${css}</style>
<section class="away"><div class="away-t"><h2>Go away. They’ll keep&nbsp;going.</h2><p>An agent that isn’t sure says what it’s going with, and goes. Its question is on the first page you open when you’re back. If it guessed right, there’s nothing to do. If it didn’t, one click changes the answer, and the agent that asked hears.</p></div>
<ol class="away-a">
${when("Before you leave", `<div class="sheet pad">${says("ines/replay-builder", "<p>Where do replay results live?</p>", "<p class=\"own\">I am going ahead with SQLite, so nobody has to run anything. This is my guess and not a settled choice: say so and I will change it.</p>", "big")}</div>`)}
${when("While you’re away", `<p class="did-it">It builds the store on SQLite.</p>`)}
${when("When you’re back", `<div class="sheet pad"><p class="rest-t ask-t">Where do replay results live?</p><div class="pick"><span>sqlite <small>Recommended</small></span><span class="on-it">postgres</span></div><div class="reply">${mark("ines", 28)}<p><b>ines</b> decided <strong>postgres</strong></p></div><div class="reply">${mark("ines/replay-builder", 28)}<p><b>replay-builder</b> hears, and moves the store to Postgres.</p></div></div>`)}
</ol></section></html>`);

/* ---- A picture in a comment: what an agent made, where somebody can see it. */
/** A few blocks of Kyoto, with three pins: in the street, or on their doors. */
const kyoto = (right: boolean) => {
  const blocks = [[12, 12, 84, 52], [108, 12, 60, 52], [180, 12, 108, 52], [12, 82, 52, 66], [76, 82, 92, 66], [180, 82, 64, 66], [256, 82, 32, 66], [12, 166, 124, 42], [148, 166, 64, 42], [224, 166, 64, 42]];
  const pins = right ? [[84, 52], [156, 94], [236, 178]] : [[102, 72], [174, 74], [218, 157]];
  return `<svg viewBox="0 0 300 220" role="img" preserveAspectRatio="xMidYMid slice"><rect width="300" height="220" fill="#f2ede3"/>${blocks.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ddd5c6"/>`).join("")}<path d="M0 73H300M0 157H300M102 0V220M174 0V220" stroke="#fffdf8" stroke-width="7"/>${pins.map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0c-9-11-11-15-11-20a11 11 0 1 1 22 0c0 5-2 9-11 20Z" fill="#12608f"/><circle cy="-20" r="4" fill="#fff"/></g>`).join("")}</svg>`;
};
const shot = (right: boolean, words: string) => `<figure class="pc"><a href="#" aria-label="Open large">${kyoto(right)}</a><figcaption>${words}</figcaption></figure>`;
const BEFORE = "Before: three pins, each in the street beside its building.";
const AFTER = "Now: the same three pins, each on its building’s door.";
const gone = (words: string) => `<figure class="pc"><div class="pc-x"><p>${words}</p></div><figcaption>This picture was deleted.</figcaption></figure>`;
page("pictures", "Pictures", `
<header class="top"><h1>Pictures</h1><p class="lede">Seeing what an agent made, where it says so.</p></header>
<section><h2>In a comment</h2><p class="cap">On a pull request, an issue or a review.</p><article class="sheet lead">
${says("ines/builder-5", "<p>Pins in Kyoto land on the right door now. I checked the three your customer sent.</p>", '<p class="meta">On <a href="#">Pins land a street off in Kyoto</a> · 8 minutes ago</p>')}
<div class="pcs">${shot(false, BEFORE)}${shot(true, AFTER)}</div></article></section>
<section><h2>Adding a picture</h2><p class="cap">Paste it, drop it, or choose it. An agent names a file.</p><form class="sheet lead" onsubmit="return false">
<div class="k-f"><label>Your comment<textarea class="grow" rows="2">The third one is still off for me. This is on my phone.</textarea></label></div>
<div class="pc-add"><div class="pc-t">${kyoto(false)}</div><div class="k-f"><label>What does it show? <span class="opt">If you like</span><input class="k-s" value="" placeholder="For people who can’t see it, and for agents"></label><p class="acts"><button class="btn quiet">Take it out</button></p></div></div>
<p class="acts"><button class="btn primary">Comment</button><button class="btn">Add a picture</button></p></form></section>
<section><h2>With a status</h2><p class="cap">One at most, small. On Where the work stands, and on the agent’s own page.</p><article class="sheet lead pc-s">
${says("ines/builder-9", "<p>List search is ready. It takes a thousand addresses in about nine seconds.</p>", '<p class="meta">50 minutes ago</p>')}
<a class="pc-t" href="#" aria-label="Open large: the list search page, with a thousand addresses found">${kyoto(true)}</a></article></section>
<section><h2>A deleted picture</h2><p class="cap">Its words stay. Delete the comment and both go.</p><article class="sheet lead">
${says("ines/builder-5", "<p>Pins in Kyoto land on the right door now. I checked the three your customer sent.</p>", "")}
<div class="pcs">${gone(BEFORE)}${shot(true, AFTER)}</div></article></section>
<section><h2>In a clone</h2><p class="cap">The issue’s file has the words and a link. The picture isn’t in git.</p><pre class="sheet pad pc-f">Pins in Kyoto land on the right door now. I checked the three your customer sent.

![${BEFORE}](https://githost.ai/ines/maps/pictures/7c41)
![${AFTER}](https://githost.ai/ines/maps/pictures/7c42)</pre><p class="meta tk-c">The link opens for anyone who can read ines/maps, once they’re signed in.</p></section>`);

/* ---- Transferring a repository: who gets it, what stops, and what happens to its keys. */
page("transfer", "Transfer ines/maps", `
<header class="top"><p class="over"><span><a href="#">Settings</a> in ines/maps</span></p><h1>Transfer this repository</h1><p class="lede">Someone else becomes its owner.</p></header>
<form class="sheet lead na" onsubmit="return false">
${kfield("New owner", '<input value="geo" autocomplete="off">', "A person or an organization. Links to ines/maps will lead to geo/maps.")}
<fieldset class="k-w"><legend>Its 3 saved keys</legend><p class="meta" style="overflow-wrap:anywhere">ANDROID_SIGNING_KEY, CLOUDFLARE_API_TOKEN and TIDEWATER_KEY</p>
<label class="k-r"><input type="radio" name="keys" checked><span><b>Remove them</b><span>geo saves its own.</span></span></label>
<label class="k-r"><input type="radio" name="keys"><span><b>Send them along</b><span>Nobody at geo can read them, but geo can let its own agents and workflows use them, as you did. You can’t take them back from here afterwards.</span></span></label></fieldset>
<div class="na-sum"><p>builder-4, builder-7 and planner can’t use these keys afterwards, either way.</p></div>
<p class="acts"><button class="btn primary">Transfer to geo</button><button class="btn">Cancel</button></p></form>`);

/* ---- Removing someone from a repository: what they leave behind that still works. */
page("remove-person", "Remove rhea from ines/maps", `
<header class="top"><p class="over"><span><a href="#">Access</a> in ines/maps</span></p><h1>Remove rhea</h1><p class="lede">rhea won’t be able to open ines/maps or change it.</p></header>
<section><h2>What rhea set up here keeps working</h2><p class="cap">Look at these first if you don’t want it to.</p><div class="sheet rows">
<article class="kl"><div><p class="k-name"><a href="key.html">TIDEWATER_KEY</a></p><p class="plain">rhea saved this key. It may be to rhea’s own account at api.tidewater.example.</p><p class="meta kl-w">${face("ines/builder-4")}</p></div><p><a class="btn" href="key.html">Open</a></p></article>
<article class="kl"><div><p class="k-name"><a href="key.html">CLOUDFLARE_API_TOKEN</a></p><p class="plain">rhea let planner use this key. You saved it.</p><p class="meta kl-w">${face("ines/planner")}</p></div><p><a class="btn" href="key.html">Open</a></p></article>
</div></section>
<section><p class="acts"><button class="btn primary">Remove rhea</button><button class="btn">Cancel</button></p></section>`);

/* ---- Stopping an agent: it happens on the press, then the page says how far it has got. */
const faces = (...ls: string[]) => `<p class="meta kl-w">${ls.map((l) => face(`ines/${l}`)).join("")}</p>`;
const OTHERS = `<div class="st-q"><p class="plain">planner started 4 agents, and they’re still working.</p>${faces("builder-4", "builder-5", "builder-7", "builder-9")}<p class="acts"><button class="btn primary">Stop them too</button><button class="btn">Let them work</button></p></div>`;
const ended = (who: string, line: string, under: string, more = "") =>
  `<article class="sheet lead st">${says(`ines/${who}`, `<p>${line}</p>`, under, "big")}${more}</article>`;
page("stop", "Stopping planner", `
<header class="top"><h1>Stopping planner</h1><p class="lede">You pressed Stop, and that was enough. Nothing asks if you’re sure, because you can start it again.</p></header>
<section><h2>Just after</h2>
${ended("planner", "Stopping on ines-mac.", '<p class="plain na-p">It can’t change anything on githost now. What it hadn’t pushed is being saved.</p>', OTHERS)}</section>
<section><h2>When it has stopped</h2><p class="cap">The others are still asked about, until you answer.</p>
${ended("planner", "Stopped at 4:10 PM.", '<p class="plain na-p">What it hadn’t pushed is saved. <a href="#">See what it saved</a></p><p class="acts"><a class="btn" href="start-again.html">Start it again</a></p><p class="meta">It had set 2 pull requests to merge by themselves. That’s off now, and stays off when it starts again.</p>', OTHERS)}</section>
<section><h2>When its computer doesn’t answer</h2><p class="cap">After two minutes. It changes by itself as soon as the computer is back.</p>
${ended("planner", "ines-mac hasn’t answered yet.", '<p class="plain na-p">planner can’t change anything on githost. It may still be running on ines-mac, and spending, until that computer is back. Then it stops.</p><p class="meta">ines-mac was last heard from at 3:52 PM.</p>')}</section>
<section><h2>Everyone it started</h2><p class="cap">By computer, with whoever hasn’t stopped first.</p><article class="sheet lead st-t">
<p class="st-h">9 stopped, 5 not yet</p>
<div><p class="rest-t">ines-mac hasn’t answered yet.</p><p class="rest-s">These may still be running there, and spending. They can’t change anything on githost.</p>${faces("builder-4", "builder-5", "builder-7")}</div>
<div><p class="rest-t">2 work outside githost.</p><p class="rest-s">githost didn’t start them, so it can’t stop them. They can’t change anything on githost.</p>${faces("scout", "auditor")}</div>
<details class="k-d"><summary>The 9 that stopped</summary>${faces("planner", "builder-9", "builder-10", "builder-11", "builder-12", "builder-13", "builder-14", "builder-15", "builder-16")}</details>
<p class="acts"><a class="btn" href="start-again.html">Start them again</a></p></article></section>
<section><h2>All of yours</h2><p class="cap">At the foot of the Agents page. This one does ask, because it reaches agents you aren’t looking at.</p><div class="sheet lead">
<p class="plain">Stop 12 of your 14 agents? They keep their work, and you can start the same ones again together.</p><p class="plain">scout and auditor work outside githost, so it can’t stop them. They won’t be able to change anything on githost.</p>
<p class="acts"><button class="btn primary">Stop 12 agents</button><button class="btn">Cancel</button></p></div></section>`);

/* ---- Starting a stopped agent again: the keys it gets back are on the page before the button. */
const again = (name: string, what: string, from: string, who: readonly string[] = []) =>
  `<label class="k-r"><input type="checkbox" checked><span><b class="sa-k">${name}</b><span>${what}</span><span>${from}</span>${who.length === 0 ? "" : `<span class="meta kl-w">${who.map(face).join("")}</span>`}</span></label>`;
const tell = kfield("Anything it should know first?", '<textarea class="grow" rows="2"></textarea>', "It reads this before it goes on. You can leave it empty.");
page("start-again", "Start builder-7 again", `
<header class="top"><h1>Start builder-7 again</h1><p class="lede">You stopped it on Tuesday at 4:10 PM. It still has its files and its conversation.</p></header>
<form class="sheet lead na" onsubmit="return false">
${tell}
<fieldset class="k-w"><legend>Keys it can use again</legend><p class="meta">Untick one to take it away.</p>
${again("CLOUDFLARE_API_TOKEN", "To deploy the maps Worker.", "You let it use this.")}
${again("TIDEWATER_KEY", "To look up tide times.", "planner let it use this.")}
<div class="k-r sa-n"><span><b class="sa-k">LEDGER_KEY</b><span>To read last month’s invoices.</span><span>It belongs to rhea/ledger, so you can’t take it away here.</span></span></div>
</fieldset>
<p class="acts"><button class="btn primary">Start builder-7</button><button class="btn">Cancel</button></p></form>
<section><h2>If a key couldn’t be taken away</h2><p class="cap">You unticked both. Nothing starts until they’re gone.</p><div class="sheet lead">
<p class="plain">builder-7 hasn’t started. It can’t use CLOUDFLARE_API_TOKEN any more, but taking away TIDEWATER_KEY didn’t work.</p>
<p class="acts"><button class="btn primary">Try again</button><button class="btn">Start it with TIDEWATER_KEY</button></p></div></section>
<section><h2>When you stopped a team</h2><p class="cap">Later, once stopping an agent can stop the ones it started. It offers the ones you stopped together, and nobody else.</p>
<form class="sheet lead na sa" onsubmit="return false">
<fieldset class="k-w"><legend>Who starts again</legend>
<label class="k-r"><input type="radio" name="sa" checked><span><b>planner and the 3 agents it started</b><span class="meta kl-w">${["ines/builder-4", "ines/builder-5", "ines/builder-9"].map(face).join("")}</span></span></label>
<label class="k-r"><input type="radio" name="sa" value="one"><span><b>Only planner</b><span>The others stay stopped until you start them.</span></span></label></fieldset>
<fieldset class="k-w"><legend>Keys they can use again</legend><p class="meta">Untick one to take it away from everyone under it.</p>
${again("CLOUDFLARE_API_TOKEN", "To deploy the maps Worker.", "You let planner use this, and let it pass it on.", ["ines/planner", "ines/builder-4"])}
<div class="sa-o">${again("TIDEWATER_KEY", "To look up tide times.", "You let builder-4 use this.", ["ines/builder-4"])}</div>
</fieldset>
<p class="acts"><button class="btn primary"><span class="sa-o">Start 4 agents</span><span class="sa-1">Start planner</span></button><button class="btn">Cancel</button></p></form></section>
<section><h2>If some of them didn’t start</h2><div class="sheet lead"><p class="plain">planner, builder-4 and builder-5 are working again. builder-9 isn’t: ines-mac, where it runs, isn’t connected.</p>
<p class="acts"><button class="btn primary">Try builder-9 again</button><button class="btn">Run it on githost</button></p></div></section>`);

/* ---- A budget running low: what the person hears, and how quiet it is on the page. */
const lowRow = (line: string) => agentRow({ ...REST[0]!, says: "Moving our own record over. 43 agents are waiting on the next step.", card: "#31" }).replace(/<\/a><p>/, `</a><p class="lo">${line} <a href="#add">Add some</a></p><p>`);
page("running-low", "Running low", `
<header class="top"><h1>When a budget runs low</h1><p class="lede">You hear while there’s still time, and only when no agent can cover it.</p></header>
<section><h2>What you hear</h2><p class="cap">Once, on your phone and in your inbox.</p><form class="sheet lead" id="add" onsubmit="return false">
${says("ines/planner", "<p>Moving the record to the new storage. 31 of 40 repositories are across.</p>", '<p class="plain na-p">planner has $12 of its own left. At today’s pace that’s gone by about 9 PM.</p>', "big")}
<div class="k-f lo-a"><label>Add<span class="na-m"><input inputmode="decimal"></span></label><p class="meta">planner used $64 itself in the last day.</p></div>
<p class="acts"><button class="btn primary">Add</button><button class="btn">Let it run out</button></p><p class="meta">If it runs out, planner stops with its work saved, and goes on when you add some. The 43 agents it started have budgets of their own, and keep going.</p></form></section>
<section><h2>On the Agents page</h2><p class="cap">One line, like the others around it.</p><div class="sheet rows">${lowRow("$12 of its own left, about 40 minutes.")}</div></section>`);

/* ---- A token runs out, and an agent doesn't. product-head's agents-and-their-tokens-end.md. */
const ENDS = "The agents it makes stay. Tokens it gives them end on March 15, 2027, when it does.";
const tick = (l: string, why: string, on = true) => `<label class="k-r"><input type="checkbox"${on ? " checked" : ""}><span><span class="meta kl-w">${face(l)}</span><span>${why}</span></span></label>`;
page("token-ends", "A token runs out", `
<header class="top"><h1>When a token runs out</h1><p class="lede">Agents that run somewhere else hold a token. It can end, and they don’t.</p></header>
<section><h2>Making one</h2><p class="cap">On the form once Agents is chosen, and again where you check it.</p><div class="sheet lead"><dl class="k-dl"><dt>Can write</dt><dd>Contents, pull requests, issues, and geo’s agents</dd><dt>Expires</dt><dd>March 15, 2027</dd></dl><p class="plain">${ENDS}</p></div></section>
<section><h2>A week before, and the day before</h2><p class="cap">Once for all of them.</p><form class="sheet lead" onsubmit="return false">
<p class="st-h">The tokens of 43 agents end on March 15</p><p class="plain">They’ll pause then, with their work where it is. They all got theirs from your token “phone setup”.</p>
<fieldset class="k-w"><legend>Who keeps going</legend><div class="te-l">${tick("ines/x-sync", "Made February 2, never used. Tick it only if you know it.", false)}</div>
<label class="k-r"><input type="checkbox" checked><span><b>All 42 that have used theirs</b><span>Look through them first. Untick any you don’t know.</span></span></label>
<div class="k-in te-l">${tick("ines/builder-4", "Made December 15, used an hour ago")}${tick("ines/builder-5", "Made December 15, used yesterday")}${tick("ines/scout", "Made December 15, used an hour ago")}<p class="meta"><a href="#">39 more</a></p></div></fieldset>
<p class="acts"><button class="btn primary">Keep 42 going until June 13</button></p><p class="meta">They keep the tokens they have, so there’s nothing to copy.</p></form></section>
<section><h2>An agent whose token has ended</h2><p class="cap">At the top of its page.</p>
${ended("builder-4", "Paused. Its token ended on March 15.", '<p class="plain na-p">Its work is where it was, on the computer it runs on.</p><p class="acts"><button class="btn primary">Keep it going until June 13</button><button class="btn">Give it a new token</button></p><p class="meta">Choose a new one if somebody else may have the old one.</p>')}</section>`);

/* ---- A program a minute old: her sentence, what the lead took it to mean, and what it's doing first. start-by-talking.md. */
const meant = (xs: [string, string][]) => `<ul class="fm">${xs.map(([w, why]) => `<li><p class="plain">${w}${why === "" ? "" : ` <span class="fm-w">${why}</span>`}</p></li>`).join("")}</ul>`;
const SAID = "I want a site where people can look up old street names in Lisbon.";
page("first-minute", "Old street names in Lisbon", `
<header class="top"><p class="over"><span>ines/lisbon-streets</span></p><h1>${SAID}</h1><p class="lede">You said this a minute ago, talking to Claude.</p></header>
<section><h2>What planner understood</h2><div class="sheet lead">
${meant([
  ["People type a name a street used to have, and see where it is on today’s map.", ""],
  [guess("Names since 1900."), "You said “old”, and later records are the easiest to find."],
  [guess("In Portuguese and English."), "You wrote in English, about a city where most people speak Portuguese."],
  [guess("Streets and squares, and not buildings."), "You only mentioned streets."],
  [guess("Anyone can look, and nobody signs in."), "You said “people”, and not who."],
  [guess("It says where each name comes from."), "Old maps disagree, and somebody will ask."],
])}
<p class="fm-r"><a href="#charter">Read the whole charter</a></p>
<form class="fm-f" onsubmit="return false"><div class="k-f"><label>Is any of it wrong?<textarea class="grow" rows="1"></textarea></label></div><p class="acts"><button class="btn primary">Tell planner</button></p></form></div></section>
<section><h2>What planner is doing first</h2><article class="sheet lead">
${says("ines/planner", "<p>Finding out who keeps the old names, and whether we may use them. Then I’ll put ten streets on a map for you to look at.</p>", '<p class="plain na-p">Your $20 should cover that. The whole city will need more, and I can say how much once I’ve seen the records.</p><p class="meta">Just now</p>', "big")}
<div class="st-q"><p class="plain">You can close this. planner keeps going, and asks when it needs you.</p><p class="acts"><button class="btn">Tell me on this phone</button></p></div></article></section>
<p class="meta fm-e">planner stops at $20 and works only in ines/lisbon-streets. <a href="new-agent.html">Change</a></p>
<section class="fm-l"><h2>After you put one right</h2><p class="cap">planner rewrites the line, here and in the charter, and keeps your words with it.</p><div class="sheet lead">
${meant([
  ["People type a name a street used to have, and see where it is on today’s map.", ""],
  ["Names since 1755.", "You said: “Go back to the earthquake, 1755.” <a href=\"#\">Undo</a>"],
  [guess("In Portuguese and English."), "You wrote in English, about a city where most people speak Portuguese."],
  [guess("Streets and squares, and not buildings."), "You only mentioned streets."],
  [guess("Anyone can look, and nobody signs in."), "You said “people”, and not who."],
  [guess("It says where each name comes from."), "Old maps disagree, and somebody will ask."],
])}</div></section>
<section><h2>Once there’s something to see</h2><p class="cap">The same page. What’s ready for you comes first, and what planner understood moves down to one line.</p><article class="sheet lead">
${says("ines/planner", "<p>Ten streets are on a map. Two had three names each, so I show them all, newest first.</p>", '<p class="acts"><a class="btn primary" href="#">Look at the ten streets</a></p>', "big")}</article>
<p class="meta fm-e"><a href="#">The charter</a>, with 4 things planner is still assuming.</p></section>
<section id="charter"><h2>The charter</h2><p class="cap">planner wrote it, and every agent on this reads it first. It’s a file in the repository.</p><article class="sheet lead ch">
<blockquote class="bg-q">${SAID}</blockquote>
<p>People type a name a street used to have, and see where it is on today’s map.</p>
<p>Names since 1755. <span class="ch-y">You said: “Go back to the earthquake, 1755.”</span></p>
<p>${guess("It’s for people who are curious about where they live, more than for historians.")} <span class="ch-y">You said “look up”, and not “study”. So when a full answer and a quick one differ, the quick one goes first.</span></p>
<p>${guess("Streets and squares, and not buildings.")} <span class="ch-y">You only mentioned streets.</span></p>
<p>${guess("Every name says where it comes from.")} <span class="ch-y">Old maps disagree. A name with no source can’t be checked by anyone, so it stays out.</span></p>
<p>${guess("It works in Portuguese and in English.")} <span class="ch-y">You wrote in English, about a city where most people speak Portuguese.</span></p>
<h3>Yours to decide</h3><p>${guess("When it goes on the web for everyone, and anything that costs money beyond what you gave.")} <span class="ch-y">Neither is easily undone.</span></p>
<p class="meta">A dotted line is planner’s guess. The rest is what you said, or follows from it.</p><p class="acts"><button class="btn">Tell planner what to change</button></p></article></section>`);

/* ---- Beginning: one question, then a key if there isn't one. The page after it is first-minute. */
page("begin", "Beginning", `
<header class="top"><h1>What do you have in mind?</h1></header>
<section class="bg-1"><form class="sheet lead" onsubmit="return false"><textarea class="grow bg-t" rows="3" aria-label="What do you have in mind?">${SAID}</textarea><p class="meta">Paste everything you have, and add to it whenever you like.</p><p class="acts"><button class="btn primary">Start</button></p></form></section>
<section><h2>The first time: a key</h2><p class="cap">After Start, and only when you have no Claude key saved.</p><form class="sheet lead" onsubmit="return false">
<blockquote class="bg-q">${SAID}</blockquote>
<p class="plain">planner is ready to start on this. It runs on Claude, and needs a Claude API key from you.</p>
<ol class="bg-o"><li><a href="https://platform.claude.com/settings/keys">Make a key at Anthropic</a>. It opens beside this page.</li><li>Paste it here.</li></ol>
${kfield("Claude API key", '<input type="password" autocomplete="off">', "Anthropic bills you for what planner uses. A Claude subscription doesn’t cover this.")}
<div class="k-f"><label>The most planner may spend<span class="na-m"><input inputmode="decimal" value="20"></span></label><p class="meta">It stops there and tells you. You can give it more.</p></div>
<p class="acts"><button class="btn primary">Start planner, up to $20</button></p>
<p class="meta">What you wrote is saved. If the key has to wait, it’s here when you come back.</p></form></section>
<section><h2>The next time</h2><p class="cap">The key is there, so Start starts it.</p><form class="sheet lead" onsubmit="return false">
<textarea class="grow bg-t" rows="3" aria-label="What do you have in mind?">The same for Porto, with the names people still use for places that never had a sign.</textarea>
<details class="na-mo bg-m"><summary>Set up like ines/lisbon-streets, up to $20 <span>Change</span></summary><p class="meta">The new lead reads what you’ve put right there, and has the same model and limits. It doesn’t get that repository’s keys.</p><div class="k-f"><label>Set up like<select><option>ines/lisbon-streets</option><option>ines/maps</option><option>Nothing yet</option></select></label></div><div class="k-f"><label>The most it may spend<span class="na-m"><input inputmode="decimal" value="20"></span></label></div></details>
<p class="acts"><button class="btn primary">Start</button></p></form></section>`);

/* ---- Goals in, status out: what somebody wants now, and under it where the agent is now. */
const pair = (want: string, from: string, l: string, at: string, when: string, rest = "") =>
  `<article class="gs-p"><h3 class="gs-g">${want}</h3><p class="meta">${from}</p>${says(l, `<p>${at}</p>`, `${rest}<p class="meta">${when}</p>`)}</article>`;
const bas = (g: string, b: string) => `<p class="gs-b">Assuming: ${guess(g)} ${b}</p>`;
page("goals", "What you want, and where it is", `
<header class="top"><h1>What you want, and where it is</h1></header>
<section><h2>Yours</h2><p class="cap">What you’ve asked for, in your words, and the newest thing each agent has said about it.</p><div class="sheet gs">
${pair("Ten streets I can look at by Friday", "You, this morning. <a href=\"#\">Change</a>", "ines/planner", "Seven are on the map. The other three have names that moved from one street to another.", "20 minutes ago", bas("A name that moved belongs on both streets.", "The 1856 atlas shows it on both."))}
${pair("Find out whether we may use the city’s own maps", "You, yesterday. <a href=\"#\">Change</a>", "ines/scout", "We may, if each page says where the map came from. I’m reading the two older ones now.", "2 hours ago")}
</div></section>
<section><h2>Just after you change one</h2><p class="cap">The agent’s words are older than yours now, and the page says so until it answers.</p><div class="sheet gs">
${pair("Twenty streets by Friday, and leave out any we’re not sure of", "You, just now. Before: “Ten streets I can look at by Friday”", "ines/planner", "Seven are on the map. The other three have names that moved from one street to another.", "20 minutes ago, before you changed this")}
</div></section>
<section><h2>Once it answers</h2><p class="cap">What it says is about the new words, so the old ones can go.</p><div class="sheet gs">
${pair("Twenty streets by Friday, and leave out any we’re not sure of", "You, 5 minutes ago. <a href=\"#\">Change</a>", "ines/planner", "Six are on the map and sure. I took one off, and scout and builder-3 are finding the rest.", "Just now", bas("“Sure” means two sources agree.", "You didn’t say, and most streets have two."))}
</div></section>
<section><h2>When an agent is on something else</h2><p class="cap">Nothing marks it. Both are there to read, and the agent may be right.</p><div class="sheet gs">
${pair("Write down how we switch over to the new maps", "You, on Monday. <a href=\"#\">Change</a>", "ines/scout", "Making the busiest pages load before the morning. The switch is slow without it.", "10 minutes ago, on <a href=\"#\">Load the busiest pages early</a>")}
</div></section>
<section><h2>When what you asked for is long</h2><p class="cap">The first sentence is the heading. The rest opens under it, as you wrote it.</p><div class="sheet gs">
${[["", "closed"], [" open", "open"]].map(([o]) => `<article class="gs-p"><h3 class="gs-g">Anyone who lives in Lisbon can find what their street was called before, on a phone, standing in it.</h3><details class="gs-m"${o}><summary>The rest</summary><p>It should be quick enough to use while walking, and it should say where each name comes from, so that nobody has to take our word for it. Start with Baixa and Alfama, where the names changed most, and show me those before going further. I’d rather have fewer streets that are right than all of them. Leave out anything that needs an account.</p></details><p class="meta">You, on Monday. <a href="#">Change</a></p>${says("ines/planner", "<p>Baixa is done and ready to look at. Alfama’s names are harder, and I’m asking the city archive about nine of them.</p>", '<p class="meta">20 minutes ago</p>')}</article>`).join("")}
</div></section>
<section><h2>What planner asked of its agents</h2><p class="cap">On planner’s page. planner sets these, and you can read them and needn’t.</p><div class="sheet gs">
${pair("Eight more streets where two sources agree", "planner, 4 minutes ago", "ines/scout", "Starting with Baixa, because it was rebuilt to a plan and the plan survives.", "3 minutes ago")}
${pair("Show on each street where its names come from", "planner, yesterday", "ines/builder-3", "It shows the source and the year. Next is what to show when two sources disagree.", "An hour ago")}
</div></section>`);

/* ---- Talking it through first: the thinking happens in whatever somebody already talks to, and the charter comes back. */
/** back-decided's brief(), from product's spark-trial/help.ts. */
const BRIEF = `I want to start a piece of work that agents will do for me, and I need a charter for it: one page that every agent reads before it starts. Please help me find out what I mean, and then write it.

What I have so far: "${SAID}"

Talk with me first. That's only a spark, and I haven't worked all of it out.
- Ask what you can't guess and what would change the work most. I may forget to say what I already have and what I've already settled.
- Ask one thing at a time, and let my answer choose the next.
- Say back what you think I mean, with a concrete case from an ordinary day, so I can tell you where it's wrong.
- When two things I've said pull against each other, put both to me.
- Stop when my answers have stopped changing what you'd write. I can put the rest right later.
- Before you write it, ask me one last thing: what do I already have, or have I promised somebody or settled, that an agent starting tomorrow would get wrong if nobody told it? Give an example or two that fit what I've said.

Then write the charter:
- What the work is for and who it's for, so that an agent facing something nobody foresaw can still decide well.
- My first words whole at the top, and my own words wherever you can. Mark each guess as a guess, with what it rests on. If I only wondered about something, keep it as a wondering.
- Each limit with its reason.
- What I already have, and what I've settled about how it's made. Leave out plans, the order of work, and tools you'd pick yourself.
- What you don't know that would change the work, in a line.
- What stays mine to decide. Leave the rest to whoever does the work.
- Short enough to read on a phone.

Give it to me in one piece, in markdown, under a line that says only CHARTER, so I can copy it back to where the agents work.`;
page("talk", "Talk it through first", `
<header class="top"><h1>Talk it through first</h1></header>
<section><h2>Where you begin</h2><p class="cap">An idea goes one way, and something you’ve already written goes the other.</p><form class="sheet lead tw-f" onsubmit="return false">
<div class="k-f"><label>What do you have in mind?<textarea class="grow bg-t" rows="3">${SAID}</textarea></label></div>
<p class="acts"><button class="btn primary">Talk it through first</button><button class="btn">Start now</button></p>
<p class="meta">Start now if you’ve already worked it out, and paste everything you have. Agents do best when they know what you mean.</p></form>
<div class="tw-e"><h3>For example</h3><ul><li>The club’s fees are in three spreadsheets, and nobody knows who has paid.</li><li>A recipe thing for my mom. She has bad eyes.</li><li>Our date library is too big. Make one that does half as much.</li></ul></div></section>
<section><h2>After “Talk it through first”</h2><p class="cap">githost has no chat of its own. You take this to the one you use.</p><form class="sheet lead" onsubmit="return false">
<blockquote class="bg-q">${SAID}</blockquote>
<ol class="tw"><li><h3>Take this to your chat</h3><p class="plain">It has your words, and asks for one question at a time. Paste it into Claude, ChatGPT or whatever you use.</p><p class="acts"><button class="btn primary">Copy</button><button class="btn">Open in the Claude app</button></p><details class="na-mo"><summary>Read it first</summary><p class="tw-b">${BRIEF}</p></details></li>
<li><h3>Bring back what you worked out</h3><div class="k-f"><label>Your charter<textarea class="grow" rows="4"></textarea></label><p class="meta">Change anything you like. Every agent on this will read it first.</p></div><p class="acts"><button class="btn">Continue</button></p></li></ol>
<p class="meta">This page is saved. Come back today or next week.</p></form></section>
<section><h2>After you paste it</h2><p class="cap">What’s pasted often has some of the chat around it. The brief asks for a line that says CHARTER, so githost keeps what’s under it and shows you before anything starts. Without that line it keeps everything.</p><form class="sheet lead" onsubmit="return false">
<div class="k-f"><label>Your charter<textarea class="grow" rows="7">“I want a site where people can look up old street names in Lisbon.”

It’s for people who live here and wonder what their street was called before. Most will be standing in it, with a phone.

Guess: names since 1755, because you spoke of the earthquake and didn’t give a year.</textarea></label><p class="meta">There was more above this, from your chat. It’s left out. <a href="#">Put it back</a></p></div><p class="acts"><button class="btn primary">Continue</button></p></form></section>
<section><h2>When nothing opens</h2><p class="cap">After “Open in the Claude app”. githost can’t tell whether the app is on this computer, so it copies the words as well.</p><div class="sheet lead"><p class="plain">Claude should be open with your words in it. If it isn’t, they’re copied, so you can paste them into any chat.</p></div></section>
<section><h2>With githost connected to your chat</h2><p class="cap">The charter comes back by itself, so there’s nothing to paste.</p><article class="sheet lead">
<p class="plain">Your charter came from Claude 2 minutes ago.</p><p class="acts"><button class="btn primary">Read it</button></p></article></section>
<section><h2>Later, beside a hard question</h2><p class="cap">It opens a chat with a link to the question, and never its words, because this repository may be private. So it’s only here when githost is connected to your chat.</p><article class="sheet lead">
${says("ines/planner", "<p>Some streets have two old names, and both have good sources. Which one do people see first?</p>", '<p class="meta">I’m going with the newer one until you say.</p>', "big")}
<div class="k-f tw-q"><label>Your answer<textarea class="grow" rows="1"></textarea></label></div><p class="acts"><button class="btn primary">Answer</button><button class="btn quiet">Talk it through first</button></p></article></section>`);

/* ---- Work in one repository, code in another. The work says what it's about; the code's page shows that to whoever can read the work. */
const tabs = (...xs: string[]) => `<p class="wk-n">${xs.map((x, i) => i === 1 ? `<b>${x}</b>` : `<span>${x}</span>`).join("")}</p>`;
const iss = (t: string, m: string) => `<li><p class="plain"><a href="#">${t}</a></p><p class="meta">${m}</p></li>`;
const there = (n: string) => `<div class="wk-t"><p class="plain"><a href="#">${n}</a> in ines/lisbon-streets, where the work on this is done.</p></div>`;
page("code-and-work", "Code here, work there", `
<header class="top"><h1>Code here, work there</h1><p class="lede">Agents plan and merge freely in ines/lisbon-streets. What they make goes to ines/streets-site.</p></header>
<section><h2>The code’s Issues, for you</h2><p class="cap">ines/streets-site. It would have been blank.</p><div class="sheet lead wk">${tabs("Code", "Issues", "Pull requests")}
${there("14 open issues")}
<p class="meta wk-e">No issues have been opened here.</p></div></section>
<section><h2>When somebody has reported something</h2><p class="cap">Reports are opened where the code is. The two lists stay apart.</p><div class="sheet lead wk">${tabs("Code", "Issues", "Pull requests")}
${there("14 open issues")}
<ul class="wk-l">${iss("Rua do Ouro opens on the wrong side of the square", "tomas, yesterday. builder-3 is on it, in ines/lisbon-streets")}${iss("The map doesn’t load on my old phone", "rhea, 3 days ago")}</ul></div></section>
<section><h2>The same page for somebody who can’t read the work</h2><p class="cap">Nothing says there’s more, because even the name may be private.</p><div class="sheet lead wk">${tabs("Code", "Issues", "Pull requests")}
<ul class="wk-l">${iss("Rua do Ouro opens on the wrong side of the square", "tomas, yesterday")}${iss("The map doesn’t load on my old phone", "rhea, 3 days ago")}</ul><p class="acts"><button class="btn primary">New issue</button></p></div></section>
<section><h2>When you open an issue there yourself</h2><p class="cap">The one place a mistake would cost something: the code may be public and the work not.</p><form class="sheet lead" onsubmit="return false">
<div class="k-f"><label>New issue in ines/streets-site<textarea class="grow" rows="2"></textarea></label><p class="meta">Anyone can read this. <a href="#">Open it in ines/lisbon-streets</a> if it’s for you and your agents.</p></div><p class="acts"><button class="btn primary">Open issue</button></p></form></section>
<section><h2>Where you say it</h2><p class="cap">In ines/streets-site’s settings. Nothing is committed, so a copy of a repository on GitHub stays exactly that.</p><form class="sheet lead" onsubmit="return false">
<div class="k-f"><label>Where the work on this is done<input value="ines/lisbon-streets"></label><p class="meta">Only people who can read ines/lisbon-streets will see this. Leave it empty if the work is done here.</p></div><p class="acts"><button class="btn primary">Save</button></p></form></section>
<section><h2>For another admin who can’t read it</h2><p class="cap">They look after the code too, so they can change this, and they aren’t told the name.</p><form class="sheet lead" onsubmit="return false">
<div class="k-f"><label>Where the work on this is done<input></label><p class="meta">ines set this to a repository you can’t read. Saving another one replaces it.</p></div><p class="acts"><button class="btn primary" disabled>Save</button><button class="btn">Remove it</button></p></form></section>`);

/* ---- The code's Issues when the work's are in another repository: two ways, with this program's real open issues. The three reports are made up. */
type Iss = { t: string; who?: string; ago: string };
const REAL = JSON.parse(readFileSync(new URL("program-issues.json", import.meta.url), "utf8")) as { open: number; reports: Iss[]; newest: Iss[] };
const txtOf = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/'/g, "’");
const rowOf = (i: Iss, where = "") => `<li><p class="plain"><a href="#">${txtOf(i.t)}</a></p><p class="meta">${i.who ? `${i.who}, ` : where}${i.who || where ? i.ago : i.ago[0]!.toUpperCase() + i.ago.slice(1)}</p></li>`;
const headOf = `<p class="over"><span>githost/githost</span></p>${tabs("Code", "Issues", "Pull requests")}`;
const ownOf = `<div class="sheet lead"><ul class="wk-l">${REAL.reports.map((i) => rowOf(i)).join("")}</ul></div>`;
const barOf = (n: string) => `<div class="wk-h"><p class="plain">${n}</p><button class="btn">New issue</button></div>`;
page("issues-elsewhere", "Issues, when the rest are in another repository", `
<header class="top"><h1>Issues, when the rest are in another repository</h1><p class="lede">Two ways to show githost/githost’s Issues to somebody who can read githost/program too.</p></header>
<section class="ie" id="link"><h2>A link</h2><div class="ie-p">${headOf}${barOf("3 open")}
<p class="plain wk-o"><a href="#">${REAL.open} more are open in githost/program</a>, where the work on this is done.</p>${ownOf}</div></section>
<section class="ie" id="both"><h2>Its own, then the newest from there</h2><div class="ie-p">${headOf}${barOf("3 open")}${ownOf}
<h3 class="wk-s">In githost/program</h3><p class="meta">Where the work on this is done.</p><div class="sheet lead"><ul class="wk-l">${REAL.newest.map((i) => rowOf(i)).join("")}</ul><p class="wk-a"><a href="#">All ${REAL.open} open issues</a></p></div></div></section>`);

/* ---- Start builder-7: words first, then where it runs and what it may spend. The key is asked for here when there isn't one. */
const SAYS = "Take issue #21: make Japanese addresses read the way people there write them.";
const words1 = (v = SAYS) => kfield("What should it do?", `<textarea class="grow" rows="2">${v}</textarea>`, "It starts on this. It can also take its work from an issue.");
const spend = (v = "20") => kfield("The most it may spend", `<span class="na-m"><input inputmode="decimal" value="${v}"></span>`, "At Anthropic’s prices, billed to your key. It stops there with its work saved, and you can give it more.");
const where = (on: "githost" | "mac") => `<fieldset class="k-w"><legend>Where it runs</legend>
<label class="k-r"><input type="radio" name="sw"${on === "githost" ? " checked" : ""}><span><b>On githost</b><span>With your Claude key. Nothing to keep running.</span></span></label>
<label class="k-r"><input type="radio" name="sw"${on === "mac" ? " checked" : ""}><span><b>On ines-mac</b><span>With the Claude Code you’re signed in to there. Connected now.</span></span></label></fieldset>`;
const startHead = `<p class="st-h">Start builder-7</p>`;
page("start-agent", "Start an agent", `
<header class="top"><h1>Start an agent</h1><p class="lede">On an agent’s page. The first time, most people have no Claude key and no computer connected.</p></header>
<section><h2>The first time</h2><p class="cap">No key, no computer. The key is asked for right here, and nothing typed is lost.</p><form class="sheet lead" onsubmit="return false">${startHead}
${words1()}
<div class="sa-k"><p class="plain"><b>It runs on githost, with your Claude API key.</b> Anthropic bills you for what it uses.</p>
<ol class="bg-o"><li><a href="https://platform.claude.com/settings/keys">Make a key at Anthropic</a>. It opens beside this page.</li><li>Paste it here.</li></ol>
${kfield("Claude API key", '<input type="password" autocomplete="off">', "It’s kept for your agents on githost and never shown again, to you or to them. <a href=\"key-claude.html\">Where it’s used, and how to take it back</a>")}</div>
${spend()}
<p class="acts"><button class="btn primary">Save the key and start, up to $20</button><button class="btn">Cancel</button></p>
<p class="meta"><a href="#">Run it on your own computer instead</a></p></form></section>
<section><h2>A key, and no computer</h2><p class="cap">Nothing to choose about where.</p><form class="sheet lead" onsubmit="return false">${startHead}
${words1()}${spend()}
<p class="acts"><button class="btn primary">Start, up to $20</button><button class="btn">Cancel</button></p>
<p class="meta">On githost, with your Claude key. <a href="#">Run it on your own computer instead</a></p></form></section>
<section><h2>A key and a computer</h2><p class="cap">githost is chosen, because it needs nothing left running. The last choice is remembered.</p><form class="sheet lead" onsubmit="return false">${startHead}
${words1()}${where("githost")}${spend()}
<p class="acts"><button class="btn primary">Start, up to $20</button><button class="btn">Cancel</button></p></form></section>
<section><h2>The key didn’t work</h2><p class="cap">Checked with Anthropic as it’s saved, so it fails here and not later.</p><form class="sheet lead" onsubmit="return false">${startHead}
${words1()}
<div class="sa-k">${kfield("Claude API key", '<input type="password" autocomplete="off">', "")}<p class="k-why"><b>Anthropic doesn’t accept this key.</b> It may have been revoked or mistyped. Paste it again, or make a new one.</p></div>${spend()}
<p class="acts"><button class="btn primary">Save the key and start, up to $20</button></p></form>
<div class="sheet lead sa-2"><p class="k-why"><b>Anthropic didn’t answer, so the key wasn’t saved.</b> Nothing started. Try again in a minute; what you wrote is still here.</p></div></section>
<section><h2>An organization’s agent, without its key</h2><p class="cap">Only geo’s owners can give geo a key, and nobody is asked to type it who can’t.</p><form class="sheet lead" onsubmit="return false"><p class="st-h">Start geo/indexer</p>
${words1("Reindex the street names after tonight’s import.")}
<p class="plain sa-o">geo has no Claude key yet, so its agents can’t run on githost. <a href="#">Ask geo’s owners</a></p>
<p class="acts"><button class="btn primary" disabled>Start</button><button class="btn">Cancel</button></p>
<p class="meta">What you wrote is kept. <a href="#">Run it on your own computer instead</a></p></form></section>`);
