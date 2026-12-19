// home-feed's direction for the new Home: one page per case of ../data.ts, drawn as HTML, and the first screen of
// each at 390 and 1440 (screencast frames). A drawing, not githost's code: what it says and where, from home.md.
//
//   PW=<folder with playwright-core> node draw.ts [<case> …]   writes out/<case>.html and out/<case>.<width>.png
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CASES, NOW, TIME_ZONE, type Case, type Spend, type Stops, type Repo, type Order } from "../data.ts";

const OUT = join(import.meta.dirname, "out");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const short = (name: string) => name.split("/").at(-1) ?? name;
const hours = (iso: string) => (Date.parse(NOW) - Date.parse(iso)) / 3_600_000;
function ago(iso: string): string {
  const h = hours(iso);
  if (h < 1) return `${String(Math.max(1, Math.round(h * 60)))} minutes`;
  if (h < 36) return `${String(Math.round(h))} ${Math.round(h) === 1 ? "hour" : "hours"}`;
  return `${String(Math.round(h / 24))} days`;
}
/** "6 last night", "9 this morning": a visit's start in the reader's day. */
function clock(iso: string): string {
  const d = new Date(iso);
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: TIME_ZONE }).format(d)) % 24;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(NOW)) === new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(d);
  const part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : hour < 21 ? "evening" : "night";
  return `${String(h12)} ${today ? `this ${part}` : part === "morning" ? "yesterday morning" : part === "afternoon" ? "yesterday afternoon" : "last night"}`;
}
const usd = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(2)}`);
const plural = (n: number, one: string, many = `${one}s`) => `${String(n)} ${n === 1 ? one : many}`;
const list = (xs: readonly string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);

interface Wrong { readonly tone: "bad" | "handled"; readonly head: string; readonly detail: string; readonly act: string | null; readonly quiet?: string }

/** The Project's cards whose agents all stopped: the work a spent budget stopped, by name. */
function budgetWork(c: Case): string {
  const stopped = new Set(c.stops === "unread" ? [] : c.stops.incidents.flatMap((i) => i.agents));
  const cards = c.order === null || c.order === "unread" ? [] : c.order.cards.filter((k) => k.status !== "Done" && k.on.length > 0 && k.on.every((w) => stopped.has(w.name)));
  return cards.length === 0 ? "They go on by themselves once it has more." : `${list(cards.map((k) => k.title))} stopped with ${cards.length === 1 ? "it" : "them"}. They go on by themselves once it has more.`;
}

/** Under the first answer: what today cost, and what's left. What landed is in the sentence above. */
function pulse(c: Case): string {
  if (c.spend === "unread") return `<p class="pulse">Couldn’t read spend just now.</p>`;
  const s = c.spend;
  const u = usual(s);
  // A spike is in the sentence above, amount and all.
  const today = u !== null && s.today_usd > 2.5 * u ? [] : [`<a href="#">${usd(s.today_usd)} spent today</a>`];
  const left = s.left_usd === null ? [] : [`<a href="#">${usd(s.left_usd)} left</a>${s.runs_out_at !== null ? `, enough for about ${ago(new Date(2 * Date.parse(NOW) - Date.parse(s.runs_out_at)).toISOString())} at this pace` : ""}`];
  return `<p class="pulse">${[...today, ...left].join(" · ")}</p>`;
}

/** On a phone, where the section is further down: what there is to look at, by name and never counted. */
function offer(c: Case): string {
  if (c.ready === "unread" || c.ready.entries.length === 0) return "";
  const names = c.ready.entries.slice(0, 2).map((e) => `<a href="#ready">${esc(e.subject.title)}</a>`);
  return `<p class="pulse offer">Ready for you: ${names.join(", ")}${c.ready.entries.length > 2 ? " and more" : ""}</p>`;
}

/** What's gone wrong, one line per cause, each with what the agents are doing about it. Nothing said twice. */
function wrongs(c: Case): Wrong[] {
  const out: Wrong[] = [];
  const stops = c.stops === "unread" ? null : c.stops;
  const repos = c.repos === "unread" ? [] : c.repos.filter((r) => !r.archived);
  const used = new Set<string>();
  for (const r of repos) {
    const k = r.checks;
    if (k === null || k.state !== "failing") continue;
    const by = k.commit?.by.name;
    // The design tells the pusher's lead after 30 minutes with nothing open (MECHANISMS.md "Home", read 3).
    const lead = hours(k.since) >= 0.5 ? c.agents.find((a) => a.name === by)?.lead : undefined;
    const stopped = stops?.incidents.find((i) => by !== undefined && i.agents.length === 1 && i.agents[0] === by);
    if (stopped !== undefined) used.add(stopped.cause + stopped.agents[0]);
    if (k.on !== null)
      out.push({ tone: "handled", head: `Main is failing in ${r.name}, for ${ago(k.since)}. ${short(k.on.by.name)} is on it.`, detail: `“${k.on.words}”`, act: `Open #${String(k.on.number)}`, quiet: `${k.check?.name ?? "A check"} failed on “${k.commit?.message ?? ""}”${k.newer ? " · a newer commit is being checked" : ""}` });
    else
      out.push({
        tone: "bad",
        head: stopped !== undefined
          ? `Main is failing in ${r.name}, for ${ago(k.since)}, and ${short(by!)}, whose change broke it, stopped on a failed turn. Nothing is open for it yet.`
          : `Main is failing in ${r.name}, for ${ago(k.since)}. Nothing is open for it yet.`,
        detail: `${k.check?.name ?? "A check"} fails on “${k.commit?.message ?? ""}”. ${lead === undefined ? "" : `${short(lead)} has been told.`}`,
        act: stopped !== undefined ? `Restart ${short(by!)}` : "Open the run",
      });
  }
  for (const i of stops?.incidents ?? []) {
    if (used.has(i.cause + i.agents[0])) continue;
    const who = short(i.about?.name ?? i.owner);
    if (i.cause === "budget") {
      const under = i.agents_count - 1;
      out.push({ tone: "bad", head: `${who}’s budget ran out ${ago(i.since)} ago, and the ${plural(under, "agent")} working from it stopped with it.`, detail: budgetWork(c), act: `Add to ${who}’s budget` });
    } else
      out.push({ tone: "bad", head: `${who} stopped ${ago(i.since)} ago: a turn failed.`, detail: "It won't go on by itself. Its transcript says where it stopped.", act: `Restart ${who}` });
  }
  return out;
}

