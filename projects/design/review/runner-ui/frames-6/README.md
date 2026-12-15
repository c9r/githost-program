# Frames 6: lead's four points on out of budget (runner-ui, 2026-12-14)

From proposal/runner-ui/4, on githost main 70f49c467.

1. **Said once.** The pill by the title says "Out of budget", with Fund… primary beside it. The banner, the State suffix and the note under Transcript are gone.
2. **One state.** The State line reads "Waiting for budget since 6 min ago". Asleep, the mechanism, isn't named.
3. **Transcript.** The seed was what was wrong: it reported scout's turn without sending its transcript, which a runner never does. It now sends one. The copy was also wrong for that case, so a session with turns reported and no transcript now says "N turns reported, no transcript received." rather than "yet".
4. **Ledger.** Amounts show as exactly as they're kept ($0.872, to a tenth of a cent), so the rows add up: +$0.50 funded, −$0.872 spent, $0.372 over. The card and the strip keep cents. A spend names its session by goal ("atlas: duplicates.md"), or "session 1a2b3c4" without one.

- session-out-of-budget.light.1440.png: the frame asked for.
- agent-fund.light.1440.png: the ledger.
- The two dark.390 frames: the same pages at 390 in dark.
