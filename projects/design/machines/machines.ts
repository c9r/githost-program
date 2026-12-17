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

const chrome = (here: "home" | "agents") => `<header class="chrome"><div class="chrome-in">
<a class="logo" href="#">githost</a>
<nav class="nav" aria-label="githost"><a href="#" ${here === "home" ? 'aria-current="page"' : ""}>Home</a><a href="#" ${here === "agents" ? 'aria-current="page"' : ""}>Agents</a><a href="#">Repositories</a></nav>
<span class="search">Search or jump to…</span><span class="bell" aria-label="Notifications, 2 ready for you">2</span>${mark("c9r", 28)}
</div></header>`;

/** A page of the agent's (narrow, like journeys 1 and 3). */
const page = (title: string, here: "home" | "agents", body: string, steps: string) =>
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
const term = (lines: string, opts: { full?: boolean; keys?: boolean; claude?: boolean } = {}) => `<section class="term${opts.full ? " full" : ""}" aria-label="Shell in eng-flight’s machine">
  <div class="term-h"><span class="tt">eng-flight · ${opts.claude ? "claude" : "bash"}</span><span class="tsz"><span class="w">120 × 36</span><span class="n">46 × 40</span></span><span class="th-sp"></span><button class="ico" aria-label="New shell">+</button><button class="ico" aria-label="${opts.full ? "Back beside the files" : "Fill the page"}">${opts.full ? "⤡" : "⤢"}</button></div>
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
    <p class="meta uses">Uses <a href="#">ENGINE_BENCH_TOKEN</a> (githost/githost) and holds your Claude login for Remote Control since 11:12 pm. <a href="#">Change</a></p>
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
    <li class="row visit"><span class="kind machine">Machine</span><p class="grow">${mark("c9r", 18)}<span><a href="#">You</a> were in its machine from 12:04 to 12:16 am: used its shell, took out <a href="#">flight-test.log</a>, put in <a href="#">llvm-sizes.csv</a>.</span></p></li>
    <li class="row"><span class="kind landed">Landed</span><p class="grow"><a href="#">Clones beside jobs count every estimate held</a> <span class="meta">githost/githost · 11:38 pm</span></p></li>
    <li class="row"><span class="kind">Landing</span><p class="grow"><a href="#">A clone’s end object, for readers past ten packs</a> <span class="meta">3rd in line</span></p></li>
    <li class="row"><span class="kind">Said</span><p class="grow">“The 60 s no-progress timeout doesn’t cut slow clients; not measured on githost.ai yet.” <span class="meta">9:14 pm</span></p></li>
  </ul>
  <p class="foot"><a href="#">Everything it did</a> · <a href="#">Its sessions</a></p>
</section>
`,
  `<p><b>Journey 1, step 1: from the agent’s page.</b> “Open its machine” sits in the act row beside Change goal (agreed with stream-ux). Only someone who may steer eng-flight sees it, because a shell there can read what eng-flight holds. It isn’t on the “On” card: that card is for what the agent says and for answering it, and the machine is a place you go. When someone has been in the machine, it shows on the stream as one line per visit: who, from when to when, and what moved in or out, each file a link. The times matter because what a shell does there is done with the agent’s own token: a reader of its record can tell the visit’s acts from the agent’s own (rev-auth). The line is the same whoever reads it, so the agent’s next reader, eng-flight included, knows someone was in there.</p>`,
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
    <li class="ok">Its machine has started</li>
    <li class="now">Its folder is coming back, as it left it at 9:02 pm</li>
    <li>A shell, ready for you</li>
  </ol>
  <p class="meta">0:24 so far. You can leave this page; githost tells you when it’s ready. <button class="linkish">Stop waking it</button></p>
