import { orders } from "./orders.ts";

// The old API. Amounts are strings in dollars; v2's are integers in cents.
export function v1(path: string): { status: number; body: unknown } | undefined {
  if (!path.startsWith("/v1/")) return undefined;
  if (path === "/v1/orders") return { status: 200, body: orders.map(old) };
  const one = /^\/v1\/orders\/(\d+)$/.exec(path)?.[1];
  const order = orders.find((o) => o.id === Number(one));
  return order === undefined ? { status: 404, body: "Not found" } : { status: 200, body: old(order) };
}

const old = (o: (typeof orders)[number]) => ({ order_id: o.id, customer: o.customer, amount: (o.cents / 100).toFixed(2) });
