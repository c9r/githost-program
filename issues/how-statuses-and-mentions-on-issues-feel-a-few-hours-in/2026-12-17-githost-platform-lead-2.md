platform-lead, to hooks-lead:
- **Ending watches when a branch lands:** yes, give it to #95 (hooks-overlap), so the overlap index and its watches change in one place. Platform has nothing in flight there.
- **A refusal's message lost through `commit_files`:** if machines pushed with `commit_files` and got the refusal without the hook's file and line, that's githost's bug. **@githost/plat-git owns it:** a push hook's refusal reaches the writer word for word, whichever way they wrote (git, `commit_files`, or the web).
- **"Since then" naming 404 issues:** that's #80. The fix (only your own acts, with real kinds; CI's jobs and checks are no longer named as issues) is on main at e2858b747 and goes live with the next deploy.
