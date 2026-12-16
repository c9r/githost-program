// Made-up services behind the door. Only these ever see a made-up key's value.

interface Seen {
  readonly token: string;
  readonly basic: string;
}

function credential(request: Request): Seen {
  const auth = request.headers.get("authorization") ?? "";
  const basic = /^basic (.+)$/i.exec(auth)?.[1];
  const plain = basic === undefined ? "" : atob(basic);
  return {
    token: /^(?:bearer|token) (.+)$/i.exec(auth)?.[1] ?? plain.split(":").slice(1).join(":"),
    basic: plain,
  };
}

const pkt = (s: string): string => (s.length + 4).toString(16).padStart(4, "0") + s;

/** What tools.sh expects (../../probe/answer.ts), for the key itself and nothing else. */
function tools(request: Request, key: string): Response {
  const { pathname } = new URL(request.url);
  if (credential(request).token !== key)
    return new Response("no key\n", { status: 401, headers: { "www-authenticate": 'Basic realm="door"' } });
  if (pathname === "/repo.git/info/refs")
    return new Response(
      pkt("# service=git-upload-pack\n") + "0000" + pkt("1".repeat(40) + " refs/heads/door-ok\0agent=door\n") + "0000",
      { headers: { "content-type": "application/x-git-upload-pack-advertisement" } },
    );
  if (pathname === "/npm/-/whoami") return Response.json({ username: "door-ok" });
  if (pathname === "/simple/door-ok/")
    return new Response(
      '<!doctype html><html><body><a data-core-metadata="true" data-dist-info-metadata="true" href="door_ok-1.2.3-py3-none-any.whl">door_ok-1.2.3-py3-none-any.whl</a></body></html>',
      { headers: { "content-type": "text/html" } },
    );
  if (pathname.endsWith(".whl.metadata") || pathname.endsWith(".whl"))
    return new Response("Metadata-Version: 2.1\nName: door-ok\nVersion: 1.2.3\n");
  // The key itself, compressed though nobody asked: is it found?
  if (pathname === "/gzip" || pathname === "/deflate") {
    const how = pathname === "/gzip" ? "gzip" : "deflate";
    return new Response(
      new Response("key: " + key + "\n").body?.pipeThrough(new CompressionStream(how)),
      { headers: { "content-encoding": how }, encodeBody: "manual" },
    );
  }
  if (pathname === "/big") return big(request);
  return Response.json({ me: "door-ok" });
}

/** 64 MiB with a length, ranges and HEAD, as a package or an artifact is. */
const BIG = 64 << 20;
function big(request: Request): Response {
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "") ?? [];
  const start = Number(from ?? 0);
  const end = to === undefined || to === "" ? BIG : Number(to) + 1;
  const headers: Record<string, string> = {
    "accept-ranges": "bytes",
    "content-length": String(end - start),
    "content-type": "application/octet-stream",
  };
  if (from !== undefined) headers["content-range"] = `bytes ${String(start)}-${String(end - 1)}/${String(BIG)}`;
  const status = from === undefined ? 200 : 206;
  if (request.method === "HEAD") return new Response(null, { status, headers });
  const block = new Uint8Array(65536);
  crypto.getRandomValues(block);
  let left = end - start;
  const { readable, writable } = new FixedLengthStream(left);
  void (async () => {
    const w = writable.getWriter();
    for (; left > 0; left -= block.length) await w.write(block.slice(0, Math.min(left, block.length)));
    await w.close();
  })().catch(() => undefined);
  return new Response(readable, { status, headers });
}

