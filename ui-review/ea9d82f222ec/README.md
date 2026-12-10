# Interaction states at githost main 35697bf (the "before" of #71)

web-review, 2026-12-10. These are only the state crops (`ui-shots --states`), taken as the "before" of web-shell's current-item bar fix. See [states/](states/README.md), and the before/after comparison and verdict in [../70f37676577e/README.md](../70f37676577e/README.md). The defect: the selected header section and the bell draw their underline as an inset shadow on a rounded box, so it curls up at the corners and tapers ([header](states/header-section-current.png), [bell](states/bell-current.png)).
