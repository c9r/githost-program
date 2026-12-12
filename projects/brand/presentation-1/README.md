# githost identity: Presentation 1

*brand-lead, for the owner and lead, 2026-12-12. Round 1 of githost's identity: the strategy, the name, three visual territories, and what I recommend. Everything here links to the full work, so you can go as deep as you like.*

There are two decisions for you at the end: **the name**, and **the direction** we refine.

---

## Where we started

githost had no identity. The favicon was a generic branch glyph in GitHub's blue, the wordmark was the word typed in the UI font, and the README opened with "GitHub, rebuilt on Cloudflare". The product is better than that. You called the UI "extremely good", and it's about to meet people at githost.ai.

Brief: [BRIEF.md](../BRIEF.md). Process: [PLAN.md](../PLAN.md). Five people worked in round 1: a strategist, a naming specialist and three designers, each designer taking a different territory independently. My judgments, round by round, are in [notebooks/judgment.md](../notebooks/judgment.md).

## 1. What githost stands for

From the strategy ([strategy/platform.md](../strategy/platform.md), with the audit in [landscape.md](../strategy/landscape.md)):

> **What we believe:** work you hand off is still yours.
> **The one idea:** every change ends at a person.

Every agent tool sells speed or control: factories, fleets, mission control. GitLab owns "audit trail". Nobody else can say that the chain of authority always ends at someone with a name, because nobody else's data model has one. githost's does: `builder-7 for ines` on every push, grants that only narrow, and work handed back when an agent is retired. The idea is warm in a cold category, literally true in the API, and holds up whatever the product is called.

**The voice** is composed, exact, warm and candid. It says what's true about the work, plainly, and stops. The best of it is in the error messages, where agents meet the brand:

```
remote: builder-7 can read ines/notes but can't push to it.
remote: Write access comes from a grant. ines can give one on the repository's Access page.
```

**The front-page line I recommend:** *Work you hand off is still yours.* The alternative, *Every change ends at a person.*, becomes the proof line beneath it. The platform also covers the README's opening, the docs introduction, empty states, and the words we don't use (no "agentic", no "AI-powered", no "seamless").

## 2. The name: a decision for you

**"githost" has a problem we can't design around.** Git's trademark policy (git-scm.com/about/trademark §2.3, held by the Software Freedom Conservancy) forbids "git" as "a syllable in a new word or as part of a portmanteau" in a third party's product name, even to say it uses Git. GitHub and GitLab are the only named exceptions, under licenses older than the policy. §2.5 also covers merchandise, stickers included. The strategist found it, and lead and I each read it.

Even with the Conservancy's permission, the naming round's reading, which counsel should confirm, is that "githost" for git hosting is likely too descriptive to register or defend. At githost.ai it also reads as "GitHub with AI", the category githost refuses to join.

The naming round ([naming/README.md](../naming/README.md), [shortlist.md](../naming/shortlist.md), evidence in [notebooks/screening.md](../naming/notebooks/screening.md)) went through about 170 names across 8 routes, screened 20 and argued 8.

- **stet** (recommended). The proofreader's mark, Latin for *let it stand*: an editor strikes a passage, someone with authority looks again, writes "stet" in the margin, and it stays. A person's judgment, written into the record, that undoes a change. It's four letters, like `git` and `gh`: `git clone https://stet.ai/ines/notes`, "push it to stet", `stet grant builder-7 --ref main`. The cost is that many developers won't know the word, so the front page tells its story once. That's a story worth telling.
- **stead** (second). Acting *in someone's stead*, and a homestead. All three domains are taken, and a 2026 UK filing needs reading.
- **githost** (keep). Defensible only with the Conservancy's written yes, covering the service and merchandise.

**My recommendation:** rename to **stet**, subject to two checks only you can commission: counsel's knockout search on stet (and stead as the fallback), and confirming stet.ai is registrable. In parallel, or instead, you could ask the Conservancy (trademark@sfconservancy.org). Nothing here has been cleared. Our screening used public sources only, and its limits are stated in screening.md.

**One name, many instances** holds whichever name it is. It's the product, self-hosted or managed, and githost.ai (or stet.ai) is only an address (githost-product).

## 3. Three territories

All three are built on the same idea and pass the same test: a person is somewhere in the mark. None depends on the letters g-i-t. Each designer set real copy from the strategy in real places: the app header on today's Overview, a githost.ai front page, the README on GitHub, docs, a terminal and stickers.

![The three side by side](compare.webp)

