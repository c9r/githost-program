// probe-egress (program notebook projects/platform/notebooks/egress-blocks.md): does a Container's
// traffic arrive in order while its Worker is redeployed? No githost code: one Durable Object starts
// one Container, which moves tagged bodies both ways, without a pause, by three paths:
//
//   http   http://probe.internal/o        intercepted (interceptOutboundHttp) into Source
//   https  https://probe-tls.internal/o   intercepted (interceptOutboundHttps), as githost's key door
//   net    https://<this Worker>/o        straight out to the internet, as the backup's 07:27 upload
//   relay-bare / relay-sized / relay-star   https, intercepted: the Worker fetches a body from its own public
//          URL and passes it back bare, through a FixedLengthStream, or through a copying TransformStream and
//          a FixedLengthStream, as githost's key door does. Download only.
//
// Every 1 KiB block of a body starts with its index and the body's seed, so a moved block names
// where it came from. Source checks what the Container uploads and the Container checks what it
// downloads; both report to the object, and GET /results says the counts and every bad body's map.
//
// Deploy, POST /start, then redeploy every minute (a new VERSION each time) and read /results.
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

interface Env {
  readonly PROBE: DurableObjectNamespace<Probe>;
  readonly VERSION: string;
}

/** Bytes a body is, and a block's. */
const SIZE = 4 * 2 ** 20;
const BLOCK = 1024;

/** The byte at `at` of body `seed`: block index and seed in each block's first 8, filler after. */
function expected(seed: number, at: number): number {
  const block = Math.floor(at / BLOCK);
  const off = at % BLOCK;
  if (off < 4) return (block >>> (8 * off)) & 0xff;
  if (off < 8) return (seed >>> (8 * (off - 4))) & 0xff;
  return (block * 31 + off * 7 + seed * 13) & 0xff;
}

/** Body `seed`, whole: built once an isolate, since building it is most of a request's CPU. */
const built = new Map<number, Uint8Array>();
function body(seed: number): Uint8Array {
  let b = built.get(seed);
  if (b === undefined) {
    b = new Uint8Array(SIZE);
    for (let i = 0; i < SIZE; i++) b[i] = expected(seed, i);
    built.set(seed, b);
  }
  return b;
}

/** What's wrong with `got` as body `seed`: "" when nothing. Names each wrong block's source. */
function judge(got: Uint8Array, seed: number): string {
  if (got.length !== SIZE) return `${got.length} bytes of ${SIZE}`;
  const want = body(seed);
  const wrong: string[] = [];
  let first = -1;
  for (let i = 0; i < SIZE; i++)
    if (got[i] !== want[i]) {
      first = i;
      break;
    }
  if (first < 0) return "";
  const view = new DataView(got.buffer, got.byteOffset, got.byteLength);
  for (let b = 0; b * BLOCK < SIZE; b++) {
    const at = b * BLOCK;
    let ok = true;
    for (let i = at; i < at + BLOCK; i++)
      if (got[i] !== want[i]) {
        ok = false;
        break;
      }
    if (ok) continue;
    wrong.push(
      `${b}←${view.getUint32(at, true)}${view.getUint32(at + 4, true) === seed ? "" : "?"}`,
    );
  }
  return `first wrong byte ${first}; ${wrong.length} blocks wrong: ${wrong.slice(0, 40).join(" ")}`;
}

/** Body `seed` streamed in pieces of 1 to 20,000 bytes, as a network cuts it, at its length. */
function served(seed: number): Response {
  const whole = body(seed);
  let at = 0;
  // Each piece is a view of the cached body: never written to, so it can be shared.
  const stream = new ReadableStream<Uint8Array>({
    pull(c) {
      if (at >= whole.length) return c.close();
      const n = 1 + Math.floor(Math.random() * 20_000);
      c.enqueue(whole.subarray(at, at + n));
      at += n;
    },
  });
  const fixed = new FixedLengthStream(SIZE);
  void stream.pipeTo(fixed.writable);
  return new Response(fixed.readable, {
    headers: { "content-length": String(SIZE), "content-type": "application/octet-stream" },
  });
}

