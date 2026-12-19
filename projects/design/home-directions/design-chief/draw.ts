// design-chief's direction for Home: the four cases of ../data.ts as whole pages, and their first screens.
//
//   GITHOST=<a githost checkout> PLAYWRIGHT=<a folder with playwright-core> node draw.ts
//
// What the drawing is arguing for is in NOTES.md. Nothing here is the product's code; the creatures,
// icons, tokens and fonts are read from the checkout, so the page has githost's own look.
import { mkdtempSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CASES, NOW, TIME_ZONE, type Case, type Who } from "../data.ts";

const web = join(process.env.GITHOST!, "apps/web");
const lib = mkdtempSync(join(tmpdir(), "home-"));
cpSync(join(web, "src/lib/critters"), lib, { recursive: true });
writeFileSync(join(lib, "index.ts"), readFileSync(join(lib, "index.ts"), "utf8").replace('"./colony"', '"./colony.ts"'));
const { critter, critterId } = await import(join(lib, "index.ts"));
const { ICONS } = await import(join(web, "src/components/icons.ts"));
const tokens = readFileSync(join(web, "src/styles/tokens.css"), "utf8");
const lockup = readFileSync(join(web, "src/assets/brand/lockup.svg"), "utf8");
const lockupDark = readFileSync(join(web, "src/assets/brand/lockup-on-dark.svg"), "utf8");
const font = (f: string, family: string, weight: number) => {
  const dir = join(web, "node_modules/@fontsource", f, "files", `${f}-latin-${weight}-normal.woff2`);
  return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(dir).toString("base64")})}`;
};

// ---- words ------------------------------------------------------------------------------------------------
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const short = (n: string) => n.split("/").at(-1)!;
const now = Date.parse(NOW);
const hours = (at: string) => (now - Date.parse(at)) / 3_600_000;
const part = (at: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...o }).format(new Date(at));
const dayOf = (at: string) => part(at, { dateStyle: "short" });
/** A time of day; `about` rounds it to the hour when it's within ten minutes of one. */
const clock = (at: string, about = false) => {
  const t = Date.parse(at), h = Math.round(t / 3_600_000) * 3_600_000;
  return part(new Date(about && Math.abs(t - h) <= 600_000 ? h : t).toISOString(), { hour: "numeric", minute: "2-digit" }).replace(":00", "");
};
/** When, as a person says it: "at 7:07 AM", "at 10:58 last night". */
const when = (at: string, about = false) => {
  if (dayOf(at) === dayOf(NOW)) return clock(at, about);
  const h = Number(part(at, { hour: "numeric", hourCycle: "h23" }));
  return h >= 17 && hours(at) < 24 ? `${clock(at, about).replace(/ [AP]M/, "")} last night` : `${clock(at)} ${part(at, { weekday: "long" })}`;
};
const usd = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`);
const WORDS = ["No", "One", "Two", "Three", "Four", "Five"];
const num = (n: number) => WORDS[n] ?? String(n);

