// A deploy under work: pushes to try.githost.ai every 15 s while it's deployed twice with the same
// images, and says whether each engine container kept running (its start time) and any push failed.
//   in the githost checkout: node mid-deploy.ts <clone> <gitconfig> <deploys>
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync } from "node:fs";
const [clone = "", conf = "", times = "2"] = process.argv.slice(2);
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const cf = (...a: string[]) => JSON.parse(execFileSync("node_modules/.bin/cf", a, { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }));
const engines = () => (cf("containers", "applications", "instances", "list", "--application-id", app) as any[]).filter((i) => i.status.state === "running").map((i) => `${i.name} since ${i.started_at.slice(11, 19)}`).sort().join(", ");
const app = (cf("containers", "applications", "list", "--name", "try-engine") as any[])[0].id as string;
let on = true, n = 0, bad = 0;
const git = (...a: string[]) => execFileSync("git", ["-C", clone, "-c", `include.path=${conf}`, "-c", "user.name=t", "-c", "user.email=t@agents.invalid", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
const pushes = (async () => { while (on) { appendFileSync(`${clone}/README.md`, "x\n"); const t = Date.now(); try { git("commit", "-qam", "more"); git("push", "-q", "origin", "HEAD:main"); n++; if (Date.now() - t > 8000) say(`a push took ${((Date.now() - t) / 1000).toFixed(1)} s`); } catch (e) { bad++; say(`a push failed: ${String((e as any).stderr ?? e).trim().split("\n").slice(-2).join(" | ").slice(0, 250)}`); } await new Promise((r) => setTimeout(r, 15_000)); } })();
await new Promise((r) => setTimeout(r, 12_000)); say(`engines: ${engines()}`);
for (let i = 1; i <= Number(times); i++) { say(`deploy ${i} starts`); const code = await new Promise((r) => spawn("node", ["../program/projects/selfhost/tools/try/up.ts", "deploy"], { stdio: "ignore" }).on("close", r)); say(`deploy ${i} ended (${code})`); await new Promise((r) => setTimeout(r, 25_000)); say(`engines: ${engines()}`); }
on = false; await pushes; say(`${n} pushes landed, ${bad} failed`);
