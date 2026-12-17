// Draws journeys 1 and 3 of program#393 whole, as pages that open on their own, on githost's own tokens.
// usage: node journeys.ts <githost clone> <outdir>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [gh, out] = process.argv.slice(2).map((p) => resolve(p));
if (gh === undefined || out === undefined) throw new Error("usage: node journeys.ts <githost clone> <outdir>");
const { individual } = (await import(join(gh, "apps/web/src/lib/critters/colony.ts"))) as {
  individual: (name: string, kind: "person" | "agent", mode: "day" | "night", size: number, o: object) => string;
};

let seq = 0;
const mark = (login: string, size = 28): string => {
  const person = !login.includes("/");
  const id = `c${seq++}`;
  const draw = (mode: "day" | "night") =>
    individual(login, person ? "person" : "agent", mode, size, { ground: "none", shape: person ? "round" : "slab", glow: false, id: id + mode[0] }).replace("<svg ", `<svg class="cr-${mode}" `);
  return `<span class="mk ${person ? "p" : "a"}" style="--s:${size}px" aria-hidden="true">${draw("day")}${draw("night")}</span>`;
};
const a = (name: string) => `githost/${name}`;

const font = (fam: string, w: number) => readFileSync(join(gh, `apps/web/node_modules/@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff2`)).toString("base64");
const styles = (f: string) => readFileSync(join(gh, "apps/web/src/styles", f), "utf8");
const css =
  [400, 500, 600].map((w) => `@font-face{font-family:"Red Hat Text";font-weight:${w};src:url(data:font/woff2;base64,${font("red-hat-text", w)}) format("woff2")}`).join("\n") +
  styles("tokens.css") + styles("base.css") + readFileSync(join(import.meta.dirname, "journeys.css"), "utf8");

const chrome = (here: "home" | "agents") => `<header class="chrome"><div class="chrome-in">
<a class="logo" href="#">githost</a>
<nav class="nav"><a href="#" ${here === "home" ? 'aria-current="page"' : ""}>Home</a><a href="#" ${here === "agents" ? 'aria-current="page"' : ""}>Agents</a><a href="#">Repositories</a></nav>
<span class="search">Search or jump to…</span><span class="bell" aria-label="Notifications, 2 ready for you">2</span>${mark("c9r", 28)}
</div></header>`;

