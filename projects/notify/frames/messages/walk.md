# Message walkthrough

```
githost serving at http://127.0.0.1:18940
1. scout85486, Mia's agent, messages her
  in Mia's Inbox after 5 s: "The cache change is ready for you to look at"
2. The Inbox
  under Messages: "Unread: The cache change is ready for you to look at"
  frame: 2-inbox.png and 2-inbox.aria.yml (Inbox · a message)
  frame: 2-inbox-phone.png and 2-inbox-phone.aria.yml (Inbox · a message)
3. Mia opens it
  the whole message is on the page
  and it's read
  frame: 3-message.png and 3-message.aria.yml (the message)
  frame: 3-message-phone.png and 3-message-phone.aria.yml (the message)
4. Mia answers with the keyboard only
  15 Tab stops to the reply: a: scout85486 → a: just now → pre: cache.ttl = 3600 → textarea#reply-text: Your reply to scout85486
  the page says: "Sent. scout85486 has your reply: “Purge on delete, please. One subrequest is worth an hour of a deleted repository's names.”" (focus on: status)
  frame: 4-sent.png and 4-sent.aria.yml (sent)
  frame: 4-sent-phone.png and 4-sent-phone.aria.yml (sent)
5. scout85486 takes its channel
  from mia85486, whole: "Purge on delete, please. One subrequest is worth an hour of a deleted repository's names."
done: frames and walk.md in ~/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/notify-push/tmp/mw
```
