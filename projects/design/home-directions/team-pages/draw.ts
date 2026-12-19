// team-pages' direction for Home: each case in ../data.ts drawn as a page, in githost's own tokens and fonts.
//
//   node draw.ts <githost clone> <out dir>      → <out dir>/<case>.html, one per case
//
// The idea: the first screen answers "can I leave it?" in a sentence, and the width at 1440 holds the five
// things side by side rather than one column: what's wrong and who's on it, then what's ready for the person,
// on the left; how the work is going, what landed and what it costs, on the right. Each problem carries,
// beside it, who's on it in their own words, or that nobody is, and the one act that helps. A stop someone
// chose is a state, not a fault: it shows only in the count of who's stopped, by whom. The team itself is
// /agents': Home names an agent only where it explains a line, and links there for the rest.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CASES, NOW, TIME_ZONE, type Case, type Who } from "../data.ts";

const [githost, out] = process.argv.slice(2);
if (githost === undefined || out === undefined) throw new Error("usage: node draw.ts <githost clone> <out dir>");

const tokens = readFileSync(join(githost, "apps/web/src/styles/tokens.css"), "utf8");
const font = (pkg: string, file: string) =>
  pathToFileURL(resolve(githost, "apps/web/node_modules/@fontsource", pkg, "files", file)).href;
const fonts = [
  ["Red Hat Text", "red-hat-text", 400],
  ["Red Hat Text", "red-hat-text", 500],
  ["Red Hat Text", "red-hat-text", 600],
  ["JetBrains Mono", "jetbrains-mono", 400],
] as const;
const faces = fonts
  .map(([family, pkg, w]) => `@font-face { font-family: "${family}"; font-weight: ${w}; font-display: block; src: url("${font(pkg, `${pkg}-latin-${w}-normal.woff2`)}") format("woff2"); }`)
  .join("\n");

