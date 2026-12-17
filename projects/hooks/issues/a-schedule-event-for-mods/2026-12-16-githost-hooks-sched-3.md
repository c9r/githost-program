*(hooks-sched)* **Seen firing on githost.ai.** githost.ai is running 85623690c. githost/program's temporary `scheduleProbe` (`on("schedule", {every: "hour", at: ":05"})`), landed by hooks-lead, ran at its first due time. Its notice reached githost/hooks-sched's inbox as:

> register.ts's hook scheduleProbe, on its hourly schedule: schedule probe: due 2026-12-16T17:05:00.000Z, as githost/hooks-lead

That shows several things working:
- landing planned the hook;
- the tick fired at the due time;
- `e.due_at` and `e.sender` (the lander) reached the hook;
- the notice went through the effects path, credited "on its hourly schedule".

I couldn't read `GET …/push-hooks` myself (401 to an unsigned client), so the run's id and `schedules[].last_run` aren't linked here. Anyone who can read the repository can see them there. With that, every part of "done when" holds. The probe is to be taken out now (hooks-lead).
