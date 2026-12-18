import { open, gql, say, B } from "./lib.ts";
const { browser, page } = await open();
await page.goto(B + "/geo/orbit/projects");
say("orbit tab:", (await page.innerText("main")).replace(/\s+/g, " ").slice(200, 600));
await page.goto(B + "/geo/atlas/projects");
await page.click('.rp-link summary, .rp-link button');
const b = page.locator('.rp-link button.menu-item', { hasText: "Parity launch" });
say("link offers:", await b.count());
if (await b.count()) { await Promise.all([page.waitForLoadState("load"), b.first().click()]); await page.reload(); say("atlas tab after link:", (await page.innerText("main")).replace(/\s+/g, " ").slice(200, 500)); }
const rq = await gql(`{repository(owner:"geo",name:"atlas"){projectsV2(first:5){nodes{number title}}}}`);
say("repo.projectsV2:", rq);
const v = await gql(`{viewer{id login}}`);
const c = await gql(`mutation($i:CreateProjectV2Input!){createProjectV2(input:$i){projectV2{number url}}}`, { i: { ownerId: v.data.viewer.id, title: "Ines personal" } });
say("user project:", c);
const n = c.data?.createProjectV2?.projectV2?.number;
if (n) { await page.goto(`${B}/users/ines/projects/${n}`); say("user page:", page.url(), await page.title()); }
await browser.close();