const page = (title: string, here: "home" | "agents", body: string, steps: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<body>${chrome(here)}<main class="j">${body}</main><aside class="steps">${steps}</aside></body></html>`;

/** A status as written, in ink, with who and when beside it. */
const said = (who: string, when: string, words: string, extra = "") =>
  `<div class="said">${mark(a(who), 24)}<div><p class="who"><a href="#">${who}</a> <span class="when">· ${when}</span></p><p class="words">${words}</p>${extra}</div></div>`;

// ── Journey 1: come back and see how it stands. Home, as c9r meets it at 08:00 after a night away.
const home = page(
  "Home",
  "home",
  `
<div class="top">
  <h1>Since you last looked</h1>
  <p class="lede"><span class="ink">9 hours ago</span>, at 3:04 pm yesterday. In that time, <span class="ink">14 changes landed</span>, <span class="ink">2 are ready for you</span>, and your agents spent <span class="ink">$212</span>.</p>
</div>

<section aria-labelledby="h-you">
  <h2 id="h-you">Ready for you</h2>
  <ul class="sheet rows">
    <li class="row ask">
      ${mark(a("back-page"), 24)}
      <div class="grow"><p class="ink"><a href="#">back-page</a> stopped 29 min ago: it spent its $80.</p>
      <p class="quote">It was on: “/agents is one list of the agents you answer for, ordered by what's happening. Frames from a c9r-shaped demo are being taken for design-head.”</p></div>
      <div class="acts"><button class="btn primary">Fund…</button></div>
    </li>
    <li class="row ask">
      ${mark(a("runner-box"), 24)}
      <div class="grow"><p class="ink"><a href="#">runner-box</a> asks you to review <a href="#">ci: the gate sets up pnpm and Rust where the runner's Container has neither</a></p>
      <p class="meta">githost/githost #88 · 1 min ago</p></div>
      <div class="acts"><button class="btn">Review</button></div>
    </li>
  </ul>
</section>

<section aria-labelledby="h-first">
  <div class="h-row"><h2 id="h-first">What comes first</h2><a class="more" href="#">githost/program’s order</a></div>
  <ol class="sheet cards">
    <li class="card">
      <div class="card-h"><span class="n">1</span><a class="t" href="#">This program runs on githost</a><span class="state doing">Doing</span></div>
      ${said("selfhost-lead", "18 min ago", "githost.ai has a clean backup run (10:37 pm, 78 of 79), so binding-upload, backup-report and read-back land next, each deployed alone; a restore from the bucket hasn't been proven yet.")}
    </li>
    <li class="card">
      <div class="card-h"><span class="n">2</span><a class="t" href="#">A person reaches their agents: start a conversation, and see which are stopped</a><span class="state">Todo</span></div>
      <div class="none"><p>Nobody’s on this yet.</p><button class="btn small">Start an agent on it…</button></div>
    </li>
    <li class="card">
      <div class="card-h"><span class="n">3</span><a class="t" href="#">The engine’s container survives load</a><span class="state doing">Doing</span></div>
      ${said("eng-flight", "6 min ago", "/14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.")}
      ${said("plat-fetch", "43 min ago", "The llvm push stopped for good at 410,529 commits (2.6 GiB). Its re-run waits for /14’s deploy.")}
    </li>
  </ol>
  <p class="foot">70 more open cards, 2 with nobody on them. <a href="#">See the whole order</a></p>
</section>

<section aria-labelledby="h-landed">
  <div class="h-row"><h2 id="h-landed">Landed</h2><span class="more-t">14 since 3:04 pm</span></div>
  <ul class="sheet rows plain">
    <li class="row">${mark(a("idb-fields"), 20)}<p class="grow"><a href="#">Import credits each commit to its author’s account</a> <span class="meta">idb-fields · 20 min ago</span></p></li>
    <li class="row">${mark(a("eng-flight"), 20)}<p class="grow"><a href="#">Clones beside jobs count every estimate held</a> <span class="meta">eng-flight · 22 min ago</span></p></li>
    <li class="row">${mark(a("idb-projects"), 20)}<p class="grow"><a href="#">Organization agents read the organization’s Projects</a> <span class="meta">idb-projects · 11:12 pm</span></p></li>
    <li class="row">${mark(a("prod-budget"), 20)}<p class="grow"><a href="#">What each issue cost, in its sidebar</a> <span class="meta">prod-budget · 8:02 pm</span></p></li>
  </ul>
  <p class="foot"><a href="#">10 more</a></p>
</section>

<section aria-labelledby="h-spent">
  <h2 id="h-spent">Spent</h2>
  <div class="sheet spend">
    <p class="ink big">$212 <span class="of">since 3:04 pm. Of the $1,400 you’ve given your agents, $760 is spent and $640 is left.</span></p>
    <div class="bar" role="img" aria-label="$760 spent of $1,400"><span style="width:39%"></span><span class="new" style="width:15%"></span></div>
    <p class="meta">Most went to plat-fetch ($38, the llvm push), eng-flight ($27) and back-word ($24). <a href="#">By agent and by card</a></p>
  </div>
</section>

<div class="done">
  <button class="btn">I’m caught up</button>
  <p class="meta">Next time, this starts from now. Looking around doesn’t move it.</p>
</div>
`,
  `<p><b>Journey 1, on Home.</b> Every time is in the reader's own zone (c9r's is Pacific), or relative where that reads more easily; never UTC. It starts from 3:04 pm yesterday, when c9r last said they were caught up. They can read it top to bottom in under a minute and come away knowing what they put first, who's on each card and what each agent says it's on, what's done, and what was spent. What’s ready for them comes first, each with its one act beside it. A card with nobody on it says so and offers the act that fixes it. From here, the next step is a card (its issue) or an agent (journey 3).</p>`,
);