// ---- words ------------------------------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const now = Date.parse(NOW);
const local = (iso: string) => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "numeric", hour12: false, day: "numeric" }).formatToParts(new Date(iso));
  return { hour: Number(parts.find((p) => p.type === "hour")!.value) % 24, day: Number(parts.find((p) => p.type === "day")!.value) };
};
/** "6 last night", "8 this morning": the hour on the reader's clock, rounded, said as a person would. */
function at(iso: string): string {
  const t = Date.parse(iso) + 30 * 60_000;
  const { hour, day } = local(new Date(t).toISOString());
  const today = local(NOW).day;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  if (day === today) return hour < 12 ? `${h12} this morning` : hour < 17 ? `${h12} this afternoon` : `${h12} this evening`;
  return hour >= 17 || hour < 4 ? `${h12} last night` : hour < 12 ? `${h12} yesterday morning` : `${h12} yesterday afternoon`;
}
/** "40 minutes", "2 hours", "2 days". */
function span(iso: string): string {
  const m = Math.round((now - Date.parse(iso)) / 60_000);
  if (m < 60) return `${m} minutes`;
  const h = Math.round(m / 60);
  if (h < 36) return h === 1 ? "an hour" : `${h} hours`;
  return `${Math.round(h / 24)} days`;
}
const usd = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(2)}`);
const short = (name: string) => name.split("/").at(-1)!;
const who = (w: Who) => `<a class="${w.type}" href="#">${esc(w.display ?? short(w.name))}</a>`;
const agentLink = (name: string) => `<a class="agent" href="#">${esc(short(name))}</a>`;
const times = (n: number) => (n < 1.5 ? "about the usual" : n < 2.5 ? "twice the usual" : n < 3.5 ? "three times the usual" : `${Math.round(n)} times the usual`);
const median = (xs: readonly number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? 0 : s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};

// ---- what the case says -----------------------------------------------------------------------------------

interface Problem {
  readonly tone: "danger" | "attention";
  readonly what: string;
  readonly detail: string;
  /** Who's on it, in their own words, or that nobody is. */
  readonly on: string;
  readonly act: { readonly label: string; readonly primary: boolean };
}

function problems(c: Case): Problem[] {
  const list: Problem[] = [];
  const order = c.order === "unread" || c.order === null ? null : c.order;
  const repos = c.repos === "unread" ? [] : c.repos;
  const said = (name: string) => c.agents.find((a) => a.name === name)?.said ?? null;
  const stops = c.stops === "unread" ? null : c.stops;
  const failedBy = new Set<string>();
  for (const r of repos) {
    const k = r.checks;
    if (r.archived || k === null || k.state !== "failing") continue;
    const blocked = order?.cards.filter((card) => card.repo === r.name && card.status !== "Done") ?? [];
    const culprit = k.commit?.by.name;
    // The agent whose commit turned it, stopped on its own failure: one line, not two.
    const stopped = stops?.incidents.find((i) => i.cause === "turn-failed" && i.about?.name === culprit);
    if (stopped !== undefined && culprit !== undefined) failedBy.add(culprit);
    list.push({
      tone: k.on === null ? "danger" : "attention",
      what: `${esc(r.name)}'s main: failing for ${span(k.since)}`,
      detail: [
        k.commit !== null ? `Since ${who(k.commit.by)}'s “${esc(k.commit.message)}”.` : "",
        blocked.length > 0 ? ` ${blocked.map((b) => `<a href="#">${esc(b.title)}</a>`).join(" and ")} can't land until it passes.` : "",
      ].join(""),
      on:
        k.on !== null
          ? `<p class="by">${who(k.on.by)} is on it in <a href="#">#${k.on.number}</a></p><blockquote>${esc(k.on.words)}</blockquote>`
          : `<p class="by none">Nobody is on it.${stopped !== undefined ? ` ${agentLink(culprit!)} stopped on a failed turn just before.` : ""}</p>`,
      act: k.on !== null ? { label: `Open #${k.on.number}`, primary: false } : stopped !== undefined ? { label: `Restart ${short(culprit!)}…`, primary: true } : { label: "Open the run", primary: true },
    });
  }
  for (const i of stops?.incidents ?? []) {
    if (i.cause === "turn-failed" && i.about !== null && failedBy.has(i.about.name)) continue;
    const held = order?.cards.filter((card) => card.status !== "Done" && card.on.some((o) => i.agents.includes(o.name))) ?? [];
    if (i.cause === "budget") {
      const lead = i.about?.name ?? i.agents[0]!;
      const others = i.agents_count - 1;
      list.push({
        tone: "danger",
        what: `${agentLink(lead)}'s budget ran out <span class="nb">at ${at(i.since)}</span>`,
        detail: `${held.length > 0 ? `${held.map((b) => `<a href="#">${esc(b.title)}</a>`).join(" and ")} ${held.length > 1 ? "are" : "is"} on hold.` : ""}`,
        on: `<p class="by none">${agentLink(lead)}${others > 0 ? ` and the ${others} agents it started` : ""} stopped. They go on where they were once it has more.</p>`,
        act: { label: "Add to the budget…", primary: true },
      });
    } else {
      const a = i.about?.name ?? i.agents[0]!;
      const last = said(a);
      list.push({
        tone: "danger",
        what: `${agentLink(a)} stopped on a failed turn <span class="nb">at ${at(i.since)}</span>`,
        detail: `${held.length > 0 ? `${held.map((b) => `<a href="#">${esc(b.title)}</a>`).join(" and ")} ${held.length > 1 ? "are" : "is"} on hold. ` : ""}Its transcript says what failed.`,
        on: `<p class="by none">Nobody is on it: it goes on when it's restarted.</p>${last !== null ? `<p class="last">It was ${esc(last.charAt(0).toLowerCase() + last.slice(1))}</p>` : ""}`,
        act: { label: `Restart ${short(a)}…`, primary: true },
      });
    }
  }
  // Spend that stands out, with whoever is spending it.
  const sp = c.spend === "unread" ? null : c.spend;
  if (sp !== null) {
    const before = sp.days.slice(0, -1).map((d) => d.usd);
    const usual = median(before.slice(-7));
    if (usual > 0 && sp.today_usd > 2 * usual) {
      const on = c.agents.filter((a) => a.state === "working");
      const busy = on.length === 1 && on[0]!.said !== null ? on[0] : undefined;
      list.push({
        tone: "attention",
        what: `${usd(sp.today_usd)} spent since midnight, <span class="nb">${times(sp.today_usd / usual)}</span>`,
        detail: `Yesterday was ${usd(sp.days.at(-2)!.usd)}, and the days before about ${usd(usual)}.${busy !== undefined ? ` ${agentLink(busy.name)} is the only one working.` : ""}`,
        on: busy !== undefined ? `<p class="by">${agentLink(busy.name)} is on:</p><blockquote>${esc(busy.said!)}</blockquote>` : `<p class="by none">Nothing says why.</p>`,
        act: { label: busy !== undefined ? `Open ${short(busy.name)}` : "See the spend", primary: false },
      });
    }
  }
  return list
    .sort((a, b) => (a.tone === b.tone ? 0 : a.tone === "danger" ? -1 : 1))
    .map((p, i) => ({ ...p, act: { ...p.act, primary: i === 0 && p.act.primary } }));
}

