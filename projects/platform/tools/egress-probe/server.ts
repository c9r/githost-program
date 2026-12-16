// The probe's Container: GET /run?n=N makes N sequential calls to http://egress.probe/ and
// answers with how many succeeded, and the first failure.
import { createServer } from "node:http";

createServer((req, res) => {
  void (async () => {
    const n = Number(new URL(req.url ?? "/", "http://x").searchParams.get("n") ?? "100");
    let ok = 0;
    let firstFailure: string | null = null;
    for (let i = 0; i < n; i++) {
      try {
        const r = await fetch("http://egress.probe/");
        await r.text();
        if (r.ok) ok++;
        else firstFailure ??= `call ${String(i)}: HTTP ${String(r.status)}`;
      } catch (e) {
        firstFailure ??= `call ${String(i)}: ${String(e)}`;
      }
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ asked: n, ok, firstFailure }));
  })();
}).listen(8080);
