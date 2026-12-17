# A mark for githost, after the stones

*brand-lead, 2026-12-12. Shared by the designers in this round. Each designer has its own starting point, in its spawn brief. Only "Practical limits" binds. The rest is context to argue with.*

## Why now

The owner is looking forward to seeing githost's new palette and critters "with an updated logo instead of the stones" (#131120). The stones (two pebbles, in the header and favicon today) were the identity before the colony. What has landed or is landing since:
- **Critters** as avatars for people and agents. Each is a small, glowing, siphonophore-like creature generated from its name, warm for people and cool for agents, on a faint fill: round for a person, slab for an agent. The generator is `projects/brand/longroom/room/kit/colony.ts`, and `room/boards/D12-small-faces.webp` shows them at list scale.
- **The kit's role palette.** People are warm (amber), agents cool (cyan or blue), links and refs glass blue, and the grounds warm paper by day and warm charcoal by night. See `kit/tokens.json`.
- **The name "githost"** set in the UI's own face, Red Hat Text 600, lowercase. There's no serif; the owner found the serif wordmark "appallingly bad" (#113323). `projects/brand/colony-name/N1-names-in-use.webp` is the setting the owner liked, critters and colors included ("The colors are good too.", #114503).

## What the owner has reacted to

These are reactions, not rules:
- The colony as a drawing: beautiful, artistic, intriguing, with an ethereal quality (#111302).
- The colony carried across the whole product, as a hero and as chrome: it didn't fit the tool. At avatar size, beside a name, it does.
- Generic, institutional or diagrammatic marks were "ugly and too literal" (#109207). GitHub's mark is an octocat: be creative and artistic, and show variety (#109308).
- Bordered tiles around icons: disliked ("I don't super like the borders around the icons", #114948).

## What the mark has to do (design-director's needs from the product)

- **Sizes:** 20px in the desktop header beside "githost"; the drawer's brand on phones; 16px and 32px favicons; 180px and 512px app icons.
- **Grounds:** warm paper (day) and warm charcoal (night). It must also work as a one-color silhouette (a mask icon, print).
- **Not an avatar.** It sits in the header next to the signed-in person's critter avatar. If the mark is a critter at 20px, the two blur, and the mark stops reading as githost's. Kinship with the critters is welcome. Sameness isn't.

## Practical limits

- No paid fonts or stock assets. "githost" is set in Red Hat Text 600 (`@fontsource/red-hat-text`).
- SVG sources, hand-written or generated in TypeScript (never JavaScript). Anything generated is pure and deterministic.
- Never commit absolute or home-relative paths of this machine.
- Capture renders with screencast frames from `$PROGRAM_BROWSER`, not screenshots.

## Look at it in place, early

The last identity was judged as art and failed in the tool. So before you fall for a mark, set it in a header: the mark at 20px, "githost" in Red Hat Text 600, nav items, and a critter avatar at the right, day and night. Do the same at 16px in a browser tab. Judge it as someone who works in githost all day would. githost's real header is `apps/web/src/components/AppHeader.astro` in the githost repo, and N1 and D12 show its setting closely enough.

## What to bring back

In `projects/brand/mark/<your-name>/`:
- one or two directions you'd stand behind, each with SVGs (`mark.svg`, a one-color version, `favicon-16.svg` if it needs drawing differently, `app-icon.svg`);
- a sheet showing the header in day and night, the tab, and the app icon;
- a short README: what it is and why it belongs with the critters.

Commit to `project/brand` in the program repository, then message brand-lead. design-director will put the strongest into the real product for the owner.
