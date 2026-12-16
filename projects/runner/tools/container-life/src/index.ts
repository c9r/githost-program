// What Cloudflare does to a container and to the Durable Object that owns it, measured
// (projects/runner/notebooks/reliability.md). One Probe per case, its container writing down its own
// life through Gate into a Log of its own, so that writing never keeps the Probe active.
//
//   POST /<case>/start {timeoutMs?, everyMs?, monitor?, reset?, onterm?, instance?, image?}
//   POST /<case>/signal?n=15   /<case>/destroy   /<case>/poke
//   POST /<case>/away?on=1     its gateway answers 503
//   GET  /<case>               its log
// All need `authorization: Bearer <PROBE_KEY>`.
import type { DurableObjectNamespace, DurableObjectState } from "@cloudflare/workers-types";
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

interface Env {
  readonly Probe: DurableObjectNamespace<Probe>;
  readonly Log: DurableObjectNamespace<Log>;
  readonly PROBE_KEY: string;
  readonly VERSION: string;
}

/** One case: how its container is kept, and how it behaves. */
interface Case {
  readonly name: string;
  /** setInactivityTimeout after the start; null leaves it unset. */
  readonly timeoutMs: number | null;
  /** An alarm this often; null for none. */
  readonly everyMs: number | null;
  readonly monitor: boolean;
  /** Set the timeout again when the object restarts. */
  readonly reset: boolean;
  readonly onterm: "stay" | "exit";
  readonly instance: string;
  readonly image: string;
}

const textOf = (e: unknown): string =>
  e instanceof Error ? `${e.message} exitCode=${String(Reflect.get(e, "exitCode"))}` : String(e);

class Log extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS event (t INTEGER, src TEXT, boot TEXT, kind TEXT, detail TEXT)",
    );
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS life (boot TEXT PRIMARY KEY, first INTEGER, last INTEGER, beats INTEGER, gap INTEGER)",
    );
  }
  event(src: string, boot: string, kind: string, detail: string): void {
    this.ctx.storage.sql.exec(
      "INSERT INTO event VALUES (?, ?, ?, ?, ?)", Date.now(), src, boot, kind, detail,
    );
  }
  /** A beat; a gap over 4 s is an event. */
  beat(boot: string): void {
    const now = Date.now();
    const sql = this.ctx.storage.sql;
    const was = sql.exec<{ last: number }>("SELECT last FROM life WHERE boot = ?", boot).toArray()[0];
    const gap = was === undefined ? 0 : now - was.last;
    if (gap > 4000) this.event("log", boot, "gap", `${String(gap)}ms`);
    sql.exec(
      "INSERT INTO life VALUES (?1, ?2, ?2, 1, 0) ON CONFLICT (boot) DO UPDATE SET last = ?2, beats = beats + 1, gap = MAX(gap, ?3)",
      boot, now, gap,
    );
  }
  async away(on: boolean): Promise<void> {
    await this.ctx.storage.put("away", on);
    this.event("test", "", "away", String(on));
  }
  async isAway(): Promise<boolean> {
    return (await this.ctx.storage.get<boolean>("away")) === true;
  }
  read(): unknown {
    const sql = this.ctx.storage.sql;
    return {
      now: Date.now(),
      lives: sql.exec("SELECT * FROM life ORDER BY first").toArray(),
      events: sql.exec("SELECT * FROM event ORDER BY t").toArray(),
    };
  }
}

/** What answers http://gateway.internal for one case. */
class Gate extends WorkerEntrypoint<Env, { name: string }> {
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const q = (k: string): string => url.searchParams.get(k) ?? "";
    const log = this.env.Log.getByName(this.ctx.props.name);
    if (await log.isAway()) return new Response("away", { status: 503 });
    if (url.pathname === "/wait") {
      await new Promise((r) => setTimeout(r, Number(q("s")) * 1000));
      return new Response("ok");
    }
    if (url.pathname === "/beat") await log.beat(q("boot"));
    else await log.event("container", q("boot"), q("kind"), `${q("detail")} gate=${this.env.VERSION}`);
    return new Response("ok");
  }
}