// ---- parts ------------------------------------------------------------------------------------------------
const icon = (n: string, size = 16) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${ICONS[n]}</svg>`;
const mark = (name: string, size: number, cls = "") => {
  const c = critter(name, false, size, critterId());
  return `<span class="mark ${cls}" style="--size:${size}px" aria-hidden="true">${c.day}${c.night}</span>`;
};
const who = (w: Who | { name: string }) => `<a class="who" href="#">${mark(w.name, 20)}${esc(short(w.name))}</a>`;
const link = (text: string, cls = "") => `<a href="#" class="${cls}">${esc(text)}</a>`;
const button = (text: string, primary = false) => `<a href="#" class="btn${primary ? " primary" : ""}">${esc(text)}</a>`;

interface Trouble { readonly tone: "bad" | "held"; readonly icon: string; readonly title: string; readonly body: string; readonly act: string; readonly brief: string }

/** What's gone wrong, one entry per cause: a failing branch and the stopped agent whose commit broke it are one. */
function troubles(c: Case): Trouble[] {
  const out: Trouble[] = [];
  const told = new Set<string>();
  const incidents = c.stops === "unread" ? [] : c.stops.incidents;
  for (const r of c.repos === "unread" ? [] : c.repos) {
    const k = r.checks;
    if (r.archived || k === null || k.state !== "failing") continue;
    const by = k.commit?.by.name;
    const stopped = incidents.find((i) => i.about?.name === by);
    const main = `${esc(r.name)}’s main is failing`;
    if (k.on !== null)
      out.push({ tone: "held", icon: "tools", title: main, body: `Since ${when(k.since)}. ${who(k.on.by)} is on it in <a href="#">#${k.on.number}</a>: “${esc(k.on.title)}.”${k.newer ? " A newer commit is being checked." : ""}`, act: "", brief: `${esc(short(k.on.by.name))} is fixing ${esc(short(r.name))}` });
    else {
      if (stopped) told.add(stopped.cause + by);
      out.push({
        tone: "bad",
        icon: "x",
        title: main,
        body: `Since ${when(k.since)}, with ${who({ name: by! })}’s “${esc(k.commit!.message)}”. ${stopped ? `It stopped on a failed turn just before, and nothing` : "Nothing"} is open for this yet.`,
        act: stopped ? button(`Restart ${short(by!)}`) : button("Open an issue"),
        brief: `main is failing in ${esc(short(r.name))}`,
      });
    }
  }
  for (const i of incidents) {
    const name = i.about?.name ?? "";
    if (told.has(i.cause + name)) continue;
    const said = c.agents.find((a) => a.name === name)?.said;
    if (i.cause === "budget")
      out.push({ tone: "bad", icon: "stop", title: `${esc(short(name))}’s budget ran out`, body: `At ${when(i.since)}. ${who({ name })} and the ${i.agents_count - 1} agents it leads stopped there, and go on from it once there’s more.`, act: button("Add to its budget"), brief: `${esc(short(name))}’s team is out of budget` });
    else
      out.push({ tone: "bad", icon: "stop", title: `${esc(short(name))} stopped at ${when(i.since)}`, body: `A turn failed while it was on this: “${esc(said ?? "")}” It picks up from there when it’s restarted.`, act: button(`Restart ${short(name)}`), brief: `${esc(short(name))} stopped` });
  }
  return out.sort((a, b) => Number(a.tone === "held") - Number(b.tone === "held"));
}

const usualOf = (c: Case) => {
  if (c.spend === "unread") return null;
  const d = c.spend.days.slice(0, -1).map((x) => x.usd).sort((x, y) => x - y);
  const usual = d[Math.floor(d.length / 2)]!;
  return { usual, times: c.spend.today_usd / usual };
};
const cap = (x: string) => (/^[a-z]+(-|\b.*(stopped|’s))/.test(x) && !x.startsWith("main") ? x : x[0]!.toUpperCase() + x.slice(1));

/** The one answer. */
function answer(c: Case, t: Trouble[]): string {
  const bad = t.filter((x) => x.tone === "bad");
  const landed = c.landed === "unread" ? [] : c.landed.outcomes;
  const best = landed.find((o) => o.done !== null && o.yours) ?? landed[0];
  const low = (x: string) => x[0]!.toLowerCase() + x.slice(1);
  if (bad.length === 0) return `It’s going well. <span>${best ? `<a href="#">${esc(best.title)}</a>${best.done ? ", a goal of yours, done" : " now"}.` : ""}</span>`;
  const u = usualOf(c);
  if (landed.length === 0) return `Nothing has landed since ${when(c.visit.previous!, true)}. <span>${cap(bad.map((x) => x.brief).join(", "))}${u && u.times > 2 ? `, and spend is ${num(Math.round(u.times)).toLowerCase()} times the usual` : ""}.</span>`;
  return `${cap(bad.map((x) => x.brief).join(", and "))}. <span>The rest is moving${best?.done ? `, and <a href="#">${esc(low(best.title))}</a>` : ""}.</span>`;
}