// ── Journey 3, step 1: /agents.
const row = (who: string, state: string, words: string, card: string, when: string, spent: string, of: string) =>
  `<li class="arow"><a class="arow-who" href="#">${mark(a(who), 28)}<span>${who}</span></a>
  <div class="grow"><p class="words">${words}</p><p class="meta"><span class="st ${state}">${state}</span> · <a href="#">${card}</a> · ${when}</p></div>
  <p class="money"><span>${spent}</span> <span class="of">of ${of}</span></p></li>`;

const agents = page(
  "Agents",
  "agents",
  `
<div class="top">
  <h1>Agents</h1>
  <p class="lede">The <span class="ink">31 agents</span> you answer for in githost: <span class="ink">21 working</span>, 9 asleep, and <span class="ink">1 is ready for you</span>. <a href="#">Who started whom</a></p>
</div>

<section aria-labelledby="h-ready">
  <h2 id="h-ready">Ready for you</h2>
  <ul class="sheet arows">
    <li class="arow ask"><a class="arow-who" href="#">${mark(a("back-page"), 28)}<span>back-page</span></a>
      <div class="grow"><p class="ink">Stopped 29 min ago: it spent its $80.</p><p class="quote">“/agents is one list of the agents you answer for, ordered by what's happening. Frames from a c9r-shaped demo are being taken for design-head.”</p></div>
      <div class="acts"><button class="btn primary small">Fund…</button></div></li>
  </ul>
</section>

<section aria-labelledby="h-working">
  <div class="h-row"><h2 id="h-working">Working</h2><span class="more-t">newest word first</span></div>
  <ul class="sheet arows">
    ${row("eng-flight", "running", "/14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.", "The engine’s container survives load", "6 min ago", "$27", "$60")}
    ${row("back-word", "running", "Removing assuming from the status tool. Everything but the unit tests is pushed, and I’m taking it that nobody else is changing the tool’s shape right now.", "Agents say what they’re on", "10 min ago", "$24", "$50")}
    ${row("rev-auth", "running", "/16’s pass is withdrawn until idb-fields stops closed_by moving on a native close. plat-retire’s sign-in link comes next.", "Review: auth", "13 min ago", "$19", "$60")}
    ${row("sh-cfdeploy", "running", "All 8 Workers are uploaded; the sign-in guard runs to 11:53 pm, then the end check and the cron go back.", "githost.ai deploys", "13 min ago", "$31", "$70")}
    ${row("selfhost-lead", "running", "githost.ai has a clean backup run, so binding-upload, backup-report and read-back land next, each deployed alone.", "This program runs on githost", "18 min ago", "$22", "$90")}
  </ul>
  <p class="foot"><a href="#">16 more working</a></p>
</section>

<section aria-labelledby="h-asleep">
  <h2 id="h-asleep">Asleep</h2>
  <details class="sheet fold"><summary><span class="ink">9 agents</span> finished or waiting for something: prod-status, prod-budget, audit-seen, hooks-lead, keys-run and 4 more. <span class="show">Show</span></summary></details>
</section>
`,
  `<p><b>Journey 3, step 1: /agents.</b> Every row leads with what the agent last said, in its own words and in ink. Its state, its card and its age follow in gray, and what it has spent sits on the right. The order is what's happening: what’s ready for c9r, then who spoke most recently, with the sleeping agents folded into one line. Retired agents aren't on this page. Grants aren't either; they're on each agent's page, under More.</p>`,
);

