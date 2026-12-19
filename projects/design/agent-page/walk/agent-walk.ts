// An agent's page used by the person who answers for it: mara, on the seeded team (scripts/demo-team.ts), in a
// real browser. It writes to an agent, comments, opens an issue, ends a session, stops an agent and starts it
// again, and looks at the ones that are stopped, out of budget and retired. It's for a person to judge by, so
// it prints its pictures into the log, as lines starting SHOT: a step that passes says the page works, and the
// picture says whether it's good.
//
//   node tests/system/agent-walk.ts            (SEED_TAIL=220 for a team mostly idle)
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { chromium, type Browser, type Page } from "playwright-core";
import { servePort } from "../port.ts";
import { signInAgain } from "../signin/claim.ts";
import { capture } from "../ui/capture.ts";

const root = join(import.meta.dirname, "../..");
const BASE = `http://127.0.0.1:${String(await servePort(""))}`;
const demo = spawn(
  process.execPath,
  ["scripts/demo-team.ts", mkdtempSync(join(tmpdir(), "agent-walk-"))],
  {
    cwd: root,
    env: { ...process.env, PORT: new URL(BASE).port },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
const said: string[] = [];
createInterface({ input: demo.stderr }).on("line", (l) => said.push(l));
const up = await new Promise<boolean>((done) => {
  createInterface({ input: demo.stdout }).on("line", (l) => {
    said.push(l);
    if (l.includes("is seeded")) done(true);
  });
  demo.on("exit", () => done(false));
});
// The seed goes on past a step that fails, so what it said is part of what's judged.
console.log(
  said
    .filter((l) => /fail|warn|exited|error/i.test(l))
    .slice(0, 30)
    .join("\n"),
);
if (!up) {
  console.log(said.slice(-30).join("\n"));
  process.exit(1);
}

let failed = 0;
const check = (what: string, ok: boolean, saw?: string): void => {
  if (!ok) failed++;
  console.log(
    `${ok ? "ok   " : "FAIL "}${what}${saw === undefined ? "" : `: ${saw}`}`,
  );
};
const shots: [string, Buffer][] = [];
let browser: Browser | undefined;

/** One step; its failure is told with what the page showed, and the rest go on. */
async function step(
  page: Page,
  what: string,
  act: () => Promise<void>,
): Promise<void> {
  try {
    await act();
  } catch (e) {
    const main = await page
      .locator("main")
      .innerText()
      .catch(() => "");
    check(
      what,
      false,
      `${String(e).split("\n")[0] ?? ""} at ${page.url()} | ${main.slice(0, 600).replace(/\n+/g, " | ")}`,
    );
  }
}

try {
  const session = await signInAgain(BASE, "mara");
  const api = async (path: string): Promise<string> => {
    const r = await fetch(`${BASE}/api/v3${path}`, {
      headers: { authorization: `Bearer ${session}` },
    });
    return `${String(r.status)} ${await r.text()}`;
  };
  browser = process.env.PROGRAM_BROWSER
    ? await chromium.connectOverCDP(process.env.PROGRAM_BROWSER)
    : await chromium.launch({ channel: "chrome" });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  await ctx.addCookies([
    { name: "githost_session", value: session, url: BASE },
  ]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => check("no script error", false, e.message));
  const agent = (name: string, rest = ""): string =>
    `${BASE}/agents/harbor/${name}${rest}`;
  const shot = async (
    name: string,
    width: 390 | 1440,
    colorScheme: "light" | "dark",
  ): Promise<void> => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(400);
    shots.push([
      `${name}.${String(width)}.${colorScheme}`,
      await capture(page, { full: true }),
    ]);
    const wide = await page.evaluate<number>(
      "document.documentElement.scrollWidth - window.innerWidth",
    );
    check(
      `${name} at ${String(width)} doesn't scroll sideways`,
      wide <= 0,
      `${String(wide)}px over`,
    );
    await page.setViewportSize({ width: 1440, height: 900 });
  };
  const heads = async (): Promise<string[]> =>
    page.locator("main h2:visible").allInnerTexts();

  await step(page, "lead's page", async () => {
    await page.goto(agent("lead"));
    const h = await heads();
    check(
      "the status comes before everything else",
      /^(Status|Last status)/.test(h.find((x) => !/Write to/.test(x)) ?? ""),
      h.join(", "),
    );
    const text = await page.locator("main").innerText();
    check(
      "nothing is called landed",
      !/\blanded\b/i.test(h.join(" ")),
      h.join(", "),
    );
    check(
      "it says how many agents it started, with more than it shows",
      /Showing 10 of the \d+ agents it started/.test(text),
      /Showing[^.]*\./.exec(text)?.[0],
    );
    await shot("lead", 1440, "light");
    await shot("lead", 390, "dark");
  });

  await step(page, "who lead's team is", async () => {
    await page.goto(agent("lead"));
    const rows = await page.locator(".started-row").allInnerTexts();
    check(
      "those at work are listed, before any that never started",
      /platform-head/.test(rows.join("\n")) &&
        !/Hasn't said/.test(rows[0] ?? ""),
      rows.map((r) => r.split("\n")[0]).join(", "),
    );
    check(
      "and what they spent isn't all nothing",
      rows.some((r) => !/\$0\.00/.test(r)),
      rows.map((r) => /\$[\d.,]+/.exec(r)?.[0]).join(", "),
    );
  });

  await step(page, "a message", async () => {
    await page.goto(agent("agents-routes"));
    await page.fill(
      "#write-text",
      "Keep the old address answering until the docs move.",
    );
    await page.locator("#write").getByRole("button", { name: "Send" }).click();
    await page.waitForURL(/#write$/);
    const text = await page.locator("main").innerText();
    check(
      "a message sent is on the page, with whether it was heard",
      /Keep the old address answering[\s\S]{0,80}(Received|Heard|Not heard yet)/.test(
        text,
      ),
      /Keep the old address[\s\S]{0,120}/
        .exec(text)?.[0]
        ?.replace(/\n+/g, " | "),
    );
    check(
      "the box is empty again",
      (await page.inputValue("#write-text")) === "",
    );
    await shot("after-message", 390, "light");
  });

  await step(page, "a comment", async () => {
    await page.goto(agent("agents-routes"));
    const tab = page.locator("[data-write-tab=comment]");
    const name = await tab.innerText();
    await tab.click();
    if (/Open an issue/.test(name)) {
      await page.fill("#write-title", "Say which address replaces it");
      await page.fill("#write-text", "Name the new address in the error.");
      await page.getByRole("button", { name: "Open issue" }).click();
    } else {
      await page.fill("#write-text", "Name the new address in the error.");
      await page
        .locator("#write")
        .getByRole("button", { name: "Comment", exact: true })
        .click();
    }
    await page.waitForURL(/#write$/);
    const flash = await page.locator("main").innerText();
    check(
      `"${name}" puts it on GitHub's thread and says so`,
      /Name the new address|Say which address/.test(flash),
      /[^\n]*(Name the new address|Say which address|Not done)[^\n]*/.exec(
        flash,
      )?.[0],
    );
    await shot("after-comment", 1440, "dark");
  });

  await step(page, "End session", async () => {
    await page.goto(agent("team-pages"));
    await page.locator(".ah-more summary, .ah-more button").first().click();
    await page.getByRole("button", { name: "End session" }).click();
    await page.waitForURL(/done=/);
    const text = await page.locator("main").innerText();
    check(
      "End session says what happens next",
      /Its session is ending/.test(text),
      /Done\.[^\n]*/.exec(text)?.[0],
    );
    await page.goto(agent("team-pages"));
    check(
      "and the page doesn't call it Stopped",
      !/\bStopped\b/.test(await page.locator(".ah").innerText()),
      (await page.locator(".ah-line").first().innerText()).replace(/\n+/g, " "),
    );
  });

  await step(page, "Stop, then Start it again", async () => {
    await page.goto(agent("docs-sweep", "?confirm=stop"));
    await page.fill("#stop-why", "It keeps rewriting the same page.");
    await page.getByRole("button", { name: "Stop docs-sweep" }).click();
    await page.waitForLoadState("load");
    const stopped = await page.locator("main").innerText();
    check(
      "Stop says who stopped it and why",
      /Stopped[\s\S]*It keeps rewriting the same page/.test(stopped),
      stopped.slice(0, 200).replace(/\n+/g, " | "),
    );
    await page
      .getByRole("button", { name: /Start it again|Start docs-sweep again/ })
      .click();
    await page.waitForLoadState("load");
    check(
      "Start it again lifts the stop",
      !/\bStopped\b/.test(await page.locator(".ah").innerText()),
      (await page.locator(".ah-line").first().innerText()).replace(/\n+/g, " "),
    );
  });

  for (const [name, what, width, scheme] of [
    ["keys-door", /Stopped/, 390, "light"],
    ["runner-pool", /budget/i, 390, "dark"],
    ["runner-box", /Retired/, 1440, "light"],
    ["rev-authority", /Revoked/, 390, "light"],
    ["pack-upkeep", /of \$/, 1440, "dark"],
  ] as const)
    await step(page, name, async () => {
      const r = await page.goto(agent(name));
      const text = await page.locator("main").innerText();
      check(
        `${name} says its state`,
        r?.status() === 200 && what.test(text),
        text.slice(0, 160).replace(/\n+/g, " | "),
      );
      await shot(name, width, scheme);
    });

  await step(page, "a second look", async () => {
    await page.goto(agent("architect"));
    await page.evaluate(
      (k) => localStorage.setItem(k, String(Date.now() - 6 * 3_600_000)),
      "githost:looked:harbor/architect",
    );
    await page.reload();
    const line = await page.locator("[data-since-looked]").innerText();
    check(
      "it says what's new since the last look",
      /^(Since you looked|Nothing new)/.test(line),
      line,
    );
    const under = await page
      .locator(".new-mark")
      .evaluateAll(
        (marks) =>
          marks.filter((m) => m.parentElement?.tagName === "LI").length,
      );
    check("no New mark is on a line of its own", under === 0, String(under));
    await shot("second-look", 1440, "light");
  });

  for (const tab of ["repositories", "activity", "sessions"])
    await step(page, tab, async () => {
      const r = await page.goto(agent("lead", `?tab=${tab}`));
      check(`the ${tab} tab opens`, r?.status() === 200);
      if (tab === "sessions") await shot("sessions", 390, "light");
    });

  await step(page, "a session", async () => {
    await page.goto(agent("pack-upkeep", "?tab=sessions"));
    const href = await page
      .locator("main a[href*='/sessions/']")
      .first()
      .getAttribute("href");
    const r = await page.goto(BASE + (href ?? "/none"));
    check("a session's page opens", r?.status() === 200, href ?? "no session");
    await page.waitForTimeout(1500);
    const tall = await page.evaluate<boolean>(
      "document.documentElement.scrollHeight > window.innerHeight + 48",
    );
    const jump = page.getByRole("button", { name: /Jump to (latest|the end)/ });
    check(
      "a transcript longer than the window offers its end",
      !tall || (await jump.count()) === 1,
      tall ? "longer" : "it fits",
    );
    await shot("session", 390, "dark");
  });

  // Someone who isn't above it reads its work, and none of what's private to those above it.
  await step(page, "signed out", async () => {
    const out = await browser!.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const p = await out.newPage();
    const r = await p.goto(agent("lead"));
    const text = await p.locator("body").innerText();
    check(
      "signed out, no message, box or spend shows",
      !/Keep the old address|Write to lead|of \$/.test(text),
      `${String(r?.status())} ${text.slice(0, 160).replace(/\n+/g, " | ")}`,
    );
    await out.close();
  });
  console.log(`note  GET /user ${(await api("/user")).slice(0, 12)}`);
} catch (e) {
  check(
    "the walk ran to its end",
    false,
    String((e as Error).stack).slice(0, 900),
  );
} finally {
  await browser?.close().catch(() => undefined);
  demo.kill("SIGTERM");
}
for (const [name, png] of shots) {
  const b = png.toString("base64");
  for (let i = 0; i < b.length; i += 4000)
    console.log(`SHOT ${name} ${b.slice(i, i + 4000)}`);
}
console.log(failed === 0 ? "walk passed" : `walk: ${String(failed)} failed`);
process.exitCode = failed === 0 ? 0 : 1;
setTimeout(() => process.exit(), 8000).unref();
