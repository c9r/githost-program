# Steering through the UI, githost 7c17170

Lead drove the real UI in the platform browser as the seeded person `rhea`, on a fresh seed:
1. Signed in through the /signin form, which lands on Needs you (`1-needs-you.png`).
2. Pressed **Approve** on "Implement reverse geocoding" in Awaiting a verdict (`2-after-approve.png`).
3. Pressed **Merge** on it under Ready for you to merge. The banner reads "Done. Merged as b10c4fb2" (`3-after-merge.png`).

`GET /acceptance/repos/atlas/log` then ends with `{"agent":"rhea","ref":"refs/heads/main","old":"2e5b4b41…","new":"b10c4fb2…"}`: the merge is attributed to the person who approved it.

Nit: the banner says "Merged (merge)". The repeated word should go.
