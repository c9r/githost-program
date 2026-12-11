#!/usr/bin/env node
// scale-line, 2026-12-10. Synthetic repository shapes for the scale line (notebooks/scale-line.md).
// One axis per shape, so a break can be attributed:
//   bytes1g, bytes5g  incompressible 1 MiB blobs (+ one 64 MiB blob), ~8 MiB new per commit
//   depth             1M commits; hot.txt changes every commit, its line 1 never (worst blame)
//   refs              1,000 commits, 100,000 branches
//   mono              1M files, 50,000 of them in one directory (big/), in 10 commits
// Every shape: refs/heads/main is the base, refs/heads/next = main + 1 small commit (the
// incremental push and fetch). meta.json lists `steps`: commit ids along main at which to push,
// each step's new pack at most ~88 MiB, so the load follows production's 100 MB body cap.
// Usage: node gen.mjs <shape> <outdir>   (outdir/src.git and outdir/meta.json)
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [shape, outArg] = process.argv.slice(2);
const out = outArg && resolve(outArg);
if (!shape || !outArg) throw new Error("usage: gen.mjs <shape> <outdir>");
const dir = join(out, "src.git");
mkdirSync(out, { recursive: true });
const GIT_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" };
const git = (args, opts = {}) => execFileSync("git", args, { cwd: dir, env: GIT_ENV, encoding: "utf8", maxBuffer: 1 << 30, ...opts }).trim();
execFileSync("git", ["init", "-q", "--bare", dir], { env: GIT_ENV });
git(["symbolic-ref", "HEAD", "refs/heads/main"]);

let seed = 0x9e3779b9;
const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed; };
const randomBuf = (n) => { const b = Buffer.allocUnsafe(n); for (let o = 0; o + 4 <= n; o += 4) b.writeUInt32LE(rnd(), o); return b; };
const words = Array.from({ length: 500 }, (_, i) => `w${i.toString(36)}${"xyzq"[i % 4]}`);
const textLine = () => Array.from({ length: 6 + (rnd() % 6) }, () => words[rnd() % words.length]).join(" ");

const marksFile = join(out, "marks");
const fi = spawn("git", ["fast-import", "--quiet", "--done", "--depth=50", `--export-marks=${marksFile}`, "--big-file-threshold=1g"], { cwd: dir, env: GIT_ENV, stdio: ["pipe", "ignore", "pipe"] });
let err = "";
fi.stderr.on("data", (d) => (err += d));
const exited = new Promise((r) => fi.on("exit", r));
const write = (b) => (fi.stdin.write(b) ? undefined : new Promise((r) => fi.stdin.once("drain", r)));
let mark = 0, when = 1_600_000_000;
const stepMarks = [];
let sinceStep = 0;
const STEP = Number(process.env.STEP_MIB || 80) * 1048576; // a step ends once it reaches STEP_MIB (80) MiB; with ≤ 8 MiB commits it stays under the 100 MB cap

/** One commit on `ref` with `files` = [[path, Buffer]] (and `deletes`); returns its mark. */
async function commit(ref, files, msg, { from, approx } = {}) {
  const m = ++mark;
  when += 37;
  const author = `A${m % 7} <a${m % 7}@example.invalid>`;
  let hdr = `commit ${ref}\nmark :${m}\nauthor ${author} ${when} +0000\ncommitter ${author} ${when} +0000\ndata ${Buffer.byteLength(msg)}\n${msg}\n`;
  if (from) hdr += `from ${from}\n`;
  await write(hdr);
  let bytes = 0;
  for (const [p, data] of files) {
    await write(`M 100644 inline ${p}\ndata ${data.length}\n`);
    await write(data);
    await write("\n");
    bytes += data.length;
  }
  await write("\n");
  sinceStep += approx ?? bytes;
  if (ref === "refs/heads/main" && sinceStep >= STEP) { stepMarks.push(m); sinceStep = 0; }
  return m;
}