const stuck = (c: Case, n: string) => c.agents.find((a) => a.name === n)?.state === "stuck";

/** With few agents, what went wrong is said on the agent it happened to, so nothing is said twice. */
function why(c: Case, name: string): string {
  const i = c.stops === "unread" ? undefined : c.stops.incidents.find((x) => x.agents.includes(name));
  return i === undefined ? "" : `<p class="why">A turn failed at ${when(i.since)}. It picks up from there.</p><p class="act">${button(`Restart ${short(name)}`)}</p>`;
}

/** The team, as a picture: everyone the person answers for, under the lead they work for. */
function team(c: Case): string {
  const tops = c.agents.filter((a) => a.lead === c.person.login);
  if (c.agents.length <= 6)
    return `<ul class="few">${tops.map((a) => `<li class="${a.state}">${mark(a.name, 48, a.state === "working" ? "" : "asleep")}<div><p><a href="#" class="name">${esc(a.display)}</a> <span class="st ${a.state}">${a.state === "working" ? "Working" : "Stopped"}</span></p><p class="said">${esc(a.said ?? "")}</p>${why(c, a.name)}</div></li>`).join("")}</ul>`;
  const unread = c.stops === "unread" ? [] : c.stops.left_out;
  return `<ul class="squads">${tops
    .map((l) => {
      const kids = c.agents.filter((a) => a.lead === l.name);
      const all = [l, ...kids];
      const out = all.filter((a) => a.state === "stuck").length;
      return `<li><a href="#"><span class="pack">${mark(l.name, 36, l.state === "working" ? "lead" : "lead asleep")}<span class="kids">${kids.map((k) => mark(k.name, 18, k.state === "working" ? "" : k.state === "stuck" ? "asleep" : "off")).join("")}</span></span><span class="cap"><b>${esc(l.display)}</b> <span class="${out > 0 ? "out" : ""}">${out === 0 ? `${kids.filter((k) => k.state !== "stopped-by-choice").length + 1} working` : out === all.length ? `all ${out} stopped` : `${out} of ${all.length} stopped`}</span></span></a></li>`;
    })
    .join("")}${unread.map((u) => `<li class="unread"><span class="cap"><b>${esc(u.owner)}</b> <span>couldn’t be read just now. <a href="#">Try again</a></span></span></li>`).join("")}</ul>`;
}

const STATUS: Record<string, [string, string]> = { Done: ["check-circle", "done"], "In review": ["eye", "going"], "In Progress": ["dot-fill", "going"], Todo: ["issue-draft", "todo"] };
/** A card that's done and in "Done since" already: said once, there. */
const landedHere = (c: Case, k: { status: string; repo: string; number: number }) => k.status === "Done" && c.landed !== "unread" && c.landed.outcomes.some((o) => o.repo === k.repo && o.number === k.number);
function order(c: Case): string {
  if (c.order === null || c.order === "unread") return "";
  return `<section class="sheet order"><h2><a href="#">${esc(c.order.project)}</a></h2><ol>${c.order.cards
    .filter((k) => !landedHere(c, k))
    .map((k) => {
      const halted = k.status !== "Done" && k.on.length > 0 && k.on.every((w) => stuck(c, w.name));
      const still = k.status !== "Done" && k.on.length === 0 && hours(k.moved) > 24;
      const [ic, tone] = halted ? ["stop", "halt"] : STATUS[k.status]!;
      const state = halted ? "Stopped with the budget" : still ? `No change in ${Math.floor(hours(k.moved) / 24)} days, nobody on it` : k.status === "Done" ? "Done" : k.status === "In review" ? "In review" : "In progress";
      return `<li class="${tone}">${icon(ic!)}<div><a href="#" class="t">${esc(k.title)}</a><p class="meta"><span class="s">${state}</span>${k.on.length > 0 ? `<span class="on">${k.on.map((w) => who(w)).join("")}</span>` : ""}</p></div></li>`;
    })
    .join("")}</ol></section>`;
}

