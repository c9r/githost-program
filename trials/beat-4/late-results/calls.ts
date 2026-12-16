// Each agent's tool calls in order, from its transcript: the time, the tool, and the whole command (Bash) or
// arguments (anything else). For counting what each looked at.  node calls.ts <transcript.jsonl>... (writes <name>-calls.txt beside each)
import { readFileSync, writeFileSync } from "node:fs";

for (const file of process.argv.slice(2)) {
  const out: string[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.trim() === "") continue;
    let e: { type?: string; timestamp?: string; message?: { content?: unknown } };
    try {
      e = JSON.parse(line) as typeof e;
    } catch {
      continue;
    }
    if (e.type !== "assistant" || !Array.isArray(e.message?.content)) continue;
    for (const c of e.message.content as { type?: string; name?: string; input?: Record<string, unknown> }[]) {
      if (c.type !== "tool_use") continue;
      const at = (e.timestamp ?? "").slice(11, 19);
      const what = c.name === "Bash" && typeof c.input?.["command"] === "string" ? c.input["command"] : JSON.stringify(c.input ?? {});
      out.push(`${at}  ${c.name ?? "?"}  ${what}`);
    }
  }
  writeFileSync(file.replace(/\.jsonl$/, "-calls.txt"), out.join("\n") + "\n");
  console.log(file, out.length, "calls");
}
