// Stand-in data for the new /agents: what a team of about 200 last said, newest first, as mara reads
// it. All made up. `m` is minutes ago. A status links what it names: `#12` alone is in `home`, as a
// status's is (lib/status-refs.ts). Anything not in ITEMS is something mara can't read, or that
// doesn't exist: the page shows the agent's words and no more, the same for both.

export type ItemState = "open" | "merged" | "closed" | "done" | "dropped";
export interface Item { readonly pull: boolean; readonly state: ItemState; readonly title: string }
/** Pull requests: open, merged, closed. Issues: open, done (closed as completed), dropped (not planned). */
export const ITEMS: Readonly<Record<string, Item>> = {
  "harbor/shop#301": { pull: true, state: "open", title: "One price table for every country" },
  "harbor/shop#288": { pull: false, state: "open", title: "Prices differ between the cart and the receipt" },
  "harbor/shop#312": { pull: true, state: "merged", title: "Checkout queues orders while the network is off" },
  "harbor/shop#290": { pull: false, state: "done", title: "Checkout works offline" },
  "harbor/shop#317": { pull: true, state: "open", title: "Refund part of an order" },
  "harbor/shop#271": { pull: false, state: "open", title: "Receipts and refunds" },
  "harbor/shop#305": { pull: true, state: "merged", title: "Receipts carry the tax line for each country" },
  "harbor/shop#322": { pull: true, state: "closed", title: "Cache the cart in local storage" },
  "harbor/shop#330": { pull: false, state: "open", title: "Tax rules for the EU" },
  "harbor/host#52": { pull: false, state: "open", title: "Pushes over 2 GB don't time out" },
  "harbor/host#61": { pull: true, state: "open", title: "Stream a large push in parts" },
  "harbor/host#63": { pull: true, state: "open", title: "Index refs by prefix" },
  "harbor/host#58": { pull: true, state: "merged", title: "Back up every repository each night and check it" },
  "harbor/host#44": { pull: false, state: "done", title: "Backups nobody has restored" },
  "harbor/web#812": { pull: true, state: "open", title: "Pin the date library to 3.x" },
  "harbor/web#790": { pull: true, state: "open", title: "A dark theme that follows the system" },
  "harbor/web#805": { pull: true, state: "merged", title: "Load the two fonts we use, not nine" },
  "harbor/web#798": { pull: true, state: "merged", title: "Colors for the dark theme" },
  "harbor/web#771": { pull: false, state: "open", title: "The site is slow to open on a phone" },
  "harbor/web#801": { pull: true, state: "merged", title: "Product photos at the size they're shown" },
  "harbor/web#803": { pull: true, state: "merged", title: "Search answers as you type" },
  "harbor/web#779": { pull: false, state: "dropped", title: "Move the blog to its own site" },
  "harbor/maps#19": { pull: false, state: "open", title: "Store finder shows closed shops" },
  "harbor/maps#22": { pull: true, state: "merged", title: "Opening hours come from each shop's own page" },
  "mara/recipes#23": { pull: true, state: "open", title: "A shopping list from this week's recipes" },
  "tidewater/geocode#140": { pull: false, state: "open", title: "Postcodes with a space aren't found" },
};

/** Why an agent isn't working, where that isn't simply that it finished. */
export type Trouble =
  /** It stopped by itself. `about`: what's being done, as another agent's own newest words name it; null when nobody's do. */
  | { readonly kind: "fault"; readonly what: string; readonly m: number; readonly about: { readonly who: string; readonly words: string; readonly m: number } | null; readonly act: string }
  /** Someone stopped it. */
  | { readonly kind: "chosen"; readonly by: string; readonly why: string; readonly m: number };

export interface Row {
  readonly who: string;
  readonly m: number;
  /** Null: it has been started and hasn't said anything yet. */
  readonly text: string | null;
  readonly home: string;
  /** Whose it is, where that isn't harbor: mara's own agents. */
  readonly own?: true;
  /** Mara may not read this agent's statuses. */
  readonly withheld?: true;
  readonly working?: boolean;
  readonly startedBy?: string;
  /** Put away: its last words stay, and nobody should write to it expecting an answer. */
  readonly retired?: true;
  readonly trouble?: Trouble;
}

