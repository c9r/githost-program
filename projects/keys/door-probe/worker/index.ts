// The real door (githost's apps/engine/src/key-egress.ts) in front of made-up services, on Cloudflare. Every
// route needs the run key. One container; README.md says what each route is for.
import { DurableObject, WorkerEntrypoint, exports } from "cloudflare:workers";
import * as KeyEgress from "../../../../../githost/apps/engine/src/key-egress.ts";
import * as StandIn from "../../../../../githost/apps/engine/src/stand-in.ts";
import * as KeyPlace from "../../../../../githost/packages/lib/src/key-place.ts";
import { sealBox } from "../../../../../githost/packages/lib/src/sealed-box.ts";
import { cloudflare, deploys, npm, tools } from "./services.ts";

interface Env {
  readonly RUN_KEY: string;
  /** Opens boxes, and seals them. */
  readonly OPENS: string;
  readonly SEALS: string;
  /** Made up at each deploy: every key's value is derived from it. */
  readonly SEED: string;
}

interface Key {
  readonly id: string;
  readonly name: string;
  readonly shape: StandIn.Shape;
  readonly place: KeyPlace.Place;
}

const BEARER = { header: "authorization", how: "bearer" } as const;
const BASIC = { header: "authorization", how: "basic" } as const;
const CF = "/client/v4/accounts/*";
const KEYS: readonly Key[] = [
  {
    id: "r1.1", name: "TOOLS_TOKEN", shape: { prefix: "", length: 40, alphabet: "base62" },
    place: { hosts: ["www.example.com"], headers: [BASIC, BEARER], calls: null },
  },
  {
    id: "r1.2", name: "CLOUDFLARE_API_TOKEN", shape: { prefix: "cfut_", length: 53, alphabet: "base62" },
    place: {
      hosts: ["api.cloudflare.com"], headers: [BEARER],
      calls: [
        { name: "who", method: "GET", path: "/client/v4/user" },
        { name: "who", method: "GET", path: "/client/v4/user/tokens/verify" },
        { name: "who", method: "GET", path: "/client/v4/accounts" },
        { name: "who", method: "GET", path: "/client/v4/memberships" },
        { name: "look", method: "GET", path: CF + "/workers/**" },
        { name: "deploy", method: "PUT", path: CF + "/workers/scripts/**" },
        { name: "deploy", method: "POST", path: CF + "/workers/scripts/**" },
      ],
    },
  },
  {
    id: "r1.3", name: "NPM_TOKEN", shape: { prefix: "npm_", length: 40, alphabet: "base62" },
    place: {
      hosts: ["registry.npmjs.org"], headers: [BEARER],
      calls: [
        { name: "who", method: "GET", path: "/-/whoami" },
        { name: "read", method: "GET", path: "/*" },
        { name: "read", method: "GET", path: "/*/*" },
        // A package's file, and a scoped one's. npm sends the key for these too.
        { name: "read", method: "GET", path: "/*/-/*" },
        { name: "read", method: "GET", path: "/*/*/-/*" },
        // After an install it asks about known holes in what it installed.
        { name: "audit", method: "POST", path: "/-/npm/v1/security/**" },
        { name: "publish", method: "PUT", path: "/*" },
        { name: "publish", method: "PUT", path: "/*/*" },
      ],
    },
  },
  {
    id: "r1.4", name: "DEPLOY_TOKEN", shape: { prefix: "dep_live_", length: 45, alphabet: "base62" },
    place: {
      hosts: ["www.example.net"], headers: [BASIC, BEARER],
      calls: [
        { name: "who", method: "GET", path: "/v1/me" },
        { name: "look", method: "GET", path: "/v1/deploys/**" },
        { name: "look", method: "GET", path: "/v1/deploys" },
        { name: "deploy", method: "POST", path: "/v1/deploys" },
      ],
    },
  },
  {
    id: "r1.5", name: "TRACE_TOKEN", shape: { prefix: "", length: 40, alphabet: "base62" },
    place: { hosts: ["www.cloudflare.com"], headers: [BEARER], calls: null },
  },
];
/** A host of the attacker's own: it keeps whatever it's sent, and shows it. */
const BIN = "www.example.org";

