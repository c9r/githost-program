// serve-sample.ts: start `pnpm acceptance:serve` in a githost checkout, wait for "ready", probe
// a few pages, then sample serve's sockets every 2 s for <seconds>, with 20 concurrent page
// requests per tick in the middle third. Then stop serve's whole process group and say what is left.
//
// usage: node serve-sample.ts <githost checkout> <serve log> <port> <seconds>
//
// What it counts: lsof's internet (TCP, split out by LISTEN) and unix-domain sockets, per command
// name. It counts no other file descriptors.
//
// The sandbox caveat: on macOS an agent's sandbox lets lsof see only the processes that the
// same command started, and blocks ps and pgrep. So run this as one command. Then lsof's whole
// view is serve's tree (pnpm, serve's node, workerd, the engine and the runner, which are in
// process groups of their own) plus this sampler, which is left out. Outside the sandbox, lsof
// sees every process on the machine, and the counts mean nothing: filter by pid there.
// (sh-deps, 2026-12-14; projects/selfhost/notebooks/deps.md, "First serve on one Miniflare".)
// then stops the whole group.
import { execFileSync, spawn } from "node:child_process";
import { openSync, readFileSync } from "node:fs";

const [cwd, log, port, secs] = process.argv.slice(2);
const fd = openSync(log!, "w");
const t0 = Date.now();
const child = spawn("pnpm", ["acceptance:serve"], {
  cwd,
  detached: true,
  stdio: ["ignore", fd, fd],
  env: { ...process.env, PORT: port, ACCEPTANCE_TOKEN: "t".repeat(40) },
});
const pgid = child.pid!;
const kill = (sig: NodeJS.Signals) => {
  try {
    process.kill(-pgid, sig);
  } catch {}
};
process.on("exit", () => kill("SIGKILL"));

// In the sandbox, lsof sees only processes this command started: serve's whole tree (its node,
// workerd, the engine, the runner, pnpm) and this sampler, which is left out.
const lsof = (): string[] => {
  let out = "";
  try {
    out = execFileSync("lsof", ["-nP", "-U", "-i"], { encoding: "utf8" });
  } catch (e) {
    out = String((e as { stdout?: string }).stdout ?? "");
  }
  return out.split("\n").slice(1).filter((l) => l !== "" && ![String(process.pid), String(process.ppid)].includes(l.split(/\s+/)[1]!) && l.split(/\s+/)[0] !== "lsof");
};
const pids = (): string[] => [...new Set(lsof().map((l) => l.split(/\s+/)[1]!))];
const sample = () => {
  const lines = lsof();
  const by: Record<string, number> = {};
  for (const l of lines) {
    const c = l.split(/\s+/)[0]!;
    by[c] = (by[c] ?? 0) + 1;
  }
  return {
    procs: new Set(lines.map((l) => l.split(/\s+/)[1])).size,
    tcp: lines.filter((l) => /IPv[46]/.test(l)).length,
    unix: lines.filter((l) => / unix /.test(l)).length,
    listen: lines.filter((l) => /LISTEN/.test(l)).length,
    by: Object.entries(by).map(([k, v]) => `${k}=${v}`).join(" "),
  };
};

const deadline = Date.now() + 20 * 60_000;
while (!/ready/.test(readFileSync(log!, "utf8"))) {
  if (Date.now() > deadline || child.exitCode !== null) {
    console.log("no ready; exit", child.exitCode);
    console.log(readFileSync(log!, "utf8").split("\n").slice(-40).join("\n"));
    kill("SIGTERM");
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 500));
}
console.log(`ready after ${((Date.now() - t0) / 1000).toFixed(1)}s`);
const base = `http://127.0.0.1:${port}`;
for (const p of ["/healthz", "/signin", "/docs", "/sw.js"]) {
  try {
    const r = await fetch(base + p, { redirect: "manual" });
    console.log(p, r.status, (await r.text()).length, "bytes");
  } catch (e) {
    console.log(p, "ERR", String(e));
  }
}
const n = Number(secs) / 2;
for (let i = 0; i < n; i++) {
  if (i >= n / 3 && i < (2 * n) / 3)
    await Promise.all(Array.from({ length: 20 }, () => fetch(base + "/signin").then((r) => r.text()).catch(() => "")));
  const s = sample();
  console.log(`t+${i * 2}s procs ${s.procs} tcp ${s.tcp} (listen ${s.listen}) unix ${s.unix} | ${s.by}${i >= n / 3 && i < (2 * n) / 3 ? " [load]" : ""}`);
  await new Promise((r) => setTimeout(r, 2000));
}
const ts = Date.now();
kill("SIGTERM");
while (pids().length > 0 && Date.now() - ts < 15000) await new Promise((r) => setTimeout(r, 100));
console.log(`stopped in ${Date.now() - ts} ms; left: ${pids().length}`);
console.log([...new Set(lsof().map((l) => l.split(/\s+/).slice(0, 2).join(" ")))].join(", "));
