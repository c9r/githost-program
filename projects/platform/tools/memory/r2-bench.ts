// Scratch: Miniflare's local R2 alone. Put one object, then N concurrent ranged gets read through
// in 1 MiB BYOB slices (as the gateway's readPack), sampling workerd's footprint (../rss).
import { Miniflare } from "miniflare";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const [mb, n, slowArg] = process.argv.slice(2).map(Number);
const slow = slowArg === 1;
const dir = join(process.env.TMPDIR!, "gw", "r2");
const mf = new Miniflare({
  resourcePersistencePath: join(dir, "persist"),
  cf: false,
  enableDevRegistry: false,
  workers: [{ config: { name: "b", compatibilityDate: "2026-12-01", env: { packs: { type: "r2", name: "githost-packs" } }, manifest: { mainModule: "m.js", modules: { "m.js": { type: "esm", contents: `export default { async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === "PUT") { await env.packs.put("p", req.body); return new Response("ok"); }
    const len = +u.searchParams.get("len");
    const o = await env.packs.get("p", { range: { offset: 12, length: len } });
    if (u.searchParams.has("stream")) return new Response(o.body);
    const r = o.body.getReader({ mode: "byob" });
    let left = len, n = 0;
    while (left > 0) { const { value, done } = await r.readAtLeast(Math.min(1<<20, left), new Uint8Array(Math.min(1<<20, left))); if (done) break; left -= value.byteLength; n += value.byteLength; }
    return new Response(String(n));
  } }` } } } } }],
});
const url = await mf.ready;
const foot = () => execFileSync(join(dir, "..", "rss"), [String(process.pid)]).toString().split("\n").filter((l) => l.includes("workerd")).map((l) => +l.split(" ")[3])[0] ?? 0;
let peak = 0;
const t = setInterval(() => (peak = Math.max(peak, foot())), 200);
const size = mb << 20;
const buf = new Uint8Array(size);
for (let i = 0; i < size; i += 65536) buf.set(crypto.getRandomValues(new Uint8Array(65536)), i);
await fetch(url, { method: "PUT", body: buf, duplex: "half" } as RequestInit);
console.log(`after put: ${foot()} MiB`);
for (let round = 1; round <= 3; round++) {
  await Promise.all(Array.from({ length: n }, () => fetch(`${url}?stream&len=${size - 44}`).then(async (r) => { let n = 0; for await (const c of r.body!) { n += c.byteLength; if (slow) await new Promise((z) => setTimeout(z, 2)); } return n; })));
  console.log(`round ${round}: ${n} gets of ${mb} MiB; now ${foot()} MiB, peak ${peak} MiB`);
}
clearInterval(t);
await mf.dispose();
