# Domain notebook: what the registries say

*brand-naming, 2026-12-12. Every availability result in shortlist-2.md comes from here.*

## Method

- **.ai:** the registry's own RDAP server, `rdap.identitydigital.services/rdap/domain/<name>.ai` (Identity Digital runs .ai). It refuses plain fetches (403), but answers through the program's browser endpoint (`$PROGRAM_BROWSER`, headless Chrome). A full record means registered, and an RDAP 404 "Object not found" means no registration exists. Control: a nonsense domain returns 404, and stet.ai returns its 2018 record, which matches the whois brand-lead read.
- **.com:** Verisign's RDAP (`rdap.verisign.com`). **.dev:** Google Registry's RDAP (`pubapi.registry.google`). Both go through the same browser.
- **Price and premium status:** Dynadot's public search page (`dynadot.com/domain/search?domain=…`), read in the same browser. It shows "is available" with a price, or "Taken", or an aftermarket listing ("View Listing"). A registry premium shows up as a higher price, and none of the names below had one. **$85.60/yr is Dynadot's standard .ai price** on 2026-12-12. .ai registrations usually carry a two-year minimum, which the owner should confirm at checkout.
- **What didn't work:** from the shell, RDAP and DNS are blocked by the sandbox. who.is returned empty pages after a few lookups, whois.com put up a captcha (I didn't try to get past it), Porkbun blocked the browser as a bot, and GoDaddy and Atom listing pages returned 403. The first whois batches (run by research agents) only confirmed registrations, and their availability calls are superseded by the registry results here.
- Nothing was bought, registered, or offered on.

Script: `rdap.mjs` and `price.mjs`, kept in my scratch folder and summarized here. Each fetches the registry RDAP URL in a browser page and reads the JSON, and price.mjs reads the line after the domain on Dynadot's results.

## githost

| Address | Registry result | Price |
|---|---|---|
| **githost.ai** | **No registration (RDAP 404)** | **Available at Dynadot, $85.60/yr, not premium** |
| githost.com | Registered 2020-02-26, NameBright (brand-strategist found it listed for sale via GoDaddy) | Aftermarket, price unknown |
| githost.dev | Registered 2022-10-14, Key-Systems | — |

## .ai results, 2026-12-12

**Available (RDAP 404):** longroom, kitehouse, openloft, tryhouse, roundroom, commonyard, kindyard, dayhouse, highroom, longporch, brighthall, plainhall, freeyard, widehall, roomhouse, lighthall, openroof, lampyard, glassyard, sunporch, fairyard, benchroom, yardlight, porchlit, wideway, trysail, roomth, dooropen, ajarhouse, fairroom, sunyard, openeaves, wideroom, leeroom, plainroom, clearroom, greenlot, kinyard.

**Registered** (creation year in brackets). Real words: stet (2018), stoa (2019), ajar (2019), overt (2020), daybook (2020), lea (2018), acre (2017), kite (2017), anew (2017), afresh (2018), pencil (2017), ample (2019), headway (2017), yonder (2018), common (2017), prairie (2025), upland (2021), welkin (2023), raum (2022), tillit (2020), aperto (2025), ouvert (2025), transom (2023), oriel (2025), casement (2026), stoop (2023), offing (2025), exedra (2025), portico (2022), lanthorn (2020), loggia (2024), skywell (2024), daylit (2025), fanlight (2026, three weeks ago). Compounds: openroom (2026), dooryard (2026), openhost (2024, on client hold), longtable (2026), worktable (2023), openplan (2022), freerein (2026), fieldhouse (2021), tryroom (2025), openshed (2026), roomwork (2026), openwork (2022), workyard (2026), opendoor (2019), doorway (2018), openkeep (2026), brightroom (2024), lightroom (2023), openlot (2026), glasswing (2023), clearwing (2025), freerange (2023), searoom (2026), fairwind (2023), openrange (2025), openfold (2021), homefield (2024), dayroom (2024), openshop (2022), lamplit (2026), opensky (2018), bigsky (2022), longhall (2026), openhall (2026), commonhall (2026), commonhouse (2026), meetinghouse (2026), readingroom (2025), fieldroom (2026), goodfaith (2024), lightyard (2026), roomful (2025), longhouse (2026), greathall (2023), openhouse (2017), glasshouse (2020), treehouse (2017), daylong (2026), studyhall (2021), openday (2023), goodday (2023), coffeehouse (2025), kiteline (2026), longview (2021), wideview (2025), fieldlight (2025), codeyard (2025), wellhouse (2026), skyroom (2026), sunhouse (2019), workloft (2026), commonlight (2024), openwell (2025), airroom (2026), kitchentable (2024).

From the earlier whois batches, all registered: leeway, glade, clearing, meadow, tinker, mulligan, veranda, engawa, freehand, openbook, commonground, elbowroom, headroom, daylight, skylight, fairway, sunroom, yard, openyard, fairground, roomy, latitude, atelier, lanai, stead, lintel, holdfast, longhand, openfield, wideopen, lightwell, sandlot, commonplace, porchlight, afield, playfield, pergola, workroom, plainsight, opentable.

**What this says:** every pleasant English word, and most pleasant two-word compounds, is already registered in .ai. **Many were registered in 2026, some within the last month,** by speculators working the same dictionary. A free, plain compound .ai like githost.ai is rare, and it won't stay free: any name we like should be registered the day it's chosen.

## Aftermarket .ai, for the record

- **porchlight.ai:** listed by Ivy Lake at **$89,995** or make an offer.
- **openbook.ai, commonground.ai:** aftermarket listings (Atom, shown on Dynadot as "View Listing"), price on request.
- **mulligan.ai, pergola.ai:** make an offer (Spaceship), no price shown.
- **headroom.ai, skylight.ai, veranda.ai, fairground.ai, wideopen.ai, atelier.ai, playfield.ai, sandlot.ai, afield.ai:** GoDaddy/Afternic for-sale pages, prices unreadable (403).
- **roomy.ai, holdfast.ai:** Atom listings, prices unreadable.

Buying a premium name is spending, which is a reserved call. I list these so the owner knows the route exists, not as a recommendation.

## .com and .dev for the shortlist

| Name | .ai | .com | .dev | npm |
|---|---|---|---|---|
| longroom | available, $85.60 | registered 2008 (Squarespace), not read | **available** | 404 (appears free) |
| kitehouse | available, $85.60 | registered 2014 (Spaceship), parked or for sale | registered 2025 (Porkbun) | 404 |
| openloft | available, $85.60 | registered 2004 (GoDaddy) | **available** | taken |
| tryhouse | available, $85.60 | registered 2002, for sale via Grails (premium broker) | registered 2026-10 (Cloudflare) | 404 |
| roundroom | available, $85.60 | registered 2005, Round Room LLC (a live retail holding company) | **available** | 404 |
| dayhouse | available | registered 2004 | available | — |
| kindyard, commonyard | available, $85.60 | registered | kindyard.dev available | — |
