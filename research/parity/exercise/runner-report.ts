import { readFileSync } from "node:fs";
import { say, B } from "./lib.ts";
const s = JSON.parse(readFileSync(process.env.SEED!, "utf8"));
const r = s.runners;
const body = {
  sessions: [
    { session: r.sessions.live, agent: "ines/builder-7", state: "running", native_id: "b7d3f2e0-1c4a-4e9b-a6f8-3d5e7c9a1b24" },
    { session: r.sessions.asleep, agent: "ines/scout", state: "asleep", native_id: "5f8e1a2b-7c3d-4e6f-9a0b-1c2d3e4f5a6b" },
  ],
  folders: [{ agent: "ines/builder-7", bytes: 412_000_000 }, { agent: "ines/scout", bytes: 38_000_000 }],
  disk_free: 182_400_000_000,
  budgets: true,
};
const res = await fetch(B + "/api/runner/report", { method: "POST", headers: { authorization: `Bearer ${r.runnerToken}`, "content-type": "application/json" }, body: JSON.stringify(body) });
say("report:", res.status, (await res.text()).slice(0, 400));
