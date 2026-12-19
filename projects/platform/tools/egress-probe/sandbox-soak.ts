// Fetch probe-egress-2's tagged bodies from this sandbox (through this agent's own egress), by Node and
// by curl, and judge each one. Prints one line per bad body, with its block map, and totals every minute.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFileSync, rmSync } from "node:fs";

const BASE = process.env.BASE ?? "https://probe-egress-2.githostllc.workers.dev";
const LANES = Number(process.env.LANES ?? "6");
const UNTIL = Date.now() + Number(process.env.MINUTES ?? "15") * 60_000;
const SIZE = 4 * 2 ** 20;
const BLOCK = 1024;
const TMP = process.env.TMP_DIR ?? "/tmp";

function expected(seed: number, at: number): number {
  const block = Math.floor(at / BLOCK);
  const off = at % BLOCK;
  if (off < 4) return (block >>> (8 * off)) & 0xff;
  if (off < 8) return (seed >>> (8 * (off - 4))) & 0xff;
  return (block * 31 + off * 7 + seed * 13) & 0xff;
}

function judge(got: Uint8Array, seed: number): string {
  if (got.length !== SIZE) return `${got.length} bytes of ${SIZE}`;
  let first = -1;
  const wrong: string[] = [];
  const view = new DataView(got.buffer, got.byteOffset, got.byteLength);
  for (let b = 0; b * BLOCK < SIZE; b++) {
    const at = b * BLOCK;
    let ok = true;
    for (let i = at; i < at + BLOCK; i++)
      if (got[i] !== expected(seed, i)) {
        if (first < 0) first = i;
        ok = false;
        break;
      }
    if (!ok) wrong.push(`${b}←${view.getUint32(at, true)}`);
  }
  if (first < 0) return "";
  return `first wrong byte ${first}; ${wrong.length} blocks wrong: ${wrong.slice(0, 40).join(" ")}`;
}

let good = 0;
let bad = 0;
let failed = 0;

async function lane(n: number): Promise<void> {
  let round = 0;
  while (Date.now() < UNTIL) {
    round++;
    const seed = 1000 + n * 100_000 + round;
    const way = round % 4 === 0 ? "curl" : "node";
    const started = new Date().toISOString();
    try {
      let got: Uint8Array;
      if (way === "node") {
        const r = await fetch(`${BASE}/o?seed=${seed}`);
        if (r.status !== 200) {
          failed++;
          console.log(`${started} ${way} lane ${n} status ${r.status}`);
          await r.body?.cancel();
          continue;
        }
        got = new Uint8Array(await r.arrayBuffer());
      } else {
        const file = `${TMP}/probe-${n}.bin`;
        const { stdout: code } = await promisify(execFile)("curl", [
          "-s",
          "-o",
          file,
          "-w",
          "%{http_code}",
          `${BASE}/o?seed=${seed}`,
        ]);
        if (code !== "200") {
          failed++;
          console.log(`${started} ${way} lane ${n} status ${code}`);
          continue;
        }
        got = new Uint8Array(readFileSync(file));
        rmSync(file);
      }
      const verdict = judge(got, seed);
      if (verdict === "") good++;
      else {
        bad++;
        console.log(`${started} BAD ${way} lane ${n} seed ${seed}: ${verdict}`);
      }
    } catch (e) {
      failed++;
      console.log(`${started} ${way} lane ${n} failed: ${String(e)}`);
    }
  }
}

const tick = setInterval(
  () => console.log(`${new Date().toISOString()} good ${good} bad ${bad} failed ${failed}`),
  60_000,
);
await Promise.all(Array.from({ length: LANES }, (_, n) => lane(n)));
clearInterval(tick);
console.log(`${new Date().toISOString()} done: good ${good} bad ${bad} failed ${failed}`);
