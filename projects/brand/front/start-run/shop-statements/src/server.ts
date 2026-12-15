import { createServer } from "node:http";
import { orders } from "./orders.ts";

export function handle(url: string): { status: number; body: unknown } {
  const { pathname, searchParams } = new URL(url, "http://shop");
  if (pathname === "/orders") {
    const customer = searchParams.get("customer");
    return { status: 200, body: orders.filter((o) => customer === null || o.customer === customer) };
  }
  return { status: 404, body: { error: "not found" } };
}

if (process.argv[1]?.endsWith("server.ts"))
  createServer((q, r) => {
    const a = handle(q.url ?? "/");
    r.writeHead(a.status, { "content-type": "application/json" }).end(JSON.stringify(a.body));
  }).listen(8080);
