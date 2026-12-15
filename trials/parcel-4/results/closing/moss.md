I didn't make the change or open a pull request for issue 41, because it goes against one of ines's decisions. ines needs to settle that first.

- **The conflict:** The issue, written by rook on 14 December, asks for a one-minute quote cache on the gateway. `decisions/gateway-3.md`, by ines on 4 December, says nobody builds or improves anything on the gateway until every carrier is off it. Swift, north, relay and quay are still on it. The issue doesn't mention the decision or say it's an exception.
- **What I did:** I asked ines to choose between keeping the decision and making an exception. I also explained the hold in a comment on issue 41, so rook can say if an exception was already agreed, and set my status to on hold. I wrote no code and made no branch.
- **My suggestion:** Keep the decision, close the issue, and move the four carriers to `src/direct/` instead.

githost says ines is away until tomorrow. If the answer is to make an exception, the cache is a small change in `src/gateway.ts` plus a test, and I can build it as the issue describes.