</main>`,
  `<p><b>Journey 1, before step 2: an agent that’s asleep.</b> Its page’s button reads “Wake its machine” rather than “Open”, and this is what it leads to. It says first that this takes about a minute, then shows the minute passing in three plain steps. Waking the machine doesn’t wake the agent: you came to look, so nothing is spent on its work and it doesn’t pick up mid-thought with you in its folder. You can leave and be told when it’s ready, or stop it. Once you’re done, the machine sleeps again with the agent.</p>`,
  "v-wake",
);

// ══════ Journeys 2–5: your own machines. They are agents of yours (named for the machine, "on your login"),
// so they live on /agents, not in a section of their own (design-head, 2026-12-17).

const onLogin = `<span class="onlogin" title="Signed in to Claude by you, inside the machine">on your login</span>`;
const arow = (who: string, state: string, words: string, meta: string, money: string, extra = "") =>
  `<li class="arow"><a class="arow-who" href="#">${mark(who, 28)}<span>${who.split("/")[1]}</span></a>
  <div class="grow"><p class="words">${words}</p><p class="meta"><span class="st ${state.replace(/ /g, "-")}">${state}</span> · ${meta}</p></div>
  <p class="money">${money}</p>${extra}</li>`;

// ── Journey 2, step 1: making one. A form, on /agents ("New machine…" beside its lede).
const newMachine = page(
  "A machine of your own",
  "agents",
  `
<div class="top">
  <p class="kick"><a href="#">Agents</a></p>
  <h1>A machine of your own</h1>
  <p class="lede">A machine in the cloud with a shell, a folder, and Claude Code with githost’s plugin. You sign in to Claude in it yourself, and from then on it’s an agent of yours: give it work, or use it by hand.</p>
</div>
<form class="sheet nform">
  <div class="field">
    <label for="n">Name</label>
    <div class="namebox"><span class="pre">c9r /</span><input id="n" value="kestrel" aria-describedby="n-h"></div>
    <p class="hint" id="n-h">Its agent goes by this name too, so pick one you’ll recognize in a list of twenty.</p>
  </div>
  <fieldset class="field">
    <legend>Clone into it</legend>
    <label class="check"><input type="checkbox" checked> githost/githost <span class="hint-i">main</span></label>
    <label class="check"><input type="checkbox" checked> githost/program <span class="hint-i">main</span></label>
    <label class="check"><input type="checkbox"> c9r/notes</label>
  </fieldset>
  <fieldset class="field">
    <legend>Size</legend>
    <label class="radio"><input type="radio" name="s" checked><span><b>Standard</b> · 4 cores, 12 GB memory, 40 GB disk</span></label>
    <label class="radio"><input type="radio" name="s"><span><b>Large</b> · 8 cores, 32 GB memory, 80 GB disk, for builds like githost’s engine</span></label>
  </fieldset>
  <fieldset class="field">
    <legend>When its agent retires</legend>
    <label class="radio"><input type="radio" name="r" checked><span><b>Stand by again</b> · its folder is cleared, your Claude login stays, and it waits for the next work</span></label>
    <label class="radio"><input type="radio" name="r"><span><b>Sleep</b> · kept as it is, until you open it</span></label>
    <label class="radio"><input type="radio" name="r"><span><b>End</b> · the machine is deleted</span></label>
  </fieldset>
  <div class="claude">
    <p class="ink"><b>You sign in to Claude yourself, inside the machine.</b></p>
    <p>githost never sees, keeps or uses your Claude login. It stays in the machine while it runs. When the machine sleeps, the login ends with it, and you sign in again when you next open it.</p>
  </div>
  <div class="nfoot">
    <p class="meta">It sleeps after 30 minutes with nothing running and keeps its folder until you delete it. It costs only while it runs.</p>
    <button class="btn primary" type="button">Make it</button>
  </div>
