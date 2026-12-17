// The streamed fetch's CPU per GiB on the system's path, in workerd under Miniflare (plat-pack,
// 2026-12-15; program projects/platform/notebooks/design/repo-packs.md, "A streamed fetch's CPU").
// An origin Worker streams N MiB in `chunk`-byte pieces; a second Worker, behind a service binding
// as git is behind repo, reads it one of four ways, and a Node client drains the answer. The CPU is
// workerd's own: run each mode in its own process under /usr/bin/time, whose total counts the
// workerd child once it's reaped, and take away the node CPU the bench prints.
//
//   pass    the body handed on untouched (the floor: what crossing the binding costs)
//   pieces  git's Framed.read + sideband, as apps/git/src/protocol.ts renderFetch steps today
//   sliced  the same framing on 1 MiB slices (BYOB readAtLeast), as main's /24 `sliced` reads
//   hash    EngineService concat's DigestStream SHA-1 on 1 MiB slices (apps/engine/src/service.ts)
//
// Args: <githost checkout> <MiB> <origin chunk bytes> <mode>. /usr/bin/time -p node bench.ts …
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const [checkout, mibArg, chunkArg, mode = "pass"] = process.argv.slice(2);
if (checkout === undefined) throw new Error("usage: bench.ts <githost> <MiB> <chunk>");
const mib = Number(mibArg ?? "1024");
const chunk = Number(chunkArg ?? String(1 << 20));
const require = createRequire(join(resolve(checkout), "apps/engine/package.json"));
const { Miniflare } = (await import(require.resolve("miniflare"))) as typeof import("miniflare");

const origin = `
export default {
  async fetch(req) {
    const u = new URL(req.url);
    const total = Number(u.searchParams.get("mib")) * 1048576;
    const size = Number(u.searchParams.get("chunk"));
    const block = new Uint8Array(size).map((_, i) => (i * 2654435761) >>> 24);
    let sent = 0;
    return new Response(new ReadableStream({
      pull(c) {
        if (sent >= total) return c.close();
        const n = Math.min(size, total - sent);
        c.enqueue(block.slice(0, n));
        sent += n;
      },
    }, { highWaterMark: 1 }));
  },
};`;

const reader = `
const enc = new TextEncoder();
function sideband(data, max) {
  const n = Math.ceil(data.length / max);
  const out = new Uint8Array(data.length + n * 5);
  let o = 0;
  for (let i = 0; i < data.length; i += max) {
    const chunk = data.subarray(i, i + max);
    out.set(enc.encode((chunk.length + 5).toString(16).padStart(4, "0")), o);
    out[o + 4] = 1;
    out.set(chunk, o + 5);
    o += chunk.length + 5;
  }
  return out;
}
function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of parts) { out.set(b, at); at += b.length; }
  return out;
}
// git's Framed, its read path only (apps/git/src/protocol.ts).
class Framed {
  constructor(s) { this.reader = s.getReader(); this.buf = new Uint8Array(0); this.ended = false; }
  async more() {
    if (this.ended) return false;
    const { done, value } = await this.reader.read();
    if (done) { this.ended = true; return false; }
    this.buf = concat([this.buf, value]);
    return true;
  }
  take(n) { const out = this.buf.slice(0, n); this.buf = this.buf.slice(n); return out; }
  async read() {
    if (this.buf.length > 0) return this.take(this.buf.length);
    return (await this.more()) ? this.take(this.buf.length) : null;
  }
}
const SLICE = 1 << 20;
function slices(body) {
  const r = body.getReader({ mode: "byob" });
  return async () => {
    const { done, value } = await r.readAtLeast(SLICE, new Uint8Array(SLICE));
    return value !== undefined && value.length > 0 ? value : done ? null : new Uint8Array(0);
  };
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const mode = u.searchParams.get("mode");
    const res = await env.ORIGIN.fetch("http://origin/" + u.search);
    if (mode === "pass") return new Response(res.body);
    let pieces = 0;
    if (mode === "pieces") {
      const f = new Framed(res.body);
      return new Response(new ReadableStream({
        async pull(c) {
          const chunk = await f.read();
          if (chunk === null) { console.log("pieces " + pieces); return c.close(); }
          pieces++;
          c.enqueue(sideband(chunk, 65515));
        },
      }, { highWaterMark: 1 }));
    }
    const next = slices(res.body);
    if (mode === "sliced")
      return new Response(new ReadableStream({
        async pull(c) {
          for (;;) {
            const s = await next();
            if (s === null) return c.close();
            if (s.length > 0) return c.enqueue(sideband(s, 65515));
          }
        },
      }, { highWaterMark: 1 }));
    const hash = new crypto.DigestStream("SHA-1");
    const w = hash.getWriter();
    return new Response(new ReadableStream({
      async pull(c) {
        for (;;) {
          const s = await next();
          if (s === null) {
            await w.close();
            c.enqueue(new Uint8Array(await hash.digest));
            return c.close();
          }
          if (s.length > 0) { await w.write(s); return c.enqueue(s); }
        }
      },
    }, { highWaterMark: 1 }));
  },
};`;

const mf = new Miniflare({
  workers: [
    {
      config: {
        name: "reader",
        compatibilityDate: "2026-10-01",
        env: { ORIGIN: { type: "worker", worker: "origin" } },
        manifest: { mainModule: "reader.js", modules: { "reader.js": { type: "esm", contents: reader } } },
      },
    },
    {
      config: {
        name: "origin",
        compatibilityDate: "2026-10-01",
        manifest: { mainModule: "origin.js", modules: { "origin.js": { type: "esm", contents: origin } } },
      },
    },
  ],
});
const url = await mf.ready;

{
  const t0 = performance.now();
  const res = await fetch(new URL(`/?mode=${mode}&mib=${String(mib)}&chunk=${String(chunk)}`, url));
  const r = res.body?.getReader();
  let bytes = 0;
  for (;;) {
    const { done, value } = (await r?.read()) ?? { done: true, value: undefined };
    if (done) break;
    bytes += value.length;
  }
  const wall = (performance.now() - t0) / 1000;
  console.log(
    `${mode.padEnd(7)} ${String(bytes)} bytes, wall ${wall.toFixed(2)} s (${(mib / wall).toFixed(0)} MiB/s)`,
  );
}
await mf.dispose();
// The bench's own CPU, to take from what /usr/bin/time reports for this process and workerd.
const own = process.cpuUsage();
console.log(`node ${((own.user + own.system) / 1e6).toFixed(2)} s`);
