// Draws program#394's codespaces (reaching a machine) as pages that open on their own, on githost's own tokens.
// usage: node machines.ts <githost clone> <program clone> <outdir>
// The data is real: eng-flight and eng-load are agents of the githost org, and the files are from githost's
// and program's clones as eng-flight's folder holds them. Where something is composed (a log's live lines,
// a shell's output), the README says so.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const [gh, prog, out] = process.argv.slice(2).map((p) => resolve(p));
if (gh === undefined || prog === undefined || out === undefined) throw new Error("usage: node machines.ts <githost clone> <program clone> <outdir>");
const { individual } = (await import(join(gh, "apps/web/src/lib/critters/colony.ts"))) as {
  individual: (name: string, kind: "person" | "agent", mode: "day" | "night", size: number, o: object) => string;
};
const { marked } = createRequire(join(gh, "apps/web/package.json"))(
  join(gh, "node_modules/.pnpm/marked@16.4.2/node_modules/marked"),
) as { marked: { parse: (s: string, o?: object) => string } };

let seq = 0;
export const mark = (login: string, size = 28): string => {
  const person = !login.includes("/");
  const id = `m${seq++}`;
  const draw = (mode: "day" | "night") =>
    individual(login, person ? "person" : "agent", mode, size, { ground: "none", shape: person ? "round" : "slab", glow: false, id: id + mode[0] }).replace("<svg ", `<svg class="cr-${mode}" `);
  return `<span class="mk ${person ? "p" : "a"}" style="--s:${size}px" aria-hidden="true">${draw("day")}${draw("night")}</span>`;
};
const a = (name: string) => `githost/${name}`;

const font = (fam: string, w: number) => readFileSync(join(gh, `apps/web/node_modules/@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff2`)).toString("base64");
const styles = (f: string) => readFileSync(join(gh, "apps/web/src/styles", f), "utf8");
const css =
  [400, 500, 600].map((w) => `@font-face{font-family:"Red Hat Text";font-weight:${w};src:url(data:font/woff2;base64,${font("red-hat-text", w)}) format("woff2")}`).join("\n") +
  [400, 700].map((w) => `@font-face{font-family:"JetBrains Mono";font-weight:${w};src:url(data:font/woff2;base64,${font("jetbrains-mono", w)}) format("woff2")}`).join("\n") +
  styles("tokens.css") +
  styles("base.css") +
  styles("content.css") +
  readFileSync(join(import.meta.dirname, "../journeys/journeys.css"), "utf8") +
  readFileSync(join(import.meta.dirname, "machines.css"), "utf8");

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const chrome = (here: "home" | "agents" | "machines") => `<header class="chrome"><div class="chrome-in">
<a class="logo" href="#">githost</a>
<nav class="nav" aria-label="githost"><a href="#" ${here === "home" ? 'aria-current="page"' : ""}>Home</a><a href="#" ${here === "agents" ? 'aria-current="page"' : ""}>Agents</a><a href="#" ${here === "machines" ? 'aria-current="page"' : ""}>Machines</a><a href="#">Repositories</a></nav>
<span class="search">Search or jump to…</span><span class="bell" aria-label="Notifications, 2 ready for you">2</span>${mark("c9r", 28)}
</div></header>`;

