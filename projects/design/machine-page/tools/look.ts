// Look at the codespace page whole, as mara, through door-proxy.ts: each shot at a width and scheme, taken
// as a screencast frame (it doesn't hold the owner's display awake), with nothing over the page.
//
//   PW=<dir with playwright-core> BASE=http://127.0.0.1:8947 VIA=http://127.0.0.1:8950 OUT=<dir> \
//     node look.ts <shot>[,<shot>…] [390,1440] [light,dark]
//
// Shots: agent (the agent page, running), asleep-agent, open (arriving: Lately and the folder), readme,
// log (a log followed), shell (a shell, full), dock (the shell beside a file), stream (the agent page's
// stream after a visit), refused-login, asleep, unreachable (each through REFUSE on the proxy).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(join(process.env.PW ?? ".", "node_modules", "x.js"));
const { chromium } = require("playwright-core") as typeof import("playwright-core");
type Page = import("playwright-core").Page;

const base = process.env.BASE ?? "http://127.0.0.1:8947";
const via = process.env.VIA ?? "http://127.0.0.1:8950";
const out = process.env.OUT ?? "shots";
const agent = process.env.AGENT ?? "harbor/pack-upkeep";
const asleep = process.env.ASLEEP ?? "harbor/floor-rate";
const shots = (process.argv[2] ?? "open").split(",");
const widths = (process.argv[3] ?? "390,1440").split(",").map(Number);
const schemes = (process.argv[4] ?? "light,dark").split(",") as ("light" | "dark")[];
mkdirSync(out, { recursive: true });

/** One frame of the page as it is, from a DevTools screencast. */
async function frame(page: Page, file: string): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const got = new Promise<string>((resolve) => {
    cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number }) => {
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
      resolve(f.data);
    });
  });
  const size = page.viewportSize() ?? { width: 1440, height: 900 };
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: size.width, maxHeight: size.height });
  const data = await got;
  await cdp.send("Page.stopScreencast");
  await cdp.detach();
  writeFileSync(file, Buffer.from(data, "base64"));
}

async function signIn(page: Page): Promise<void> {
  // A session from `node scripts/demo-signin.ts <base>`: the cookie, for every port on 127.0.0.1.
  const cookie = process.env.COOKIE ?? "";
  if (cookie !== "") {
    const [name, ...rest] = cookie.split("=");
    await page.context().addCookies([{ name: name ?? "", value: rest.join("="), domain: "127.0.0.1", path: "/" }]);
    return;
  }
  await page.goto(`${base}/signin`);
  await page.getByRole("button", { name: /Harbor SSO/ }).or(page.getByRole("link", { name: /Harbor SSO/ })).first().click();
  const pick = page.getByRole("button", { name: /mara/ });
  if (await pick.count()) await pick.first().click();
  await page.waitForURL((u) => u.port === new URL(base).port && !u.pathname.startsWith("/signin"), { timeout: 30_000 });
}

const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER ?? "");
try {
  for (const scheme of schemes)
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, colorScheme: scheme });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.error(`pageerror ${e.message}`));
      page.on("console", (m) => m.type() === "error" && console.error(`console ${m.text()}`));
      await signIn(page);
      for (const shot of shots) {
        const at = `${via}/agents/${agent}`;
        const room = `${at}/codespace`;
        if (shot === "agent" || shot === "stream") await page.goto(at);
        else if (shot === "asleep-agent") await page.goto(`${via}/agents/${asleep}`);
        else await page.goto(room);
        if (shot === "open") await page.getByRole("heading", { name: "Lately" }).waitFor();
        if (shot === "readme") {
          await page.getByRole("button", { name: /NOTES\.md/ }).first().click();
          await page.locator(".mc-md").waitFor();
        }
        if (shot === "log") {
          await page.getByRole("button", { name: /repack-soak\.log/ }).first().click();
          await page.locator(".mc-log").waitFor();
          await page.waitForTimeout(5000);
        }
        if (shot === "shell" || shot === "dock") {
          if (shot === "dock") {
            await page.getByRole("button", { name: /NOTES\.md/ }).first().click();
            await page.locator(".mc-md").waitFor();
            await page.locator(".mc-dockbar").click();
          } else await page.getByRole("tab", { name: "Shell" }).click();
          await page.locator(".xterm-rows").waitFor();
          await page.waitForTimeout(1500);
          await page.keyboard.type("git -C githost status --short --branch && ls logs\n", { delay: 10 });
          await page.waitForTimeout(1500);
        }
        if (shot.startsWith("refused") || shot === "asleep" || shot === "unreachable") await page.locator(".mc-wait h1").waitFor();
        await page.waitForTimeout(600);
        const file = join(out, `${shot}.${width}.${scheme}.png`);
        await frame(page, file);
        console.log(file);
      }
      await context.close();
    }
} finally {
  await browser.close();
}
