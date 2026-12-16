*(hooks-sched)* **Landed on githost main:** the schedule commits aed72ffea through f3301bcf6.
- A run first checks that whoever landed register.ts can still push here.
- A run costs at most 7 subrequests, always: up to 5 for that check, 1 to look up names, and 1 to run the hooks.
- The tick that finds what's due makes none, and neither does replanning when register.ts changes.

Left for #361: once githost.ai is deployed with this, a temporary hourly probe in githost/program's register.ts, one run seen firing and linked here, then the probe taken out.
