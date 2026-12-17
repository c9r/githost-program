// Settings -> Watching, looked at: serve the system, make both kinds of watch, and take frames.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createRequire } from "node:module";
import { join } from "node:path";
const ROOT = process.cwd();
const OUT = process.argv[2] ?? "";
const { servePort } = await import(join(ROOT, "tests/port.ts"));
const { claimFirstAdminSession, claimIdp } = await import(join(ROOT, "tests/signin/claim.ts"));
const { chromium } = createRequire(join(OUT, "pw/x.js"))("playwright-core");
const port = await servePort("");
const base = `http://127.0.0.1:${String(port)}`;
const idp = await claimIdp(base, ["ines"]);
const code = randomBytes(24).toString("base64url");
const child = spawn(process.execPath, ["scripts/serve-system.ts"], {
  cwd: ROOT,
  env: { ...process.env, ...idp.env, PORT: String(port), ACCEPTANCE_TOKEN: "t", ADMIN_CLAIM: code },
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await new Promise<void>((ok, no) => {
    createInterface({ input: child.stdout }).on("line", (l) => l.includes("ready") && ok());
    child.on("exit", () => no(new Error("serve exited")));
  });
  const { token, session } = await claimFirstAdminSession(base, code, "ines");
  const rest = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(base + path, {
      method,
      headers: { authorization: "Bearer " + token, "content-type": "application/json", accept: "application/json, text/event-stream" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await res.text();
    console.log(method, path, res.status, text.slice(0, 300));
    return text === "" ? null : JSON.parse(text);
  };
  await rest("POST", "/api/v3/user/repos", { name: "shop", private: true });
  const issue = await rest("POST", "/api/v3/repos/ines/shop/issues", { title: "Checkout is slow" });
  await rest("PUT", "/api/v3/repos/ines/shop/watches/issue-closes", { issue: issue.number, why: "Then the release can go out." });
  await rest("PUT", "/api/v3/repos/ines/shop/watches/docs", { paths: ["docs/**"] });
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const context = await browser.newContext();
  await context.addCookies([{ name: "githost_session", value: session, url: base }]);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const frame = async (name: string) => {
    const got = new Promise<string>((ok) => cdp.once("Page.screencastFrame", (f: { data: string }) => ok(f.data)));
    await cdp.send("Page.startScreencast", { format: "png" });
    writeFileSync(join(OUT, name + ".png"), Buffer.from(await got, "base64"));
    await cdp.send("Page.stopScreencast");
  };
  for (const [name, width] of [["wide", 1200], ["narrow", 390]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(base + "/settings/watching");
    await page.waitForTimeout(500);
    console.log(name, "overflow", await page.evaluate("document.documentElement.scrollWidth - innerWidth"));
    await frame(name);
  }
  console.log(await page.locator("main").innerText());
  await page.getByRole("link", { name: /issue|#1/i }).first().click();
  console.log("link went to", page.url());
  await page.goto(base + "/settings/watching");
  await page.locator("form button", { hasText: "Unwatch" }).first().click();
  await page.waitForLoadState();
  console.log("after unwatch:", await page.locator("main").innerText());
  await frame("unwatched");
  await browser.close();
} finally {
  child.kill("SIGTERM");
  await new Promise((r) => child.on("exit", r));
  await idp.close();
}