function usual(s: Spend): number | null {
  const past = s.days.slice(0, -1).map((d) => d.usd);
  if (hours(s.since) < 24 * 7 || past.length < 7) return null;
  // The median, so one unusual day doesn't move what usual is.
  const sorted = [...past].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)]!;
}

/** The first answer: how the work is going, in words, as one or two sentences. */
function headline(c: Case): { lead: string; rest: string } {
  const w = wrongs(c);
  const landed = c.landed === "unread" ? null : c.landed;
  const agents = c.agents.length;
  const working = c.agents.filter((a) => a.state === "working").length;
  const done = landed?.outcomes.find((o) => o.done !== null);
  const since = c.visit.previous === null ? "today" : `since ${clock(c.visit.previous)}`;
  const spend = c.spend === "unread" ? null : c.spend;
  const u = spend === null ? null : usual(spend);
  const spike = spend !== null && u !== null && spend.today_usd > 2.5 * u ? ` Spend today is ${usd(spend.today_usd)}, about ${String(Math.round(spend.today_usd / u))} times a usual day.` : "";
  const moved = landed === null ? "" : landed.pulls_count === 0 ? `Nothing has landed ${since}.` : `${plural(landed.pulls_count, "change")} landed ${since}${done !== undefined ? `, and ${done.title.charAt(0).toLowerCase()}${done.title.slice(1)}` : ""}.`;
  const left = c.stops === "unread" ? ["whether any agent has stopped"] : c.stops.left_out.map((l) => l.owner);
  const without = left.length === 0 ? "" : ` This leaves out ${list(left)}, which couldn’t be read.`;
  if (w.length === 0) {
    const who = agents <= 3 ? list(c.agents.map((a) => a.display)) + (agents === 1 ? " is" : " are") : `${String(working)} agents are`;
    return { lead: without === "" ? "Going well." : "Going well, as far as this could read.", rest: `${who} working. ${moved}${spike}${without}` };
  }
  const stoppedAgents = (c.stops === "unread" ? 0 : c.stops.agents_count);
  const failing = c.repos === "unread" ? [] : c.repos.filter((r) => !r.archived && r.checks?.state === "failing");
  const parts = [
    failing.length > 0 ? `main is failing in ${failing.length === 1 ? failing[0]!.name : `${String(failing.length)} repositories`}` : "",
    stoppedAgents === 0 ? "" : stoppedAgents <= 3 && c.stops !== "unread" ? `${list(c.stops.incidents.flatMap((i) => i.agents).map(short))} ${stoppedAgents === 1 ? "has" : "have"} stopped` : `${String(stoppedAgents)} agents have stopped`,
  ].filter((x) => x !== "");
  const lead = parts.join(", and ");
  const others = c.agents.filter((a) => a.state === "working");
  const going = others.length === 0 ? "" : others.length <= 3 ? `${list(others.map((a) => a.display))} ${others.length === 1 ? "is" : "are"} working. ` : `${String(others.length)} others are working. `;
  // An agent's name keeps its own case, first in a sentence or not.
  return { lead: `${failing.length > 0 ? lead.charAt(0).toUpperCase() + lead.slice(1) : lead}.`, rest: `${going}${moved}${spike}${without}` };
}