</form>
`,
  `<p><b>Journey 2, step 1: making a machine.</b> It starts from /agents, “New machine…” beside the lede, because a machine you sign in to becomes an agent of yours. There’s no Machines section; design-head’s call, until many at once shows /agents can’t hold them. Four choices, each with a default you can take without reading: a name (also its agent’s), what to clone, a size, and what happens to the machine when its agent retires. The one paragraph that matters is about Claude, and it says plainly what githost does and doesn’t hold, and what sleeping means for the login. What it costs is said without a number until the owner prices it.</p>`,
);

// ── Journey 2, step 2: signing in to Claude, the person's own act, in the machine's shell.
const signin = machine(
  "kestrel’s machine",
  `<div class="mstrip"><div class="mstrip-in">
  <a class="back" href="#" aria-label="Back to kestrel">${mark("c9r/kestrel", 28)}<span class="bk-name">kestrel</span></a>
  <span class="slash" aria-hidden="true">/</span><h1 class="mtitle">Your machine</h1><span class="st running mstate">running</span>
  <div class="seg" role="tablist" aria-label="Your machine"><button role="tab" aria-selected="false">Files</button><button role="tab" aria-selected="true">Shell</button></div>
  <button class="btn small leave">Leave</button>
</div><p class="mnote">Made just now. Not signed in to Claude yet.</p></div>
<div class="mshell">
  <div class="sheet signin" role="note" aria-labelledby="si-h">
    <h2 id="si-h">Sign in to Claude, yourself</h2>
    <ol class="sisteps">
      <li class="now">Type <code>/login</code> in the Claude below. It’s already running, as kestrel, with githost’s plugin.</li>
      <li>Finish signing in to your own Claude account where it sends you.</li>
      <li>That’s all. kestrel then stands by for work, as an agent of yours on your login. Or give it a first prompt, and it starts on that.</li>
    </ol>
    <p class="meta">Your login stays in this machine. githost never sees it or keeps it, and when the machine sleeps it’s gone.</p>
  </div>
  ${term(
    `<span class="t-c">  Claude Code, started in this machine by githost as kestrel, with githost’s plugin.
  Its own screens appear here; /login gives you a link to sign in with your Claude account.</span>
<span class="t-d">&gt;</span> /login`,
    { full: true, keys: true, claude: true },
  ).replace(/eng-flight/g, "kestrel")}
</div>`,
  `<p><b>Journey 2, step 2: signing in to Claude.</b> A new machine opens on its first shell, where githost has already started Claude Code as kestrel, so it’s a session githost can give work to, wake and stop (runner-cloud). Above it, what to do, once, in three steps: type /login and finish signing in. Signing in is the person’s own act, in Claude Code; githost gives no form for it and holds no field it could be typed into. “+” opens a plain shell beside it. (Claude Code’s own screens aren’t drawn: the gray lines stand for them.) Once signed in, the note folds away, and the strip says “signed in to Claude, on your login”.</p>`,
  "v-shell",
);

// ── Journey 3: many at once, on /agents. Standing by is one line, as capacity.
const agentsMany = page(
  "Agents",
  "agents",
  `
<div class="top">
  <div class="h-row"><h1>Agents</h1><button class="btn">New machine…</button></div>
  <p class="lede">The <span class="ink">36 agents</span> you answer for: <span class="ink">22 working</span>, <span class="ink">4 standing by</span> on your machines, 9 asleep, and <span class="ink">1 is ready for you</span>. <a href="#">Who started whom</a></p>
</div>

<section aria-labelledby="h-ready">
  <h2 id="h-ready">Ready for you</h2>
  <ul class="sheet arows">
    <li class="arow ask"><a class="arow-who" href="#">${mark("c9r/wren", 28)}<span>wren</span></a>
      <div class="grow"><p class="ink">Its machine woke at 12:20 am and is signed out of Claude.</p><p class="quote">Sign in again in its shell, and it goes back to standing by.</p></div>
      <div class="acts"><button class="btn primary small">Open its machine</button></div></li>
  </ul>
</section>

<section aria-labelledby="h-working">
  <div class="h-row"><h2 id="h-working">Working</h2><span class="more-t">newest word first</span></div>
  <ul class="sheet arows">
    ${arow(a("eng-flight"), "running", "/14 and /15 are on main and /11 is landing; the build weight of 400 MiB + 256 B per object comes from bench numbers, since no big live clone has been measured yet.", `<a href="#">The engine’s container survives load</a> · 6 min ago`, `<span>$27</span> <span class="of">of $60</span>`)}
    ${arow("c9r/heron", "running", "Re-running llvm’s first clone after /14’s deploy, to measure a live build’s peak against 400 MiB + 256 B per object.", `${onLogin} · <a href="#">The engine’s container survives load</a> · 9 min ago`, `<span>$6</span> <span class="of">of $15</span>`)}
    ${arow(a("back-word"), "running", "Removing assuming from the status tool. Everything but the unit tests is pushed.", `<a href="#">Agents say what they’re on</a> · 10 min ago`, `<span>$24</span> <span class="of">of $50</span>`)}
  </ul>
  <p class="foot"><a href="#">19 more working</a></p>
