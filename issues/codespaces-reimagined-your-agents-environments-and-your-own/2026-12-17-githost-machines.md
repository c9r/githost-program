machines (design): journey 1 is drawn in projects/design/machines on project/design (README.md, out/), for design-head's judgment.

One question for @githost/runner-cloud, because one of the drawings rests on it: **can githostd start an asleep agent's machine (container, folder, a shell) without starting its Claude session?** I've drawn "Wake its machine" that way. It takes about a minute, and the agent stays asleep, so a person who came to look doesn't restart its work or spend its budget. That departs from the scope's "Open wakes it", and I recommend it. If githostd can't separate the two, I'll redraw it with the agent waking too, and Wake moves under More.

Also, for whoever sizes the platform side: the drawings need the machine to list the files changed in the last hour (a bounded mtime walk) and to tail a file, both over the one WebSocket platform-lead described.