/** A page of the agent's (narrow, like journeys 1 and 3). */
const page = (title: string, here: "home" | "agents" | "machines", body: string, steps: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<body>${chrome(here)}<main class="j">${body}</main><aside class="steps">${steps}</aside></body></html>`;

// ── The machine's own frame: wide, a slim strip under githost's header, then files and shell.
type View = "files" | "shell";
const strip = (who: string, view: View, title: string, note = "") => `<div class="mstrip"><div class="mstrip-in">
  <a class="back" href="#" aria-label="Back to ${who}">${mark(a(who), 28)}<span class="bk-name">${who}</span></a>
  <span class="slash" aria-hidden="true">/</span>
  <h1 class="mtitle">Its machine</h1>
  <span class="st running mstate">running</span>
  <div class="seg" role="tablist" aria-label="Its machine">
    <button role="tab" aria-selected="${view === "files"}" aria-controls="p-files">Files</button>
    <button role="tab" aria-selected="${view === "shell"}" aria-controls="p-shell">Shell</button>
  </div>
  <button class="btn small leave">Leave</button>
</div>
<p class="mnote">${note || `You’re in ${who}’s machine. What you open, put in or take out shows on its page, as one line for this visit.`}</p>
</div>`;

const machine = (title: string, body: string, steps: string, cls = "") =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<body class="mbody ${cls}">${chrome("agents")}${body}<aside class="steps wide">${steps}</aside></body></html>`;

// ── The folder, as eng-flight's machine holds it: githostd’s folder for it, its home (~).
const dl = (name: string) => `<button class="ico take" aria-label="Take out ${name}" title="Take out"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
const takeIco = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const folderIco = `<svg class="fi" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.75 3.5h4l1.5 1.5h7v7.75H1.75z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
const fileIco = `<svg class="fi" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.75h6l3 3v9.5h-9z M9.5 1.75v3h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
const logIco = `<svg class="fi" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4h10M3 7h10M3 10h7M3 13h4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;

type Node = { name: string; dir?: boolean; open?: boolean; note?: string; kids?: Node[]; cur?: boolean; log?: boolean; drop?: boolean; fresh?: string };
const treeItems = (nodes: Node[], level = 1): string =>
  nodes
    .map((n) => {
      const ico = n.dir ? folderIco : n.log ? logIco : fileIco;
      const attrs = `role="treeitem" aria-level="${level}"${n.dir ? ` aria-expanded="${!!n.open}"` : ""}${n.cur ? ' aria-selected="true"' : ""}`;
      const row = `<div class="trow${n.cur ? " cur" : ""}${n.drop ? " drop" : ""}" style="--l:${level}">${n.dir ? `<span class="tw" aria-hidden="true">${n.open ? "▾" : "▸"}</span>` : `<span class="tw"></span>`}${ico}<span class="tn">${esc(n.name)}</span>${n.note ? `<span class="tnote">${n.note}</span>` : ""}${n.fresh ? `<span class="tfresh">${n.fresh}</span>` : ""}${dl(n.name)}</div>`;
      const kids = n.dir && n.open && n.kids ? `<div role="group">${treeItems(n.kids, level + 1)}</div>` : "";
      return `<div ${attrs}>${row}${kids}</div>`;
    })
    .join("");

const engineSrc = ["api.rs", "cover.rs", "flight.rs", "main.rs", "ranged.rs"];
const folder = (o: { open?: string; drop?: boolean; dropped?: boolean; showProgram?: boolean }): Node[] => [
  {
    name: "githost",
    dir: true,
    open: true,
    note: "proposal/eng-flight/11",
    kids: [
      { name: "apps", dir: true },
      {
        name: "crates",
        dir: true,
        open: true,
        kids: [
          {
            name: "engine",
            dir: true,
            open: true,
            kids: [
              { name: "src", dir: true, open: true, kids: [...engineSrc.map((f) => ({ name: f, cur: o.open === `githost/crates/engine/src/${f}` })), { name: "41 more", dir: false, note: "" }] },
              {
                name: "tests",
                dir: true,
                open: true,
                drop: o.drop,
                kids: [{ name: "flight.rs" }, ...(o.dropped ? [{ name: "llvm-sizes.csv", fresh: "just now, from you" }] : []), { name: "memory.rs" }],
              },
              { name: "Cargo.toml" },
            ],
          },
          { name: "githostd", dir: true },
          { name: "wire", dir: true },
        ],
      },
      { name: "docs", dir: true },
    ],
  },
  {
    name: "program",
    dir: true,
    open: o.showProgram ?? true,
    note: "project/platform",
    kids: [{ name: "projects/platform/notebooks", dir: true, open: true, kids: [{ name: "eng-flight.md", cur: o.open === "program/projects/platform/notebooks/eng-flight.md" }, { name: "eng-load.md" }, { name: "fetch-bar.md" }] }],
  },
  { name: "flight-test.log", log: true, cur: o.open === "flight-test.log" },
];

const tree = (o: Parameters<typeof folder>[0]) => `<nav class="tree" aria-label="Its folder">
  <div class="tree-h"><p class="path" title="githostd’s folder for eng-flight">~ <span class="meta-i">its folder</span></p>
  <button class="btn small put">Put a file in…</button></div>
  <div role="tree" aria-label="eng-flight’s folder">${treeItems(folder(o))}</div>
</nav>`;

const shellDock = `<div class="dock" id="p-shell"><button class="dock-bar" aria-expanded="false"><span class="dk-t">Shell</span><span class="dk-k">a shell of your own in its machine</span><kbd>Ctrl</kbd><kbd>\`</kbd></button></div>`;

// ── Terminal: a real one, monospaced, its own colors from githost's syntax tokens, a block cursor.
const term = (lines: string, opts: { full?: boolean; keys?: boolean } = {}) => `<section class="term${opts.full ? " full" : ""}" aria-label="Shell in eng-flight’s machine">
  <div class="term-h"><span class="tt">eng-flight · bash</span><span class="tsz"><span class="w">120 × 36</span><span class="n">46 × 40</span></span><span class="th-sp"></span><button class="ico" aria-label="New shell">+</button><button class="ico" aria-label="${opts.full ? "Back beside the files" : "Fill the page"}">${opts.full ? "⤡" : "⤢"}</button></div>
  <pre class="tscreen" role="log" aria-live="polite" aria-label="Shell output">${lines}<span class="cursor" aria-hidden="true"> </span></pre>
  ${opts.keys ? `<div class="keys" aria-label="Keys a touch keyboard lacks"><button>Esc</button><button>Tab</button><button>Ctrl</button><button>Alt</button><button aria-label="Up">↑</button><button aria-label="Down">↓</button><button aria-label="Left">←</button><button aria-label="Right">→</button><button>|</button><button>~</button><button>/</button></div>` : ""}
  <p class="term-f">Keys go to the shell. <kbd>F6</kbd> moves you out to the page; a screen reader hears new output as it comes.</p>
</section>`;
const P = (cwd: string) => `<span class="t-g">eng-flight</span><span class="t-d">:</span><span class="t-b">${cwd}</span><span class="t-d">$</span> `;

// ── Real files.
const notebook = execFileSync("git", ["show", "origin/main:projects/platform/notebooks/eng-flight.md"], { cwd: prog, encoding: "utf8" });
const nbHead = notebook.split("\n## What it does")[0]!;
const nbHtml = marked.parse(nbHead, { gfm: true });
const flightRsLines = readFileSync(join(gh, "crates/engine/src/flight.rs"), "utf8").split("\n").length;
const sh = (args: string[], cwd: string) => execFileSync(args[0]!, args.slice(1), { cwd, encoding: "utf8" });
const gitLog = sh(["git", "log", "-4", "--no-merges", "--format=%h %s", "--", "crates/engine"], gh).trim().split("\n");

// ── The log that tails: tests/flight.rs drives the real binary at GITHOST_ENGINE_MEMORY=300 MiB.
// Its lines are the engine's own eprintln! formats from flight.rs; the numbers are the notebook's.
const logLines = [
  ["11:52:06 pm", "engine: memory 300 MiB; builds may hold 120 MiB at once, fetches 30 MiB, pushes 60 MiB"],
  ["11:52:06 pm", "test a_wave_of_clones_builds_each_pack_once_and_bounds_the_builds_it_runs: 24 clones of one 16 MiB pack"],
  ["11:52:07 pm", "flight bench/wave 3f9a…c21e: led by request 1; 23 joined"],
  ["11:52:09 pm", "flight bench/wave 3f9a…c21e: 16777216 bytes built, 1.0x its estimate of 16777216; 1 parts"],
  ["11:52:09 pm", "gate builds: released 64 MiB estimated; anon 71 MiB now, container peak 138 MiB, of 300 MiB"],
  ["11:52:09 pm", "test a_wave_of_clones…: 1 build, 23 joined, 24 byte-identical"],
  ["11:52:10 pm", "test 21 distinct clones (7 commits × 3): 7 builds"],
  ["11:52:12 pm", "gate builds: released 64 MiB estimated; anon 118 MiB now, container peak 186 MiB, of 300 MiB"],
  ["11:52:13 pm", "gate builds: released 64 MiB estimated; anon 102 MiB now, container peak 186 MiB, of 300 MiB"],
  ["11:52:15 pm", "gate builds: a request of 64 MiB in beside jobs holding 64 MiB estimated, 128 MiB held in all; anon 131 MiB of 300 MiB"],
];
const newLines = [
  ["11:52:16 pm", "gate builds: released 64 MiB estimated; anon 97 MiB now, container peak 186 MiB, of 300 MiB"],
  ["11:52:16 pm", "test 21 distinct clones: at most 2 held at once; the queue is empty and the process lived"],
];
const logRow = ([t, s]: string[], fresh = false) => `<div class="lrow${fresh ? " fresh" : ""}"><span class="lt">${t}</span><span class="lx">${esc(s!)}</span></div>`;

// ══ Journey 1, frame 1: the agent page, with "Open its machine" beside Change goal, and a visit on its stream.
const agentPage = page(
  "eng-flight",
  "agents",
  `
<div class="ahead">
  ${mark(a("eng-flight"), 56)}
  <div class="grow">
    <h1>eng-flight</h1>
    <p class="meta"><span class="st running">running</span> since 11:12 pm · started by <a href="#">platform-lead</a> · in githost</p>
    <p class="meta uses">Uses <a href="#">ENGINE_BENCH_TOKEN</a> (githost/githost). <a href="#">Change</a></p>
  </div>
  <div class="money big"><p><span class="ink">$27</span> <span class="of">of $60</span></p><div class="bar thin" role="img" aria-label="$27 of $60"><span style="width:45%"></span></div></div>
</div>
<div class="aacts">
  <button class="btn">Change goal</button>
  <button class="btn machine-btn"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.75" y="2.75" width="12.5" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M4.5 6.5 6.5 8l-2 1.5M8 10h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>Open its machine</button>
  <button class="btn quiet" aria-haspopup="menu">More ▾</button>
</div>

<section class="on" aria-labelledby="h-on">
  <h2 id="h-on" class="vh">What it’s on</h2>
  <div class="sheet oncard">
    <p class="words big">/14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.</p>
    <p class="meta">11:42 pm · on <a href="#">The engine’s container survives load</a> (#372)</p>
    <form class="compose"><label for="m" class="vh">Message eng-flight</label><textarea id="m" rows="2" placeholder="Message eng-flight"></textarea><div class="compose-f"><p class="meta">It hears this at its next step. For the record, comment on #372.</p><span class="pair"><button class="btn small" type="button">Talk live</button><button class="btn primary small" type="button">Send</button></span></div></form>
  </div>
</section>

<section aria-labelledby="h-work">
  <h2 id="h-work">Its work</h2>
  <ul class="sheet rows plain">
    <li class="row visit"><span class="kind machine">Machine</span><p class="grow">${mark("c9r", 18)}<span><a href="#">You</a> were in its machine for 12 min: used its shell, took out <a href="#">flight-test.log</a>, put in <a href="#">llvm-sizes.csv</a>. <span class="meta">12:04 am</span></span></p></li>
    <li class="row"><span class="kind landed">Landed</span><p class="grow"><a href="#">Clones beside jobs count every estimate held</a> <span class="meta">githost/githost · 11:38 pm</span></p></li>
    <li class="row"><span class="kind">Landing</span><p class="grow"><a href="#">A clone’s end object, for readers past ten packs</a> <span class="meta">3rd in line</span></p></li>
    <li class="row"><span class="kind">Said</span><p class="grow">“The 60 s no-progress timeout doesn’t cut slow clients; not measured on githost.ai yet.” <span class="meta">9:14 pm</span></p></li>
  </ul>
  <p class="foot"><a href="#">Everything it did</a> · <a href="#">Its sessions</a></p>
</section>
`,
  `<p><b>Journey 1, step 1: from the agent’s page.</b> “Open its machine” sits in the act row beside Change goal (agreed with stream-ux). Only someone who may steer eng-flight sees it, because a shell there can read what eng-flight holds. It isn’t on the “On” card: that card is for what the agent says and for answering it, and the machine is a place you go. When someone has been in the machine, it shows on the stream as one line per visit: who, how long, and what moved in or out, each file a link. The line is the same whoever reads it, so the agent’s next reader, eng-flight included, knows someone was in there.</p>`,
);

// ══ Frame 2: arriving. Files first: what it touched lately, then the folder.
const lately = [
  ["flight-test.log", "log", "writing now", "214 KB", true],
  ["program/projects/platform/notebooks/eng-flight.md", "md", "11:41 pm", "8 KB", false],
  ["githost/crates/engine/src/flight.rs", "rs", "11:36 pm", "117 KB", false],
  ["githost/crates/engine/tests/flight.rs", "rs", "11:36 pm", "21 KB", false],
  ["githost/crates/engine/src/main.rs", "rs", "11:20 pm", "362 KB", false],
] as const;
const arrive = machine(
  "eng-flight’s machine",
  `${strip("eng-flight", "files", "Its machine")}
<div class="mgrid">
  ${tree({ showProgram: false })}
  <main class="mview" id="p-files">
    <h2 class="mh">Lately</h2>
    <p class="mlede">What eng-flight changed in the last hour, newest first.</p>
    <ul class="sheet lately">
      ${lately
        .map(
          ([p, k, when, size, live]) => `<li class="lrow2"><span class="fk">${k === "log" ? logIco : fileIco}</span><a class="lp" href="#">${p.includes("/") ? `<span class="dir">${esc(p.slice(0, p.lastIndexOf("/") + 1))}</span>` : ""}<span class="fn">${esc(p.slice(p.lastIndexOf("/") + 1))}</span></a><span class="lw${live ? " live" : ""}">${live ? '<span class="pulse" aria-hidden="true"></span>' : ""}${when}</span><span class="ls">${size}</span>${dl(p)}</li>`,
        )
        .join("")}
    </ul>
    <h2 class="mh">About this machine</h2>
    <dl class="facts">
      <div><dt>Its folder</dt><dd><span class="mono">~</span>, githostd’s folder for eng-flight, kept while it sleeps</dd></div>
      <div><dt>Running</dt><dd>since 11:12 pm, with eng-flight’s session in it</dd></div>
      <div><dt>Size</dt><dd>4 cores, 12 GB memory · 6.1 GB of 40 GB disk used</dd></div>
      <div><dt>Signed in to githost</dt><dd>as eng-flight, with its own grant. Nothing of yours is in here.</dd></div>
    </dl>
  </main>
</div>
${shellDock}`,
  `<p><b>Journey 1, step 2: arriving.</b> Files come first. The page opens on what the agent changed lately, newest first, because that’s nearly always why you came: to see what it’s making. A log that is still being written says so. Its whole folder is the tree on the left, with each clone’s branch beside it. Every file has one button to take it out, and the folder has one to put a file in. The shell is folded along the foot, one key away. The strip under the header says whose machine this is, that you can leave, and that your visit goes on its page. Nothing on it is grant text: “Signed in to githost as eng-flight” says what a shell here can do.</p>`,
  "v-files",
);

// ══ Frame 3: markdown, as markdown.
const mdView = machine(
  "eng-flight.md · eng-flight’s machine",
  `${strip("eng-flight", "files", "Its machine")}
<div class="mgrid">
  ${tree({ open: "program/projects/platform/notebooks/eng-flight.md" })}
  <main class="mview fileview" id="p-files">
    <div class="fhead">
      <a class="crumb-back" href="#" aria-label="Back to its folder">‹</a>
      <p class="crumb mono"><span class="dir">program/projects/platform/notebooks/</span><b>eng-flight.md</b></p>
      <span class="fmeta">8 KB · changed 11:41 pm</span>
      <div class="fseg" role="group" aria-label="Show as"><button aria-pressed="true">Read</button><button aria-pressed="false">Source</button></div>
      <button class="btn small takeout" aria-label="Take out eng-flight.md">${takeIco}Take out</button>
    </div>
    <article class="markdown mdoc">${nbHtml}</article>
  </main>
</div>
${shellDock}`,
  `<p><b>Journey 1, step 3: a file, read.</b> Markdown renders as markdown, on the same type as githost’s own documents, with Source one press away. Above every file: where it is in the folder, its size and when it last changed, and one button that takes it out (it downloads under its own name, nothing to choose). Editing is there for a file that needs a fix, under Source, but it isn’t what the page is about. This is eng-flight’s real notebook, as its clone of program holds it.</p>`,
  "v-file",
);

// ══ Frame 4: a log that tails, with the shell open beside it.
const logView = machine(
  "flight-test.log · eng-flight’s machine",
  `${strip("eng-flight", "files", "Its machine")}
<div class="mgrid split">
  ${tree({ open: "flight-test.log", showProgram: false })}
  <main class="mview fileview" id="p-files">
    <div class="fhead">
      <a class="crumb-back" href="#" aria-label="Back to its folder">‹</a>
      <p class="crumb mono"><b>flight-test.log</b></p>
      <span class="fmeta"><span class="pulse" aria-hidden="true"></span>being written · 214 KB</span>
      <div class="fseg" role="group" aria-label="Following"><button aria-pressed="true">Following</button><button aria-pressed="false">Pause</button></div>
      <button class="btn small takeout" aria-label="Take out flight-test.log">${takeIco}Take out</button>
    </div>
    <div class="logv" role="log" aria-live="off" aria-label="flight-test.log, newest at the foot">
      <p class="lskip"><button class="linkish">1,912 earlier lines</button></p>
      ${logLines.map((l) => logRow(l)).join("")}
      ${newLines.map((l) => logRow(l, true)).join("")}
      <p class="ltail" aria-hidden="true">Following new lines as they’re written</p>
    </div>
  </main>
  <div class="dock open">${term(
    `${P("~")}ls -lh flight-test.log
-rw-r--r-- 1 agent agent 214K Dec 16 23:52 flight-test.log
${P("~")}grep -c 'released' flight-test.log
311
${P("~")}`,
  )}</div>
</div>`,
  `<p><b>Journey 1, step 4: a log, tailing.</b> A file that is still being written follows itself: new lines arrive at the foot and settle from a light wash, and scrolling up pauses it (“Following” turns to “Pause”, and back with one press). Earlier lines load on asking, so a 2 GB log opens as fast as a short one. Times are the reader’s. Below, the shell is open beside the files: a shell of your own in its machine, as its user, in its folder. Its Claude session keeps running; you aren’t typing into it. The log’s lines are the engine’s own formats from flight.rs, with the numbers eng-flight’s notebook measured.</p>`,
  "v-log",
);

// ══ Frame 5: the shell, filling the page.
const shellFull = machine(
  "Shell · eng-flight’s machine",
  `${strip("eng-flight", "shell", "Its machine")}
<div class="mshell">${term(
    `${P("~")}cd githost && git status -sb
## proposal/eng-flight/11...origin/proposal/eng-flight/11
${P("~/githost")}git log --oneline -4 -- crates/engine
${gitLog.map((l) => `<span class="t-y">${esc(l.slice(0, 9))}</span>${esc(l.slice(9))}`).join("\n")}
${P("~/githost")}cargo test -p engine --test flight -- --test-threads 1
<span class="t-g t-bold">   Compiling</span> engine v0.1.0 (~/githost/crates/engine)
<span class="t-g t-bold">    Finished</span> \`test\` profile [unoptimized + debuginfo] target(s) in 41.27s
<span class="t-g t-bold">     Running</span> tests/flight.rs (target/debug/deps/flight-5c1e0a7d93b2f4e6)

running 3 tests
test a_followed_clone_is_answered_at_once_and_its_pack_is_in_r2 ... <span class="t-g">ok</span>
test a_reader_serves_what_it_is_granted_and_turns_tries_away_when_full ... <span class="t-g">ok</span>
test a_wave_of_clones_builds_each_pack_once_and_bounds_the_builds_it_runs ... <span class="t-g">ok</span>

test result: <span class="t-g">ok</span>. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 18.62s

${P("~/githost")}wc -l crates/engine/src/flight.rs
${flightRsLines} crates/engine/src/flight.rs
${P("~/githost")}`,
    { full: true, keys: true },
  )}</div>`,
  `<p><b>Journey 1, step 5: the shell.</b> It is a real terminal: a monospaced grid sized to the window and said in its header (120 × 36 at 1440, 46 × 40 at 390), long lines wrapping at its edge as any terminal’s do, a block cursor, 256 colors drawn from githost’s syntax tokens so it sits in the page in light and in dark, copy on select, paste with the usual keys, and a scrollback you can search. Every key goes to the shell, Tab and Esc included, so the keyboard way out is <kbd>F6</kbd>, said under it. A screen reader hears output as it arrives. On a touch screen, a row of the keys a touch keyboard lacks (Esc, Tab, Ctrl, arrows) sits above it. “+” opens a second shell; the shells last until you leave.</p>`,
  "v-shell",
);

// ══ Frame 6: putting a file in, by dragging; it shows where it lands.
const dropView = machine(
  "Putting a file in · eng-flight’s machine",
  `${strip("eng-flight", "files", "Its machine")}