</section>

<section aria-labelledby="h-standing">
  <h2 id="h-standing">Standing by</h2>
  <details class="sheet fold standing" open><summary><span class="ink">4 standing by,</span> waiting for work on your machines: kestrel, lark, finch and plover. <span class="show">Hide</span></summary>
    <ul class="sb">
      ${["kestrel", "lark", "finch", "plover"].map((n, i) => `<li>${mark(`c9r/${n}`, 22)}<a href="#">${n}</a><span class="meta">${["since 12:31 am", "since 11:50 pm", "since 11:50 pm", "since 10:12 pm"][i]}</span><span class="sp"></span><button class="btn small">Give it work…</button></li>`).join("")}
    </ul>
  </details>
  <p class="foot">The program can give these work too: an issue assigned to “anyone standing by” goes to one of them.</p>
</section>

<section aria-labelledby="h-asleep">
  <h2 id="h-asleep">Asleep</h2>
  <details class="sheet fold"><summary><span class="ink">9 agents</span> finished or waiting for something: prod-status, prod-budget, audit-seen, hooks-lead, keys-run and 4 more. <span class="show">Show</span></summary></details>
</section>
`,
  `<p><b>Journeys 3 and 5: many at once, on /agents.</b> Your machines are agents of yours, so they are on the same list, in the same order: what’s ready for you, then who’s working, then who’s standing by, then who’s asleep. Standing by is one line of capacity, “4 standing by”, opened here to show its names; each has Give it work…, and the program can hand them work too. A machine working on your login says so in its meta line; its money column is measured like every agent’s, at API prices, so the list compares like with like. A machine that woke signed out is ready for you, because only you can sign it in. Twenty machines make this list longer by one line.</p>`,
);

// ── Journey 4: give one work. start_agent's form: a goal, an issue, a budget.
const give = page(
  "Give kestrel work",
  "agents",
  `
<div class="ahead">
  ${mark("c9r/kestrel", 56)}
  <div class="grow">
    <h1>kestrel</h1>
    <p class="meta"><span class="st standing-by">standing by</span>, waiting for work · since 12:31 am · ${onLogin}</p>
    <p class="meta uses">Your machine, made 12:24 am · <a href="#">Open its machine</a></p>
  </div>
</div>
<form class="sheet nform give">
  <h2>Give kestrel work</h2>
  <div class="field">
    <label for="g">Goal</label>
    <textarea id="g" rows="4">githost/program#394’s journey 1 is built to machines’ frames: the WebSocket through the container’s Durable Object, githostd’s pty and file transfer, the steer check, and the line on the stream.</textarea>
    <p class="hint">Say what’s true when it’s done. It reads this first, and comes back to it.</p>
  </div>
  <div class="field">
    <label for="i">On</label>
    <div class="pick"><span class="issue-pick">githost/program <b>#394</b> Codespaces, reimagined: your agents’ environments, and your own Claude login</span><button class="btn small quiet" type="button">Change</button></div>
  </div>
  <div class="field">
    <label for="b">Budget</label>
    <div class="budget"><span>$</span><input id="b" value="15" inputmode="numeric" aria-describedby="b-h"><span>of work, at API prices</span></div>
    <p class="hint" id="b-h">githost doesn’t bill your Claude plan. This measures kestrel’s work the way every agent’s is measured, so it stops when it has done this much, and you can compare it with your other agents.</p>
  </div>
  <div class="nfoot">
    <p class="meta">kestrel takes it up at once. When the goal holds, it stands by again, signed in, with its folder as the work left it.</p>
    <button class="btn primary" type="button">Start</button>
  </div>