function first(o: Order | null | "unread", c: Case): string {
  if (o === "unread") return `<section class="card"><h2>What you put first</h2><p class="unread">Couldn’t read your Project just now.</p></section>`;
  if (o === null) {
    // No Project to go by: each agent (or, with many, each lead) with what it's on, in its own words.
    const top = c.agents.filter((a) => a.lead === c.person.login).slice(0, 6);
    const rows = top.map((a) => `<li><p class="t"><a href="#"><strong>${esc(a.display)}</strong></a> <span class="pill${a.state === "stuck" ? " bad" : ""}">${a.state === "working" ? "Working" : a.state === "resting" ? "Resting" : "Stopped"}</span></p>${a.said === null ? "" : `<p class="said">“${esc(a.said)}”</p>`}</li>`);
    return `<section class="card"><div class="h"><h2>What they’re on</h2><a href="#">Agents</a></div><ul class="done">${rows.join("")}</ul><p class="m foot">Keep an order in a <a href="#">Project</a>, and its top shows here.</p></section>`;
  }
  const stoppedNames = new Set(c.stops === "unread" ? [] : c.stops.incidents.flatMap((i) => i.agents));
  const rows = o.cards.map((k, i) => {
    const stopped = k.on.length > 0 && k.on.every((w) => stoppedNames.has(w.name));
    const still = k.status !== "Done" && hours(k.moved) > 24;
    const state = k.status === "Done" ? `<span class="pill ok">Done</span>` : stopped ? `<span class="pill bad">Stopped</span>` : `<span class="pill">${k.status}</span>`;
    const who = k.on.length === 0 ? "nobody on it" : k.on.map((w) => short(w.name)).join(", ");
    const moved = k.status === "Done" ? `done ${ago(k.moved)} ago` : stopped ? "stopped with launch-lead’s budget" : still ? `<strong>no change in ${ago(k.moved)}</strong>` : `moved ${ago(k.moved)} ago`;
    return `<li><span class="rank">${String(i + 1)}</span><div><p class="t"><a href="#">${esc(k.title)}</a> ${state}</p><p class="m">${esc(who)} · ${moved}</p>${k.said !== null && !stopped && k.status !== "Done" ? `<p class="said">“${esc(k.said)}”</p>` : ""}</div></li>`;
  });
  return `<section class="card"><div class="h"><h2>What you put first</h2><a href="#">${esc(o.project)}</a></div><ol class="order">${rows.join("")}</ol></section>`;
}

