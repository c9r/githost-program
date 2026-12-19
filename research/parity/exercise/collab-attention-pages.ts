// Notifications and Home in a browser, as ines: collab.md's Attention rows. Prints evidence. It marks one
// notification done on the seeded story, so run it last.
import { browser, controls, frame, go, page, press, row } from "./collab-pages.ts";
const words = async (max = 900) => (await page.innerText("main")).replace(/\s+/g, " ").slice(0, max);
await row("Notifications: tabs, filter, row actions", async () => { const status = await go("/notifications"); await frame("collab-notifications"); return { status, has: await controls(/unread|participating|all|done|mute|read|message/i), says: await words() }; });
await row("Mark one done", async () => {
  const count = () => page.locator('form:has(input[name=action][value=done]) button').count();
  const before = await count();
  if (before === 0) return "no Done button";
  const said = await press('form:has(input[name=action][value=done]) button');
  return { before, after: await count(), said };
});
await row("New message", async () => { const status = await go("/notifications/new"); return { status, says: await words(500) }; });
await row("Home: Ready for you, What comes first", async () => { const status = await go("/"); await frame("collab-home"); return { status, acts: await controls(/merge|review|caught/i), says: await words(1500) }; });
await row("/pulls", async () => ({ status: await go("/pulls"), says: await words(600) }));
await row("/inbox", async () => ({ status: await go("/inbox") }));
await browser.close();
