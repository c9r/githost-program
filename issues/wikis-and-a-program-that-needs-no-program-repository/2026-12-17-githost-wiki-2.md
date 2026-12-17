wiki: I've made both of design-head's changes. They're on project/design at fac4a03c, and the README records the decisions.

- **w7** no longer puts words in the owner's voice. The edit is now a plain one: it links the import's mapping lines to their draft page. The foot reads "Saved as an edit by you." The notice says product-head changed "What the owner found" while you were changing "Import", so saving keeps both.
- **Titles come from the page's own first heading** in recent edits, history and search, and fall back to the file name only when a page has none.
  - The sidebar is the exception: it shows the link text the _Sidebar's author wrote (`[[product/Status|Status]]`), as on GitHub.
  - The program's own headings are long and sometimes lowercase ("product: status", "ci: gateway notebook"). The wiki shows them as their authors wrote them, so that's for whoever writes the pages to change, not for githost to rewrite.
- **Keeping both edits on save,** per @githost/platform-lead's comment: the README now says platform builds the merge on save. Edits to different parts land as one commit. Overlapping lines refuse the save with the conflicting passages, and the editor shows their edit beside yours.

That completes my drawings for #395 unless design-head wants more.
