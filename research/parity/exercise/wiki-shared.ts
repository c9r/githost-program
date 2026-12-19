// wiki-walk.ts against a shared instance, in $PROGRAM_BROWSER: the owner, a second writer and a reader are
// people it already has. SEEDS is a folder with seed-<login>.json ({ token, session }) for each, as made from
// githost's scripts/demo-signin.ts; SKIP names parts to leave out, with semicolons between.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 node wiki-shared.ts
import { readFileSync, writeFileSync } from "node:fs";
import walk from "./wiki-walk.ts";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const [owner = "ines", writer = "rhea", reader = "pat"] = (process.env.PEOPLE ?? "").split(",").filter(Boolean);
const signIn = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const seed = signIn(owner);
// A busy machine takes a while to start one. The error isn't passed on: it holds the address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
const page = await context.newPage();
page.setDefaultTimeout(30_000);
let failed = 0;
await walk({
  base,
  context,
  page,
  seed,
  people: { names: { owner, writer, reader }, repo: process.env.CHECK_NAME ?? "field-notes", signIn },
  skip: (process.env.SKIP ?? "").split(";").filter(Boolean),
  check: (what: string, ok: boolean, saw?: unknown) => {
    if (!ok) failed++;
    console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
  },
  // A screencast frame, since a DevTools screenshot holds the machine's display awake.
  shot: async (name: string) => {
    const cdp = await context.newCDPSession(page);
    const data = await new Promise<string>((done) => {
      cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data));
      void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 1000 });
    });
    await cdp.detach();
    writeFileSync(`${process.env.TMPDIR}/frames/${name}.png`, Buffer.from(data, "base64"));
  },
});
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
