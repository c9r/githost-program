// Sustained push and fetch against the native engine, its memory sampled: a fake gateway for its
// /internal calls (packs stored on disk), one pusher committing every round, and fetchers cloning
// and fetching. Usage: node harness.ts <engine binary> <base pack> <source repo> <rounds> <fetchers>
import { spawn, execFileSync } from "node:child_process";
import { createServer } from "node:http";
import * as fs from "node:fs";
import * as path from "node:path";
import { randomUUID, randomBytes } from "node:crypto";

const [engineBin, basePack, source, roundsArg, fetchersArg, fullEveryArg, fullCountArg] = process.argv.slice(2);
if (engineBin === undefined || basePack === undefined || source === undefined) throw new Error("usage");
const ROUNDS = Number(roundsArg ?? "50");
const FETCHERS = Number(fetchersArg ?? "8");
const FULL_EVERY = Number(fullEveryArg ?? "10");
/** Fetchers that clone in a full round; the rest fetch incrementally. */
const FULL_COUNT = Number(fullCountArg ?? "1");
const dir = path.dirname(basePack);
const store = path.join(dir, "store");
const data = path.join(dir, "engine-data");
const work = path.join(dir, "work");
fs.rmSync(store, { recursive: true, force: true });
fs.rmSync(data, { recursive: true, force: true });
fs.mkdirSync(path.join(store, "r1"), { recursive: true });
fs.copyFileSync(basePack, path.join(store, "r1", "0-base.pack"));
const packs = ["r1/0-base.pack"];

// ---- the fake gateway ----
// A fetch's pack is streamed to the client and deleted by the gateway: counted here, never kept.
let fetchedBytes = 0;
const discard = (key: string): boolean => key.includes("/fetch-");
const uploads = new Map<string, Buffer[]>();
const gateway = createServer((req, res) => {
  const url = req.url ?? "";
  const chunks: Buffer[] = [];
  req.on("data", (c: Buffer) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    const m = /^\/internal\/packs\/(.+?)(\/uploads(?:\/([^/]+)(?:\/(\d+|complete))?)?)?$/.exec(url);
    if (m === null) {
      res.writeHead(404).end();
      return;
    }
    const key = decodeURIComponent(m[1] ?? "");
    const file = path.join(store, key);
    if (m[2] === undefined) {
      if (req.method === "GET") {
        if (!fs.existsSync(file)) return void res.writeHead(404).end();
        res.writeHead(200, { "content-length": fs.statSync(file).size });
        fs.createReadStream(file).pipe(res);
      } else if (req.method === "PUT" && discard(key)) {
        fetchedBytes += body.length;
        res.writeHead(200).end("{}");
      } else if (req.method === "PUT") {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, body);
        res.writeHead(200).end("{}");
      } else if (req.method === "DELETE") {
        fs.rmSync(file, { force: true });
        res.writeHead(200).end("{}");
      } else res.writeHead(405).end();
      return;
    }
    if (m[3] === undefined) {
      const id = randomUUID();
      uploads.set(id, []);
      return void res.end(JSON.stringify({ uploadId: id }));
    }
    const parts = uploads.get(m[3]) ?? [];
    if (m[4] === "complete" && discard(key)) {
      fetchedBytes += parts.reduce((n, p) => n + p.length, 0);
      uploads.delete(m[3]);
      return void res.end("{}");
    }
    if (m[4] === "complete") {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.concat(parts));
      uploads.delete(m[3]);
      return void res.end("{}");
    }
    if (m[4] !== undefined) {
      parts[Number(m[4]) - 1] = body;
      return void res.end(JSON.stringify({ partNumber: Number(m[4]), etag: "e" }));
    }
    uploads.delete(m[3]);
    res.end("{}");
  });
});
await new Promise<void>((r) => gateway.listen(0, "127.0.0.1", r));
const gwAddr = gateway.address();
if (gwAddr === null || typeof gwAddr === "string") throw new Error("no address");

// ---- the engine ----
const SECRET = "s".repeat(32);
const engine = spawn(engineBin, ["--listen", "127.0.0.1:0", "--data", data, "--gateway", `http://127.0.0.1:${String(gwAddr.port)}`], {
  env: { ...process.env, GITHOST_ENGINE_SECRET: SECRET, GITHOST_PROXY_KEY: "0".repeat(64) },
  stdio: ["ignore", "pipe", "inherit"],
});
const base = await new Promise<string>((resolve) => {
  engine.stdout.on("data", (d: Buffer) => {
    const m = /engine listening on (\S+)/.exec(d.toString());
    if (m?.[1] !== undefined) resolve(`http://${m[1]}`);
  });
});
const pid = engine.pid ?? 0;
// The engine never outlives the harness: stopped on exit and on any signal that ends it.
const stopEngine = (): void => {
  engine.kill("SIGTERM");
};
process.on("exit", stopEngine);
for (const sig of ["SIGTERM", "SIGINT", "SIGHUP"] as const)
  process.on(sig, () => {
    stopEngine();
    process.exit(1);
  });