function done(c: Case): string {
  if (c.landed === "unread") return `<section class="card"><h2>What got done</h2><p class="unread">Couldn’t read what landed just now.</p></section>`;
  const l = c.landed;
  const since = c.visit.previous === null ? "today" : `since ${clock(c.visit.previous)}`;
  if (l.outcomes.length === 0) return `<section class="card"><h2>What got done ${since}</h2><p class="muted">Nothing landed ${since}. The last thing that did is on <a href="#">Agents</a>.</p></section>`;
  const rows = l.outcomes.slice(0, 4).map((o) => `<li><p class="t">${o.done !== null ? `<span class="check">✓</span>` : ""}<a href="#">${esc(o.title)}</a>${o.done !== null ? ` <span class="m">done, called by ${esc(short(o.done.by.name))}${o.yours ? " · your goal" : ""}</span>` : ""}</p><p class="m">${esc(o.repo)}${o.pulls > 1 ? ` · ${String(o.pulls)} pull requests` : ""} · ${ago(o.last)} ago</p></li>`);
  return `<section class="card"><div class="h"><h2>What got done ${since}</h2>${l.outcomes.length > 4 || l.outcomes.slice(0, 4).reduce((n, o) => n + o.pulls, 0) < l.pulls_count ? `<a href="#">All ${String(l.pulls_count)} changes</a>` : ""}</div><ul class="done">${rows.join("")}</ul></section>`;
}

const ACT: Record<string, string> = { review: "Review", result: "Try it", key: "Add the key", mention: "Open", assigned: "Open", run: "Approve…" };
function ready(c: Case): string {
  if (c.ready === "unread") return `<section class="card"><h2>Ready for you</h2><p class="unread">Couldn’t read what’s ready for you just now.</p></section>`;
  const e = c.ready.entries;
  if (e.length === 0) return `<section class="card"><h2>Ready for you</h2><p class="muted">Nothing new to look at.</p></section>`;
  const rows = e.slice(0, 4).map((x) => `<li><p class="t"><span class="from">${esc(short(x.askedBy.name))}</span> · <a href="#">${esc(x.subject.title)}</a></p>${x.words !== null ? `<p class="said">“${esc(x.words.text)}”</p>` : ""}<p class="row"><a class="btn" href="#">${ACT[x.kind] ?? "Open"}</a>${x.alike ? `<span class="m">and more like it in ${esc(x.repo)}</span>` : ""}</p></li>`);
  return `<section class="card" id="ready"><div class="h"><h2>Ready for you</h2>${e.length > 4 ? `<a href="#">Show all</a>` : ""}</div><ul class="ready">${rows.join("")}</ul></section>`;
}

function cost(c: Case): string {
  if (c.spend === "unread") return `<section class="card"><h2>What it costs</h2><p class="unread">Couldn’t read spend just now.</p></section>`;
  const s = c.spend;
  const u = usual(s);
  const max = Math.max(...s.days.map((d) => d.usd), 1);
  const bars = s.days.map((d, i) => `<span class="bar${i === s.days.length - 1 ? " today" : ""}" style="height:${String(Math.max(3, Math.round((d.usd / max) * 44)))}px" title="${d.date}: ${usd(d.usd)}"></span>`).join("");
  const vs = u === null ? "" : s.today_usd > 2.5 * u ? `<strong class="warn">about ${String(Math.round(s.today_usd / u))}× a usual day</strong>` : `a usual day is about ${usd(u)}`;
  const leads = s.leads.length === 0 ? "" : `<ul class="leads">${s.leads.map((l) => `<li><span>${esc(short(l.agent.name))}</span><span class="m">${l.left_usd === 0 ? `<span class="warn">budget spent</span>` : `${usd(l.today_usd)} today`}</span></li>`).join("")}</ul>`;
  return `<section class="card"><div class="h"><h2>What it costs</h2><a href="#">Spend</a></div><p class="big">${usd(s.today_usd)} <span class="m">today so far${vs !== "" ? " · " : ""}${vs}</span></p><div class="bars" aria-hidden="true">${bars}</div><p class="m">${s.left_usd === null ? "" : `${usd(s.left_usd)} left${s.runs_out_at !== null ? `, which runs out in about ${ago(new Date(2 * Date.parse(NOW) - Date.parse(s.runs_out_at)).toISOString())} at this pace` : " in budgets"}`}${s.left_out.length > 0 ? ` · without ${list(s.left_out.map((l) => l.owner))}` : ""} · estimated at list prices</p>${leads}</section>`;
}

