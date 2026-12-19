// Notifications and Home in a browser, as ines: collab.md's Attention rows. Prints evidence. It marks one
// notification done, from the throwaway repository only: someone else has to have mentioned her there, or
// asked for her review (collab-pages.ts's R), first.
import { browser, controls, flash, frame, go, page, R, row } from "./collab-pages.ts";
const words = async (max = 900) => (await page.innerText("main")).replace(/\s+/g, " ").slice(0, max);
await row("Notifications: tabs, filter, row actions", async () => { const status = await go("/notifications"); await frame("collab-notifications"); return { status, has: await controls(/unread|participating|all|done|mute|read|message/i), says: await words() }; });
await row("Mark one done", async () => {
  await go(`/notifications?q=${encodeURIComponent(`repo:${R}`)}`);
  const mine = page.locator(`main li:has(a[href*="/${R}/"]), main article:has(a[href*="/${R}/"])`).filter({ has: page.locator("button") });
  const count = () => mine.count();
  const before = await count();
  if (before === 0) return { none: await words(400) };
  const which = (await mine.first().innerText()).replace(/\s+/g, " ").slice(0, 200);
  const done = mine.first().getByRole("button", { name: /^done/i }).first();
  if ((await done.count()) === 0) return { which, has: await mine.first().getByRole("button").allInnerTexts() };
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), done.click()]);
  const said = await flash();
  return { which, before, after: await count(), said };
});
await row("New message", async () => { const status = await go("/notifications/new"); return { status, says: await words(500) }; });
await row("Home: Ready for you, What comes first", async () => { const status = await go("/"); await frame("collab-home"); return { status, acts: await controls(/merge|review|caught/i), says: await words(1500) }; });
await row("/pulls", async () => ({ status: await go("/pulls"), says: await words(600) }));
await row("/inbox", async () => ({ status: await go("/inbox") }));
await browser.close();