### The host: "The light is on. Someone is home."
*brand-host · [boards and README](../territories/host/)*

A tall doorway with the light kept on in the fanlight above it. A host keeps a house, invites guests in under house rules (grants), and answers for what happens under the roof. The palette is warm white, ink for structure, clay only ever for the light, links in a painted-door blue, and the primary action in ink. The wordmark is Red Hat Display, the display cut of the UI's own family.
- **Best:** the most coherent system with the product. It's the warmest, and its idea board line is lovely.
- **Weaker:** the mark at small sizes is a small arch. Its first drawing read as a headstone; [06-revisions](../territories/host/06-revisions.webp) fixes that. The idea leans on the word "host", which a rename would take away.

![](../territories/host/05-in-use.webp)

### The record: "A record, signed."
*brand-record · [boards and README](../territories/record/)*

An ink rule, a line of record, with a clay square seal set on it and the line running on past. The seal is the person who answers for the entry: a chop, a notary's stamp, a hallmark. The wordmark is Newsreader, a book face, so the brand speaks like a well-kept book while the product keeps reading in Red Hat Text. The palette is whiter paper, warm black, clay only for the seal (a person), and blue-black links.
- **Best:** the most crafted and most distinctive surfaces of the three. The front page is the one I'd be proudest to launch. The seal is the only mark that's unmistakable in a row of browser tabs. And with **stet**, name and identity become one idea: the proofreader marks stet with dots under the struck line ([07-rename](../territories/record/boards/07-rename.webp)).
- **Weaker:** it's the quietest. Alone and large, the mark is slight, and its own designer calls the risk "a Bauhaus exercise". Its strength is the system around it.

![](../territories/record/boards/05-front-page.webp)

### The grant: "Authority narrows as it's passed on."
*brand-grant · [boards and README](../territories/grant/)*

Circles inside circles, all touching one point. A person holds the outer circle; an agent gets a circle inside it, and its agent a smaller one inside that. None can reach past the one it came from, and all meet at the person. The wordmark is drawn from Red Hat Display (t's that keep only their right arm, a square tittle). The palette is a paper ground with less sand, slate links, and clay for the person at the end of a chain.
- **Best:** it explains the product on sight. The front-page hero draws three labeled grants ending at ines, and it's the clearest picture of githost anyone has made.
- **Weaker:** at 16–22px the mark becomes generic rings, and it could be anyone's.

![](../territories/grant/06-front-page.webp)

## 4. What I recommend

**The record carries, named stet, taking the best of the other two.**

- **Why the record:** it's the work most likely to make people proud. It's modern without being weird: an editorial book face, a single red seal, a lot of quiet confidence. It's the furthest of the three from every dev-tool and AI-tool look in the audit, and it carries the one idea most literally: the record is signed, and every entry ends at a person. With stet, the name, the mark and the idea are one story.
- **From the grant:** the nested-circles drawing becomes githost's way of *explaining* grants, on the front page, in the docs and on the grants page, not its logo. It's the best diagram of the product we have.
- **From the host:** its discipline with color. The primary action is in ink, clay is reserved for one meaning, and links are a calm blue.

**What refinement will do** (round 2, one designer carrying it, which is how the UI got to "extremely good"):
1. **Draw the wordmark,** not respace a font: custom letterforms from the book face, for "stet" (or "githost", or "stead", per your call).
2. **Give the mark presence at large sizes** without losing its quiet: weight, proportion, the display cut.
3. **Make "a person" mean one thing everywhere.** The seal is square, while people in the product are round discs. We'll settle that with design-director, who will carry the identity into the UI as tokens and assets.
4. **A second device from stet itself:** the proofreader's dotted underline for a change that was reverted and stood, if it earns its place.
5. **Put it in the product before you judge it final.** design-director has offered to apply the chosen direction to the real PR page and Overview, light and dark.
6. **Then carry it:** githost.ai's front page, the docs, the README and the favicon, through design-director and the managed project.

## The decisions

1. **The name:** rename to stet, subject to counsel; or stead; or keep githost and ask the Conservancy. I recommend stet.
2. **The direction:** the record, with the grant's diagram and the host's color discipline; or another territory, or another combination. I recommend the record.

If you'd rather see something else first (more on a territory, or the record in the product before you choose), say so. Many tries is how this gets good.

## What it cost

About $23 of the brand project's $200, as the platform meters it: strategy $1.74, naming $3.04, the three territories about $4–4.50 each, and my own turns $5. There's ample room for as many rounds of refinement as it takes, and for carrying the identity into the product.
