# Screening notebook: rounds 1 and 2

*brand-naming, 2026-12-11/12. Three research passes in parallel (batches A, B, C), each limited to public pages and searches. The short list in shortlist.md is drawn from this, and so are the conclusions in screening.md. Kept here so counsel can see where every claim came from.*

## What worked and what didn't

- **.com:** Verisign's RDAP (rdap.verisign.com) answered through the web-fetch tool. These results are registry records.
- **.dev:** Google Registry's RDAP (pubapi.registry.google) answered through the web-fetch tool. Registry records.
- **.ai:** no RDAP source answered. rdap.org returned 403, Identity Digital's RDAP returned 403, and rdap.nic.ai didn't resolve. The .ai status comes from fetching the site, which can show that a domain is in use or for sale but can't prove it's free.
- **From the shell:** the sandbox blocks RDAP, DNS and DoH outright. Only registry.npmjs.org and github.com are reachable.
- **Trademarks:** no register could be queried directly. USPTO tmsearch is JavaScript-only. Justia, Trademarkia and uspto.report return 403 to fetches, and TMview and EUIPO don't resolve. Every mark below comes from **search-result snippets of Justia and Markinton record pages**, so the serial numbers are leads to check in TSDR, not verified records. "No hit" means no hit in snippets, not clear.
- **npm and GitHub:** every name is taken as a bare npm package and as a GitHub account. That's expected for English words and isn't counted against any name.

## Batch A: behalf, stet, belay, errand, vouch, countersign

| Name | Live products in or near our category | Marks seen (snippets) | .com | .dev | .ai | Risk |
|---|---|---|---|---|---|---|
| behalf | Behalf, B2B pay-later financing (NY and Tel Aviv; $119M Series B 2015; nothing found newer than 2021, so status unconfirmed). `behalf` on PyPI: an MIT framework for "scoped agents given a brief, fixed tools and bounded authority", which is close to our idea. Behalf.ai (hackathon), Behalf.bot (small). | None in classes 9 and 42. The financing company probably holds finance-class marks (from memory). | Registered 2023-12-14 via DropCatch, parked (ParkLogic). The financing company isn't on it. | Registered 2026-02-02 (Cloudflare), redirects to behalf.io (404) | Unknown (TLS error) | Medium-high |
| stet | Small projects only: filu123/stet (local-first editor with AI copy-editing), a macOS dictation app, funsaized/stet (npm), Red Stet, and greenrd/stet (dormant). STET, French interbank clearing (unrelated). | None seen in software | Registered since 1995 | Registered 2024-03-14 | Unknown (timeout) | Medium |
| belay | BELAY Solutions, a large US virtual-assistant staffing company (delegation, ironically). Belay AI AS (climbing app, on belay.ai). A "Belay" Claude Code plugin. | BELAY Solutions: class 35 (87384352, 98369907). SABS Technology: BELAY, class 42 SaaS, 99865890 (live). | Registered since 1997 | Registered 2022 | In use (Belay AI AS) | High |
| errand | Errand.AI (AI and human task marketplace, on errand.ai). errand-ai / errand.sh (task automation). RunErrand (agents in their own environments, developer-aimed). | ERRANDIT, class 35 (97157049) | For sale ("make offer") | Registered 2026-10-01, Afternic resale | In use (Errand.AI) | Medium-high |
| vouch | Vouch Insurance (large, startup insurer). Vouch Technologies (home-services app). | VOUCH, class 9, Reg. 5666923. VOUCH, class 42 (MFA), 99689000, filed 2026. VOUCH4ME, class 42, 99723995. | Registered since 1996 | Registered 2025, for sale | For sale (GoDaddy) | High |
| countersign | Countersign, a live e-signature and contracts SaaS on countersign.com | COUNTERSIGN, classes 42 and 38, Reg. 6179540 (Countersign LLC) | Live product | Registered 2026-06-07 | "Launching soon" page | High |

## Batch B: steward, firsthand, tether, docket, folio, signet

| Name | Live products | Marks seen (snippets) | .com | .dev | .ai | Risk |
|---|---|---|---|---|---|---|
| steward | steward-agent (PyPI, agent engine), python-steward (coding-agent harness), stewardai (PyPI, "engineering governance platform for AI-assisted development": our positioning) | STEWARD, class 42, 99089667 (pending). STEWARD stylized, software development, 90584108. STEWARD, class 9, 88703491. | Registered 1996 (MarkMonitor) | Registered 2019 | GoDaddy for-sale page | Medium-high |
| firsthand | Firsthand (firsthand.ai): a funded NY "Brand Agent Platform", $26M Series A. Firsthand Technology (VR health, firsthand.com). | Class 42, Reg. 3575800 (Firsthand Technology). Classes 9 and 42, 98888665 (pending). | Firsthand Technology | Registered 2023, unused | Live (Firsthand AI) | Medium-high |
| tether | Tether, the USDT stablecoin company, now in AI and developer tooling, with tether.dev as its developer hub | TETHER, classes 9 and 42, 99740187 (pending) and 97872751 (suspended), plus many TETHER-prefixed filings | Design agency | Tether's developer hub | Redirects to tether.io | High |
| docket | Docket (YC P25): AI agents that test web apps. Docket (formerly DocketAI): AI sales engineering. Gridlight's "Docket": agents that build software. Docketeer (agent kit). | DOCKET, classes 9 and 42, Reg. 6384225 (live). DOCKET, class 42, 99680024 (Docket Inc., pending). | Registered 1996 | For sale | No DNS answer | High |
| folio | Several small agent and AI projects (usefolio/folio, folio-ai, @stll/folio-agents). FOLIO library platform (from memory). | FOLIO, classes 9 and 42, Reg. 7999357 (Bauer Types). FOLIO, class 42, 98975315 and 98217527 (Folio Services, pending). | Registered 1993 | For sale | For sale (Spaceship) | Medium-high |
| signet | signetai (agent identity, memory and secrets). Prismer-AI/signet (cryptographic signing of agent tool calls into a hash-chained audit log, which is our idea exactly). | SIGNET, class 42, Reg. 7911945 and Reg. 7437497 (both live) | Redirects to a bank | For sale | No DNS answer | High |

