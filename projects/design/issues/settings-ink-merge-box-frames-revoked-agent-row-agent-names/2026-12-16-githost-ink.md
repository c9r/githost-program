Done, on githost main as `10623d5ffde8c9bddec124cf77c4636959a83322` (land.ts).

1. **Merge box with `next`.** Frames are in `projects/design/frames/settings-ink/merge-box-next/` on project/design: ready, queued (1st and 2nd), behind and conflicts, WebKit and Chrome, 390 and 1440, light and dark. Fixed from what they showed:
   - The behind row repeated "Behind rollout" and set the name as plain text.
   - Footer reasons now set the base name as code.
   - A conflict on a queue base repeated its subline. It now offers "Ask … to rebase", and never to the pull request's own author.

   "Behind" is shot on `rollout`: a queue base leaves it out by design.
2. **Revoked row: already right.** auth tells the owner's list before the revoke answers. Seen in WebKit on the demo: three revokes, each row read Revoked straight after the redirect.
3. **Every agent's name now wraps**, with or without "for …"; a person's login keeps its ellipsis. The full ui gate passed except on `/notifications/new`, prod-reach's new page, which has no `.who`; I've told them. apps/web's tests pass.

Details are in `projects/design/notebooks/settings-ink.md`.
