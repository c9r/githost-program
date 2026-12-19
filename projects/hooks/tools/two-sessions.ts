// Two sessions of one agent on one machine: what one catching up the other does with a data rule that
// comes into force meanwhile. Run: node two-sessions.ts <githost clone>/plugins/githost/hooks/register.ts
import { resolve } from "node:path";
const { Shipper } = await import(resolve(process.argv[2] ?? ""));
const enc = new TextEncoder();
let file = JSON.stringify({ text: "written while clear" }) + "\n";
const store = new Map<string, any>();
let now = Date.parse("2026-12-18T12:00:00Z");
const sent: string[] = [];
let remote = "";
let onFirstText: (() => Promise<void>) | undefined;
let rulesA: "clear" | "held" = "clear";
const dock = (rules: () => "clear" | "held") => ({
  append: async (_s: string, offset: number, text: string, last: boolean) => {
    const have = enc.encode(remote).byteLength;
    if (offset !== have) return { have };
    remote += text;
    if (text) { sent.push(text); const f = onFirstText; onFirstText = undefined; await f?.(); }
    return { bytes: enc.encode(remote).byteLength, final: last };
  },
  end: async () => {},
  size: async () => enc.encode(file).byteLength,
  read: async (_p: string, o: number, l: number) => enc.encode(file).slice(o, o + l),
  redact: async (t: string) => t,
  rules: async () => rules(),
  store: { get: async (k: string) => structuredClone(store.get(k)), set: async (k: string, v: any) => void store.set(k, structuredClone(v)), delete: async (k: string) => void store.delete(k), keys: async () => [...store.keys()] },
  log: () => {}, now: () => now,
});
const A = new Shipper(dock(() => rulesA) as any), B = new Shipper(dock(() => "clear") as any);
await A.begun("a", { session: "ra", who: "g 1", path: "/a" } as any);
now += 10 * 60_000; // A idle ten minutes
await B.begun("b", { session: "rb", who: "g 1", path: "/b" } as any);
// While B catches up on A's file, a data rule comes into force in A, which writes more and ends its turn.
onFirstText = async () => {
  rulesA = "held";
  file += JSON.stringify({ text: "SECRET written under the rule" }) + "\n";
  await A.ship("a");
  console.log("store after A read its rule:", store.get("transcript/a").rules);
};
await B.catchUp("b", "g 1");
console.log("store after B's catch-up:", store.get("transcript/a")?.rules);
console.log("sent the text under the rule:", sent.join("").includes("SECRET"));
