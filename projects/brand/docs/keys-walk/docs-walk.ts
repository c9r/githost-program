// brand-docs: walk the Keys pages as ines on demo:system, checking what docs/using/keys.md says.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import { BASE, session } from "./lib.ts";

const SHOTS = process.env.SHOTS ?? `${process.env.TMPDIR}/shots`;
mkdirSync(SHOTS, { recursive: true });
const REPO = process.argv[2] ?? "/geo/orbit";
const L = `${REPO}/settings/keys`;
const KEY = "made-up-key-for-docs-walk-0123456789";
const s = await session();
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER ?? "");
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addCookies([{ name: "githost_session", value: s, url: BASE, httpOnly: true }]);
const p = await ctx.newPage();
let leaks = 0;
const waits: Promise<unknown>[] = [];
p.on("response", (r) => waits.push((async () => {
  const body = await r.text().catch(() => "");
  if ((r.url() + body).includes(KEY)) { leaks++; console.log("LEAK", r.url()); }
})()));
const go = (u: string) => p.goto(BASE + u);
const text = async () => (await p.locator("main").innerText()).replace(/\s+/g, " ");
const say = async (name: string, ...needles: string[]) => {
  await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
  const t = await text();
  console.log(`\n## ${name} ${new URL(p.url()).pathname}${new URL(p.url()).search} [${(await p.title())}]`);
  for (const n of needles) console.log(t.includes(n) ? "  ok  " : "  MISSING", JSON.stringify(n));
  return t;
};
const submit = (sel: string) => Promise.all([p.waitForNavigation(), p.locator(sel).first().click()]);

// Where it is: Settings' side list, and Actions' Secrets and variables.
await go(`${REPO}/settings`);
console.log("settings links to keys:", await p.locator(`a[href$="/settings/keys"]`).count());
await go(L); await say("01-list", "Save a key");
console.log("list text:", (await text()).slice(0, 600));

await go(`${L}/new`);
console.log("workflows box checked on new:", await p.locator("input[name=workflows]").isChecked());
console.log("key field autocomplete/type:", await p.locator("#key-key").getAttribute("autocomplete"), await p.locator("#key-key").getAttribute("type"));
await say("02-new", "Once it’s saved, nobody can read it back here, you included.", "Workflows in this repository", "You let agents use it on the key’s page, once it’s saved.", "How does the service take the key?", "What may it be used for there?");
console.log("new form labels:", (await p.locator("label, legend").allInnerTexts()).join(" | "));

// A refused save: bad name, URL with a path. The key must not come back.
await p.fill("#key-name", "bad name"); await p.fill("#key-key", KEY); await p.fill("#key-hosts", "https://api.example.com/v1/x");
await p.locator("[value=any]").first().evaluate((e) => (e as HTMLInputElement).click());
await submit(".set-foot .btn-primary");
console.log("key field after refusal:", JSON.stringify(await p.locator("#key-key").inputValue()));
console.log("whys:", (await p.locator(".key-why").allInnerTexts()).join(" / "));
await say("03-refused");

// A pasted URL with no path stands for its host.
await p.fill("#key-name", "DOCS_WALK_KEY_2"); await p.fill("#key-about", "The docs walk."); await p.fill("#key-key", KEY); await p.fill("#key-hosts", "https://api.example.com");
await p.locator("[value=named]").first().evaluate((e) => (e as HTMLInputElement).click());
await p.fill("[name=requests]", "GET /v1/things/*");
await submit(".set-foot .btn-primary");
console.log("whys after url:", (await p.locator(".key-why").allInnerTexts()).join(" / "));
if (/\/new/.test(p.url())) { await p.fill("#key-hosts", "api.example.com"); await p.fill("#key-key", KEY); await submit(".set-foot .btn-primary"); }
const one = new URL(p.url()).pathname;
await say("04-saved", "Saved.", "Nothing may use it until you let it.", "Who may use it", "Who used it", "The key itself");
console.log("key page:", (await text()).slice(0, 1500));

// Give an agent, if any are offered.
await go(`${one}?give=1`);
const agents = await p.locator("#key-agent option").allInnerTexts();
console.log("agents offered:", agents);
await say("05-give");
if (agents.filter((a) => a.trim() !== "" && !/choose/i.test(a)).length > 0) {
  await p.locator("#key-agent").selectOption({ index: agents.length > 1 ? 1 : 0 });
  await submit("button[value=give]");
  await say("06-given", "may use it, by the name DOCS_WALK_KEY_2", "It never gets the key.");
  await go(one);
  const take = p.locator("text=Take away…").first();
  if (await take.count() > 0) {
    await Promise.all([p.waitForNavigation(), take.click()]);
    await say("07-take-agent", "Its next use of DOCS_WALK_KEY_2 fails.");
    await submit(".confirm button[type=submit]");
    await say("08-taken-agent", "Taken away.", "The next use of it there fails.");
  }
}

// Workflows: the confirmation counts pushers; take away says a running job's next use fails.
await go(`${one}?confirm=workflows#wf`);
await say("09-wf-confirm", "Anyone who can push to");
await submit(".confirm button[type=submit]");
await say("10-wf-given", "from their next job");
await go(`${one}?confirm=take-workflows#wf`);
await say("11-wf-take", "A workflow’s next use of DOCS_WALK_KEY_2 fails, in a job that’s running too.");
await submit(".confirm button[type=submit]");
await say("12-wf-taken", "Taken away.");

// Changing where it goes needs the key again.
await go(`${one}?edit=where`);
await say("13-edit", "The key, again");
await p.fill("#key-hosts", "api.example.com\nupload.example.com");
await submit(".set-foot .btn-primary");
console.log("whys after change without key:", (await p.locator(".key-why").allInnerTexts()).join(" / "));
await say("14-edit-refused");

// Remove.
await go(one);
await Promise.all([p.waitForNavigation(), p.locator("text=Remove it…").first().click()]);
await say("15-remove", "Remove it, and the next use fails.");
await submit(".confirm button[type=submit]");
await say("16-removed", "Removed.");
await Promise.all(waits);
console.log(`\nleaks ${leaks}`);
await ctx.close();
await b.close();