process.on("uncaughtException", (e) => {
  console.error(e);
  stopEngine();
  process.exit(1);
});

async function memory(): Promise<{ rss: number; anon: number; anon_peak: number; heap?: number; heap_peak?: number }> {
  const r = await fetch(`${base}/memory`, { headers: { "x-githost-secret": SECRET } });
  return (await r.json()) as { rss: number; anon: number; anon_peak: number; heap?: number; heap_peak?: number };
}

const pkt = (s: string): string => (s.length + 4).toString(16).padStart(4, "0") + s;

// ---- pushes: commits on a shared clone, thin packs ----
fs.rmSync(work, { recursive: true, force: true });
execFileSync("git", ["clone", "-q", "--shared", "--bare", source, work]);
const git = (args: string[], input?: Buffer | string, env?: NodeJS.ProcessEnv): Buffer =>
  execFileSync("git", ["-C", work, ...args], { input, env: { ...process.env, ...env }, maxBuffer: 1 << 30 });
// The commit the base pack was made at (BASE_TIP), else the source's HEAD.
let tip = process.env.BASE_TIP ?? git(["rev-parse", "HEAD"]).toString().trim();

async function push(round: number): Promise<void> {
  const blob = git(["hash-object", "-w", "--stdin"], randomBytes(4096).toString("hex")).toString().trim();
  const index = path.join(dir, "index");
  fs.rmSync(index, { force: true });
  const env = { GIT_INDEX_FILE: index };
  git(["read-tree", tip], undefined, env);
  git(["update-index", "--add", "--cacheinfo", `100644,${blob},load/${String(round % 50)}.txt`], undefined, env);
  const tree = git(["write-tree"], undefined, env).toString().trim();
  const commit = git(["commit-tree", tree, "-p", tip, "-m", `round ${String(round)}`], undefined, {
    GIT_AUTHOR_NAME: "load", GIT_AUTHOR_EMAIL: "l@x", GIT_COMMITTER_NAME: "load", GIT_COMMITTER_EMAIL: "l@x",
  }).toString().trim();
  const pack = git(["pack-objects", "--revs", "--stdout", "-q"], `${commit}\n^${tip}\n`);
  const cmds = Buffer.from(pkt(`${tip} ${commit} refs/heads/main\0report-status side-band-64k\n`) + "0000");
  const key = `r1/${String(round + 1)}-p.pack`;
  const res = await fetch(`${base}/repos/r1/receive-pack`, {
    method: "POST",
    headers: {
      "x-githost-secret": SECRET,
      "x-githost-key": key,
      "x-githost-packs": packs.join(","),
      "x-githost-parse": "1",
    },
    body: Buffer.concat([cmds, pack]),
  });
  const out = (await res.json()) as { error?: string | null; stored?: boolean };
  if (out.error) throw new Error(`push ${String(round)}: ${out.error}`);
  if (out.stored === true) packs.push(key);
  tip = commit;
}

async function fetchOnce(full: boolean, have: string): Promise<number> {
  const body =
    pkt(`want ${tip} multi_ack_detailed side-band-64k ofs-delta\n`) +
    "0000" +
    (full ? "" : pkt(`have ${have}\n`)) +
    pkt("done\n");
  const res = await fetch(`${base}/repos/r1/upload-pack`, {
    method: "POST",
    headers: { "x-githost-secret": SECRET, "x-githost-packs": packs.join(",") },
    body,
  });
  let n = 0;
  for await (const chunk of res.body ?? []) n += (chunk as Uint8Array).byteLength;
  if (!res.ok) throw new Error(`fetch: ${String(res.status)}`);
  return n;
}

const MB = (n: number): string => (n / 2 ** 20).toFixed(0).padStart(6);
console.log(`round  rss_MB  anon_MB  peak_MB  packs  fetched_MB  seconds  heap_MB  heap_peak_MB`);
const start = await memory();
console.log(`start ${MB(start.rss)} ${MB(start.anon)}`);
for (let round = 0; round < ROUNDS; round++) {
  const prev = tip;
  const t0 = Date.now();
  await push(round);
  fetchedBytes = 0;
  await Promise.all(
    Array.from({ length: FETCHERS }, (_, i) =>
      fetchOnce(round % FULL_EVERY === 0 && i < FULL_COUNT, prev),
    ),
  );
  const m = await memory();
  console.log(`${String(round).padStart(5)} ${MB(m.rss)} ${MB(m.anon)} ${MB(m.anon_peak)} ${String(packs.length).padStart(5)} ${MB(fetchedBytes)} ${((Date.now() - t0) / 1000).toFixed(1).padStart(7)} ${MB(m.heap ?? 0)} ${MB(m.heap_peak ?? 0)}`);
}
engine.kill("SIGTERM");
gateway.close();
console.log(`pid ${String(pid)} done`);
