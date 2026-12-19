// session-ended-walk.ts against a shared instance, in $PROGRAM_BROWSER and then $PROGRAM_WEBKIT, as a person it
// already has. Run it from a githost checkout, whose tests/signin signs them in. SEED is their { token, session },
// as made from scripts/demo-signin.ts: only the token is used, so signing out ends none of their other sessions.
// It leaves a private repository, board-check, and a Project, Crates: give a second run another NAME.
//
//   PLAYWRIGHT_CORE=… SEED=$TMPDIR/seed-ines.json BASE=http://127.0.0.1:8811 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
import walk from "./session-ended-walk.ts";
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
// A busy machine takes a while to start one. The error isn't passed on: it holds the address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.setDefaultTimeout(30_000);
let failed = 0;
await walk({
  base,
  context,
  page,
  seed: JSON.parse(readFileSync(process.env.SEED!, "utf8")),
  who: process.env.PERSON ?? "ines",
  sso: process.env.SSO ?? "Orbit SSO",
  repo: process.env.NAME ?? "board-check",
  // NO_WEBKIT=1: Chrome alone.
  webkit: process.env.NO_WEBKIT === "1" ? { launch: () => Promise.reject(new Error("left out")) } : webkit,
  beforeWebkit: () => browser.close(),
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