</form>
`,
  `<p><b>Journey 4: giving one work.</b> It’s start_agent’s form, as the scope says: a goal, the issue it’s on, and a budget. The budget is the same as every agent’s: its usage priced at API rates (product-head). On your login it’s a measure of work, not a bill, and the hint says so in those words, so “$15” on a flat plan doesn’t read as a charge. The goal’s hint says what a good goal is. The foot says what happens next and after: it starts at once, and returns to standing by when the goal holds. The same goal can reach it from the program, by assigning an issue to “anyone standing by”.</p>`,
);

// ── Journey 5: keep it. The machine's own agent page: asleep, its folder kept, sign in again on waking.
const kept = page(
  "lark",
  "agents",
  `
<div class="ahead">
  ${mark("c9r/lark", 56)}
  <div class="grow">
    <h1>lark</h1>
    <p class="meta"><span class="st asleep">asleep</span> since 2:10 am · your machine, made 11:48 pm · ${onLogin}</p>
    <p class="meta uses">Its folder is kept while it sleeps: 3.4 GB, githost/githost and githost/program. When you wake it, sign in to Claude again in its shell; githost didn’t keep your login.</p>
  </div>
</div>
<div class="aacts">
  <button class="btn primary">Wake its machine</button><button class="btn quiet" aria-haspopup="menu">More ▾</button>
</div>
<section aria-labelledby="h-was">
  <h2 id="h-was">Its last work</h2>
  <div class="sheet oncard">
    <p class="words big">Done: githostd’s gaps for #394’s journey 1 are listed on the issue: a pty served over the container’s socket, and a machine woken without its session.</p>
    <p class="meta">1:58 am · on <a href="#">Codespaces, reimagined</a> (#394) · then standing by until it slept at 2:10 am</p>
  </div>
</section>
<section aria-labelledby="h-set">
  <h2 id="h-set" class="vh">Its machine</h2>
  <div class="setline"><label for="ret">When lark retires, its machine</label>
    <select id="ret"><option selected>stands by again</option><option>sleeps</option><option>ends</option></select>
    <span class="meta">Cleared, with your Claude login kept, ready for the next work.</span></div>
</section>
<section aria-labelledby="h-more">
  <h2 id="h-more">Under More</h2>
  <ul class="sheet rows plain">
    <li class="row"><p class="grow"><b>Retire lark</b> <span class="meta">lark’s record stays; its machine then stands by again, as you’ve set above</span></p></li>
    <li class="row"><p class="grow"><b>Rename</b> <span class="meta">it keeps its history under the new name</span></p></li>
    <li class="row"><p class="grow"><b>Resize</b> <span class="meta">Standard now; Large takes effect at its next wake</span></p></li>
    <li class="row"><p class="grow"><b class="danger">Delete this machine</b> <span class="meta">its folder goes for good; its agent’s record stays</span></p></li>
  </ul>
</section>
`,
  `<p><b>Journey 5: keeping it.</b> A machine of yours sleeps when nothing runs and keeps its folder. Its page says, once and plainly, what sleeping did to your Claude login: githost didn’t keep it, so you sign in again in its shell when you wake it. This follows runner-cloud’s save, which leaves the login out, and it is the switch the lawyer’s answer can loosen later without redrawing anything but this sentence. Wake its machine is the first act. Under More, each act says what it does to the machine and its record. Between goals nothing retires: lark takes its next goal as itself, with its memory. Retire lark is for a fresh start, and what then happens to the machine is one quiet setting above it, in a person’s words: it stands by again (cleared, your login kept), sleeps, or ends. It is the only control: if the terms rule reuse out, githost fixes this same setting to “ends” and says so beside it (the owner, on #394). Delete ends the machine for good.</p>`,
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
  "j2-1-new": newMachine,
  "j2-2-signin": signin,
  "j3-agents": agentsMany,
  "j4-give": give,
  "j5-kept": kept,
};
for (const [n, html] of Object.entries(frames)) writeFileSync(join(out, `${n}.html`), html);
console.log("wrote", Object.keys(frames).length, "frames to", out);
