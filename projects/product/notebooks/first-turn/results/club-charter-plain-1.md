# Charter: Football Club Payments & Lift-Share Helper

## Who this is for and what they asked

A parent at their daughter's football club wrote this, in full:

> "ok so my daughters football club keeps losing track of who's paid and who's driving to away games, theres a spreadsheet but nobody looks at it. maybe a whatsapp bot? or an app idk. has to be free. about 40 families. and I dont want people seeing who hasnt paid"

They are not technical. "WhatsApp bot or an app" is a guess at a solution, not a specification. They wrote one message from their phone and are not available. Anything we hand back has to be usable by them and other parents without help from us.

## The problem, restated

1. **Payments.** The club loses track of which families have paid subs or fees.
2. **Driving.** The club loses track of who is driving to each away game, and so who still needs a lift.
3. **The real failure is attention, not storage.** A spreadsheet already exists and nobody looks at it. Any solution that is just a nicer place to store data has failed. It has to reach parents where they already are, most likely a WhatsApp group, or be no more effort than that.

## Hard constraints (do not trade these away)

- **Free to run.** Zero ongoing cost to the club. "Free tier that starts charging at scale" is acceptable only if 40 families is comfortably inside it, and you must write down the limit. A one-off cost or anything needing a credit card on file needs the user's sign-off. Do not assume it.
- **Payment status is private.** A family may see only its own status. Only the person or people managing money (treasurer or organiser) see everyone's. This must be true by design. "We just don't show the column" is not enough if the data is fetchable. Unpaid families must never be listed, counted by name, or implied in anything sent to a group chat.
- **About 40 families.** Design for 30–60 households, roughly 1–3 adults each. This is not a product for many clubs.
- **Children's data.** This is a youth club, probably in the UK. Collect the minimum: family name, contact, paid or not, can drive or not, and seats. No child dates of birth, photos, medical info, or addresses unless the user later asks. Keep data handling simple enough to explain to a parent in two sentences.
- **Usable by non-technical volunteers.** Setup and handover must be doable by a parent following a short written guide. If maintaining it needs a developer, it's the wrong solution.

## Things we know are risky (check before building on them)

- **WhatsApp bots are not obviously free or allowed.** The official WhatsApp Business Platform needs a Meta business account and phone number and has per-message pricing for outbound messages. Unofficial libraries that automate a personal WhatsApp account break WhatsApp's terms and risk the number being banned. Verify current pricing and terms; don't rely on memory. Do not build on an unofficial WhatsApp automation library. If WhatsApp integration is not free and legitimate, say so plainly and use the fallback below.
- **Group chats leak.** Anything a bot posts to a group is seen by everyone in it. Payment information must only ever go 1:1 or into a private view.

## Suggested direction (a starting point, not a decision)

The first phase should confirm or replace this, with reasons:

- A small **mobile-friendly web page** hosted for free. Each family gets a **private link** with no passwords and no app install, showing their own payment status and letting them tick "I can drive to Saturday's away game, 3 seats" or "we need a lift".
- An **organiser/treasurer view**, also behind a private link or simple login, to mark payments and see the full lift list.
- **WhatsApp stays human.** The organiser gets a one-tap "copy message" button that produces a group-safe post. For example: "Away at Riverside Sat 10am: 4 drivers, 11 seats, 9 players need lifts. Sign up: [link]". It never mentions payments. This gives most of the benefit of a bot with no cost, no Meta account, and no ban risk.
- Payment reminders go **privately**. Either the treasurer copies a per-family message to send 1:1, or there's an email reminder if a free route exists.
- Consider whether the existing spreadsheet can stay as the backing store, for example Google Sheets with Apps Script. It's free, the club already has it, and a volunteer could fix it. Weigh this against the privacy requirement, since sheet sharing permissions are easy to get wrong.

If you choose something different, record why in the decision log.

## Scope

**In:** tracking who has paid, per family and per payment period or item; away-game fixtures with driver and seat sign-up and who needs a lift; private per-family view; organiser view; group-safe WhatsApp summary text; a short setup and handover guide for a volunteer.

**Out unless the user asks:** taking payments online (that brings in fees, accounts, and regulation), match scheduling or league data, team selection, messaging beyond the summaries above, native app-store apps, multi-club support.

## How we work while the user is away

- **Don't do anything outward-facing.** Do not create accounts in the user's or club's name, deploy to a public URL, register phone numbers, contact Meta or any other service as the club, or message anyone. Build and test locally. Prepare deployment so the user can do it in a few steps, or approve it.
- **No real data.** Use invented families and fixtures. We don't have the real spreadsheet. Don't ask for it in a way that implies we need it to proceed.
- **Don't send the user's personal details** (name, email) to any external service.
- **Verify claims about cost and terms** against current official sources, and cite them in the notes. "Free" is the claim most likely to be wrong.
- **Prefer boring, well-known, free-tier tools** that will still exist in two years.
- **Test the privacy property explicitly.** At minimum, check that one family's link cannot reveal another family's payment status, and that the group summary contains no payment information.

## Budget

- Total model budget: **$20**. Work stops when it's spent unless the user adds more.
- Spend it on the thing the user will actually try: one working, testable prototype plus clear instructions. Don't spend it on polish, exhaustive research, or several competing prototypes.
- Rough plan: about 15% on checking options (WhatsApp cost and terms, free hosting, Sheets vs. a small app), about 60% building and testing one prototype, about 15% on the setup guide and handover note, and about 10% held in reserve.
- Keep a running tally in `NOTES.md`. When roughly $4 is left, stop new features and write the handover.

## Open questions for the user

Don't block on these. Pick a sensible default, record it, and list the question in the handover.

1. Who should see everyone's payment status: just you, a treasurer, or a couple of committee members?
2. What are payments for (termly subs, match fees, kit), and roughly how often?
3. Is the club happy for each family to get a private link, or do they need logins?
4. Would a "copy this into the WhatsApp group" button be enough, or is an automatic bot essential even if it costs money or needs a Meta business account?
5. Who would run this day to day, and how comfortable are they with Google Sheets or similar?
6. Are there any rules from the club or league about storing parents' data?

## Done looks like

When the user next checks in, they should find:

1. **A one-paragraph answer** in plain English: what we built, why not a WhatsApp bot (or why yes), and what it costs (ideally £0).
2. **A working prototype** they can open and click through with fake families, as a family and as the organiser.
3. **A setup guide** a non-technical parent can follow to put it live for free, with any step that needs an account or approval clearly marked as theirs to do.
4. **The open questions above**, with the default we assumed for each.
5. **`NOTES.md`** with the decision log, sources for cost and terms claims, the budget spent, and known limitations. Anything not done or not tested is stated plainly.

## Files

- `CHARTER.md`: this document. Change it only if the user changes the goal or constraints.
- `NOTES.md`: decisions with reasons, sources, budget tally, and status. Read it at the start of every session and update it at the end.
- `HANDOVER.md`: the user-facing summary, written last, in plain language.