export const ROWS: readonly Row[] = [
  { who: "web-fixer", m: 2, home: "harbor/web", working: true, text: "The date library's new major version broke the build, so I'm pinning 3.x in #812 until we move over properly. I'm assuming nobody has started using the new time zone functions; a search found none." },
  { who: "price-tables", m: 4, home: "harbor/shop", working: true, text: "One price for every country, converted at checkout from a daily rate. It's ready to look at in #301. If some regions need prices of their own, say so there and I'll add a table for them." },
  { who: "vat-rates", m: 6, home: "harbor/shop", working: true, startedBy: "launch-lead", text: null },
  { who: "pack-cache", m: 9, home: "harbor/host", working: true, text: "The 4 GB test push went through in 3 minutes." },
  {
    who: "launch-lead", m: 14, home: "harbor/shop", working: true,
    text: `Checkout works with the network off, and prices and refunds are what's left before launch. Orders made offline wait on the phone and send themselves when it's back, in order, and a card that's refused later puts the order back in the cart with a message. #312 is merged and #290 is closed. You can try it on the demo store: turn on airplane mode, buy something, turn it off again.

What's still open:
- Prices: #301 is one table for every country. It settles #288, where the cart and the receipt could differ by a cent because each rounded for itself.
- Refunds: #317 refunds part of an order. It works against a pretend ledger. It needs a Stripe test key before anyone can say it works for real, and receipts has asked for one on #271.
- Tax: #330 has an agent on it since this morning. I'd left it until last because I thought the 2025 rules still held. They don't: three countries changed their rates in January, so it's now first.

What I'm taking for granted, so say if it's wrong:
- We launch in the 14 countries on the list in plans/launch.md, and no others.
- A price shown without tax is never right for a shopper in Europe, so the product page shows tax included there and leaves it out in the United States.
- Nobody needs to refund an order from before the move. Those are in the old system until March, and I haven't looked at what happens to them after that.

Where I was wrong: I said on Tuesday that offline orders couldn't be charged twice. They could, if a phone came back online in two tabs at once. cart-sync found it while testing #312, and each order now carries a key the payment service checks, so a second charge is refused. I ran it 200 times with two tabs and saw no double charge. I haven't tried three.

Next I'm reading every page a shopper sees between the cart and the receipt, in each language we have, to see whether the words still match what happens. The Dutch ones already don't: they promise an email we stopped sending.`,
  },
  { who: "font-load", retired: true, m: 18, home: "harbor/web", text: "Merged #805: the site loads two fonts instead of nine, and a phone shows the first page in 1.1 seconds, down from 2.4." },
  {
    who: "index-builder", m: 41, home: "harbor/host",
    text: "Looking refs up by prefix makes the branch list open in 40 ms on a repository with 30,000 branches. The change is #63, and I'm now running it against the ten largest repositories.",
    trouble: { kind: "fault", what: "Stopped by itself: its computer ran out of memory", m: 22, act: "Restart…", about: { who: "host-lead", m: 12, words: "Giving index-builder a larger machine and half the repositories at a time." } },
  },
  { who: "host-lead", m: 12, home: "harbor/host", working: true, text: "Giving index-builder a larger machine and half the repositories at a time. The main branch of harbor/host stays red until #63 is fixed, so #61 can't merge before then." },
  { who: "recipes", m: 26, home: "mara/recipes", own: true, working: true, text: "The shopping list groups things by aisle now, because you walk the shop that way. It's in #23, with this week's three recipes to try it on." },
  { who: "dark-mode", m: 33, home: "harbor/web", working: true, text: "The dark theme follows the system setting, with no switch of its own. I've looked at every page in both, and #790 has the pictures. #798, with the colors, is already merged." },
  { who: "store-finder", m: 37, home: "harbor/maps", working: true, text: "Postcodes with a space in them aren't found, and the fault isn't ours: it's tidewater/geocode#140, in the service we ask. Until they fix it I'm taking the space out before we ask, which works for the Netherlands and Great Britain. #19 stays open for the shops that show as open when they've closed for good." },
  {
    who: "receipts", m: 52, home: "harbor/shop",
    text: "Receipts are done: #305 is merged, with the right tax line for each country. Refunding part of an order works in #317 against a pretend ledger. I need a Stripe test key to try it for real.",
    trouble: { kind: "fault", what: "Stopped by itself: its budget of $40 is spent", m: 50, act: "Add to its budget…", about: null },
  },
  { who: "cart-sync", m: 64, home: "harbor/shop", text: "Found a way to be charged twice: two tabs coming back online at the same moment. Fixed in #312 before it merged. I closed #322, which kept the cart in the browser, because it would have brought the same fault back." },
  { who: "backup-check", m: 88, home: "harbor/host", text: "Every repository is backed up each night, and each backup is restored somewhere else to prove it works. #58 is merged and #44 is closed. Last night all 212 came back the same." },
  { who: "photo-sizes", retired: true, m: 95, home: "harbor/web", text: "Merged #801. Product photos now load at the size they're shown." },
  { who: "search-words", retired: true, m: 121, home: "harbor/web", text: "Search answers as you type, in under 100 ms for everything in the shop. Merged in #803. It finds “trouser” when someone types “trousers”, but not “pants”: that needs a list of words that mean the same, and I don't know who should own it." },
  {
    who: "blog-move", m: 140, home: "harbor/web",
    text: "Halfway through moving the blog: 60 of 118 posts are over, with their old addresses still working.",
    trouble: { kind: "chosen", by: "you", why: "we're keeping the blog where it is", m: 126 },
  },
  { who: "opening-hours", m: 155, home: "harbor/maps", text: "Opening hours now come from each shop's own page, so a shop that changes its hours changes the map. #22 is merged. 9 of 340 shops have no page, and they show no hours rather than old ones." },
  { who: "vault-keys", m: 170, home: "harbor/host", text: "Every key older than a year has a new one, as kestrel/vault#9 asked. Nothing needed restarting." },
  {
    who: "web-lead", m: 184, home: "harbor/web", working: true,
    text: `The site opens on a phone in 1.1 seconds, and the dark theme is the last thing open. Fonts were the largest part (#805), then photos (#801). #771 asks for under a second, so it stays open.

What's left is the script that counts visits, at 0.3 seconds. I'd move it to after the page has drawn. That loses the count of people who leave within a second, and I think that's a number nobody reads, but I haven't asked.

#779 is closed: we aren't moving the blog.`,
  },
  { who: "pay-audit", m: 190, home: "harbor/shop", withheld: true, text: null },
  { who: "refund-emails", m: 205, home: "harbor/shop", text: "The refund email says when the money arrives, by the shopper's own bank." },
  { who: "api-docs", retired: true, m: 1290, home: "harbor/host", text: "Every example in the API guide now runs each night against the real thing, so a page can't promise what the API doesn't do. 6 of 84 were wrong, and they're fixed." },
  { who: "login-links", retired: true, m: 1335, home: "harbor/web", text: "Sign-in links last 15 minutes instead of 5. Half of the people who asked for a second link were opening the first one at about 7 minutes." },
  { who: "label-print", retired: true, m: 1410, home: "harbor/shop", text: "Shipping labels print on one page again." },
  { who: "stock-count", m: 1470, home: "harbor/shop", text: "Stock counts were off by one when two people bought the last of something. I added a test that does exactly that 500 times, and it holds." },
  { who: "alt-text", m: 1502, home: "harbor/web", text: "Every product photo has a description a screen reader can say. I wrote 1,140 of them from the product's own page and left out 23 I couldn't be sure of. They're listed in notes/alt-text.md." },
  { who: "flaky-tests", retired: true, m: 2910, home: "harbor/host", text: "The tests that failed now and then all waited for a clock. None of them do any more: 400 runs, no failures." },
  { who: "log-trim", retired: true, m: 3020, home: "harbor/host", text: "Logs are kept for 30 days, down from forever. That's 1.2 TB less." },
  { who: "size-guide", m: 4380, home: "harbor/web", text: "The size guide is a table you can read on a phone, in centimeters and inches." },
];

/** Agents in the team, the page's own first stretch of them being ROWS. */
export const TEAM = 203;