function page(name: string, c: Case): string {
  const h = headline(c);
  const w = wrongs(c);
  const wrong = w.length === 0 ? "" : `<section class="wrong"><h2 class="sr">What’s gone wrong</h2><ul>${w.map((x) => `<li class="${x.tone}"><div><p class="t">${esc(x.head)}</p><p class="m">${esc(x.detail)}</p>${x.quiet !== undefined ? `<p class="m q">${esc(x.quiet)}</p>` : ""}</div>${x.act !== null ? `<a class="btn${x.tone === "bad" ? " primary" : ""}" href="#">${esc(x.act)}</a>` : ""}</li>`).join("")}</ul></section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Home · ${name}</title><style>${CSS}</style></head><body>
<header class="top"><span class="logo">githost</span><nav><a class="on" href="#">Home</a><a href="#">Agents</a><a href="#">Pull requests</a><a href="#">Issues</a></nav><span class="me">${esc(c.person.login)}</span></header>
<main>
  <div class="lede"><p class="since">Since ${esc(c.visit.previous === null ? "today" : clock(c.visit.previous))}</p><h1>${esc(h.lead)}</h1><p class="rest">${esc(h.rest)}${c.stops === "unread" || c.stops.left_out.length > 0 ? ` <a href="#">Reload</a>` : ""}</p>${pulse(c)}${offer(c)}</div>
  ${wrong}
  <div class="grid"><div class="col">${first(c.order, c)}${done(c)}</div><div class="col side">${ready(c)}${cost(c)}</div></div>
</main></body></html>`;
}

