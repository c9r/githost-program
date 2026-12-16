// Egress probe (plat-d1, engine-reads.md §6): are a Container's calls through an outbound
// WorkerEntrypoint charged to the Durable Object request that's running the Container, or is each
// its own invocation? The Worker's limits.subrequests is 10. One request to the DO asks its
// Container to make N calls to the intercepted host, each of which makes one R2 call in the
// entrypoint. If they were charged to the DO's request, N = 100 fails past the 10th; if each is
// its own invocation, all N succeed. A scratch Worker, DO, Container and bucket: torn down after.
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

interface Env {
  readonly PROBE: DurableObjectNamespace<ProbeDomain>;
  readonly BUCKET: R2Bucket;
}

/** The Container's way out: one R2 call per request, as EngineEgress makes. */
export class ProbeEgress extends WorkerEntrypoint<Env> {
  override async fetch(): Promise<Response> {
    const head = await this.env.BUCKET.head("probe");
    return new Response(head === null ? "miss" : "hit");
  }
}

export class ProbeDomain extends DurableObject<Env> {
  override async fetch(request: Request): Promise<Response> {
    const n = Number(new URL(request.url).searchParams.get("n") ?? "100");
    const container = this.ctx.container;
    if (container === undefined) return new Response("no container", { status: 500 });
    if (!container.running) {
      await container.interceptOutboundHttp("egress.probe", this.ctx.exports.ProbeEgress);
      container.start({ enableInternet: false });
    }
    const port = container.getTcpPort(8080);
    let last = "";
    for (let i = 0; i < 60; i++) {
      try {
        const res = await port.fetch(`http://container/run?n=${String(n)}`);
        return new Response(await res.text(), { status: res.status });
      } catch (e) {
        last = String(e);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    return new Response("container never answered: " + last, { status: 502 });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/run") return new Response("GET /run?n=100", { status: 404 });
    return await env.PROBE.getByName("probe").fetch(request);
  },
} satisfies ExportedHandler<Env>;
