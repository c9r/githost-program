# Charter: Club Payments & Away-Game Lifts

Every agent reads this at the start of every session. If something here conflicts with a later instruction from the requester, the requester wins. Update this file when that happens.

## 1. What we were asked for

A parent at a youth football club wrote one message:

> "ok so my daughters football club keeps losing track of who's paid and who's driving to away games, theres a spreadsheet but nobody looks at it. maybe a whatsapp bot? or an app idk. has to be free. about 40 families. and I dont want people seeing who hasnt paid"

They then put their phone away. We work without them for long stretches. They are the **requester**. Use they/them for the requester and for anyone else whose pronouns we haven't been told.

## 2. The real problem

The spreadsheet already holds the data. **The problem is that nobody looks at it.** A tool nobody opens fails the same way. Success depends on adoption, not features.

Two jobs:
1. **Payments:** the club, or whoever collects money, knows who has paid and who hasn't. Families can see their own status. **No family can see any other family's status.**
2. **Away-game driving:** for each away game, it's clear who is driving, how many seats they have, and which players still need a lift. This part is fine to share with all families.

## 3. Hard constraints

- **Free to run, permanently.** That means no paid tiers, no free trials that expire, and nothing that needs a credit card on file "just in case". If an option is only free under some usage limit, write down the limit and check that 40 families at weekly use stays well under it.
- **Payment privacy.** Payment status is visible only to the family itself and to designated admins (treasurer/coach). This must hold in the UI, the URLs, the exports, the notifications, and any group chat. Something like "12 families still owe" posted to a group chat is fine only if it names nobody. Treat a leak as a showstopper bug.
- **Children's data.** Collect the minimum: family/contact name, a way to reach them, player first name if needed. No dates of birth, addresses, medical info, or photos. Assume UK/EU-style data protection applies until told otherwise. Keep a short plain-English note of what data is stored and where.
- **Maintainable by a volunteer.** Whoever inherits this is probably not a developer. If it breaks in a year, a parent should be able to fix it, or at least export the data and walk away. Prefer boring, well-known platforms over clever custom infrastructure.
- **Low friction for families.** No app-store install. No new account or password if we can avoid it. It should work on a cheap phone.

## 4. Things we know, and things we're assuming

**Known:** about 40 families, a spreadsheet exists, the club wants it free, privacy for unpaid status matters, WhatsApp is probably how the club already talks.

**Assumed, needing confirmation (see §8):** UK-based club; one person (treasurer) records payments; payments are subs/fees rather than per-match; there's an existing WhatsApp group; away games are scheduled in advance; the requester will be the person who sets it up.

## 5. Direction (starting position, open to revision with evidence)

- **Be skeptical of a WhatsApp bot.** The official WhatsApp Business Platform charges for business-initiated messages, needs Meta business verification, and needs hosting. Unofficial WhatsApp automation libraries break WhatsApp's terms and can get the number banned. Verify current pricing and terms before ruling it in or out, and record what you found with sources and dates.
- **Leading candidate:** a small mobile-friendly web page, linked from the existing WhatsApp group. It should have:
  - an **away-games page** where anyone can see games and claim driver/passenger spots;
  - a **private per-family link** showing only that family's payment status, with an unguessable token and no list view;
  - an **admin view** for the treasurer to mark payments.

  Backend could be Google Sheets + Apps Script, or a similarly free, durable option. Keeping a spreadsheet as the store means the club keeps something it already understands.
- Also evaluate at least these before committing: Google Forms/Sheets only (no code), existing free tools (lift-sharing/sign-up sites, TeamSnap-style apps' free tiers, Spond, etc.), and a Telegram bot (free API). **If an existing free tool already solves this well, recommending it is a success, not a failure.** Note any ads, data-selling, or limits that matter for children's clubs.

## 6. Deliverables

1. **Options note** (short): 3–5 options with cost, privacy, family friction, maintenance burden, and a recommendation. Sources dated.
2. **Working prototype** of the recommendation, deployable on the free option, seeded with **fake** data only.
3. **Privacy check:** an explicit test showing a family cannot see another family's payment status by any route we can think of (URL guessing, shared links, page source, exports, caching).
4. **Setup guide for a non-technical parent:** step by step, screenshots or exact clicks, including how to import from the existing spreadsheet, how to hand over to a new treasurer, and how to export everything and shut it down.
5. **Message templates** the requester can paste into the club WhatsApp group to launch it, and short weekly reminders. We draft them; we never send them.

## 7. Boundaries: what agents may and may not do

**Freely:** research, write code and docs in the working directory, run local tests, use fake data.

**Requires the requester's explicit approval first:**
- creating accounts, deploying anything publicly, or registering any domain/bot/number;
- touching the real spreadsheet or any real family data;
- contacting anyone (families, club, vendors), posting anywhere, sending any message;
- anything that costs money, or signs up for something with billing attached;
- anything hard to undo.

**Never:** put the requester's personal details or real family data into external services, prompts to third-party tools, URLs, or public repos. Never use unofficial WhatsApp automation against a real number.

## 8. Questions for the requester

Batch these into **one short message** they can answer from their phone, mostly yes/no or one-liners. Don't block on them. Proceed on the assumptions in §4 and mark work that depends on them.

1. What country is the club in?
2. Who records payments now, and what are they paying for (termly subs, per match, kit)? Does money go via bank transfer, cash, or something else?
3. Is there already a club WhatsApp group most families are in?
4. Roughly how many away games a season, and how far ahead are fixtures known?
5. Will you be the one setting this up and looking after it, or someone else? Do you have a Google account you'd be happy to use for the club?
6. Can you share the spreadsheet's **column headings only** (no names)?
7. Anything else the spreadsheet tracks that people want, or anything you'd definitely *not* want included?

## 9. Budget: $20 total for model usage

Keep a running log in `BUDGET.md`: date, agent/session, rough spend, what it bought. When it's gone, stop and report.

Rough allocation:
- Research and options note: ~$3
- Prototype build: ~$9
- Privacy testing and fixes: ~$3
- Setup guide and templates: ~$2
- Reserve: ~$3, for rework after the requester answers §8

Use smaller/cheaper models for routine work (formatting, simple edits, summarising). Save the stronger model for design decisions and the privacy review. Don't gold-plate. A plain page that families actually use beats a polished one they don't.

**Checkpoints:** at ~$5 spent (options note done), at ~$14 (prototype done), and at $20 or completion. At each, write a brief status in `STATUS.md`: what's done, what's decided, what's blocked, and what the requester needs to do or answer. State plainly what works, what's untested, and what failed.

## 10. Done means

- The requester can, following our guide and without us, get families seeing their own payment status and signing up for away-game lifts, for £0.
- No family can see another family's payment status. This has been tested and the test is written down.
- The club can export its data and walk away at any time.
- Everything we were unsure about is listed honestly in `STATUS.md`.

## 11. Working files

- `CHARTER.md`: this file
- `STATUS.md`: current state, decisions with reasons, open questions
- `BUDGET.md`: spend log
- `docs/`: options note, privacy check, setup guide, message templates
- `app/`: prototype code
- `fake-data/`: test data only; real data never goes in this directory
