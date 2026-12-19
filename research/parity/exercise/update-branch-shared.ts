// update-branch-walk.ts against a shared instance, in $PROGRAM_BROWSER, with ines in mara's place and a person
// it already has in wren's (seed-<login>.json in SEEDS, from scripts/demo-signin.ts). NAME names the repository.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 WRITER=rhea NAME=update-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
import walk from "./update-branch-walk.ts";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
// The error isn't passed on: it holds the browser's address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
let failed = 0;
let last: any;
await walk({
  base,
  context,
  seed: seedOf(process.env.OWNER ?? "ines"),
  owner: process.env.OWNER ?? "ines",
  repo: process.env.NAME ?? "update-check",
  writer: { login: process.env.WRITER ?? "rhea", ...seedOf(process.env.WRITER ?? "rhea") },
  opened: (p: any) => (last = p),
  check: (what: string, ok: boolean, saw?: unknown) => {
    if (!ok) failed++;
    console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
  },
  // A screencast frame, since a DevTools screenshot holds the machine's display awake.
  shot: async (name: string) => {
    const cdp = await last.context().newCDPSession(last);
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