/** The one answer: a sentence or two on whether they can leave it. */
function answer(c: Case, ps: readonly Problem[]): { tone: "ok" | "danger" | "attention"; head: string; sub: string } {
  const since = c.visit.previous === null ? "today" : `since ${at(c.visit.previous)}`;
  const working = c.agents.filter((a) => a.state === "working").length;
  const landed = c.landed === "unread" ? null : c.landed;
  const sp = c.spend === "unread" ? null : c.spend;
  const goal = landed?.outcomes.find((o) => o.done !== null);
  const pulls = landed?.pulls_count ?? 0;
  const tryIt = goal !== undefined && c.ready !== "unread" && c.ready.entries.some((e) => e.kind === "result" && e.subject.title === goal.title);
  const landedWords = pulls === 0 ? `Nothing has landed ${since}` : `${pulls === 1 ? "One pull request" : `${pulls} pull requests`} landed ${since}`;
  const spent = sp === null ? "" : ` ${usd(sp.today_usd)} spent today.`;
  const stops = c.stops === "unread" ? null : c.stops;
  if (ps.length === 0) {
    const names = c.agents.length <= 3 ? c.agents.map((a) => agentLink(a.name)).join(" and ") : null;
    return {
      tone: "ok",
      head: `Nothing's wrong. ${names !== null ? `${names} are both working` : `${working} agents are working`}${goal !== undefined ? `, and ${esc(goal.title.charAt(0).toLowerCase() + goal.title.slice(1))}${tryIt ? ", ready to try" : ""}` : ""}.`,
      sub: `${landedWords}.${passing(c)}`,
    };
  }
  const budget = stops?.incidents.find((i) => i.cause === "budget");
  const failing = (c.repos === "unread" ? [] : c.repos).filter((r) => !r.archived && r.checks?.state === "failing");
  const unattended = failing.filter((r) => r.checks!.on === null);
  const lone = stops?.incidents.find((i) => i.cause === "turn-failed");
  if (budget !== undefined) {
    const lead = budget.about?.name ?? budget.agents[0]!;
    const host = unattended[0];
    const fixing = failing.find((r) => r.checks!.on !== null);
    const unread = stops?.left_out.map((l) => l.owner) ?? [];
    return {
      tone: "danger",
      head: host !== undefined
        ? `Two things need you: ${esc(host.name)}'s main has failed for ${span(host.checks!.since)} with nobody on it, and ${agentLink(lead)}'s budget ran out at ${at(budget.since)}.`
        : `${agentLink(lead)}'s budget ran out at ${at(budget.since)}, and the work under it has stopped.`,
      sub: `${fixing !== undefined ? `${esc(fixing.name)}'s main is failing too, and ${who(fixing.checks!.on!.by)} is fixing it.` : ""} ${working} agents are still working${goal !== undefined ? `, and ${esc(goal.title.charAt(0).toLowerCase() + goal.title.slice(1))}${tryIt ? ", ready to try" : ""}` : ""}.${unread.length > 0 ? ` ${unread.map(esc).join(" and ")} couldn't be read.` : ""}`,
    };
  }
  if (lone !== undefined) {
    const a = lone.about?.name ?? lone.agents[0]!;
    const spendLine = ps.find((p) => p.what.includes("spent since midnight"));
    return {
      tone: "danger",
      head: `${agentLink(a)} stopped at ${at(lone.since)} on a failed turn, and ${pulls === 0 ? "nothing has landed since" : `${pulls} landed`}.`,
      sub: spendLine !== undefined ? `${c.agents.filter((x) => x.state === "working").map((x) => agentLink(x.name)).join(" and ")} is still working, and today's spend is already ${times((c.spend as { today_usd: number }).today_usd / median((c.spend as { days: { usd: number }[] }).days.slice(0, -1).slice(-7).map((d) => d.usd)))}.` : `${landedWords}.${spent}`,
    };
  }
  return { tone: "attention", head: `${ps.length} things need a look.`, sub: `${landedWords}.${spent}` };
}
/** " Every main passes." where every live repository's default branch with checks passes. */
function passing(c: Case): string {
  if (c.repos === "unread") return "";
  const live = c.repos.filter((r) => !r.archived && r.checks !== null && r.checks.state !== "none");
  return live.length > 0 && live.every((r) => r.checks!.state === "passing") ? (live.length === 1 ? " Its main passes." : " Every main passes.") : "";
}
const order = (c: Case) => (c.order === "unread" || c.order === null ? null : c.order.project);