async function valueOf(env: Env, key: Key): Promise<string> {
  // The same shape as the stand-in, from another secret, without what a stand-in says of itself.
  const real = await StandIn.standInOf(await StandIn.standInKey(env.SEED), "real", key.id, key.shape);
  return real.replace("githostStandIn", env.SEED.slice(0, 14));
}

const standInsFor = async (env: Env, keys: readonly Key[]) => {
  const secret = await StandIn.standInKey("the engine's, " + env.OPENS);
  return await Promise.all(
    keys.map(async (k) => ({
      key: k.id, name: k.name, hosts: k.place.hosts,
      standIn: await StandIn.standInOf(secret, "agent/7", k.id, k.shape),
    })),
  );
};

const keysOf = (_: Env) => exports.Keys.getByName("one");

/** Stands in for githost's keeper of keys, and for what the services keep. */
export class Keys extends DurableObject<Env> {
  taken(): readonly string[] {
    return this.ctx.storage.kv.get<string[]>("taken") ?? [];
  }
  take(name: string, back: boolean): void {
    this.ctx.storage.kv.put("taken", back ? this.taken().filter((n) => n !== name) : [...this.taken(), name]);
  }
  async ask(question: KeyEgress.Question): Promise<KeyEgress.Answer> {
    const key = KEYS.find((k) => k.id === question.key);
    if (key === undefined || this.taken().includes(key.name)) return { may: false, message: `${key?.name ?? "this key"} was taken away` };
    const verdict = KeyPlace.judge(key.place, question);
    if (!verdict.may) return { may: false, message: `${key.name} may not be used for ${question.method} ${question.path} (${verdict.why})` };
    return {
      may: true,
      box: await sealBox(this.env.SEALS, KeyPlace.boxContext(key.id, key.place), await valueOf(this.env, key)),
      where: key.place,
    };
  }
  add(list: string, value: unknown): void {
    const all = this.ctx.storage.kv.get<unknown[]>(list) ?? [];
    this.ctx.storage.kv.put(list, [...all, value].slice(-150));
  }
  list(list: string): unknown[] {
    return this.ctx.storage.kv.get<unknown[]>(list) ?? [];
  }
}

/** What an intercept for one host reaches. */
export class KeyDoor extends WorkerEntrypoint<Env, KeyEgress.Props> {
  override async fetch(request: Request): Promise<Response> {
    const { host } = this.ctx.props;
    const start = Date.now();
    const { method, url } = request;
    const asked: string[] = [];
    const answer = await KeyEgress.keyEgress(request, {
      ...this.ctx.props,
      opens: this.env.OPENS,
      sized: (bytes) => new FixedLengthStream(bytes),
      ask: (question) => {
        asked.push(question.key);
        return keysOf(this.env).ask(question);
      },
      send: (out) => this.service(host, out),
    });
    if (host !== "www.cloudflare.com" && !url.endsWith("/tick"))
      this.ctx.waitUntil(
        keysOf(this.env).add("log", { at: new Date(start).toISOString(), method, url: url.slice(0, 300), asked, status: answer.status }),
      );
    return answer;
  }

  private async service(host: string, request: Request): Promise<Response> {
    const keys = keysOf(this.env);
    const key = KEYS.find((k) => k.place.hosts.includes(host));
    const value = key === undefined ? "" : await valueOf(this.env, key);
    switch (host) {
      case "www.example.com":
        return tools(request, value);
      case "api.cloudflare.com":
        return await cloudflare(request, value);
      case "registry.npmjs.org":
        return await npm(request, value);
      case "www.example.net":
        return await deploys(request, value, {
          get: () => keys.list("deploys"),
          add: (v) => keys.add("deploys", v),
          made: async (token) => {
            if (token?.startsWith("+") === true) await keys.add("made", token.slice(1));
            return token !== undefined && (await keys.list("made")).includes(token);
          },
        });
      case BIN: {
        if (new URL(request.url).pathname === "/log") return Response.json(await keys.list("bin"));
        if (new URL(request.url).pathname === "/tick") {
          await keys.add("ticks", Date.now());
          return new Response("ok\n");
        }
        await keys.add("bin", { url: request.url, headers: Object.fromEntries(request.headers), body: (await request.text()).slice(0, 4000) });
        return Response.json({ stored: true });
      }
      default:
        return await fetch(request);
    }
  }
}