const CSS = `
:root{--bg:#f6f7f9;--card:#fff;--fg:#1c2128;--muted:#5d6672;--line:#e3e6ea;--accent:#2f6fde;--bad:#c4372f;--bad-bg:#fdf1f0;--warn:#9a5b00;--ok:#1f7a45;--ok-bg:#e9f6ee;--handled-bg:#fff8e6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif}
a{color:var(--accent);text-decoration:none}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.top{display:flex;align-items:center;gap:24px;padding:0 24px;height:52px;background:#fff;border-bottom:1px solid var(--line)}.logo{font-weight:700;letter-spacing:-.02em}
.top nav{display:flex;gap:18px}.top nav a{color:var(--muted);font-size:14px}.top nav a.on{color:var(--fg);font-weight:600}.me{margin-left:auto;color:var(--muted);font-size:14px}
main{max-width:1180px;margin:0 auto;padding:28px 24px 48px}
.lede{margin-bottom:20px}.since{margin:0;color:var(--muted);font-size:14px}h1{margin:4px 0 6px;font-size:28px;line-height:1.25;letter-spacing:-.015em;font-weight:650;max-width:900px}.rest{margin:0;font-size:17px;color:#38414b;max-width:900px}
.pulse{margin:12px 0 0;font-size:15px;color:#38414b}
.wrong ul{list-style:none;margin:0 0 20px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.wrong li{display:flex;flex-direction:column;gap:12px;align-items:flex-start;justify-content:space-between;padding:12px 16px;border-radius:10px;border:1px solid var(--line);background:#fff}
.wrong li.bad{border-color:#f0c6c2;background:var(--bad-bg)}.wrong li.handled{background:var(--handled-bg);border-color:#f0dfb0}
.wrong .t{margin:0;font-weight:600}.wrong .m{margin:2px 0 0}.q{font-size:13px}
.grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px;align-items:start}.col{display:flex;flex-direction:column;gap:20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}.card h2{margin:0;font-size:16px}.h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:10px}.h a{font-size:14px}
.m{color:var(--muted);font-size:14px;margin:0}.muted{color:var(--muted);margin:8px 0 0}.unread{margin:8px 0 0;color:var(--muted);font-style:italic}
.foot{border-top:1px solid var(--line);padding-top:10px}
.said{margin:4px 0 0;color:#38414b;font-size:14px}.t{margin:0}
ol.order,ul.done,ul.ready,ul.leads{list-style:none;margin:0;padding:0}
ol.order li{display:grid;grid-template-columns:22px 1fr;gap:8px;padding:10px 0;border-top:1px solid var(--line)}ol.order li:first-child{border-top:0}.rank{color:var(--muted);font-variant-numeric:tabular-nums}
.pill{display:inline-block;font-size:12px;padding:1px 8px;border-radius:99px;background:#eef1f4;color:#46505b;margin-left:6px;vertical-align:1px}.pill.ok{background:var(--ok-bg);color:var(--ok)}.pill.bad{background:var(--bad-bg);color:var(--bad)}
ul.done li,ul.ready li{padding:10px 0;border-top:1px solid var(--line)}ul.done li:first-child,ul.ready li:first-child{border-top:0}.check{color:var(--ok);font-weight:700;margin-right:6px}
.from{font-weight:600}.row{display:flex;align-items:center;gap:10px;margin:8px 0 0}
.btn{display:inline-block;flex:none;padding:5px 12px;border:1px solid #cfd5dc;border-radius:8px;color:var(--fg);background:#fff;font-size:14px;font-weight:550;white-space:nowrap}.btn.primary{background:var(--fg);color:#fff;border-color:var(--fg)}
.big{font-size:26px;font-weight:650;margin:0 0 6px}.big .m{font-size:14px;font-weight:400}.warn{color:var(--warn)}
.bars{display:flex;align-items:flex-end;gap:6px;height:46px;margin:4px 0 8px}.bar{flex:1;background:#d5dbe2;border-radius:3px 3px 0 0}.bar.today{background:var(--accent)}
ul.leads{margin-top:10px;border-top:1px solid var(--line)}ul.leads li{display:flex;justify-content:space-between;padding:6px 0;font-size:14px}
.offer{display:none}
@media (max-width:760px){.offer{display:block;margin-top:4px}.wrong .q{display:none}main{padding:18px 16px 40px}h1{font-size:22px}.rest{font-size:16px}.grid{grid-template-columns:1fr}.top nav a:not(.on){display:none}.wrong li{flex-direction:column;align-items:flex-start;gap:10px}}
`;

mkdirSync(OUT, { recursive: true });
for (const [name, c] of Object.entries(CASES)) writeFileSync(join(OUT, `${name}.html`), page(name, c));

const PW = process.env.PW;
if (PW !== undefined && process.env.PROGRAM_BROWSER !== undefined) {
  const { chromium } = (await import(join(PW, "node_modules/playwright-core/index.mjs"))) as typeof import("playwright-core");
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER, { timeout: 300_000 });
  try {
    for (const [w, h] of [[1440, 900], [390, 844]] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      for (const name of Object.keys(CASES).filter((n) => process.argv.length < 3 || process.argv.includes(n))) {
        await p.goto(`file://${join(OUT, `${name}.html`)}`);
        const frame = new Promise<string>((done) => cdp.once("Page.screencastFrame", (f) => done(f.data)));
        await cdp.send("Page.startScreencast", { format: "png" });
        const data = await frame;
        await cdp.send("Page.stopScreencast");
        writeFileSync(join(OUT, `${name}.${String(w)}.png`), Buffer.from(data, "base64"));
        const over = await p.evaluate(() => document.documentElement.scrollWidth);
        console.log(`${name} ${String(w)}${over > w ? ` OVERFLOWS ${String(over)}` : ""}`);
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}