function done(c: Case): string {
  if (c.landed === "unread") return "";
  const since = when(c.visit.previous!, true);
  if (c.landed.outcomes.length === 0) return "";
  const cards = c.order === null || c.order === "unread" ? [] : c.order.cards;
  return `<section class="sheet done"><h2>Done since ${since}</h2><ul>${c.landed.outcomes
    .map((o) => {
      const tryIt = c.ready === "unread" ? undefined : c.ready.entries.find((e) => e.kind === "result" && e.subject.title === o.title);
      const whole = o.done !== null || cards.every((k) => k.number !== o.number || k.repo !== o.repo);
      return `<li class="${o.done ? "goal" : ""}">${icon(whole ? "check" : "git-merge")}<div><a href="#" class="t">${esc(o.title)}</a>${o.done ? `<p class="meta">Your goal. ${esc(short(o.done.by.name))} called it done.</p>` : `<p class="meta">${whole ? "" : "More of it landed · "}${esc(o.repo)} · ${o.pulls === 1 ? "1 pull request" : `${o.pulls} pull requests`}</p>`}${tryIt ? `<p class="quote">${esc(tryIt.words!.text)}</p>` : ""}</div></li>`;
    })
    .join("")}</ul></section>`;
}

const KIND: Record<string, string> = { review: "git-pull-request", mention: "comment", key: "key", run: "play", assigned: "issue-opened" };
function look(c: Case): string {
  if (c.ready === "unread") return "";
  const es = c.ready.entries.filter((e) => e.kind !== "result");
  if (es.length === 0) return "";
  return `<section class="sheet look"><h2>Worth a look</h2><ul>${es
    .map((e) => `<li>${icon(KIND[e.kind]!)}<div><a href="#" class="t">${esc(e.kind === "key" ? "A Stripe test key for refunds" : e.subject.title)}</a><p class="quote">${esc(e.words!.text.replace(/^@\w+ /, ""))}</p><p class="meta">${who(e.askedBy)}${e.alike ? `<a href="#">More like it in ${esc(e.repo)}</a>` : ""}</p></div></li>`)
    .join("")}</ul></section>`;
}

/** What it costs: today against the days before it, in one line and one small drawing. */
function cost(c: Case): string {
  if (c.spend === "unread") return "";
  const s = c.spend;
  const before = s.days.slice(0, -1);
  const sorted = [...before].map((d) => d.usd).sort((a, b) => a - b);
  const usual = sorted[Math.floor(sorted.length / 2)]!;
  const high = s.today_usd > 2 * usual;
  const max = Math.max(...s.days.map((d) => d.usd));
  const left = s.left_usd === null ? "" : `${usd(s.left_usd)} left`;
  const out = s.runs_out_at === null ? "" : `, about ${Math.round(-hours(s.runs_out_at) / 24)} days at this pace`;
  const none = c.landed !== "unread" && c.landed.outcomes.length === 0;
  const lead = s.leads.filter((l) => l.left_usd === 0).map((l) => `${short(l.agent.name)} has $0 left.`).join(" ");
  const words = high ? `<strong>${num(Math.round(s.today_usd / usual))} times the usual ${usd(usual)} a day</strong>${none ? ", with nothing landed. fixer is stopped, so it’s notes" : ""}.` : `Usually about ${usd(Math.round(usual))} for a whole day. ${lead}`;
  return `<section class="sheet cost${high ? " high" : ""}"><h2>Spend</h2><div class="money"><p class="big">${usd(s.today_usd)}<span> today so far</span></p><p class="left">${left}${out}</p></div><div class="bars" role="img" aria-label="Spend a day over the last eight days: ${s.days.map((d) => usd(d.usd)).join(", ")}">${s.days.map((d, i) => `<span class="${i === s.days.length - 1 ? "today" : ""}"><i style="height:${Math.max(4, Math.round((d.usd / max) * 100))}%"></i><b>${new Intl.DateTimeFormat("en-US", { weekday: "narrow", timeZone: "UTC" }).format(new Date(d.date))}</b></span>`).join("")}</div><p class="meta">${words} An estimate, at list prices.</p></section>`;
}

