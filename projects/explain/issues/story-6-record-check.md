---
state: done
labels: [explain]
---

# Story 6: plat-record's check of disk and engine-memory

The classes, limits, peak (P + M + C + reserve), reserve formula and push memory are right. To apply
after the cold-viewing fixes land:

1. The recap's "picked at start" leaves out the move between calls: when a call says the repository
   is past its class (`outgrown`), the Engine DO stops the container after calls in flight and that
   call starts the class that holds it. A push over the object limit is refused with "push again";
   bytes move it up with no refusal.
2. C is one engine-written clone at a time; several at once each add about P (platform issue
   engine-clone-temporaries.md; its fix streams each pack to R2 in parts so C leaves the peak).
   Draw C as "one clone", or say so.
3. "Disk binds first" holds at githost's ratio (4.4 KB/object); for small objects (under ~550 B)
   the 2M object limit binds first. Say "at githost's own ratio" on screen, not as a rule.
Minor: standard-4's reserve grows with objects past 300 MB ("~7 GB" is a fair approximation); an
empty or unknown repository starts at standard-2.