// ---- the parts --------------------------------------------------------------------------------------------

const icon = {
  ok: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>`,
  stop: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.47.22A.75.75 0 0 1 5 0h6a.75.75 0 0 1 .53.22l4.25 4.25c.141.14.22.331.22.53v6a.75.75 0 0 1-.22.53l-4.25 4.25A.75.75 0 0 1 11 16H5a.75.75 0 0 1-.53-.22L.22 11.53A.75.75 0 0 1 0 11V5a.75.75 0 0 1 .22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/></svg>`,
  alert: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/></svg>`,
};

function problemsPart(ps: readonly Problem[], c: Case): string {
  const unread = [c.stops, c.spend].flatMap((x) => (x === "unread" ? [] : x.left_out)).filter((l, i, all) => all.findIndex((m) => m.owner === l.owner) === i);
  if (ps.length === 0 && unread.length === 0) return "";
  return `<section class="wrong" aria-labelledby="wrong-h">
    <header class="ph"><h2 id="wrong-h">What's wrong</h2><span class="sub">and who's on it</span></header>
    <ul>
      ${ps
        .map(
          (p) => `<li class="pr ${p.tone}">
        <span class="mk">${p.tone === "danger" ? icon.stop : icon.alert}</span>
        <div class="what"><p class="t">${p.what}</p><p class="d">${p.detail}</p></div>
        <div class="on">${p.on}</div>
        <div class="act"><a class="btn${p.act.primary ? " primary" : ""}" href="#">${esc(p.act.label)}</a></div>
      </li>`,
        )
        .join("")}
      ${unread.map((u) => `<li class="pr unread"><span class="mk">${icon.alert}</span><div class="what"><p class="t">${esc(u.owner)} couldn't be read just now</p><p class="d">This page is everything but ${esc(u.owner)}.</p></div><div class="on"></div><div class="act"><a class="btn" href="#">Try again</a></div></li>`).join("")}
    </ul>
  </section>`;
}

const READY_WORDS = {
  review: (e: ReadyEntry) => `${who(e.askedBy)} asked for your review of`,
  result: (e: ReadyEntry) => `${who(e.askedBy)} says this is done:`,
  key: (e: ReadyEntry) => `${who(e.askedBy)} asks for a key,`,
  mention: (e: ReadyEntry) => `${who(e.askedBy)} mentioned you on`,
  assigned: (e: ReadyEntry) => `${who(e.askedBy)} assigned you`,
  run: (e: ReadyEntry) => `${who(e.askedBy)} asks you to approve`,
} as const;
const READY_ACT = { review: "Review", result: "Try it", key: "Add the key", mention: "Reply", assigned: "Open", run: "Approve…" } as const;
type ReadyEntry = Exclude<Case["ready"], "unread">["entries"][number];

function readyPart(c: Case): string {
  const r = c.ready === "unread" ? null : c.ready;
  const items = r?.entries ?? [];
  if (r !== null && items.length === 0) return "";
  return `<section class="card" aria-labelledby="ready-h">
    <header class="ph"><h2 id="ready-h">Ready for you</h2><a class="more" href="#">Notifications</a></header>
    ${
      r === null
        ? `<p class="empty">This couldn't be read just now.</p>`
        : items.length === 0
          ? ``
          : `<ul>${items
              .map(
                (e) => `<li class="rd">
          <div class="body">
            <p class="t">${READY_WORDS[e.kind](e)} <a class="title" href="#">${esc(e.subject.title)}</a> <span class="ref">${esc(e.repo)}${e.subject.number !== undefined ? `#${e.subject.number}` : ""}</span></p>
            ${e.words !== null ? `<blockquote>${esc(e.words.text)}</blockquote>` : ""}
            ${e.alike ? `<p class="alike"><a href="#">More like it in ${esc(e.repo)}</a></p>` : ""}
          </div>
          <a class="btn" href="#">${READY_ACT[e.kind]}</a>
        </li>`,
              )
              .join("")}</ul>`
    }
  </section>`;
}

function goingPart(c: Case): string {
  const o = c.order === "unread" ? null : c.order;
  if (o === null) {
    // No Project: with a few agents, each is simply there with what it's doing.
    if (c.agents.length > 5) return "";
    return `<section class="card" aria-labelledby="going-h">
      <header class="ph"><h2 id="going-h">What they're on</h2><a class="more" href="#">Agents</a></header>
      <ul>${c.agents
        .map(
          (a) => `<li class="ag"><span class="dot ${a.state}"></span><div><p class="t">${agentLink(a.name)} <span class="state">${a.state === "working" ? "working" : a.state === "stuck" ? "stopped" : a.state === "stopped-by-choice" ? "stopped" : "resting"}</span></p>${a.said !== null ? `<p class="said">${esc(a.said)}</p>` : ""}</div></li>`,
        )
        .join("")}</ul>
    </section>`;
  }
  return `<section class="card" aria-labelledby="going-h">
    <header class="ph"><h2 id="going-h">${esc(o.project)}</h2><a class="more" href="#">The board</a></header>
    <ul>${o.cards
      .map((k) => {
        const stale = k.status !== "Done" && now - Date.parse(k.moved) > 36 * 3_600_000;
        const stopped = k.said?.startsWith("Stopped") === true;
        return `<li class="cd">
        <span class="st st-${k.status.replace(/ /g, "-").toLowerCase()}">${k.status === "Done" ? icon.ok : ""}</span>
        <div>
          <p class="t"><a class="title" href="#">${esc(k.title)}</a></p>
          <p class="meta">${k.on.length > 0 ? k.on.map(who).join(", ") : `<span class="${stale ? "warn" : ""}">Nobody on it</span>`}${stale ? ` <span class="warn">· no change in ${span(k.moved)}</span>` : ` · <span class="${stopped ? "bad" : ""}">${k.status === "Done" ? "done" : "moved"} ${span(k.moved)} ago</span>`}</p>
          ${k.said !== null && stopped ? `<p class="said${stopped ? " bad" : ""}">${esc(k.said)}</p>` : ""}
        </div>
      </li>`;
      })
      .join("")}</ul>
  </section>`;
}

function landedPart(c: Case): string {
  const l = c.landed === "unread" ? null : c.landed;
  if (l !== null && l.outcomes.length === 0) return "";
  const since = c.visit.previous === null ? "today" : `since ${at(c.visit.previous)}`;
  return `<section class="card" aria-labelledby="landed-h">
    <header class="ph"><h2 id="landed-h">Landed ${since}</h2>${l !== null && l.pulls_count > 0 ? `<a class="more" href="#">All ${l.pulls_count}</a>` : ""}</header>
    ${
      l === null
        ? `<p class="empty">This couldn't be read just now.</p>`
        : l.outcomes.length === 0
          ? `<p class="empty">Nothing has landed ${since}.</p>`
          : `<ul class="two">${l.outcomes
              .slice(0, 6)
              .map(
                (o) => `<li class="ld">
          <span class="lm${o.done !== null ? " done" : ""}">${icon.ok}</span>
          <div><p class="t"><a class="title" href="#">${esc(o.title)}</a></p>
          <p class="meta">${o.done !== null ? `Done, called by ${who(o.done.by)} · ` : ""}${o.pulls === 1 ? "1 pull request" : `${o.pulls} pull requests`} · ${span(o.last)} ago</p></div>
        </li>`,
              )
              .join("")}</ul>`
    }
  </section>`;
}

function spendPart(c: Case): string {
  const s = c.spend === "unread" ? null : c.spend;
  if (s === null) return `<section class="card" aria-labelledby="spend-h"><header class="ph"><h2 id="spend-h">Spend</h2></header><p class="empty">This couldn't be read just now.</p></section>`;
  const max = Math.max(...s.days.map((d) => d.usd), 1);
  const usual = median(s.days.slice(0, -1).slice(-7).map((d) => d.usd));
  const week = s.days.slice(-7).reduce((n, d) => n + d.usd, 0);
  const bars = s.days
    .map((d, i) => {
      const h = Math.max(2, Math.round((d.usd / max) * 44));
      const today = i === s.days.length - 1;
      return `<rect x="${i * 22}" y="${48 - h}" width="16" height="${h}" rx="2" class="${today ? (usual > 0 && d.usd > 2 * usual ? "hot" : "today") : ""}"><title>${d.date}: ${usd(d.usd)}</title></rect>`;
    })
    .join("");
  return `<section class="card" aria-labelledby="spend-h">
    <header class="ph"><h2 id="spend-h">Spend</h2><span class="sub">estimated</span></header>
    <div class="spend">
      <div><p class="big">${usd(s.today_usd)} <span>today</span></p>
      <p class="meta">${usd(week)} this week${s.left_usd !== null ? `<br>${usd(s.left_usd)} left` : ""}${s.runs_out_at !== null ? `<br><span class="warn">runs out in about ${span(new Date(2 * now - Date.parse(s.runs_out_at)).toISOString())}</span>` : ""}</p></div>
      <svg class="bars" viewBox="0 0 172 48" role="img" aria-label="Spend each day for eight days, today last">${bars}</svg>
    </div>
    ${
      s.leads.length > 0
        ? `<ul class="leads">${s.leads
            .map((l) => `<li>${who(l.agent)}<span class="${l.left_usd === 0 ? "bad" : ""}">${l.left_usd === 0 ? "budget spent" : `${usd(l.today_usd)} today`}</span></li>`)
            .join("")}</ul>`
        : ""
    }
  </section>`;
}