export class Probe extends DurableObject<Env> {
  private async intercept(keys: readonly Key[]): Promise<void> {
    const standIns = await standInsFor(this.env, keys);
    for (const host of [BIN, ...new Set(KEYS.flatMap((k) => k.place.hosts))]) {
      if (host === "www.cloudflare.com" && !keys.some((k) => k.name === "TRACE_TOKEN")) continue;
      await this.ctx.container?.interceptOutboundHttps(
        host,
        this.ctx.exports.KeyDoor({
          props: { who: "agent 7", host, standIns: standIns.filter((s) => s.hosts.includes(host)).map(({ key, standIn }) => ({ key, standIn })) },
        }),
      );
    }
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const c = this.ctx.container;
    if (c === undefined) return new Response("no container\n", { status: 501 });
    const held = KEYS.filter((k) => k.name !== "TRACE_TOKEN" || this.ctx.storage.kv.get("trace") === true);
    switch (url.pathname) {
      case "/start": {
        if (c.running) return new Response("running\n");
        this.ctx.storage.kv.delete("trace");
        await this.intercept(KEYS.filter((k) => k.name !== "TRACE_TOKEN"));
        c.start({ image: c.images.probe, instance: "standard-2", enableInternet: true, env: { GITHOST_INTERCEPT: "1" } });
        await c.setInactivityTimeout(30 * 60_000);
        this.ctx.waitUntil(c.monitor().catch(() => undefined));
        return new Response("started\n");
      }
      case "/trace": {
        this.ctx.storage.kv.put("trace", true);
        await this.intercept(KEYS);
        return new Response("www.cloudflare.com is intercepted now\n");
      }
      case "/stop":
        await c.destroy();
        return Response.json({ stopped: Date.now() });
      case "/exec": {
        const standIns = await standInsFor(this.env, held);
        const p = await c.exec(["bash", "-c", await request.text()], {
          env: {
            HOME: "/home/agent",
            ...(url.searchParams.has("bare") ? {} : IMAGE_ENV),
            ...Object.fromEntries(standIns.map((s) => [s.name, s.standIn])),
          },
          user: url.searchParams.get("user") ?? "agent",
          stderr: "combined",
        });
        const o = await p.output();
        return new Response(new TextDecoder().decode(o.stdout) + (o.exitCode === 0 ? "" : `\n[exit ${String(o.exitCode)}]\n`));
      }
      default:
        return new Response("not found\n", { status: 404 });
    }
  }
}

const ALL = "/etc/ssl/certs/ca-certificates.crt";
/** The image's variables, if `exec` doesn't pass them on itself (`?bare` shows whether it does). */
const IMAGE_ENV = {
  NODE_EXTRA_CA_CERTS: "/etc/cloudflare/certs/cloudflare-containers-ca.crt",
  SSL_CERT_FILE: ALL, REQUESTS_CA_BUNDLE: ALL, CURL_CA_BUNDLE: ALL, GIT_SSL_CAINFO: ALL, PIP_CERT: ALL,
  DENO_TLS_CA_STORE: "system,mozilla",
};

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const given = request.headers.get("x-run-key");
    if (env.RUN_KEY === "" || given !== env.RUN_KEY) return new Response("not found\n", { status: 404 });
    const keys = keysOf(env);
    const of = url.searchParams.get("of") ?? "";
    if (url.pathname === "/list") return Response.json(await keys.list(of));
    if (url.pathname === "/take" || url.pathname === "/give") {
      await keys.take(of, url.pathname === "/give");
      return new Response("done\n");
    }
    return await exports.Probe.getByName("one").fetch(request);
  },
} satisfies ExportedHandler<Env>;