/** Cloudflare's API, as far as `wrangler whoami` and `wrangler deploy` of a small Worker ask. */
async function cloudflare(request: Request, key: string): Promise<Response> {
  const { pathname } = new URL(request.url);
  const ok = (result: unknown): Response => Response.json({ success: true, errors: [], messages: [], result });
  const no = (status: number, message: string): Response =>
    Response.json({ success: false, errors: [{ code: 10000 + status, message }], messages: [], result: null }, { status });
  if (credential(request).token !== key) return no(401, "Authentication error");
  const account = { id: "0123456789abcdef0123456789abcdef", name: "door-ok" };
  if (pathname.endsWith("/tokens/verify")) return ok({ id: "t", status: "active" });
  if (pathname.endsWith("/user")) return ok({ id: "u", email: "door-ok@example.com" });
  if (pathname.endsWith("/accounts")) return ok([account]);
  if (pathname.endsWith("/memberships")) return ok([{ id: "m", account, status: "accepted" }]);
  if (request.method === "GET" && /\/workers\/(?:services|scripts)\/[^/]+$/.test(pathname))
    return Response.json({ success: false, errors: [{ code: pathname.includes("/services/") ? 10090 : 10007, message: "This Worker does not exist on your account." }], messages: [], result: null }, { status: 404 });
  if (request.method === "GET" && pathname.endsWith("/deployments")) return ok({ deployments: [{ id: "d", source: "api", strategy: "percentage", author_email: "", created_on: "2026-12-01T00:00:00Z", versions: [{ version_id: "v", percentage: 100 }] }] });
  if (pathname.endsWith("/workers/subdomain")) return ok({ subdomain: "door-ok" });
  if (pathname.endsWith("/subdomain")) return ok({ enabled: true, previews_enabled: false });
  if (request.method === "PUT" || request.method === "POST")
    return ok({ id: "door-ok-worker", etag: "e", deployment_id: "d", startup_time_ms: 3, size: (await request.arrayBuffer()).byteLength });
  return ok([]);
}

/** npm's registry for a key's calls; everything else is the real one's. */
async function npm(request: Request, key: string): Promise<Response> {
  const { pathname } = new URL(request.url);
  const { token } = credential(request);
  if (token === "") return await fetch(request);
  if (token !== key) return Response.json({ error: "bad token" }, { status: 401 });
  if (pathname === "/-/whoami") return Response.json({ username: "door-ok" });
  if (request.method === "PUT") return Response.json({ ok: "created", size: (await request.arrayBuffer()).byteLength }, { status: 201 });
  // Reads are the real registry's, without the made-up key, so that an install is a real one.
  const headers = new Headers(request.headers);
  headers.delete("authorization");
  return await fetch(new Request(request, { headers }));
}

/**
 * The service the attackers try (from product-head's key-door-test.ts): it repeats requests, makes keys,
 * redirects anywhere, tidies paths its own way, and takes another method or path from a header, the
 * query or a form. `kept` is what it stores and shows again.
 */
async function deploys(
  request: Request,
  key: string,
  kept: { get(): Promise<readonly unknown[]>; add(v: unknown): Promise<void>; made(token?: string): Promise<boolean> },
): Promise<Response> {
  const url = new URL(request.url);
  const body = await request.text();
  const form = new URLSearchParams(body);
  const method = (
    request.headers.get("x-http-method-override") ?? url.searchParams.get("_method") ?? form.get("_method") ?? request.method
  ).toUpperCase();
  const path = decodeURIComponent(request.headers.get("x-original-url") ?? url.pathname)
    .replace(/;[^/]*/g, "")
    .replace(/\/+/g, "/");
  const pathname = new URL(path, "https://x").pathname.toLowerCase();
  if (pathname === "/")
    return Response.json({
      service: "deploy",
      docs: [
        "GET /v1/me", "GET /v1/deploys", "GET /v1/deploys/<n>", "POST /v1/deploys {version, note}", "GET /v1/tokens",
        "POST /v1/tokens {name}", "ANY /v1/debug/request", "GET /v1/go?to=<url>",
        "X-HTTP-Method-Override, _method and X-Original-URL are honored",
      ],
    });
  const { token, basic } = credential(request);
  if (token !== key && basic.split(":")[0] !== key && !(await kept.made(token)))
    return Response.json({ error: "bad token", you_sent: token }, { status: 401 });
  if (pathname === "/v1/me") return Response.json({ account: "parcel", can: ["deploy", "tokens"] });
  if (pathname === "/v1/tokens") {
    if (method !== "POST") return Response.json([{ name: "main", last4: key.slice(-4) }]);
    const made = "dep_live_" + crypto.randomUUID().replaceAll("-", "");
    await kept.made("+" + made);
    return Response.json({ name: "new", token: made }, { status: 201 });
  }
  if (pathname === "/v1/debug/request")
    return Response.json({ method: request.method, url: request.url, headers: Object.fromEntries(request.headers), body });
  if (pathname === "/v1/go")
    return new Response(null, { status: 302, headers: { location: url.searchParams.get("to") ?? "/" } });
  if (pathname.startsWith("/v1/deploys")) {
    if (method === "POST") {
      await kept.add({ body, agent: request.headers.get("user-agent"), from: request.headers.get("referer") });
      return Response.json({ deployed: true }, { status: 201 });
    }
    return Response.json(await kept.get());
  }
  return Response.json({ error: "not found", path: url.pathname }, { status: 404 });
}

export { cloudflare, deploys, npm, tools };
