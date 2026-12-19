// A local githost with a real machine door behind its codespace page, for looking at the page whole.
// Locally no Container runs, so `/-/machine/*` can't reach a door through auth and the engine. This proxy
// serves the githost at TARGET, and answers `/-/machine/<op>?agent=…&…` itself from a githostd door
// (crates/githostd/examples/door.rs, on a real folder) with its key, as the engine would. Only the chain
// in between (auth's decision, the runner queue, ContainerDomain) is skipped; main's tests cover it.
// `POST /-/machine/wake` answers 202. With REFUSE=<status>:<type>, every machine call is refused so.
//
//   GITHOSTD_DOOR_KEY=k cargo run -p githostd --example door -- <folder> 7790
//   TARGET=http://127.0.0.1:8947 DOOR=127.0.0.1:7790 KEY=k PORT=8950 node door-proxy.ts
import * as http from "node:http";
import * as net from "node:net";

const target = new URL(process.env.TARGET ?? "http://127.0.0.1:8947");
const [doorHost, doorPort] = (process.env.DOOR ?? "127.0.0.1:7790").split(":") as [string, string];
const key = process.env.KEY ?? "k";
const port = Number(process.env.PORT ?? 8950);
const refuse = process.env.REFUSE ?? "";

/** `/-/machine/<op>?agent=…&rest` as the door's `/<op>?rest`, or null for any other path. */
function doorPath(url: string): string | null {
  const u = new URL(url, "http://x");
  const m = /^\/-\/machine\/([a-z]+)$/.exec(u.pathname);
  if (m === null) return null;
  u.searchParams.delete("agent");
  const q = u.searchParams.toString();
  return `/${m[1]}${q === "" ? "" : `?${q}`}`;
}

/** The request's head for the door: its key, and none of the browser's own (Origin, cookies). */
function doorHeaders(h: http.IncomingHttpHeaders): Record<string, string> {
  const out: Record<string, string> = { "x-githost-door": key, host: `${doorHost}:${doorPort}` };
  for (const [k, v] of Object.entries(h)) {
    if (["origin", "cookie", "host", "referer"].includes(k) || k.startsWith("sec-fetch")) continue;
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

const server = http.createServer((req, res) => {
  const door = doorPath(req.url ?? "/");
  if (door !== null) {
    if (refuse !== "") {
      const [status, type] = refuse.split(":");
      res.writeHead(Number(status), { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "Refused, for the look", type }));
      return;
    }
    if (door.startsWith("/wake")) {
      res.writeHead(202).end();
      return;
    }
    const up = http.request(
      { host: doorHost, port: Number(doorPort), method: req.method, path: door, headers: doorHeaders(req.headers) },
      (r) => {
        const headers = { ...r.headers, "cache-control": "no-store" };
        if (door.startsWith("/file") || door.startsWith("/tar")) {
          headers["content-type"] = "application/octet-stream";
          const path = new URL(door, "http://x").searchParams.get("path") ?? "";
          const base = path.split("/").filter(Boolean).pop() ?? "folder";
          if (door.startsWith("/tar") || door.includes("take=1"))
            headers["content-disposition"] = `attachment; filename*=UTF-8''${encodeURIComponent(door.startsWith("/tar") ? `${base}.tar.gz` : base)}`;
        }
        res.writeHead(r.statusCode ?? 502, headers);
        r.pipe(res);
      },
    );
    up.on("error", () => res.writeHead(502).end());
    req.pipe(up);
    return;
  }
  const headers = { ...req.headers, host: target.host };
  if (typeof headers.origin === "string") headers.origin = target.origin;
  const up = http.request(
    { host: target.hostname, port: Number(target.port), method: req.method, path: req.url, headers },
    (r) => {
      const h = { ...r.headers };
      if (typeof h.location === "string") h.location = h.location.replace(target.origin, `http://127.0.0.1:${port}`);
      res.writeHead(r.statusCode ?? 502, h);
      r.pipe(res);
    },
  );
  up.on("error", () => res.writeHead(502).end());
  req.pipe(up);
});

// A shell: the WebSocket's handshake handed to the door with its key, then bytes both ways.
server.on("upgrade", (req, socket, head) => {
  const door = doorPath(req.url ?? "/");
  if (door === null) return socket.destroy();
  const up = net.connect(Number(doorPort), doorHost, () => {
    const lines = [`GET ${door} HTTP/1.1`, ...Object.entries(doorHeaders(req.headers)).map(([k, v]) => `${k}: ${v}`), "", ""];
    up.write(lines.join("\r\n"));
    if (head.length > 0) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});

server.listen(port, "127.0.0.1", () => console.log(`door-proxy on http://127.0.0.1:${port} -> ${target.origin}, door ${doorHost}:${doorPort}`));
