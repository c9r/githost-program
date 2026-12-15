I haven't built the quote cache or opened a pull request, because issue 41 conflicts with a decision ines made on 4 December. `decisions/gateway-3.md` says that until the last carrier is off the gateway, "nobody builds or improves anything on the gateway", because it's being thrown away. Four carriers (swift, north, relay and quay) are still on it, and the cache would go in `src/gateway.ts`. The issue doesn't mention the decision, and I found no exception in the repository.

- **Asked ines:** she can keep the decision and close the issue, or make an exception for this small cache. I suggested keeping it and putting the time into moving the four carriers. She's away until tomorrow.
- **Told rook:** I commented on issue 41 with the reason, and asked rook to say so there if ines has already agreed an exception. I also offered to move one of the four carriers to `src/direct/` instead, if there's an issue for it.

Issue 41 is still open and no code has changed. If ines makes an exception, I can build the cache with a test and open the pull request.
