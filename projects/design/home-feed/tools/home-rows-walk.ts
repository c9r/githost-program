// Rows a load of Home costs, by the Durable Object route that paid them: on a counting serve
// (GITHOST_COUNT_SUBREQUESTS=1), signed in as mara with the seeded team. A throwaway: not for main.
import type { Walk } from "./look.ts";
import { alarmsQuiet } from "../tests/system/subrequests.ts";
import { readRows, traceNow, useKey } from "../tests/system/rows.ts";

const LOADS = 5;

export default async function walk({ page, base, check }: Walk): Promise<void> {
  // Warm: a first load's own costs (a cache's fill, a Tenant's one-time pass) aren't a load's.
  await page.goto(base + "/", { waitUntil: "load" });
  await alarmsQuiet(base);
  const since = await traceNow(base);
  for (let i = 0; i < LOADS; i++)
    await page.goto(base + "/", { waitUntil: "load" });
  await new Promise((done) => setTimeout(done, 2000));
  const all = await readRows(base);
  const uses = await readRows(base, since);
  console.log(
    `HOMEROWS trace: ${String(all.length)} rows spans in all, ${String(uses.length)} since ${String(since)}; newest ${String(all.at(-1)?.start ?? "none")}; kinds ${[...new Set(all.map((u) => u.class + " " + u.kind))].slice(0, 8).join(", ")}`,
  );
  const by = new Map<string, { read: number; written: number; n: number }>();
  for (const u of uses) {
    const key =
      u.kind === "fetch" || u.kind.startsWith("rpc")
        ? useKey(u)
        : `${u.class} ${u.kind} (beside)`;
    const s = by.get(key) ?? { read: 0, written: 0, n: 0 };
    by.set(key, {
      read: s.read + u.read,
      written: s.written + u.written,
      n: s.n + 1,
    });
  }
  const lines = [...by]
    .map(([key, s]) => ({
      key,
      read: s.read / LOADS,
      written: s.written / LOADS,
      calls: s.n / LOADS,
    }))
    .sort((a, b) => b.read - a.read);
  const total = lines
    .filter((l) => !l.key.endsWith("(beside)"))
    .reduce(
      (t, l) => ({ read: t.read + l.read, written: t.written + l.written }),
      { read: 0, written: 0 },
    );
  for (const l of lines)
    console.log(
      `HOMEROWS ${l.key} | calls ${l.calls.toFixed(1)} | read ${l.read.toFixed(0)} | written ${l.written.toFixed(0)}`,
    );
  console.log(
    `HOMEROWS TOTAL a load | read ${total.read.toFixed(0)} | written ${total.written.toFixed(0)}`,
  );
  check("rows were counted", uses.length > 0, uses.length);
}