/** An upload of body `seed`, checked: reported to the object when wrong. */
async function received(req: Request, env: Env, path: string, seed: number): Promise<Response> {
  const got = new Uint8Array(await req.arrayBuffer());
  const why = judge(got, seed);
  await env.PROBE.getByName("one").count({
    path,
    way: "up",
    bad: why === "" ? undefined : why,
    at: new Date().toISOString(),
    version: env.VERSION,
  });
  return Response.json({ ok: why === "", why });
}

/** GET /o?seed= serves a body; PUT /o?seed= checks one. */
async function bodies(req: Request, env: Env, path: string): Promise<Response> {
  const url = new URL(req.url);
  const seed = Number(url.searchParams.get("seed") ?? "1");
  if (url.pathname === "/report" && req.method === "POST") {
    const r: unknown = await req.json();
    await env.PROBE.getByName("one").countMany(r);
    return new Response("ok");
  }
  if (url.pathname !== "/o") return new Response("not found", { status: 404 });
  if (req.method === "GET") return served(seed);
  if (req.method === "PUT") return await received(req, env, path, seed);
  return new Response("no", { status: 405 });
}

/**
 * A body from the internet, passed back as the key door passes one (key-egress.ts → hidden.ts): fetched by
 * the Worker from this Worker's own public URL, then handed to the Container bare, through a
 * FixedLengthStream, or through a copying TransformStream and a FixedLengthStream (the door's whole chain).
 */
async function relayed(req: Request, env: Env, how: "bare" | "sized" | "star"): Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname !== "/o" || req.method !== "GET")
    return new Response("not found", { status: 404 });
  const origin = await env.PROBE.getByName("one").origin();
  const up = await fetch(`${origin}/o${url.search}`, {
    encodeResponseBody: "manual",
  } as RequestInit);
  if (how === "bare" || up.body === null) return up;
  const headers = new Headers(up.headers);
  let body: ReadableStream<Uint8Array> = up.body;
  if (how === "star") body = body.pipeThrough(copying());
  return new Response(
    body.pipeThrough(new FixedLengthStream(Number(up.headers.get("content-length")))),
    {
      status: up.status,
      headers,
    },
  );
}

/** What hidden.ts's starring does to bytes with no key in them: each chunk copied, held back by none. */
function copying(): TransformStream<Uint8Array, Uint8Array> {
  return new TransformStream({
    transform(chunk, out) {
      const bytes = new Uint8Array(chunk.length);
      bytes.set(chunk);
      out.enqueue(bytes);
    },
  });
}

/**
 * The intercepted hosts: http for probe.internal, https for probe-tls.internal (bodies made here), and the
 * relays, https all: relay-bare.internal, relay-sized.internal, relay-star.internal (bodies fetched).
 */
export class Source extends WorkerEntrypoint<Env> {
  override async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.hostname === "relay-bare.internal") return await relayed(req, this.env, "bare");
    if (url.hostname === "relay-sized.internal") return await relayed(req, this.env, "sized");
    if (url.hostname === "relay-star.internal") return await relayed(req, this.env, "star");
    const path = url.protocol === "https:" ? "https" : "http";
    return await bodies(req, this.env, path);
  }
}

interface Count {
  readonly path: string;
  readonly way: "up" | "down";
  readonly bad?: string | undefined;
  readonly at: string;
  readonly version: string;
}

export class Probe extends DurableObject<Env> {
  async start(origin: string): Promise<string> {
    const c = this.ctx.container;
    if (c === undefined) return "no container";
    await this.ctx.storage.put("origin", origin);
    await this.ctx.storage.setAlarm(Date.now() + 30_000);
    if (c.running) return "running";
    await c.interceptOutboundHttp("probe.internal", this.ctx.exports.Source);
    await c.interceptOutboundHttps("probe-tls.internal", this.ctx.exports.Source);
    for (const host of ["relay-bare.internal", "relay-sized.internal", "relay-star.internal"])
      await c.interceptOutboundHttps(host, this.ctx.exports.Source);
    c.start({
      image: c.images.base,
      enableInternet: true,
      env: {
        PUBLIC: origin,
        NODE_EXTRA_CA_CERTS: "/etc/cloudflare/certs/cloudflare-containers-ca.crt",
      },
    });
    return "started";
  }

