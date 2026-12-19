// The file board's saved views, through the page: New view, Rename, Duplicate, Move, Delete, Save.
import { open, api, say, B } from "./lib.ts";

const { browser, page, frame } = await open();
const BOARD = B + "/geo/orbit/projects/board";
const tabs = async () => (await page.$$eval("[data-view-tabs] .vt-tab a", (as) => as.map((a) => a.textContent!.trim())));
const flash = async () => (await page.$$eval(".flash, [role=alert], [role=status]", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ");
const yaml = async () => {
  const r = await api("GET", "/api/v3/repos/geo/orbit/contents/issues/views.yaml");
  const j = r.json as { content?: string };
  return j.content ? Buffer.from(j.content, "base64").toString().split("\n").filter((l) => l.includes("name:")).join(" ; ") : `HTTP ${r.status}`;
};

await page.goto(BOARD);
say("tabs before:", await tabs());
say("yaml before:", await yaml());

// New view
await page.click('button[popovertarget="vt-new"]');
await page.fill("#vt-new-name", "Parity probe");
await Promise.all([page.waitForNavigation(), page.press("#vt-new-name", "Enter")]);
say("after New view:", page.url(), "| flash:", await flash(), "| tabs:", await tabs());
await page.reload();
say("after reload tabs:", await tabs());
say("yaml:", await yaml());

// Change the layout and Save
const cur = page.url();
await page.goto(cur + (cur.includes("?") ? "&" : "?") + "layout=table");
say("changed dot:", await page.$$eval(".vt-dot", (d) => d.length), "save buttons:", await page.$$eval(".vt-save button", (b) => b.map((x) => x.textContent!.trim())));
await Promise.all([page.waitForNavigation(), page.click(".vt-save button")]);
say("after Save:", page.url(), "| flash:", await flash());
await page.goto(BOARD + "?view=parity-probe");
say("probe layout after save (table?):", await page.$$eval("[aria-current=page]", (e) => e.map((x) => x.textContent!.trim())));

// Rename
await page.click('button[popovertarget="vt-menu"]');
await page.click('button[popovertarget="vt-rename"]');
await page.fill("#vt-rename-name", "Parity probe 2");
await Promise.all([page.waitForNavigation(), page.press("#vt-rename-name", "Enter")]);
say("after Rename:", page.url(), "| tabs:", await tabs());

// Duplicate
await page.click('button[popovertarget="vt-menu"]');
await page.click('button[popovertarget="vt-dup"]');
const dupInput = await page.$("#vt-dup [name=to]");
await dupInput!.fill("Parity dup");
await Promise.all([page.waitForNavigation(), dupInput!.press("Enter")]);
say("after Duplicate:", page.url(), "| tabs:", await tabs());

// Move left
await page.click('button[popovertarget="vt-menu"]');
const left = await page.$('#vt-menu button:has-text("Move left")');
if (left) { await Promise.all([page.waitForNavigation(), left.click()]); say("after Move left tabs:", await tabs()); } else say("no Move left");
await frame("views-file-after-dup");

// Delete both
for (const slug of ["parity-dup", "parity-probe-2"]) {
  await page.goto(BOARD + "?view=" + slug);
  await page.click('button[popovertarget="vt-menu"]');
  await page.click('button[popovertarget="vt-delete"]');
  await Promise.all([page.waitForNavigation(), page.click('#vt-delete button[type=submit]')]);
  say(`after Delete ${slug}:`, page.url(), "| tabs:", await tabs());
}
say("yaml after:", await yaml());
await browser.close();
