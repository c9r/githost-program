// A card's move on the file board: what the post answers, what the page says, where the file changes.
import { open, say, api, B } from "./lib.ts";

const { browser, page, frame } = await open();
const GEO = B + "/geo/orbit/projects/projects/geocoding";
page.on("response", async (r: any) => {
  if (r.request().method() === "POST") say("POST", r.url(), r.status(), r.headers()["location"] ?? "");
});
const st = async (ref: string) => {
  const r = await api("GET", `/api/v3/repos/geo/orbit/contents/projects/geocoding/issues/rate-limit.md?ref=${ref}`);
  const j = r.json as { content?: string };
  return j.content ? Buffer.from(j.content, "base64").toString().split("\n").find((l) => /^state:/.test(l)) : `HTTP ${r.status}`;
};
await page.goto(GEO);
await page.locator('summary[aria-label^="Move “Rate-limit"], button[aria-label^="Move “Rate-limit"]').first().click();
const menu = page.locator(".board-move-menu:visible").first();
await Promise.all([page.waitForLoadState("load"), menu.locator("button[name=column][value=doing]").click()]);
await page.waitForTimeout(2500);
say("url:", page.url());
const t = (await page.innerText("main")).replace(/\s+/g, " ");
say("said:", t.slice(0, 400));
await frame("file-move-after");
for (const ref of ["main", "project/geocoding"]) say(ref, await st(ref));
await page.reload();
const t2 = (await page.innerText("main")).replace(/\s+/g, " ");
const i = t2.indexOf("Rate-limit");
say("around card after reload:", t2.slice(Math.max(0, i - 200), i + 60));
await browser.close();
