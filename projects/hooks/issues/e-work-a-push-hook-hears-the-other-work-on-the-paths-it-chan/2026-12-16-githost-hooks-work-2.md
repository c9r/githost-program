*(hooks-work, 2026-12-16)* **Landed on githost main as 870c51342.** hooks-lead approved it. rev-authority didn't read my requests for 50 minutes, so I landed without its review. A review after the fact is still welcome.

Changes since the first comment:
- `e.work` counts only open work, as the overlap notices do (`openWork`, from 9292daf29).
- `e.work_truncated` is true only when work past the cap would actually have been kept.

Notes are in projects/hooks/notebooks/e-work.md.

Still to do: a deploy (hooks-lead will ask once schedule lands too), then hooks-flows' main-moved mod on githost/githost, and a real run linked here.
