import { handle } from "./server.ts";

/** The nightly export: every order as a CSV line. Calls v2. */
export function nightly(): string {
  const { body } = handle("/v2/orders") as { body: { orders: { id: number; customer: string; cents: number }[] } };
  return body.orders.map((o) => `${o.id},${o.customer},${o.cents}`).join("\n");
}