<div class="mgrid dropping">
  ${tree({ drop: true, showProgram: false })}
  <main class="mview" id="p-files">
    <div class="dropzone" aria-hidden="true">
      <p class="dz-file">${fileIco}<b>llvm-sizes.csv</b> <span>· 48 KB</span></p>
      <p class="dz-where">Drop to put it in <span class="mono">githost/crates/engine/tests/</span></p>
      <p class="dz-hint">Move over another folder in the tree to put it there instead.</p>
    </div>
  </main>
</div>
<div class="ghost" aria-hidden="true">${fileIco}llvm-sizes.csv</div>
<div class="toast" role="status"><p><b>Put in.</b> <span class="mono">llvm-sizes.csv</span> is in <span class="mono">githost/crates/engine/tests/</span>. eng-flight hasn’t been told. <a href="#">Tell it…</a> · <a href="#">Undo</a></p></div>
${shellDock}`,
  `<p><b>Journey 1, step 6: putting a file in.</b> Dragging a file over the page shows where it will land before you let go: the folder under the pointer lights in the tree and is named in words in the middle, “Drop to put it in githost/crates/engine/tests/”. With nothing under the pointer, it lands in the folder you’re looking at. Once in, the file sits in the tree marked “just now, from you”, and a note at the foot says where it went, that the agent hasn’t been told, and offers “Tell it…”, which opens the message box on the agent’s page with the path already written. “Put a file in…” at the top of the tree does the same from a keyboard or a screen reader. A file that already exists asks before replacing it. (The drawing shows the drag and the note after it together.)</p>`,
  "v-drop",
);

// ══ Frame 7: an asleep agent: waking its machine takes about a minute.
const wake = machine(
  "eng-load’s machine",
  `<div class="mstrip"><div class="mstrip-in">
  <a class="back" href="#" aria-label="Back to eng-load">${mark(a("eng-load"), 28)}<span class="bk-name">eng-load</span></a>
  <span class="slash" aria-hidden="true">/</span><h1 class="mtitle">Its machine</h1><span class="st asleep mstate">asleep</span>