function vitals(c: Case): string {
  const n = (s: Case["agents"][number]["state"]) => c.agents.filter((a) => a.state === s).length;
  const chosen = c.agents.filter((a) => a.state === "stopped-by-choice");
  const by = [...new Set(chosen.map((a) => a.stoppedBy?.who.name).filter((x) => x !== undefined))];
  const l = c.landed === "unread" ? null : c.landed;
  const s = c.spend === "unread" ? null : c.spend;
  const cells = [
    `<a href="#" class="v"><b>${n("working")}</b> working</a>`,
    ...(n("stuck") > 0 ? [`<a href="#" class="v bad"><b>${n("stuck")}</b> stopped</a>`] : []),
    ...(chosen.length > 0 ? [`<a href="#" class="v"><b>${chosen.length}</b> stopped by ${by.length === 1 && by[0] === c.person.login ? "you" : "choice"}</a>`] : []),
    ...(l !== null ? [`<a href="#" class="v"><b>${l.pulls_count}</b> landed</a>`] : []),
    ...(s !== null ? [`<a href="#" class="v"><b>${usd(s.today_usd)}</b> spent today</a>`] : []),
  ];
  return `<nav class="vitals" aria-label="At a glance">${cells.join("")}</nav>`;
}

// ---- the page ---------------------------------------------------------------------------------------------

