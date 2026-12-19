import { call } from "./mcp.ts";
import { api, say, seed } from "./lib.ts";
const RUNNER = seed.runners.runner;
const rr = await api("GET", "/api/v3/user/runners"); say("runners:", JSON.stringify(rr.json).slice(0, 400));
await call("start_agent", { agent: "pr-budget", name: "Parity budget probe", grant: { permissions: { contents: "write", issues: "write" }, repositories: ["geo/atlas"], budget_usd: 3 }, goal: { repo: "geo/atlas", number: 6, text: "Parity probe: a budgeted start on a seeded runner" }, runner: RUNNER, repos: ["geo/atlas"] });
await new Promise((r) => setTimeout(r, 3000));
await call("agent", { agent: "ines/pr-budget" });
