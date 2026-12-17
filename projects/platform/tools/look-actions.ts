import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { chromium } from "playwright-core";
import { servePort } from "./port.ts";
import { claimFirstAdminSession, claimIdp } from "./signin/claim.ts";
const out = process.env.TMPDIR + "/look/";
const CODE = randomBytes(32).toString("base64url");
const port = await servePort("");
const base = `http://127.0.0.1:${port}`;
const idp = await claimIdp(base, ["ada"]);
const serve = spawn(process.execPath, ["scripts/serve-system.ts"], { env: { ...process.env, PORT: String(port), ADMIN_CLAIM: CODE, RUNNER_URL: "http://127.0.0.1:9", ...idp.env }, stdio: ["ignore", "pipe", "inherit"] });
try {
  await new Promise<void>((ok, no) => { createInterface({ input: serve.stdout }).on("line", (l) => { console.log(l); if (l.includes("ready")) ok(); }); serve.on("exit", () => no(new Error("exited"))); });
  const { token, session } = await claimFirstAdminSession(base, CODE, "ada");
  const call = async (m: string, p: string, body?: unknown) => { const r = await fetch(base + "/api/v3" + p, { method: m, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); const t = await r.text(); if (!r.ok) console.log(m, p, r.status, t.slice(0, 300)); return t ? JSON.parse(t) : null; };
  await call("POST", "/user/repos", { name: "den" });
  const job = "\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: true\n";
  for (const [f, on] of [["publish.yml", "name: Publish\non:\n  release:\n    types: [published]"], ["triage.yml", "name: Triage\non:\n  pull_request:\n    types: [opened, labeled]\n  watch:"], ["ci.yml", "name: CI\non: push"]])
    await call("PUT", `/repos/ada/den/contents/.github/workflows/${f}`, { message: "Add " + f, content: Buffer.from(on + job).toString("base64") });
  let wfs: any;
  for (let i = 0; i < 60; i++) { wfs = await call("GET", "/repos/ada/den/actions/workflows"); if (wfs.total_count >= 3 && wfs.workflows.some((w: any) => !w.can_start)) break; await new Promise((r) => setTimeout(r, 500)); }
  console.log(JSON.stringify(wfs.workflows.map((w: any) => [w.id, w.name, w.can_start, w.unsupported_events])));
  const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
  for (const [theme, width] of [["light", 1280], ["dark", 390], ["light", 390]] as const) {
    const c = await b.newContext({ viewport: { width, height: 800 }, colorScheme: theme });
    await c.addCookies([{ name: "githost_session", value: session, url: base }]);
    for (const w of [...wfs.workflows, { name: "list", id: "" }]) if (w.name !== "CI") {
      const p = await c.newPage();
      await p.goto(w.id === "" ? `${base}/ada/den/actions` : `${base}/ada/den/actions?workflow=${w.id}`);
      const s = await c.newCDPSession(p);
      const got = new Promise<string>((ok) => s.on("Page.screencastFrame", (f) => ok(f.data)));
      await s.send("Page.startScreencast", { format: "png" });
      await p.evaluate(() => document.body.style.setProperty("outline", "0"));
      writeFileSync(`${out}${w.name}-${theme}-${width}.png`, Buffer.from(await got, "base64"));
      await p.close();
    }
  }
  await b.close();
} finally { serve.kill("SIGTERM"); await idp.close(); }
process.exit(0);
