// Each agent's tool calls in order, from its transcript, each with what came back: the time, the tool, the
// whole command (Bash) or arguments, then the answer. githost's answers to whoami, issue, record, repos and
// anything touching a *-program repository are kept whole; others are cut at 1,500 characters. The runner's
// home is written ~ (the push hook refuses home paths).  node calls.ts <transcript.jsonl>... (writes <name>-calls.txt)
import { readFileSync, writeFileSync } from "node:fs";

const WHOLE = /(?:^|__)(whoami|issue|record|repos|search)$/;
const text = (c: unknown): string => typeof c === "string" ? c : Array.isArray(c) ? c.map((x: { text?: string; type?: string }) => x.text ?? `[${x.type ?? "?"}]`).join("\n") : JSON.stringify(c);
for (const file of process.argv.slice(2)) {
  const calls = new Map<string, { at: string; name: string; what: string; result?: string }>();
  const order: string[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.trim() === "") continue;
    let e: { type?: string; timestamp?: string; message?: { content?: unknown } };
    try { e = JSON.parse(line) as typeof e; } catch { continue; }
    if (!Array.isArray(e.message?.content)) continue;
    for (const c of e.message.content as { type?: string; id?: string; name?: string; input?: Record<string, unknown>; tool_use_id?: string; content?: unknown }[]) {
      if (e.type === "assistant" && c.type === "tool_use" && c.id !== undefined) {
        const what = c.name === "Bash" && typeof c.input?.["command"] === "string" ? c.input["command"] : JSON.stringify(c.input ?? {});
        calls.set(c.id, { at: (e.timestamp ?? "").slice(11, 19), name: c.name ?? "?", what });
        order.push(c.id);
      } else if (e.type === "user" && c.type === "tool_result" && c.tool_use_id !== undefined) {
        const call = calls.get(c.tool_use_id);
        if (call !== undefined) call.result = text(c.content);
      }
    }
  }
  const out = order.map((id) => {
    const c = calls.get(id)!;
    const r = c.result ?? "(no result)";
    const whole = WHOLE.test(c.name) || /-program/.test(c.what);
    return `${c.at}  ${c.name}  ${c.what}\n  => ${(whole || r.length <= 1500 ? r : r.slice(0, 1500) + ` …[${r.length - 1500} more]`).replace(/\n/g, "\n     ")}`;
  });
  writeFileSync(file.replace(/\.jsonl$/, "-calls.txt"), (out.join("\n\n") + "\n").replaceAll("/home/agent", "~"));
  console.log(file, out.length, "calls");
}