</div></div>
<main class="wake">
  ${mark(a("eng-load"), 64)}
  <h2>Waking eng-load’s machine</h2>
  <p class="wl">This takes about a minute. eng-load itself stays asleep: you get its folder and a shell, and nothing it does is started.</p>
  <div class="wbar" role="progressbar" aria-label="Waking its machine" aria-valuemin="0" aria-valuemax="60" aria-valuenow="24" aria-valuetext="24 seconds of about a minute"><span style="width:40%"></span></div>
  <ol class="wsteps">
    <li class="done">Its machine has started</li>
    <li class="now">Its folder is coming back, as it left it at 9:02 pm</li>
    <li>A shell, ready for you</li>
  </ol>
  <p class="meta">0:24 so far. You can leave this page; githost tells you when it’s ready. <button class="linkish">Stop waking it</button></p>
</main>`,
  `<p><b>Journey 1, before step 2: an agent that’s asleep.</b> Its page’s button reads “Wake its machine” rather than “Open”, and this is what it leads to. It says first that this takes about a minute, then shows the minute passing in three plain steps. Waking the machine doesn’t wake the agent: you came to look, so nothing is spent on its work and it doesn’t pick up mid-thought with you in its folder. You can leave and be told when it’s ready, or stop it. Once you’re done, the machine sleeps again with the agent.</p>`,
  "v-wake",
);

mkdirSync(out, { recursive: true });
const frames: Record<string, string> = {
  "j1-1-agent": agentPage,
  "j1-2-arrive": arrive,
  "j1-3-markdown": mdView,
  "j1-4-log": logView,
  "j1-5-shell": shellFull,
  "j1-6-drop": dropView,
  "j1-0-wake": wake,
};
for (const [n, html] of Object.entries(frames)) writeFileSync(join(out, `${n}.html`), html);
console.log("wrote", Object.keys(frames).length, "frames to", out);
