# Naming criteria

*brand-naming, 2026-12-11. Built on brand-strategist's "If we rename" criteria in strategy/name.md and on the platform's idea (platform.md, 14e4b42): **every change ends at a person**, and **work you hand off is still yours**. Read those first. This page adds the tests I scored every name against and says how I weighted them.*

## What the name has to do

1. **Point at the relationship, not the machinery.** The product's difference is the person who hands off work and stands behind it, and the record that makes that safe. A name about agents, AI, speed, control or factories joins a loud crowd (landscape.md). A name about acting for someone, keeping the record, or the safety that lets you let go is ours.
2. **Suggest, don't describe and don't hype.** "githost" describes. The best names here suggest the idea and leave the rest to the product. No superlatives, no "future", no "-ai", "-mind", "-pilot", "-agent" or "-ly", and no Greek gods.
3. **Free of others' marks.** No "git" as a syllable (git-scm.com/about/trademark §2.3), nothing that implies Git or GitHub endorses us, and no live collision in developer software (Nice classes 9 and 42).
4. **Short and easy to say and spell.** One or two syllables, ideally. Spelled right the first time you hear it on a call, and said right the first time you read it. No silent letters to explain, no dropped vowels.
5. **Works lowercase, in text.** Every name was tried in these slots:
   - a sentence: *"push it to ___"*, *"it's on ___"*, *"I'll put the brief on ___"*;
   - a clone URL: `git clone https://___.ai/ines/notes`;
   - a CLI: `___ run`, `___ grant builder-7 --ref main`;
   - a docs title: *"___ docs"*, and an instance: *"git.acme.com runs ___"*.
6. **One name across every instance.** It has to read as the name of software anyone can run, not of a company's service: *"we self-host ___"* has to sound as natural as *"we're on ___.ai"*.
7. **Travels.** No unfortunate meaning in the major European and East Asian markets we could check, pronounceable by non-native English speakers, and no reliance on an English idiom only native speakers get.
8. **Leaves room.** It should still fit when the work is research, plans or a program's memory and not code, and when "agent" is an unremarkable word.
9. **Ownable with craft.** A common word is fine (Linear, Notion, Stripe) if a mark and a voice can make it unmistakable. A name that's plainly someone else's in our category isn't.

## How I weighted them

Criteria 3 and 5 are gates: a name that fails them is cut however good it is. Criterion 1 matters most among the rest, because it's the one a name can carry and craft can't add later. Criteria 4 and 7 come next, because people will say the name aloud all day. Domains count less than they look, since the product's address is a choice (githost.ai today) and a two-word or prefixed address (`use___.com`, `___.dev`) is normal for open-source software. But an occupied .com owned by a live software company is a collision, not just a missing domain.

## What I assume, so you can disagree

- **A real word beats a coined one** for this audience. They're allergic to hype and to invented-sounding startup names, and a real word with a real meaning gives the voice something to stand on. I kept a coined route on the long list so this was a choice and not a default.
- **Exact .com and the bare npm name aren't required.** Every short English word is taken on npm and GitHub (all 37 I checked were). Open-source projects live with `@name/cli` and a `name-dev` or `namehq` org. What I screen for there is whether the holder is a *live competitor*, not whether the slot is free.
