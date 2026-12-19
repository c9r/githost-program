import { take, ack, report } from "./runner.ts";
import { call } from "./mcp.ts";
const job = await take();
if (job?.agent?.login === "ines/pr-budget" && job.kind === "start") {
  await ack(job.id, { ok: true, native_id: "pr-budget-native-1", workdir: "/srv/githostd/agents/pr-budget" });
  await report([{ session: job.session, agent: "ines/pr-budget", state: "running", native_id: "pr-budget-native-1" }]);
}
await call("agent", { agent: "ines/pr-budget" });
