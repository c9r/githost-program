// The probe's Container (src/worker.ts): without a pause, each of three paths downloads a tagged body
// to a file and uploads one from a file, as githost's backup does (fetch → Readable.fromWeb →
// pipeline → file; createReadStream → Readable.toWeb → fetch), LANES lanes a path (4 by default). It checks each
// download itself; Source checks each upload. What it saw goes to the object every 10 s.
import { createReadStream, createWriteStream, readFileSync, writeFileSync } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";

const SIZE = 4 * 2 ** 20;
const BLOCK = 1024;
const PATHS: Record<string, string> = {
  http: "http://probe.internal",
  https: "https://probe-tls.internal",
  net: process.env.PUBLIC ?? "",
};

function expected(seed: number, at: number): number {
  const block = Math.floor(at / BLOCK);
  const off = at % BLOCK;
  if (off < 4) return (block >>> (8 * off)) & 0xff;
  if (off < 8) return (seed >>> (8 * (off - 4))) & 0xff;
  return (block * 31 + off * 7 + seed * 13) & 0xff;
}

const bodies = new Map<number, Buffer>();
function body(seed: number): Buffer {
  let b = bodies.get(seed);
  if (b === undefined) {
    b = Buffer.alloc(SIZE);
    for (let i = 0; i < SIZE; i++) b[i] = expected(seed, i);
    bodies.set(seed, b);
  }
  return b;
}

function judge(got: Buffer, seed: number): string {
  if (got.length !== SIZE) return `${got.length} bytes of ${SIZE}`;
  const want = body(seed);
  if (got.equals(want)) return "";
  let first = 0;
  while (got[first] === want[first]) first++;
  const wrong: string[] = [];
  for (let b = 0; b * BLOCK < SIZE; b++) {
    const at = b * BLOCK;
    if (got.subarray(at, at + BLOCK).equals(want.subarray(at, at + BLOCK))) continue;
    wrong.push(`${b}←${got.readUInt32LE(at)}${got.readUInt32LE(at + 4) === seed ? "" : "?"}`);
  }
  return `first wrong byte ${first}; ${wrong.length} blocks wrong: ${wrong.slice(0, 40).join(" ")}`;
}

for (let s = 1; s <= 4; s++) writeFileSync(`/tmp/up-${s}`, body(s));

let pending: { path: string; way: "down"; bad?: string; at: string; version: string }[] = [];

async function lane(path: string, n: number): Promise<never> {
  const base = PATHS[path] ?? "";
  for (let k = 0; ; k++) {
    const seed = 1 + ((k + n) % 4);
    try {
      const r = await fetch(`${base}/o?seed=${seed}`);
      // Not a body at all (an error page, a route not live yet): said as such, never judged.
      if (r.status !== 200 || r.headers.get("content-type") !== "application/octet-stream") {
        const text = (await r.text()).slice(0, 120).replace(/\s+/g, " ");
        console.log(`${path} ${n}: answered ${r.status} ${r.headers.get("content-type")}: ${text}`);
        await new Promise((d) => setTimeout(d, 1000));
        continue;
      }
      const file = `/tmp/down-${path}-${n}`;
      await pipeline(Readable.fromWeb(r.body as WebReadableStream), createWriteStream(file));
      const why = judge(readFileSync(file), seed);
      if (why !== "") console.log(`BAD down ${path} ${new Date().toISOString()}: ${why}`);
      pending.push({ path, way: "down", ...(why === "" ? {} : { bad: why }), at: new Date().toISOString(), version: "container" });
      const u = await fetch(`${base}/o?seed=${seed}`, {
        method: "PUT",
        headers: { "content-length": String(SIZE) },
        body: Readable.toWeb(createReadStream(`/tmp/up-${seed}`)) as ReadableStream<Uint8Array>,
        duplex: "half",
      } as RequestInit);
      await u.text();
    } catch (e) {
      console.log(`${path} ${n}: ${e instanceof Error ? e.message : String(e)}`);
      await new Promise((d) => setTimeout(d, 1000));
    }
  }
}

setInterval(() => {
  const sent = pending;
  pending = [];
  if (sent.length === 0) return;
  fetch("http://probe.internal/report", { method: "POST", body: JSON.stringify(sent) }).then(
    (r) => r.text(),
    () => {
      pending.push(...sent);
    },
  );
}, 10_000);

/** Lanes a path: LANES, default 4. */
const LANES = Number(process.env.LANES ?? 4);
await Promise.all(Object.keys(PATHS).flatMap((p) => Array.from({ length: LANES }, (_, n) => lane(p, n))));