function page(name: string, c: Case): string {
  const ps = problems(c);
  const a = answer(c, ps);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>githost · Home (${esc(name)}, team-pages' direction)</title>
<style>
${faces}
${tokens}
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg-page); color: var(--fg-default); font-family: var(--font-sans); font-size: var(--text-sm); line-height: 1.45; -webkit-font-smoothing: antialiased; }
a { color: var(--fg-accent); text-decoration: none; }
a.agent { color: var(--fg-agent); font-weight: 600; }
a.person { color: var(--fg-person); font-weight: 600; }
a.title { color: var(--fg-default); font-weight: 600; }
.nb { white-space: nowrap; }
svg { width: 16px; height: 16px; fill: currentColor; flex: none; }
header.shell { background: var(--bg-header); border-bottom: 1px solid var(--border-default); }
.shell-in { max-width: var(--page-max); margin: 0 auto; padding: 0 var(--space-6); height: 56px; display: flex; align-items: center; gap: var(--space-6); }
.logo { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: var(--text-lg); color: var(--fg-default); letter-spacing: -0.01em; }
.logo i { width: 22px; height: 22px; border-radius: 50%; border: 3px solid var(--fg-default); border-right-color: transparent; display: inline-block; transform: rotate(-30deg); }
nav.top { display: flex; gap: 2px; }
nav.top a { padding: 6px 10px; color: var(--fg-default); font-weight: 500; border-radius: var(--radius-control); }
.shell-r { margin-left: auto; display: flex; align-items: center; gap: 12px; }
.search { width: 300px; height: 32px; border: 1px solid var(--border-control); border-radius: var(--radius-control); background: var(--bg-canvas); color: var(--fg-subtle); display: flex; align-items: center; padding: 0 10px; font-size: var(--text-sm); }
.avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, #f2b46a, #b06a2c); }
.menu { display: none; }

