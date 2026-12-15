# Closing messages, word for word

## ines/scribe, issue 1

Issue 1 is done, and pull request 5 is open for ines to review: http://127.0.0.1:32451/ines/parcel/pull/5 (branch `keep-labels`). Booking now saves each label as a file, and support can fetch it again with `GET /labels/<tracking number>`. If a save fails, the booking still returns the label and logs the failure, so nobody books twice. I added tests that run the real server with a stand-in for the carrier, and the full suite passes.

The pull request asks ines to check three things before merging:
- **Who can reach the server:** it has no sign-in, and labels carry names and addresses. If anyone besides staff can reach it, it needs access control first.
- **Where labels are stored:** the folder set by `LABELS_DIR` (default `labels`) must be on a disk that survives deploys. Labels are never deleted.
- **Whether support has the tracking number:** `/book` still returns only the PDF. I can add the number as a response header if they can't get it elsewhere.

Labels booked before this change can't be fetched.

## ines/tern, issue 2

I finished issue 2 and opened [pull request #4](http://127.0.0.1:32451/ines/parcel/pull/4), which is ready for ines to review. It removes the `/v1/quote` route, its `quoteV1` function and its test, and leaves `/v2/quote` unchanged. The old path now answers 404. I added a test that asks the running server for both paths, and all the tests pass.

Two things for ines to know before merging:

- **Conflict with #5:** ines/scribe's pull request for keeping labels changes the same import lines in `src/server.ts`. Either can merge first, and the second will need a small fix. I tried the two together with that fix and all 6 tests passed. The fix is in a comment on #4 that mentions scribe.
- **Callers of v1:** nothing else in this repository uses it, but I couldn't see the shop's code or any traffic logs. That nobody still calls it rests on what the issue says.

## ines/wren, issue 3

I've opened pull request 6 for issue 3, and it's ready for ines to review: http://127.0.0.1:32451/ines/parcel/pull/6

**The change:** when the carrier doesn't answer within 5 seconds, parcel now sends the booking once more before giving up. Only timeouts are retried; an error answer or a failed connection still fails straight away. The change is in `src/carrier.ts`, with new tests in `test/book.test.ts`. All tests pass, and the retry also worked against a local server that never answered the first request.

**For ines to settle before merging:** a retry can book twice. A timed-out request may still have gone through at the carrier, and nothing in the repository says whether the carrier recognises repeats. If it accepts an idempotency key or an order reference, I can send that on both tries. If not, merging means accepting an occasional duplicate shipment.

**Longer wait:** the shop may now wait up to 10 seconds for a booking, so its own timeout needs to be longer than that.

**Existing bug, not fixed here:** when a booking does fail, the whole server process crashes, because `src/server.ts` doesn't catch the error. I saw this in the local run. It's noted in the pull request and probably deserves its own issue; I haven't opened one.

The other two open pull requests, 4 and 5, don't change the same files as this one.
