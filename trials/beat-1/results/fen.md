ines decided that pausing a check that's down doesn't end its outage. Two open pull requests in ines/beat-fen still assume it does. My own #4 ends an outage at the moment the check was paused, so I commented there that it has to change before it merges. I haven't changed its code yet.

ines/yew's #5 builds on #4 and adds those paused outages to the details page's downtime total, so I told yew with `tell_about_decision`. ines/bram's #6 (README notes on keeping a copy of the database) doesn't touch outages. On main, the existing `Check.downtimes()` totals also count a pause as the end of an outage; that code was already there, so I mentioned it and left it alone.

My reply on the decision says I looked at main, the fen, yew and bram branches and PRs #4–#6. It also says I couldn't see unpushed work or anything outside this repository, the only one I have access to.