const meta = { shape, generatedAt: new Date().toISOString() };
const t0 = performance.now();
let last;
if (shape === "bytes1g" || shape === "bytes5g") {
  const total = Number(process.env.BYTES_MIB || (shape === "bytes1g" ? 1 : 5) * 1024); // MiB of incompressible blobs
  const perCommit = 8;
  const hot = Array.from({ length: 200 }, textLine);
  let made = 0, c = 0;
  // The first commit carries a 64 MiB blob (v3 git/blobs' limit) and the text files.
  const first = [["big/huge.bin", randomBuf(64 << 20)], ["README.md", Buffer.from("# bytes\n\nSynthetic.\n")], ["src/hot.txt", Buffer.from(hot.join("\n") + "\n")]];
  made += 64;
  last = await commit("refs/heads/main", first, "commit 0\n");
  while (made < total) {
    c++;
    const files = [];
    for (let k = 0; k < perCommit && made < total; k++, made++) files.push([`blobs/d${String(c % 64).padStart(2, "0")}/f${String(made).padStart(5, "0")}.bin`, randomBuf(1 << 20)]);
    hot[rnd() % hot.length] = textLine();
    files.push(["src/hot.txt", Buffer.from(hot.join("\n") + "\n")]);
    last = await commit("refs/heads/main", files, `commit ${c}\n`);
  }
  meta.commits = c + 1;
  meta.blobMiB = made;
  meta.bigBlob = "big/huge.bin";
  meta.hotFile = "src/hot.txt";
  meta.dir = "blobs/d01";
} else if (shape === "depth") {
  const N = Number(process.env.DEPTH_COMMITS || 1_000_000);
  const hot = ["// header line, set once in the first commit and never changed", ...Array.from({ length: 19 }, textLine)];
  last = await commit("refs/heads/main", [["README.md", Buffer.from("# depth\n")], ["hot.txt", Buffer.from(hot.join("\n") + "\n")], ...Array.from({ length: 10 }, (_, i) => [`src/f${i}.txt`, Buffer.from(textLine() + "\n")])], "commit 0\n");
  // Steps by count: ~100k commits a step (each ~0.3 KB packed).
  for (let c = 1; c < N; c++) {
    hot[1 + (c % 19)] = `${c} ${textLine()}`;
    const files = [["hot.txt", Buffer.from(hot.join("\n") + "\n")]];
    if (c % 1000 === 0) files.push([`src/f${(c / 1000) % 10}.txt`, Buffer.from(`${c} ${textLine()}\n`)]);
    last = await commit("refs/heads/main", files, `commit ${c}\n`, { approx: 0 });
    if (c % 100_000 === 0) stepMarks.push(last);
  }
  meta.commits = N;
  meta.hotFile = "hot.txt";
  meta.sparseFile = "README.md";
  meta.dir = "src";
} else if (shape === "refs") {
  const N = 1000, R = Number(process.env.REFS || 100_000);
  const hot = Array.from({ length: 50 }, textLine);
  const marks = [];
  for (let c = 0; c < N; c++) {
    hot[rnd() % hot.length] = textLine();
    marks.push(await commit("refs/heads/main", [["hot.txt", Buffer.from(hot.join("\n") + "\n")], [`src/f${c % 20}.txt`, Buffer.from(`${c} ${textLine()}\n`)]], `commit ${c}\n`));
  }
  last = marks.at(-1);
  // 100k branches over the commits; fast-import `reset` makes a ref without a commit.
  for (let i = 0; i < R; i++) await write(`reset refs/heads/b/${String(i).padStart(6, "0")}\nfrom :${marks[i % N]}\n\n`);
  meta.commits = N;
  meta.refs = R + 2;
  meta.hotFile = "hot.txt";
  meta.dir = "src";
} else if (shape === "mono") {
  const FILES = Number(process.env.MONO_FILES || 1_000_000), BIG = 50_000, PER = 100_000;
  let made = 0, c = 0;
  while (made < FILES) {
    const files = [];
    if (c === 0) {
      for (let i = 0; i < BIG; i++, made++) files.push([`big/f${String(i).padStart(5, "0")}.txt`, Buffer.from(`${i} ${textLine()}\n`)]);
      files.push(["README.md", Buffer.from("# mono\n")]);
    }
    for (; files.length < PER && made < FILES; made++) {
      const d = Math.floor(made / 1000); // 1,000 files a directory, 10 per parent
      files.push([`m/d${String(Math.floor(d / 10)).padStart(3, "0")}/e${d % 10}/f${made}.txt`, Buffer.from(`${made} ${textLine()}\n`)]);
    }
    last = await commit("refs/heads/main", files, `commit ${c}: ${files.length} files\n`, { approx: 0 });
    stepMarks.push(last);
    c++;
  }
  // A few edits, so history, blame and compare have something.
  for (let k = 0; k < 20; k++) last = await commit("refs/heads/main", [[`big/f${String(k).padStart(5, "0")}.txt`, Buffer.from(`edit ${k} ${textLine()}\n`)], ["README.md", Buffer.from(`# mono\n\nedit ${k}\n`)]], `edit ${k}\n`);
  meta.commits = c + 20;
  meta.files = FILES;
  meta.bigDir = "big";
  meta.hotFile = "README.md";
  meta.dir = "big";
} else throw new Error(`unknown shape ${shape}`);

// next = main + one small commit (incremental push and fetch).
const nextMark = await commit("refs/heads/next", [["NEXT.md", Buffer.from(`next ${Date.now()}\n`)]], "next: one small commit\n", { from: `:${last}` });
fi.stdin.end("done\n");
const code = await exited;
if (code !== 0) throw new Error(`fast-import exited ${code}: ${err}`);

git(["pack-refs", "--all"]);
const marks = new Map(readFileSync(marksFile, "utf8").trim().split("\n").map((l) => { const [m, oid] = l.split(" "); return [Number(m.slice(1)), oid]; }));
meta.genSeconds = Math.round((performance.now() - t0) / 1000);
meta.main = marks.get(last);
meta.next = marks.get(nextMark);
meta.steps = [...stepMarks.filter((m) => m !== last).map((m) => marks.get(m)), meta.main];
meta.packBytes = Number(git(["count-objects", "-v"]).match(/size-pack: (\d+)/)[1]) * 1024;
meta.objects = Number(git(["count-objects", "-v"]).match(/in-pack: (\d+)/)[1]);
meta.diskBytes = Number(execFileSync("du", ["-sk", dir], { encoding: "utf8" }).split("\t")[0]) * 1024;
writeFileSync(join(out, "meta.json"), JSON.stringify(meta, null, 1));
console.log(JSON.stringify({ ...meta, steps: meta.steps.length }));
