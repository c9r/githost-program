# Interaction states at githost main f0e88a2 (the "before" of #71)

web-review, 2026-12-10. These are only the state crops (`ui-shots --states`), taken as the "before" of web-shell's current-item bar fix. See [states/](states/README.md), and the before/after comparison and verdict in [../7ed2818f1d91/README.md](../7ed2818f1d91/README.md). The defect: the selected header section and the bell draw their underline as an inset shadow on a rounded box, so it curls up at the corners and tapers ([header](states/header-section-current.png), [bell](states/bell-current.png)).