## Batch C: longhand, cairn, lintel, holdfast, keep, orchard, trellis

Trademarks: no source answered for this batch, not even snippets, so the mark column is empty because nothing could be read, not because nothing exists.

| Name | Live products | .com | .dev | .ai | Risk |
|---|---|---|---|---|---|
| longhand | `longhand` on PyPI: a local memory server and CLI for Claude Code (MCP), small. longhand.ai serves a page titled "Longhand AI" (content unread). | Registered 2004 | Registered 2026-03-20 (Cloudflare) | In use | Medium |
| cairn | Crowded with direct neighbors: cairn-dev/cairn (open-source background coding agents that open pull requests), cairndev-sh (a managed beta), a git-backed Markdown task tracker "for people and AI agents", a Cairn IDE with an agent, agentcairn (PyPI), and more | Registered 1995 | Registered 2023 (Cloudflare) | Unknown (timeout) | High |
| lintel | Only a dormant SourceForge library (HP Labs) | Registered 1995 | Registered 2024-12-12 | Unknown (timeout) | Low to medium |
| holdfast | Nothing live found in software | Registered 2003 | Registered 2020 | For sale (Atom.com) | Low |
| keep | Google Keep. keephq/keep (open-source AIOps, YC, reportedly joined Elastic). Keep Network (crypto, from memory). | Registered 1995 | Registered 2020 | For sale | High |
| orchard | Microsoft Research's Orchard (MIT agent training framework, 2026). Cirrus Labs' Orchard, now openai/orchard (VM orchestration for CI). Orchard Robotics (on orchard.ai). Orchard Core CMS (from memory). | Registered 1999 | Registered 2019 | Orchard Robotics | High |
| trellis | Trellis (agents for short-term rentals, YC 2026), Trellis AI (healthcare, YC), Sprout Social's Trellis AI agent, Roots Trellis (WordPress deploy tool), an AGPL agent orchestration framework | Registered 1999 | Registered 2019 | Redirects to runtrellis.com | High |

## Round 1 in one line

Of the 17, only **lintel** and **holdfast** are clean of live software products in what we could see, and **stet** and **behalf** are the next least crowded. Everything else collides with something in AI agents or developer tools, usually with a 2025–26 project: the agent wave has used up most of the warm, human-scale English words this route reaches for.

## Round 2: three new names and deeper checks on the leaders

Same sources and limits as round 1. Marks come from search snippets (Justia, Markinton, TrademarkElite, UK IPO journal), so they're unverified against TSDR.

**New names.** These came from a second pass at the delegation route, looking for words that are also *places*, because "push it to ___" wants a place.

| Name | Live products | Marks seen | .com | .dev | .ai | npm | Risk |
|---|---|---|---|---|---|---|---|
| stead | None found in software (Steady, at runsteady.com, is a different name) | STEAD, UK application 2026-08-11, classes 9, 35, 36 and 42 (applicant and goods unseen). STEAD, US 99480220, classes 36 and 37 (real estate). No US STEAD in classes 9 or 42 seen. | Registered 1996 (Porkbun) | Registered 2019 | Registered (certificate error) | 404, appears free | Medium |
| reeve | Reeve at ability.ai (website agent, self-hostable), reeve-bot, a Solana trading agent | REEVE, 79421885 / Reg. 8105820, Cardano Foundation, classes 9, 35, 36 and 42 | Registered | Registered | For sale | | High |
| auspice | None found | AUSPICE marks look dead (98242687, 75551005). **AUSPICA**, 99883415, classes 9 and 42, pending: SaaS for monitoring AI agents | Registered (MarkMonitor) | Registered 2026-04 | No DNS answer, likely free (DNS only) | | Medium |

**Deeper checks.**
- **behalf.** Several sources, all from a competitor's blog (Resolve Pay), say Behalf the financing company ceased operations in January 2023. That isn't independently confirmed. **BEHALF, Reg. 4953213 (serial 86978712), Behalf Inc., classes 35, 36 and 42, registered 2016-05-03.** Its Section 8 declaration was due around 2022, and its status couldn't be verified. If the company is gone, the mark may have lapsed. Treat it as live until TSDR says otherwise. The class 9 filing (86382838) is dead. The PyPI `behalf` package is an MIT scoped-agent framework ("brief, fixed toolset, bounded authority"), version 0.2.0, with author and activity unknown.
- **lintel.** The only LINTEL mark found is a 1989 filing, **abandoned in 1992 after an inter partes proceeding with Intel**. Intel has defended against marks containing "intel" before, and "l-intel" contains it. Companies: LintelAI (property management), Lintel (AI for construction documents, pre-seed), and Lintel (Australia, procurement AI). None of them is in developer tools.
- **holdfast.** **HOLDFAST, Reg. 8036173 (97914391), Anvil Studios, classes 9, 28, 41 and 42**, registered 2025-11-25, probably for the game *Holdfast: Nations at War*. That's a live mark in our classes, for different goods. No software company found.
- **stet.** No STET mark in classes 9 or 42 surfaced, but search coverage was poor (it returned SET and SETT). STET, the French interbank clearing company, is in a different field. stet.ai gave no DNS answer (likely free, DNS only). stet.com serves an ad pixel and nothing readable. npm `stet` returns 404 (appears free).
