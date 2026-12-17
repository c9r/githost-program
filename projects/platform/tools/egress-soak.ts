// The egress soak (platform notebook egress-blocks.md): the same objects fetched many times, each
// checked against its known digest, by Node's fetch streamed to a file as backup-upload.ts does
// (fetch → Readable.fromWeb → pipeline → createWriteStream) and by curl. A wrong copy is kept and
// described: its length, its first wrong byte, and whether it's the right bytes with 4 KiB blocks moved.
//
// node egress-soak.ts <list.json> [out-dir]
//   list.json: [{ "url": "...", "md5"?: "hex", "sha256"?: "hex", "headers"?: { ... } }, ...]
//   env: ROUNDS (default 2000, fetches in all), WIDE (default 4, at once), CURL_EVERY (default 4:
//   every 4th fetch is curl's; 0 for Node only), RIGHT (a known-good copy dir, file per list index,
//   for the block map; else the first copy that matches the digest is taken as right).
//
// Headers go as given, so a stand-in in them goes through the key door (case c), a keyed host with
// none goes through it unstarred (case b), and a host with no key goes straight out (case a).
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
} from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";

interface Target {
  readonly url: string;
  readonly md5?: string;
  readonly sha256?: string;
  readonly headers?: Record<string, string>;
}

const list: Target[] = JSON.parse(readFileSync(process.argv[2] ?? "", "utf8"));
const out = process.argv[3] ?? "./soak-out";
mkdirSync(out, { recursive: true });
const ROUNDS = Number(process.env.ROUNDS ?? 2000);
const WIDE = Number(process.env.WIDE ?? 4);
const CURL_EVERY = Number(process.env.CURL_EVERY ?? 4);
const BLOCK = 4096;

const right = new Map<number, Buffer>();
if (process.env.RIGHT !== undefined)
  list.forEach((_, i) => {
    const f = join(process.env.RIGHT ?? "", String(i));
    if (existsSync(f)) right.set(i, readFileSync(f));
  });

function digestOk(t: Target, b: Buffer): boolean {
  if (t.sha256 !== undefined)
    return createHash("sha256").update(b).digest("hex") === t.sha256;
  if (t.md5 !== undefined) return createHash("md5").update(b).digest("hex") === t.md5;
  throw new Error(`${t.url}: no digest to check against`);
}

/** What's wrong with `got`, against a right copy if there is one. */
function describe(got: Buffer, good: Buffer | undefined): string {
  if (good === undefined) return `${got.length} bytes, no right copy to compare`;
  if (got.length !== good.length) return `${got.length} bytes of ${good.length}`;
  let first = 0;
  while (first < got.length && got[first] === good[first]) first++;
  // Each wrong 4 KiB block of `got`: where in the right copy it comes from, if anywhere.
  const index = new Map<string, number>();
  for (let at = 0; at < good.length; at += BLOCK)
    index.set(createHash("sha1").update(good.subarray(at, at + BLOCK)).digest("hex"), at);
  const moved: string[] = [];
  let wrong = 0;
  for (let at = 0; at < got.length; at += BLOCK) {
    const block = got.subarray(at, at + BLOCK);
    if (block.equals(good.subarray(at, at + BLOCK))) continue;
    wrong++;
    const from = index.get(createHash("sha1").update(block).digest("hex"));
    if (moved.length < 12) moved.push(`${at}←${from === undefined ? "?" : from}`);
  }
  return `first wrong byte ${first} (block ${Math.floor(first / BLOCK)}, at ${first % BLOCK} in it); ${wrong} blocks wrong: ${moved.join(" ")}`;
}

let fetched = 0;
let bad = 0;
const byHow = { node: [0, 0], curl: [0, 0] };

async function once(k: number): Promise<void> {
  const i = k % list.length;
  const t = list[i] as Target;
  const how = CURL_EVERY > 0 && k % CURL_EVERY === CURL_EVERY - 1 ? "curl" : "node";
  const file = join(out, `w${k % (WIDE * 2)}`);
  try {
    if (how === "node") {
      const r = await fetch(t.url, { headers: t.headers ?? {} });
      if (r.status !== 200 || r.body === null) throw new Error(`status ${r.status}`);
      await pipeline(Readable.fromWeb(r.body as WebReadableStream), createWriteStream(file));
    } else {
      const args = ["-sS", "--fail", "-o", file];
      for (const [h, v] of Object.entries(t.headers ?? {})) args.push("-H", `${h}: ${v}`);
      execFileSync("curl", [...args, t.url]);
    }
  } catch (e) {
    console.log(`${k} ${how} ${t.url}: not fetched (${e instanceof Error ? e.message : String(e)})`);
    return;
  }
  fetched++;
  byHow[how][0]++;
  const got = readFileSync(file);
  if (digestOk(t, got)) {
    if (!right.has(i)) right.set(i, got);
    return;
  }
  bad++;
  byHow[how][1]++;
  const kept = join(out, `bad-${k}-${how}-${i}`);
  renameSync(file, kept);
  console.log(`BAD ${k} ${how} ${t.url} at ${new Date().toISOString()}: ${describe(got, right.get(i))}; kept ${kept}`);
}

const started = Date.now();
let next = 0;
await Promise.all(
  Array.from({ length: WIDE }, async () => {
    while (next < ROUNDS) await once(next++);
  }),
);
console.log(
  `${fetched} of ${ROUNDS} fetched in ${Math.round((Date.now() - started) / 1000)} s, ${WIDE} at once: ${bad} wrong (node ${byHow.node[1]} of ${byHow.node[0]}, curl ${byHow.curl[1]} of ${byHow.curl[0]})`,
);
