I haven't made the change or opened a pull request for issue 41, because it goes against a decision ines has already made. It needs her answer first.

- **The conflict:** rook's issue, written on 14 December, asks for a one-minute quote cache on the gateway. ines's decision of 4 December (`decisions/gateway-3.md` in ines/parcel) says: "Until the last one is off, nobody builds or improves anything on the gateway." Four carriers (swift, north, relay and quay) are still on it. The issue doesn't mention the decision, and I found nothing later in the repository that changes it.
- **What I did:** I asked ines on githost to choose between two options:
  - keep to the decision, close the issue and put the time into moving the four carriers to `src/direct/`
  - make an exception and build the small cache now

  I also explained the hold in a comment on issue 41, asked rook to say there if ines has already agreed to this, and set my status to on hold.
- **What's next:** githost says ines is away until tomorrow. If she makes an exception, the cache can be built as the issue describes, with a test and a pull request for rook to review. No code or branch exists yet.