  /** The Container stopped and started again: to run a new probe.ts after a deploy. Counts are kept. */
  /** This Worker's public URL, as /start was called at. */
  async origin(): Promise<string> {
    return (await this.ctx.storage.get<string>("origin")) ?? "";
  }

  async restart(origin: string): Promise<string> {
    const c = this.ctx.container;
    if (c === undefined) return "no container";
    try {
      if (c.running) await c.destroy();
    } catch (e) {
      return `destroy failed: ${String(e)}`;
    }
    // A destroyed Container takes a moment to stop; starting it at once can throw.
    for (let i = 0; i < 20 && c.running; i++) await new Promise((r) => setTimeout(r, 500));
    try {
      return await this.start(origin);
    } catch (e) {
      return `start failed: ${String(e)}`;
    }
  }

  /** Kept running across deploys: a restarted object finds its Container running and leaves it. */
  override async alarm(): Promise<void> {
    const origin = await this.ctx.storage.get<string>("origin");
    if (origin !== undefined) await this.start(origin);
  }

  async count(c: Count): Promise<void> {
    this.add([c]);
  }

  async countMany(r: unknown): Promise<void> {
    if (!Array.isArray(r)) return;
    this.add(r as Count[]);
  }

  private add(cs: readonly Count[]): void {
    const sql = this.ctx.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS counts (path TEXT, way TEXT, version TEXT, minute TEXT, n INTEGER, bad INTEGER, PRIMARY KEY (path, way, version, minute))",
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS bad (at TEXT, path TEXT, way TEXT, version TEXT, why TEXT)",
    );
    for (const c of cs) {
      const isBad = c.bad === undefined ? 0 : 1;
      sql.exec(
        "INSERT INTO counts VALUES (?, ?, ?, ?, 1, ?) ON CONFLICT DO UPDATE SET n = n + 1, bad = bad + excluded.bad",
        c.path,
        c.way,
        c.version,
        c.at.slice(0, 16),
        isBad,
      );
      if (c.bad !== undefined)
        sql.exec("INSERT INTO bad VALUES (?, ?, ?, ?, ?)", c.at, c.path, c.way, c.version, c.bad);
    }
  }

  async results(): Promise<unknown> {
    const sql = this.ctx.storage.sql;
    sql.exec(
      "CREATE TABLE IF NOT EXISTS counts (path TEXT, way TEXT, version TEXT, minute TEXT, n INTEGER, bad INTEGER, PRIMARY KEY (path, way, version, minute))",
    );
    sql.exec(
      "CREATE TABLE IF NOT EXISTS bad (at TEXT, path TEXT, way TEXT, version TEXT, why TEXT)",
    );
    return {
      totals: sql
        .exec("SELECT path, way, SUM(n) AS n, SUM(bad) AS bad FROM counts GROUP BY path, way")
        .toArray(),
      byMinute: sql
        .exec(
          "SELECT minute, version, SUM(n) AS n, SUM(bad) AS bad FROM counts GROUP BY minute, version ORDER BY minute",
        )
        .toArray(),
      bad: sql.exec("SELECT * FROM bad ORDER BY at").toArray(),
      running: this.ctx.container?.running ?? false,
    };
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/start" && req.method === "POST")
      return new Response(await env.PROBE.getByName("one").start(url.origin));
    if (url.pathname === "/results")
      return Response.json(await env.PROBE.getByName("one").results());
    if (url.pathname === "/restart" && req.method === "POST")
      return new Response(await env.PROBE.getByName("one").restart(url.origin));
    return await bodies(req, env, "net");
  },
} satisfies ExportedHandler<Env>;