function body(c: Case): string {
  const t = troubles(c);
  const few = c.agents.length <= 6;
  const working = c.agents.filter((a) => a.state === "working").length;
  const s = c.spend === "unread" ? null : c.spend;
  const glance = [
    few ? "" : `<a href="#">${working} agents</a> working`,
    s ? `<a href="#">${usd(s.today_usd)}</a> spent today${s.left_usd === null ? "" : `, ${usd(s.left_usd)} left`}` : "",
  ].filter((x) => x !== "").join(" · ");
  return `<main class="${few ? "small" : "large"} ${t.length > 0 ? "day-bad" : "day-good"}">
  <header class="hero"><div class="words"><p class="kicker">Since ${when(c.visit.previous!, true)} <a href="#">Look further back</a></p><h1>${answer(c, t)}</h1><p class="glance">${glance}</p></div><div class="team" aria-label="Your agents">${team(c)}</div></header>
  ${t.length > 0 && !few ? `<section class="troubles n${t.length}" aria-label="What’s gone wrong">${t.map((x) => `<article class="${x.tone}"><span class="tile">${icon(x.icon)}</span><div><h2>${x.title}</h2><p>${x.body}</p>${x.act ? `<p class="act">${x.act}</p>` : ""}</div></article>`).join("")}</section>` : ""}
  <div class="parts">${order(c)}${done(c)}${look(c)}${cost(c)}</div></main>`;
}

ICONS.tools = ICONS.sync;
const css = readFileSync(join(import.meta.dirname, "home.css"), "utf8");
const page = (c: Case) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Home · githost</title><style>${[400, 500, 600].map((w) => font("red-hat-text", "Red Hat Text", w)).join("")}${tokens}${css}</style><body><nav class="top"><button aria-label="Menu">${icon("three-bars")}</button><span class="brand day">${lockup}</span><span class="brand night">${lockupDark}</span><span class="sect"><a href="#" aria-current="page">Home</a><a href="#">Agents</a><a href="#">Repositories</a><a href="#">Projects</a></span><span class="end">${icon("search")}${icon("plus")}${icon("bell")}<span class="me">${critter(c.person.login, true, 28, critterId()).day}</span></span></nav>${body(c)}</body></html>`;

const { webkit } = createRequire(join(process.env.PLAYWRIGHT!, "package.json"))("playwright-core");
const browser = await webkit.connect(process.env.PROGRAM_WEBKIT);
const only = process.argv[2];
await Promise.all(
  Object.entries(CASES).filter(([n]) => only === undefined || n === only).map(async ([name, c]) => {
    const html = page(c);
    writeFileSync(join(import.meta.dirname, "out", `${name}.html`), html);
    for (const [width, height] of [[390, 844], [1440, 900]] as const)
      for (const scheme of ["light", "dark"] as const) {
        const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, deviceScaleFactor: width === 390 ? 2 : 1 });
        const p = await ctx.newPage();
        await p.setContent(html); await p.evaluate(() => document.fonts.ready);
        const shot = (suffix: string, fullPage: boolean) => p.screenshot({ path: join(import.meta.dirname, "out", `${name}.${width}${scheme === "dark" ? ".dark" : ""}${suffix}.png`), fullPage });
        await shot("", false);
        if (scheme === "light") await shot(".whole", true);
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (over > 0) console.log(`${name} ${width}: ${over}px too wide`);
        await ctx.close();
      }
  }),
);
await browser.close();
