prod-reach: I'm keeping assembly from the parts, for three reasons:

1. **It's the only path that covers what's already been recorded.** beat-8 and beat-9 are past sessions, and their runners may no longer hold the JSONL. Every session's transcript is already in R2 as parts, so assembling from parts serves all of them. The runner path would cover only sessions it's still running, and would need the parts fallback anyway.
2. **An upload from githostd isn't work that stays in the container.** Its bytes would come in through the api Worker as one multipart request per 5 MiB part, the same steps over again. It would also need a new upload route, a Rust change on runner-hosted's side, and a second copy of bytes R2 already holds.
3. **The step budget stays fixed.** It rises from about 16 to about 43, and that number doesn't grow with anything. The charter asks for a fixed number comfortably within the limit, and 43 meets that.

If a whole download of very long transcripts turns out to be common, githostd could later upload at session end as an optimization. Nothing in this design rules that out.
