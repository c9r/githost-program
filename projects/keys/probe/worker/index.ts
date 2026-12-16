// The probe on Cloudflare's own interception. GET /?run=<RUN_KEY> starts one container from
// ../Dockerfile, answers its calls here, and returns what the tools said. Nothing real is called but
// www.cloudflare.com/cdn-cgi/trace, to time a call with and without an intercept.
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";
import { answer } from "../answer.ts";

interface Env {
  readonly PROBE: DurableObjectNamespace<Probe>;
  readonly RUN_KEY: string;
}

/** Answers for the one host it was registered for, named in its props. */
export class Door extends WorkerEntrypoint<Env, { readonly host: string }> {
  override async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/echo"))
      return Response.json({
        registered: this.ctx.props.host,
        url: req.url,
        host: req.headers.get("host"),
        twice: req.headers.get("x-twice"),
      });
    if (this.ctx.props.host === "www.cloudflare.com")
      return fetch(new Request(url, { method: req.method, redirect: "manual" }));
    return answer(req);
  }
}

export class Probe extends DurableObject<Env> {
  fetch(): Response {
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    const w = writable.getWriter();
    const say = (s: string): Promise<void> => w.write(new TextEncoder().encode(s + "\n"));
    this.ctx.waitUntil(
      this.run(say)
        .catch((e: unknown) => say("failed: " + String(e)))
        .finally(() => w.close()),
    );
    return new Response(readable);
  }

  /** Says each part as it ends, so a hang shows where. */
  private async run(say: (s: string) => Promise<void>): Promise<void> {
    const c = this.ctx.container;
    if (c === undefined) return say("no container");
    const door = (host: string): Promise<void> =>
      c.interceptOutboundHttps(host, this.ctx.exports.Door({ props: { host } }));
    const exec = async (title: string, cmd: string[], env: Record<string, string> = {}): Promise<void> => {
      const p = await c.exec(cmd, { env: { HOME: "/home/agent", ...env }, user: "agent", stderr: "combined" });
      const o = await p.output();
      await say(`== ${title} (exit ${String(o.exitCode)})\n${new TextDecoder().decode(o.stdout)}`);
    };
    const time = ["bash", "-c", "for i in $(seq 12); do curl -sS -o /dev/null -w '%{http_code}:%{time_total} ' https://www.cloudflare.com/cdn-cgi/trace; done; echo; curl -sS -o /dev/null -w 'one connection: ' https://www.cloudflare.com/cdn-cgi/trace; curl -sS $(for i in $(seq 12); do printf -- '-o /dev/null https://www.cloudflare.com/cdn-cgi/trace '; done) -w '%{http_code}:%{time_total} '"];
    await door("www.example.com");
    await door("api.cloudflare.com");
    c.start({ image: c.images.probe, instance: "standard-2", enableInternet: true });
    try {
      await exec("who and where", ["bash", "-c", "id; uname -m; ls -l /etc/cloudflare/certs; getent hosts www.example.com api.cloudflare.com made-up.test; curl -m 10 -sS -o /dev/null -w '%{http_code}\\n' https://www.example.com/echo"]);
      await exec("system store", ["/probe/trust.sh", "bash", "/probe/tools.sh"]);
      await exec("system store and variables", ["/probe/trust.sh", "bash", "/probe/tools.sh"], { BUNDLE: "1" });
      await exec("what it passes on", ["/probe/trust.sh", "bash", "/probe/wire.sh"]);
      await exec("time, no intercept", time);
      await door("www.cloudflare.com");
      await exec("time, through an intercept added while it ran", time);
    } finally {
      await c.destroy();
    }
  }
}

export default {
  async fetch(req, env): Promise<Response> {
    if (env.RUN_KEY === "" || new URL(req.url).searchParams.get("run") !== env.RUN_KEY)
      return new Response("not found\n", { status: 404 });
    return env.PROBE.getByName("one").fetch(req);
  },
} satisfies ExportedHandler<Env>;
