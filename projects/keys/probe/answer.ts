// The made-up service behind the probe's intercept, the same in Docker and on Cloudflare: it says
// "door-ok" only to a request carrying the stand-in, in a bearer or a Basic password.
export const STAND_IN = "standin_made_up_key";

function holds(auth: string): boolean {
  const basic = /^basic (.+)$/i.exec(auth)?.[1];
  if (basic !== undefined)
    return atob(basic).split(":").slice(1).join(":") === STAND_IN;
  return /^(?:bearer|token) (.+)$/i.exec(auth)?.[1] === STAND_IN;
}

const pkt = (s: string): string =>
  (s.length + 4).toString(16).padStart(4, "0") + s;

export function answer(req: Request, challenge = true): Response {
  const url = new URL(req.url);
  if (!holds(req.headers.get("authorization") ?? ""))
    return new Response("no key\n", {
      status: 401,
      headers: challenge ? { "www-authenticate": 'Basic realm="door"' } : {},
    });
  if (url.pathname === "/repo.git/info/refs")
    return new Response(
      pkt("# service=git-upload-pack\n") + "0000" +
        pkt("1".repeat(40) + " refs/heads/door-ok\0agent=door\n") + "0000",
      { headers: { "content-type": "application/x-git-upload-pack-advertisement" } },
    );
  if (url.pathname === "/npm/-/whoami")
    return Response.json({ username: "door-ok" });
  if (url.pathname === "/simple/door-ok/")
    return new Response(
      '<!doctype html><html><body><a data-core-metadata="true" data-dist-info-metadata="true" href="door_ok-1.2.3-py3-none-any.whl">door_ok-1.2.3-py3-none-any.whl</a></body></html>',
      { headers: { "content-type": "text/html" } },
    );
  if (url.pathname.endsWith(".whl.metadata") || url.pathname.endsWith(".whl"))
    return new Response("Metadata-Version: 2.1\nName: door-ok\nVersion: 1.2.3\n");
  if (url.pathname.startsWith("/client/v4/")) {
    const ok = (result: unknown): Response =>
      Response.json({ success: true, errors: [], messages: [], result });
    if (url.pathname.endsWith("/tokens/verify")) return ok({ id: "t", status: "active" });
    if (url.pathname.endsWith("/user")) return ok({ id: "u", email: "door-ok@example.com" });
    return ok([{ id: "0123456789abcdef0123456789abcdef", name: "door-ok", account: { id: "0123456789abcdef0123456789abcdef", name: "door-ok" } }]);
  }
  return Response.json({ me: "door-ok" });
}
