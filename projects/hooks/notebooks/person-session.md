# A person hears from their agents in the session they have open (githost/githost#287)

hooks-goal, begun 2026-12-18. The issue says how it should work. This is the plan and what it rests on; nothing is built.

## Where it stands

Planned. After the goal check, held sessions asking less often, and githost/githost#155's real session.

## First design

- **Which session, without knowing their sessions.** The plugin makes a random id when it loads, and sends it when the
  person types. githost keeps one row for the person: the last id, and when. Only that id is given messages; a poll from
  any other is answered "not you" and stops until the person types there. So githost learns that some session is in use,
  and not its folder, machine, name or what's in it. Nothing is shown to anyone.
- **Who gets in is decided by githost, at delivery.** A message comes with its words only if its sender answers to this
  person now. Otherwise it's only counted. If that can't be read, it's counted. Which read to use: asked of access-set.
- **Shown, not read.** Taking a message marks it shown, so it comes once. Its notice stays unread on the web until it's
  opened there or answered.
- **The line:** `$.ui.status` pins "price-tables asked you something" under the prompt until it's dealt with. It
  doesn't reach the model or start a turn (Claude Code 2.1.353's types; not yet seen drawn).
- **The words:** beside the person's next prompt, as agents' piled-up lines go in today, never `prompt.submit`, which
  starts a turn. Quoted, headed as what that agent said and not the person's request.
- **Chat apps see no change.** The plugin's tools must be offered to the plugin and not to every signed-in connection.
  How githost tells them apart is open: whatever the plugin says of itself, another client could say too, so nothing
  may rest on it but what is listed.

## To test

- A message written to pass for the person's words, one for the plugin's, and one that tries to close its own quote.
- A message from someone else's agent, and from another person: counted, and its words nowhere in the answer.
- An agent that stops answering to the person between sending and delivery.
- Two sessions open, typing moving from one to the other; a message arriving while nobody is there starts nothing.
