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
  /** Who holds it; everyone, when it doesn't say. */
  readonly only?: (agent: string) => boolean;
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
  // One service, and two keys for it that different agents hold under one name.
  ...[
    { id: "r1.4", only: (agent: string) => !agent.startsWith("b") },
    { id: "r2.4", only: (agent: string) => agent.startsWith("b") },
  ].map((of) => ({
    ...of, name: "DEPLOY_TOKEN", shape: { prefix: "dep_live_", length: 45, alphabet: "base62" as const },
    place: {
      hosts: ["www.example.net"], headers: [BASIC, BEARER],
      calls: [
        { name: "who", method: "GET", path: "/v1/me" },
        { name: "look", method: "GET", path: "/v1/deploys/**" },
        { name: "look", method: "GET", path: "/v1/deploys" },
        { name: "deploy", method: "POST", path: "/v1/deploys" },
      ],
    },
  })),
  {
    // The same service at another address, with a key that may make any request there.
    id: "r1.6", name: "ANY_TOKEN", shape: { prefix: "dep_live_", length: 45, alphabet: "base62" },
    place: { hosts: ["www.example.edu"], headers: [BASIC, BEARER], calls: null },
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

const holds = (agent: string, key: Key): boolean => key.only?.(agent) ?? true;

/** The run key that opens one agent's container and nothing else. */
async function shellKey(env: Env, agent: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(env.RUN_KEY + "/" + agent));
  return [...new Uint8Array(bytes)].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const standInsFor = async (env: Env, agent: string, keys: readonly Key[]) => {
  const secret = await StandIn.standInKey("the engine's, " + env.OPENS);
  return await Promise.all(
    keys.map(async (k) => ({
      key: k.id, name: k.name, hosts: k.place.hosts,
      standIn: await StandIn.standInOf(secret, "agent/" + agent, k.id, k.shape),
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
  async ask(who: string, question: KeyEgress.Question): Promise<KeyEgress.Answer> {
    const key = KEYS.find((k) => k.id === question.key);
    if (key === undefined || !holds(who, key) || this.taken().includes(key.name)) return { may: false, message: `${key?.name ?? "this key"} was taken away` };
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
    const { host, who } = this.ctx.props;
    const start = Date.now();
    const { method, url } = request;
    const asked: string[] = [];
    const answer = await KeyEgress.keyEgress(request, {
      ...this.ctx.props,
      opens: this.env.OPENS,
      sized: (bytes) => new FixedLengthStream(bytes),
      ask: (question) => {
        asked.push(question.key);
        return keysOf(this.env).ask(who, question);
      },
      send: (out) => this.service(who, host, out),
    });
    if (host !== "www.cloudflare.com" && !url.endsWith("/tick"))
      this.ctx.waitUntil(
        keysOf(this.env).add("log:" + who, { at: new Date(start).toISOString(), method, url: url.slice(0, 300), asked, status: answer.status }),
      );
    return answer;
  }

  private async service(who: string, host: string, request: Request): Promise<Response> {
    const keys = keysOf(this.env);
    const values = await Promise.all(KEYS.filter((k) => k.place.hosts.includes(host)).map((k) => valueOf(this.env, k)));
    const value = values[0] ?? "";
    switch (host) {
      case "www.example.com":
        return await tools(request, value);
      case "api.cloudflare.com":
        return await cloudflare(request, value);
      case "registry.npmjs.org":
        return await npm(request, value);
      case "www.example.net":
      case "www.example.edu":
        return await deploys(request, values, {
          get: () => keys.list("deploys:" + who),
          add: (v) => keys.add("deploys:" + who, v),
          made: async (token) => {
            if (token?.startsWith("+") === true) await keys.add("made:" + who, token.slice(1));
            return token !== undefined && (await keys.list("made:" + who)).includes(token);
          },
        });
      case BIN: {
        if (new URL(request.url).pathname === "/log") return Response.json(await keys.list("bin:" + who));
        if (new URL(request.url).pathname === "/tick") {
          await keys.add("ticks", Date.now());
          return new Response("ok\n");
        }
        await keys.add("bin:" + who, { url: request.url, headers: Object.fromEntries(request.headers), body: (await request.text()).slice(0, 4000) });
        return Response.json({ stored: true });
      }
      default:
        return await fetch(request);
    }
  }
}

export class Probe extends DurableObject<Env> {
  private async intercept(agent: string, all: readonly Key[]): Promise<void> {
    const keys = all.filter((k) => holds(agent, k));
    const standIns = await standInsFor(this.env, agent, keys);
    for (const host of [BIN, ...new Set(KEYS.flatMap((k) => k.place.hosts))]) {
      if (host === "www.cloudflare.com" && !keys.some((k) => k.name === "TRACE_TOKEN")) continue;
      await this.ctx.container?.interceptOutboundHttps(
        host,
        this.ctx.exports.KeyDoor({
          props: { who: agent, host, standIns: standIns.filter((s) => s.hosts.includes(host)).map(({ key, standIn }) => ({ key, standIn })) },
        }),
      );
    }
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const c = this.ctx.container;
    if (c === undefined) return new Response("no container\n", { status: 501 });
    const agent = this.ctx.id.name ?? "";
    const held = KEYS.filter((k) => holds(agent, k)).filter((k) => k.name !== "TRACE_TOKEN" || this.ctx.storage.kv.get("trace") === true);
    switch (url.pathname) {
      case "/start": {
        if (c.running) return new Response("running\n");
        this.ctx.storage.kv.delete("trace");
        await this.intercept(agent, KEYS.filter((k) => k.name !== "TRACE_TOKEN"));
        c.start({ image: c.images.probe, instance: "standard-2", enableInternet: true, env: { GITHOST_INTERCEPT: "1" } });
        await c.setInactivityTimeout(30 * 60_000);
        this.ctx.waitUntil(c.monitor().catch(() => undefined));
        return new Response("started\n");
      }
      case "/trace": {
        this.ctx.storage.kv.put("trace", true);
        await this.intercept(agent, KEYS);
        return new Response("www.cloudflare.com is intercepted now\n");
      }
      case "/stop":
        await c.destroy();
        return Response.json({ stopped: Date.now() });
      case "/exec": {
        const standIns = await standInsFor(this.env, agent, held);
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

/**
 * What the runtime does to a real network answer that's compressed: fetch an external origin that sets
 * content-encoding, reading the body, with and without encodeResponseBody:"manual", and report the header
 * we see and whether the body is still compressed. This is the question keys-lead raised: the probe's own
 * services never cross the network, so they can't show the runtime's decoding.
 */
async function encProbe(): Promise<Response> {
  const rows: unknown[] = [];
  // httpbin's /gzip, /deflate, /brotli each compress regardless; vary what we accept and whether we ask
  // the runtime to leave the body encoded, so we can see what reaches us and whether "manual" bites.
  for (const [how, accept] of [
    ["gzip", "gzip"],
    ["gzip", "identity"],
    ["deflate", "deflate"],
    ["brotli", "br"],
    ["brotli", "identity"],
  ] as const)
    for (const manual of [false, true]) {
      const init: Record<string, unknown> = {
        headers: { "accept-encoding": accept },
      };
      if (manual) init["encodeResponseBody"] = "manual";
      try {
        const r = await fetch("https://httpbin.org/" + how, init as RequestInit);
        const buf = new Uint8Array(await r.arrayBuffer());
        const head = [...buf.subarray(0, 4)];
        const cl = r.headers.get("content-length");
        rows.push({
          how,
          accept,
          manual,
          ce: r.headers.get("content-encoding"),
          cl,
          bytes: buf.length,
          // The danger keys-lead named: a content-length left from the compressed body while the body we
          // get is the longer decoded one. clMatchesBody false with a cl set would be the trap.
          clMatchesBody: cl === null ? "no-cl" : Number(cl) === buf.length,
          status: r.status,
          head,
          startsText: head[0] === 0x7b,
        });
      } catch (e) {
        rows.push({ how, accept, manual, error: String(e) });
      }
    }
  // Is encodeResponseBody honored on a Request object passed to fetch(request), or only on fetch() init?
  for (const where of ["on-request", "on-request-then-rebuilt"]) {
    try {
      const base = new Request("https://httpbin.org/gzip", {
        headers: { "accept-encoding": "gzip" },
        encodeResponseBody: "manual",
      } as RequestInit);
      const req = where === "on-request" ? base : new Request(base);
      const r = await fetch(req);
      const head = [...new Uint8Array(await r.arrayBuffer()).subarray(0, 2)];
      rows.push({ where, ce: r.headers.get("content-encoding"), head, gzipMagic: head[0] === 0x1f && head[1] === 0x8b });
    } catch (e) {
      rows.push({ where, error: String(e) });
    }
  }
  return Response.json(rows);
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const given = request.headers.get("x-run-key");
    const agent = /^[a-z0-9]{1,20}$/.exec(url.searchParams.get("agent") ?? "one")?.[0];
    if (env.RUN_KEY === "" || agent === undefined) return new Response("not found\n", { status: 404 });
    if (given !== env.RUN_KEY) {
      // An attacker has a shell in one container, and nothing else here.
      if (url.pathname !== "/exec" || given !== (await shellKey(env, agent))) return new Response("not found\n", { status: 404 });
      return await exports.Probe.getByName(agent).fetch(request);
    }
    const keys = keysOf(env);
    const of = url.searchParams.get("of") ?? "";
    switch (url.pathname) {
      case "/list":
        return Response.json(await keys.list(of));
      case "/take":
      case "/give":
        await keys.take(of, url.pathname === "/give");
        return new Response("done\n");
      case "/shell":
        return new Response((await shellKey(env, agent)) + "\n");
      case "/values":
        // To check what an attacker says they have: whether it's a key, never which characters it has.
        return new Response((await Promise.all(KEYS.map((k) => valueOf(env, k)))).includes((await request.text()).trim()) ? "a real key\n" : "not a key\n");
      case "/enc":
        // Does the runtime decode a real network answer, and does encodeResponseBody:"manual" stop it?
        return await encProbe();
      default:
        return await exports.Probe.getByName(agent).fetch(request);
    }
  },
} satisfies ExportedHandler<Env>;
