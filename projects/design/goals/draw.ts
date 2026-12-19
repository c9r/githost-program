// Where an agent's goal sits beside what it says, on /agents (githost/githost#282), tried on a whole
// page of agents, from /agents' own drawing (../agents-page/draw.ts). All made up.
//
//   node ../agents-page/draw.ts <githost clone> <dir>; node draw.ts <dir>/agents.html <out dir>
//     → above.html, below.html (the two places), open.html (one opened, and changing it),
//       done.html (the agent says its goal is met, and the answers)
//   node ../agents-page/shot.ts <playwright-core dir> <out dir> <png dir> 2 [--dark]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [from, out] = process.argv.slice(2);
if (from === undefined || out === undefined) throw new Error("usage: node draw.ts <agents.html> <out dir>");
const html = readFileSync(from, "utf8");
const svg = (d: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
const target = svg("M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM3 8a5 5 0 1 1 10 0A5 5 0 0 1 3 8Zm5 1.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z");

/** What each was asked to do: its goal's first sentence. The rest have none, and show nothing. */
const GOALS: Record<string, string> = {
  "web-fixer": "The main branch of harbor/web is green, and stays green",
  "price-tables": "Every product has a price for each region",
  "vat-rates": "Tax is right in all 14 countries, by the 2026 rules",
  "pack-cache": "Cloning harbor/host takes under 10 seconds, whatever the repository's size",
  "host-lead": "harbor/host serves the ten largest repositories without a timeout",
  "launch-lead": "The shop can take real orders in 14 countries by March 1",
  "font-load": "The first page is readable in under 1.5 seconds on a phone",
  recipes: "Plan a week of dinners, and keep the shopping list right",
  "dark-mode": "Every page has a dark theme that's easy to read",
  "store-finder": "Anyone can find the nearest open shop from a postcode or a place name",
  "index-builder": "Opening a list of branches takes under 100 ms",
  receipts: "A receipt is correct in every country, refunds included",
  "cart-sync": "An order made offline is never lost and never charged twice",
  "backup-check": "Every repository can be restored, and that's proved each night",
  "web-lead": "harbor/web is fast, readable and easy to change",
};

const line = (who: string) => `<button class="goal" aria-label="${who}'s goal: ${GOALS[who]!}" aria-expanded="false">${target}<span>${GOALS[who]!}</span></button>`;
const withGoals = (place: "above" | "below", opened = "") => html
  .replace("</style>", `
.goal { display: flex; align-items: center; gap: 8px; max-width: 100%; padding: 0; border: 0; background: none; color: var(--fg-muted); font-size: var(--text-sm); line-height: 1.4; text-align: left; } .goal svg { flex: none; width: 14px; height: 14px; } .goal span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.above { margin-bottom: 4px; } .below { margin-top: 8px; }
.panel { margin-top: 14px; padding: 14px; border-radius: var(--radius-container); background: var(--bg-subtle); font-size: var(--text-body); line-height: 1.5; } .panel h3 { margin-top: 0; font-size: var(--text-sm); font-weight: 600; display: flex; gap: 8px; align-items: center; margin-bottom: 6px; } .panel h3 svg { width: 14px; height: 14px; } .panel .by { color: var(--fg-muted); font-size: var(--text-meta); margin-top: 8px; } .panel .acts { display: flex; gap: 10px; align-items: center; margin-top: 12px; flex-wrap: wrap; } .panel .acts p { color: var(--fg-muted); flex: 1; min-width: 14em; } .edit { border: 1px solid var(--border-control); border-radius: var(--radius-control); background: var(--bg-canvas); padding: 10px 12px; } .go { background: var(--fg-default); color: var(--bg-canvas); border-color: transparent; }
@media (max-width: 760px) { .goal { min-height: 28px; } .panel .btn { min-height: 44px; } }
</style>`)
  .replace(/<li class="row" id="([^"]+)">[\s\S]*?\n<\/li>/g, (all, who: string) => {
    const at = all.indexOf('<div class="said">') + '<div class="said">'.length;
    const end = all.search(/<\/div>\n  (?=<ul class="things"|\n<\/li>)/);
    if (at < 18 || end < 0) throw new Error("no words in " + who);
    const [head, words, tail] = [all.slice(0, at), all.slice(at, end), all.slice(end)];
    if (who === opened) return head + words + opened_(who) + tail;
    if (GOALS[who] === undefined) return all;
    return place === "above" ? `${head}<div class="above">${line(who)}</div>${words}${tail}` : `${head}${words}<div class="below">${line(who)}</div>${tail}`;
  });
