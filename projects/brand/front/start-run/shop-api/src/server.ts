import { createServer } from "node:http";
import { orders } from "./orders.ts";
import { v1 } from "./v1.ts";

export function handle(path: string): { status: number; body: unknown } {
  const old = v1(path);
  if (old !== undefined) return old;
  if (path === "/v2/orders") return { status: 200, body: { orders, next: null } };
  const one = /^\/v2\/orders\/(\d+)$/.exec(path)?.[1];
  if (one !== undefined) {
    const order = orders.find((o) => o.id === Number(one));
    return order === undefined ? { status: 404, body: { error: "no such order" } } : { status: 200, body: order };
  }
  return { status: 404, body: { error: "not found" } };
}

if (process.argv[1]?.endsWith("server.ts"))
  createServer((q, r) => {
    const a = handle(q.url ?? "/");
    r.writeHead(a.status, { "content-type": "application/json" }).end(JSON.stringify(a.body));
  }).listen(8080);