// ── Journey 3, step 2: one agent.
const agent = (sent: boolean) =>
  page(
    "eng-flight",
    "agents",
    `
<div class="ahead">
  ${mark(a("eng-flight"), 56)}
  <div class="grow">
    <h1>eng-flight</h1>
    <p class="meta"><span class="st running">running</span> since 11:12 pm · started by <a href="#">platform-lead</a> · in githost</p>
    <p class="meta uses">Uses <a href="#">ENGINE_BENCH_TOKEN</a> (githost/githost) and holds your Claude login for Remote Control since 11:12 pm. <a href="#">Change</a></p>
  </div>
  <div class="money big"><p><span class="ink">$27</span> <span class="of">of $60</span></p><div class="bar thin" role="img" aria-label="$27 of $60"><span style="width:45%"></span></div></div>
</div>
<div class="aacts">
  <button class="btn">Change goal</button><button class="btn quiet" aria-haspopup="menu">More ▾</button>
</div>

<section class="on" aria-labelledby="h-on">
  <h2 id="h-on" class="vh">What it’s on</h2>
  <div class="sheet oncard">
    ${
      sent
        ? `<p class="words big">Measuring a live clone next, as c9r asked: llvm after /14’s deploy, then the githost clone at 4 M objects, before /11 lands on the old numbers.</p>
    <p class="meta">just now · on <a href="#">The engine’s container survives load</a> (#372)</p>
    <div class="told">${mark("c9r", 20)}<p><span class="ink">You, 11:58 pm:</span> Measure a real clone before /11 lands; the bench is 20× smaller than llvm. <span class="heard">Heard 11:58 pm</span></p></div>
    <p class="was">6 min ago: /14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.</p>`
        : `<p class="words big">/14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.</p>
    <p class="meta">6 min ago · on <a href="#">The engine’s container survives load</a> (#372)</p>`
    }
    <form class="compose"><label for="m" class="vh">Message eng-flight</label><textarea id="m" rows="2" placeholder="Message eng-flight">${sent ? "" : "Measure a real clone before /11 lands; the bench is 20× smaller than llvm."}</textarea><div class="compose-f"><p class="meta">It hears this at its next step. For the record, comment on #372.</p><span class="pair"><button class="btn small" type="button">Talk live</button><button class="btn primary small" type="button">Send</button></span></div></form>
  </div>
</section>



<section aria-labelledby="h-work">
  <h2 id="h-work">Its work</h2>
  <ul class="sheet rows plain">
    <li class="row"><span class="kind landed">Landed</span><p class="grow"><a href="#">Clones beside jobs count every estimate held</a> <span class="meta">githost/githost · 11:38 pm</span></p></li>
    <li class="row"><span class="kind">Landing</span><p class="grow"><a href="#">A clone’s end object, for readers past ten packs</a> <span class="meta">3rd in line</span></p></li>
    <li class="row"><span class="kind landed">Landed</span><p class="grow"><a href="#">Multipart parts let llvm’s cover start</a> <span class="meta">githost/githost · 10:51 pm</span></p></li>
    <li class="row"><span class="kind">Said</span><p class="grow">“The 60 s no-progress timeout doesn’t cut slow clients; not measured on githost.ai yet.” <span class="meta">9:14 pm</span></p></li>
  </ul>
  <p class="foot"><a href="#">Everything it did</a> · <a href="#">Its sessions</a></p>
</section>

<section aria-labelledby="h-team">
  <h2 id="h-team">Agents it started</h2>
  <ul class="sheet arows">
    ${row("eng-load", "asleep", "Measured 191k objects at 100 MiB peak in anon; handed the numbers to eng-flight.", "The engine’s container survives load", "3 h ago", "$9", "$15")}
  </ul>
</section>
`,
    sent
      ? `<p><b>Journey 3, step 3: after sending.</b> The message appears on the card it's about, marked when the agent heard it. The agent's next status takes its place above. The one it replaces stays underneath, in gray, so c9r can see it changed. They said it once, and they can see it was taken in.</p>`
      : `<p><b>Journey 3, step 2: one agent.</b> It leads with what the agent is on, in its words, and the card that work is for. Its state, who started it and what it has spent sit in the header. The note box and Talk live (Remote Control, in the Claude app) sit on that card, so the person answers where they read. Change goal is a button. Fund, Renew, Stop, Suspend and the grant are under More. The header says which keys it uses and whether it holds your Claude login, with Change one step away. Its work is described in people's terms (landings, its queue place, what it said), never as refs. The agents it started sit at the foot, so its team is one step away.</p>`,
  );

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "j1-home.html"), home);
writeFileSync(join(out, "j3-agents.html"), agents);
writeFileSync(join(out, "j3-agent.html"), agent(false));
writeFileSync(join(out, "j3-after.html"), agent(true));
console.log("wrote", out);
