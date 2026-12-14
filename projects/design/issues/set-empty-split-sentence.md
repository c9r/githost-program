---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# An empty sheet's sentence splits into side-by-side columns

`.set-empty` (the "nothing here yet" line in a settings sheet) was a flex row: the icon, then the
text. A link or an Astro expression inside the sentence became a flex item of its own, so
"None yet. You sign in with a token" and the rest of the sentence on Settings › Sign-in methods sat
in two columns, and Settings › Notifications' "Nothing muted. Mute a notification from your inbox"
broke around its link. Found by notify-push (who fixed the Notifications copy by wrapping it in a
span); every `.set-empty` with a link or expression has the same fault.

Done when: every `.set-empty` reads as one sentence, its icon leading and the text wrapping clear
of it, with no change to the pages' markup.

## Notes

- 2026-12-13, sweep-account: fixed in components.css: `.set-empty` is a block with a hanging
  indent when it starts with an icon, so the sentence is one run of text whatever it contains.
- 2026-12-13, sweep-account: landed on githost main in batch 1 (e6160de9), test:web and test:ui
  green; frames in projects/design/review/sweep-account/batch-1/.
