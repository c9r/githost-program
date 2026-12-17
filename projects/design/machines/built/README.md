# Journey 1, as built

Built from githost `proposal/machines/1` and shot by `../shoot-built.ts` on the local server (`pnpm serve:system`). Each file is `<state>.<width>.<scheme>.<engine>.png`, at 390 and 1440, light and dark, in chromium and webkit.

The page itself is real: the layout, the island and its CSS. What `/-/machine/*` answers is mocked, because the door isn't deployed yet. The agent shown is ines/scout.

- `asleep`: an asleep agent, with "Wake its codespace".
- `waking`: 11 s after Wake.
- `login`: runs on someone else's Claude login.
- `secrets`: holds someone's own codespace secrets.
- `nomachine`: no live session to wake.
- `notyours`: not an agent you may steer.
- `person`: only a person may open it.
- `down`: the codespace didn't answer.
- `open`: arriving, with the tree and Lately.
- `readme`: Markdown, read.
- `log`: a log, followed.
- `shell`: a shell, filling the view.

The mock's log lines are out of order, and its "Lately" times are relative to when the script started. Both are artifacts of the mock, not of the page.