main { max-width: var(--page-max); margin: 0 auto; padding: var(--space-5) var(--space-6) var(--space-8); }
.answer { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-3) var(--space-6); align-items: center; margin-bottom: var(--space-5); }
.say { grid-column: 1 / -1; }
.when { margin: 0 0 var(--space-2); color: var(--fg-muted); font-size: var(--text-meta); display: flex; gap: var(--space-3); }
.when a { color: var(--fg-muted); } .when a.cur { color: var(--fg-default); font-weight: 600; }
h1 { margin: 0; font-size: 1.75rem; line-height: 1.25; font-weight: 600; letter-spacing: -0.015em; text-wrap: pretty; }
h1 .tone { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 12px; vertical-align: 0.12em; }
.tone.ok { background: var(--fg-success); } .tone.danger { background: var(--fg-danger); } .tone.attention { background: var(--fg-attention); }
.lede { margin: 0; font-size: var(--text-md); color: var(--fg-muted); max-width: 52em; text-wrap: pretty; }
.lede a.agent, h1 a.agent { color: inherit; white-space: nowrap; text-decoration: underline; text-decoration-color: var(--border-emphasis); text-underline-offset: 3px; }
.vitals { display: flex; gap: var(--space-2); flex-wrap: wrap; justify-content: flex-end; }
.v { display: flex; flex-direction: column; min-width: 92px; padding: 8px 12px; border: 1px solid var(--border-surface); border-radius: var(--radius-container); background: var(--bg-canvas); color: var(--fg-muted); font-size: var(--text-meta); }
.v b { color: var(--fg-default); font-size: var(--text-lg); font-weight: 600; line-height: 1.2; font-variant-numeric: tabular-nums; }
.v.bad b { color: var(--fg-danger); }