let state: "read" | "change" = "read";
const opened_ = (who: string) => `<div class="panel"><h3>${target}Its goal</h3>${state === "read"
  ? `<p>${GOALS[who]!}. Prices are set by hand from the list we agreed in October, and the cart, the receipt and the product page never differ.</p><p class="by">Set by launch-lead on December 16</p><div class="acts"><button class="btn">Change goal…</button></div>`
  : `<div class="edit">${GOALS[who]!}, <b>and shoppers can switch region themselves</b>. Prices are set by hand from the list we agreed in October, and the cart, the receipt and the product page never differ.</div><div class="acts"><p>price-tables reads this after the step it's on. launch-lead, who set it, is told.</p><button class="btn">Cancel</button><button class="btn go">Change goal</button></div>`}</div>`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "above.html"), withGoals("above"));
writeFileSync(join(out, "below.html"), withGoals("below"));
writeFileSync(join(out, "open.html"), withGoals("below", "price-tables"));
state = "change";
writeFileSync(join(out, "open-change.html"), withGoals("below", "price-tables"));
// The agent says it's done. Whoever set the goal answers on the same line.
const cart = /<li class="row" id="cart-sync">[\s\S]*?\n<\/li>/.exec(html)![0];
const claim = (body: string, words?: string) => {
  let h = words === undefined ? cart : cart.replace(/<div class="words">[\s\S]*?<\/div>(?=<\/div>\n)/, `<div class="words">${words}</div>`);
  const end = h.search(/<\/div>\n  (?=<ul class="things"|\n<\/li>)/);
  if (end < 0) throw new Error("no words in cart-sync");
  return h.slice(0, end) + body + h.slice(end);
};
const says = `<p class="first">An order made offline can't be lost, and can't be charged twice.</p><div class="rest">The fix is merged in <a class="ref" href="#">#312</a>. I ran two tabs coming back online together 200 times, and saw no double charge. I haven't tried three.</div>`;
const panel = (title: string, body: string) => `<div class="panel"><h3>${target}${title}</h3><p>${GOALS["cart-sync"]!}.</p>${body}</div>`;
const section = (title: string, row: string) => `<section><h2>${title}</h2><ol class="rows">${row}</ol></section>`;
const css = /<style>[\s\S]*?<\/style>/.exec(withGoals("below"))![0];
const header = /<header[\s\S]*?<\/header>/.exec(html)![0];
writeFileSync(join(out, "done.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>A goal that's done (picture)</title>${css}</head><body>${header}<main>` +
  section("You set the goal, and it says it's done", claim(panel("It says its goal is done", `<div class="acts"><button class="btn go">Done</button><button class="btn">Not yet…</button></div>`), says)) +
  section("Not yet", claim(panel("It says its goal is done", `<div class="edit" style="margin-top:12px">Please try three tabs before we call it done. That's what people do on a train.</div><div class="acts"><p>cart-sync reads this and goes on with its goal.</p><button class="btn">Cancel</button><button class="btn go">Send “Not yet”</button></div>`), says)) +
  section("After you've said Done", claim(panel("Its goal is done", `<p class="by">You said so just now. It finishes anything else it has been given, then sleeps until somebody gives it more.</p><div class="acts"><button class="btn">Set its next goal…</button></div>`), says)) +
  section("Somebody else set it", claim(panel("It says its goal is done", `<p class="by">launch-lead set it, and hasn't answered yet. You can answer for them.</p><div class="acts"><button class="btn">Done</button><button class="btn">Not yet…</button></div>`), says)) +
  `</main></body></html>`);
console.log("drew 5");