class Probe extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(async () => {
      const c = await ctx.storage.get<Case>("case");
      if (c === undefined) return;
      const running = ctx.container?.running === true;
      await this.log(c, "object-restarted", `running=${String(running)} code=${env.VERSION}`);
      if (!running) return;
      if (c.reset && c.timeoutMs !== null) await ctx.container?.setInactivityTimeout(c.timeoutMs);
      if (c.monitor) this.watch(c);
    });
  }
  private async log(c: Case, kind: string, detail = ""): Promise<void> {
    await this.env.Log.getByName(c.name).event("object", "", kind, detail);
  }
  private watch(c: Case): void {
    this.ctx.container?.monitor().then(
      () => this.log(c, "monitor-resolved"),
      (e: unknown) => this.log(c, "monitor-rejected", textOf(e)),
    );
  }
  override async alarm(): Promise<void> {
    const c = await this.ctx.storage.get<Case>("case");
    if (c === undefined || c.everyMs === null) return;
    if (this.ctx.container?.running !== true) return this.log(c, "alarm-found-it-gone");
    await this.ctx.storage.setAlarm(Date.now() + c.everyMs);
  }
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const [, name = "", what = ""] = url.pathname.split("/");
    const k = this.ctx.container;
    if (k === undefined) return new Response("no container", { status: 501 });
    if (what === "start") {
      const asked = await request.json<Partial<Case>>();
      const c: Case = {
        timeoutMs: null, everyMs: null, monitor: true, reset: true, onterm: "stay",
        instance: "lite", image: "probe", ...asked, name,
      };
      if (k.running) return new Response("running already", { status: 409 });
      await this.ctx.storage.put("case", c);
      await this.log(c, "start", JSON.stringify(c));
      const exports = this.ctx.exports as unknown as {
        Gate: (o: { props: { name: string } }) => never;
      };
      await k.interceptOutboundHttp("gateway.internal", exports.Gate({ props: { name } }));
      const image = k.images[c.image];
      k.start({
        ...(image !== undefined ? { image } : {}),
        instance: c.instance as "lite",
        enableInternet: true,
        env: { ONTERM: c.onterm },
      });
      if (c.timeoutMs !== null) await k.setInactivityTimeout(c.timeoutMs);
      if (c.monitor) this.watch(c);
      if (c.everyMs !== null) await this.ctx.storage.setAlarm(Date.now() + c.everyMs);
      return new Response("started");
    }
    const c = await this.ctx.storage.get<Case>("case");
    if (c === undefined) return new Response("never started", { status: 404 });
    await this.log(c, what, `${url.search} running=${String(k.running)}`);
    if (what === "signal") k.signal(Number(url.searchParams.get("n")));
    if (what === "destroy") await k.destroy();
    return new Response(`running=${String(k.running)}`);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.headers.get("authorization") !== `Bearer ${env.PROBE_KEY}`)
      return new Response("no", { status: 401 });
    const url = new URL(request.url);
    const [, name = "", what = ""] = url.pathname.split("/");
    if (name === "") return new Response(env.VERSION);
    // Whether an address answers from Cloudflare, whatever this machine's resolver remembers.
    if (name === "reach") {
      const r = await fetch(url.searchParams.get("url") ?? "", { method: "POST", body: "{}" });
      return new Response(`${String(r.status)} ${(await r.text()).slice(0, 200)}`);
    }
    if (what === "") return Response.json(await env.Log.getByName(name).read());
    if (what === "away") {
      await env.Log.getByName(name).away(url.searchParams.get("on") === "1");
      return new Response("ok");
    }
    return env.Probe.getByName(name).fetch(request.url, {
      method: request.method,
      body: await request.text() || null,
    } as never) as unknown as Promise<Response>;
  },
};
export { Gate, Log, Probe };