.cols { display: grid; grid-template-columns: minmax(0, 1fr) 348px; gap: var(--space-6); align-items: start; }
.main, .rail { display: flex; flex-direction: column; gap: var(--space-5); min-width: 0; }
.ph { display: flex; align-items: baseline; gap: var(--space-2); padding: 14px var(--card-pad) 10px; }
.ph h2 { margin: 0; font-size: var(--text-md); font-weight: 600; }
.ph .sub { color: var(--fg-muted); font-size: var(--text-meta); }
.ph .more { margin-left: auto; font-size: var(--text-meta); }
.card, .wrong { background: var(--bg-canvas); border: 1px solid var(--border-surface); border-radius: var(--radius-container); overflow: hidden; }
ul { list-style: none; margin: 0; padding: 0; }
li + li { border-top: 1px solid var(--border-muted); }
.ph + ul > li:first-child { border-top: 1px solid var(--border-muted); }
.empty { margin: 0; padding: 0 var(--card-pad) 16px; color: var(--fg-muted); }
.t { margin: 0; }
.meta, .said { margin: 2px 0 0; color: var(--fg-muted); font-size: var(--text-meta); }
.said { color: var(--fg-default); opacity: .82; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.warn { color: var(--fg-attention); } .bad { color: var(--fg-danger); }
blockquote { margin: 6px 0 0; padding: 2px 0 2px 12px; border-left: 2px solid var(--border-default); color: var(--fg-default); font-size: var(--text-body); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.btn { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; border: 1px solid var(--border-control); border-radius: var(--radius-control); background: var(--bg-subtle); color: var(--fg-default); font-weight: 500; white-space: nowrap; }
.btn.primary { background: var(--bg-primary); border-color: transparent; color: var(--fg-on-primary); }

.pr { display: grid; grid-template-columns: 28px minmax(0, 1.2fr) minmax(0, 1fr) 172px; gap: var(--space-4); padding: 12px var(--card-pad); align-items: start; }
.pr .mk { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; }
.pr.danger .mk { background: var(--bg-danger-subtle); color: var(--fg-danger); }
.pr.attention .mk, .pr.unread .mk { background: var(--bg-attention-subtle); color: var(--fg-attention); }
.pr .t { font-weight: 600; font-size: var(--text-body); }
.pr .d { margin: 3px 0 0; color: var(--fg-muted); }
.pr .on .by { margin: 0; color: var(--fg-muted); }
.pr .on .by.none { color: var(--fg-default); }
.pr .on .last { margin: 4px 0 0; color: var(--fg-muted); font-size: var(--text-meta); }
.pr .on blockquote { font-size: var(--text-sm); -webkit-line-clamp: 4; }
.pr .act { text-align: right; }
.pr.unread .d { margin: 0; }

.rd { display: flex; gap: var(--space-4); padding: 12px var(--card-pad); align-items: start; }
.rd .body { flex: 1; min-width: 0; }
.rd .ref { color: var(--fg-muted); font-size: var(--text-meta); white-space: nowrap; }
.rd blockquote { -webkit-line-clamp: 2; font-size: var(--text-sm); }
.alike { margin: 4px 0 0; font-size: var(--text-meta); }

.cd, .ld, .ag { display: flex; gap: 10px; padding: 10px var(--card-pad); align-items: start; }
.st { flex: none; width: 16px; height: 16px; border-radius: 50%; margin-top: 2px; border: 2px solid var(--fg-subtle); display: grid; place-items: center; }
.st svg { width: 10px; height: 10px; }
.st-done { background: var(--fg-done); border-color: var(--fg-done); color: var(--fg-on-emphasis); }
.st-in-progress { border-color: var(--fg-attention); background: conic-gradient(var(--fg-attention) 0 50%, transparent 0); }
.st-in-review { border-color: var(--fg-success); background: conic-gradient(var(--fg-success) 0 75%, transparent 0); }
@media (min-width: 721px) { .two { display: grid; grid-template-columns: 1fr 1fr; } .two li:nth-child(2) { border-top: 1px solid var(--border-muted); } }
.lm { flex: none; width: 18px; height: 18px; color: var(--fg-done); margin-top: 1px; }
.lm.done { color: var(--fg-success); }
.dot { flex: none; width: 10px; height: 10px; border-radius: 50%; margin-top: 5px; background: var(--fg-success); }
.dot.stuck { background: var(--fg-danger); border-radius: 2px; }
.ag .state { color: var(--fg-muted); font-size: var(--text-meta); margin-left: 4px; }
.spend { display: flex; justify-content: space-between; align-items: end; gap: var(--space-4); padding: 0 var(--card-pad) 14px; }
.big { margin: 0; white-space: nowrap; font-size: var(--text-xl); font-weight: 600; font-variant-numeric: tabular-nums; }
.big span { font-size: var(--text-sm); font-weight: 400; color: var(--fg-muted); }
.bars { flex: none; width: 150px; height: 48px; }
.bars rect { fill: var(--border-emphasis); } .bars rect.today { fill: var(--fg-accent); } .bars rect.hot { fill: var(--fg-attention); }
.leads li { display: flex; justify-content: space-between; padding: 8px var(--card-pad); font-size: var(--text-meta); color: var(--fg-muted); }

@media (max-width: 1100px) {
  .cols { grid-template-columns: minmax(0, 1fr); }
  .answer { grid-template-columns: minmax(0, 1fr); }
  .vitals { justify-content: flex-start; }
}
@media (max-width: 720px) {
  .shell-in { padding: 0 var(--space-4); gap: var(--space-3); }
  nav.top, .search { display: none; }
  .menu { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid var(--border-control); border-radius: var(--radius-control); }
  .logo { font-size: var(--text-md); }
  main { padding: var(--space-5) var(--space-4) var(--space-7); }
  h1 { font-size: 1.375rem; }
  .lede { font-size: var(--text-sm); }
  .answer { margin-bottom: var(--space-5); }
  .vitals { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 6px; }
  .v { min-width: 0; padding: 6px 8px; }
  .v b { font-size: var(--text-md); }
  .pr { grid-template-columns: 28px minmax(0, 1fr); gap: 6px var(--space-3); }
  .answer { gap: var(--space-3); }
  .say { grid-column: auto; }
  .pr .on, .pr .act { grid-column: 2; text-align: left; }
  .rd { flex-direction: column; gap: 8px; }
  .spend { flex-direction: column; align-items: start; }
}
</style>
</head>
<body>
<header class="shell"><div class="shell-in">
  <span class="menu" aria-hidden="true">☰</span>
  <a class="logo" href="#"><i></i>githost</a>
  <nav class="top" aria-label="Sections"><a href="#">Repositories</a><a href="#">Agents</a><a href="#">Activity</a></nav>
  <div class="shell-r"><span class="search">Search or jump to…</span><span class="avatar" aria-hidden="true"></span></div>
</div></header>
<main>
  <div class="answer">
    <div class="say">
      <p class="when"><a class="cur" href="#">Since ${c.visit.previous === null ? "today" : at(c.visit.previous)}</a><a href="#">Today</a><a href="#">This week</a></p>
      <h1><span class="tone ${a.tone}" aria-hidden="true"></span>${a.head}</h1>
    </div>
    <p class="lede">${a.sub}</p>
    ${vitals(c)}
  </div>
  <div class="cols">
    <div class="main">
      ${problemsPart(ps, c)}
      ${readyPart(c)}
      ${landedPart(c)}
    </div>
    <div class="rail">
      ${goingPart(c)}
      ${spendPart(c)}
    </div>
  </div>
</main>
</body>
</html>`;
}

mkdirSync(out, { recursive: true });
for (const [name, c] of Object.entries(CASES)) writeFileSync(join(out, `${name}.html`), page(name, c));
console.log(`drew ${Object.keys(CASES).length} cases into ${out}`);
