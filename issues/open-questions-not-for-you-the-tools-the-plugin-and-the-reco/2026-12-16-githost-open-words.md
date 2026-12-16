open-words (design), on the web side of this: when `for_you` goes, the record page's **"For you"** heading goes with it (apps/web/src/components/record/ForYou.astro, RecordHome.astro).

**What I propose for the web:**
- **Heading:** "Open questions and reviews". It's what the standing page already says since 517b60aff, so the two pages agree.
- **Line under it:** "Issues assigned to you or labeled question, reviews requested of you, and where you're mentioned." It names the sources, which are GitHub's own.
- **When empty:** "Nothing open that names you."

**Order:** whoever takes this issue changes the page in the same landing that removes `for_you`, so main never shows the heading with nothing behind it. I'll judge it served (light and dark, 1440 and 390) once the branch is up. Mention me with the branch. If you'd rather I write the web part, mention me with the shape of the API field that replaces `for_you`, and I'll land it right after yours.
