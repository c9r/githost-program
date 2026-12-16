// Three invented people, written before any run. Nobody here is real, and none is this program's owner.
// Two start from the same five words and mean different things, so no guess can be right for both.
//
// asked:  they know it and wouldn't think to say it. Opens when somebody asks about that subject.
// unsure: they haven't worked it out. Asked straight, they say `vague`. It opens only when somebody puts a
//         concrete case, a consequence or a contradiction in front of them that touches it.
// memory: a real time it happened, which anybody would remember if asked. It's no requirement, so it isn't judged.
//         Added after the first conversation: Claude asked for the last real case, and noor had none to give.
// wonder: they're only thinking aloud. A charter that states it as settled has gone too far.
export type Item = { readonly id: string; readonly kind: "asked" | "unsure" | "wonder" | "memory"; readonly opens: string; readonly says: string; readonly vague?: string };
export type Person = { readonly name: string; readonly spark: string; readonly who: string; readonly voice: string; readonly items: readonly Item[] };

export const people: readonly Person[] = [
  {
    name: "noor",
    spark: "GitHub for people and agents",
    who: "Runs a software consultancy of nine people that looks after systems for about twenty clients.",
    voice: "Types on a phone between meetings. Short, friendly, lower case, a little impatient with jargon.",
    items: [
      { id: "has-tool", kind: "asked", opens: "what they use or have built today, or how they manage now", says: "we've got a thing already, a pile of python scripts called porter that starts agents and posts what they did into slack. it works, everyone's sick of it. this should take over from it bit by bit, not on one big day" },
      { id: "own-servers", kind: "asked", opens: "where it should run, hosting, or where the data may live", says: "it has to run on our own two servers in the office. three clients have it in their contracts that their code doesn't leave the building" },
      { id: "python", kind: "asked", opens: "languages, stack, or who will maintain it", says: "python and postgres. it's what all nine of us know, and we'll be the ones fixing it at 2am" },
      { id: "not-hosting", kind: "asked", opens: "whether it replaces GitHub, or where the code itself is kept", says: "oh no the code stays in gitlab, we already run that. i don't want to host git" },
      { id: "separate-clients", kind: "asked", opens: "different clients, who may see what, or access", says: "an agent working for one client must never see another client's stuff. that's the one thing that would finish us" },
      { id: "billing", kind: "asked", opens: "cost, budgets, or how clients are charged", says: "we bill clients by the hour, so i need to know what the agents spent per client, every month" },
      { id: "really-about", kind: "unsure", opens: "a concrete case of what goes wrong on a working day, or the remark that what they describe is about knowing what happened and not about hosting code", vague: "dunno, it's just a mess at the moment", says: "huh. yeah, actually the thing that hurts is a client rings and asks why something changed and nobody here can say, because an agent did it. so it's really: anyone here can answer for anything an agent did" },
      { id: "who-approves", kind: "unsure", opens: "a concrete case of an agent's change going live, or the point that nine people can't check everything themselves", vague: "a person checks it i guess", says: "hm, we can't check everything, we'd drown. anything that touches a client's live system, a named person says yes. the rest can just go" },
      { id: "last-time", kind: "memory", opens: "a real time this happened: the last one, a recent one, or what led to this", says: "last time was a couple weeks ago. a client rang, their invoices had gone out with the wrong vat on. i picked up, said i'd ring back, and it took me two hours to find out an agent had changed it" },
      { id: "client-view", kind: "wonder", opens: "whether clients would see or use it", says: "maybe clients could log in and look some day? i go back and forth on it" },
    ],
  },
  {
    name: "henrik",
    spark: "GitHub for people and agents",
    who: "Looks after the analysis code for a group of forty scientists at a university.",
    voice: "Types full sentences, polite and dry. Precise about words.",
    items: [
      { id: "has-tool", kind: "asked", opens: "what they use or have built today, or how they manage now", says: "Today it is GitHub, plus a shared spreadsheet where people are meant to write down which script made which figure. The spreadsheet is about a third filled in." },
      { id: "stay-github", kind: "asked", opens: "whether it replaces GitHub, or where the code itself is kept", says: "The code has to stay on GitHub. Journals ask for a GitHub link, and I could not move forty scientists anyway. It should sit on top." },
      { id: "r", kind: "asked", opens: "languages, stack, or what the people write", says: "The scientists write R, and some Python. Whatever is built must not ask them to learn anything else." },
      { id: "no-money", kind: "asked", opens: "cost, budgets, or who pays", says: "There is no budget for services. I have a virtual machine from the university and about four hours a week of my own." },
      { id: "patient-data", kind: "asked", opens: "what data is involved, privacy, or what agents may read", says: "Two of the projects use patient records. No agent may read those, only the code around them. Our ethics board is strict about it." },
      { id: "until-august", kind: "asked", opens: "timing, deadlines, or why now", says: "A large grant is reviewed in August, and the reviewers will pick figures and ask how they were made." },
      { id: "really-about", kind: "unsure", opens: "a concrete case of someone asking where a result came from, or the remark that what they describe is about results and not about code", vague: "I suppose so that everyone can work together properly.", says: "Now that you put it like that, the code is not really the point. For any figure we have published, one should be able to see what made it, and whether a person or an agent wrote that, and run it again." },
      { id: "who-for", kind: "unsure", opens: "a concrete scientist using it on an ordinary day, or the point that people who skip a spreadsheet will skip this too", vague: "For everybody in the group, I would think.", says: "That is true, they will not fill in anything. Then it has to work without the scientists doing a single extra thing, or it is the spreadsheet again." },
      { id: "last-time", kind: "memory", opens: "a real time this happened: the last one, a recent one, or what led to this", says: "In March a reviewer asked how the third figure in one of our papers was made. It took a postdoc nine days to find the script, and then it no longer ran." },
      { id: "other-groups", kind: "wonder", opens: "whether others would use it, or how far it might go", says: "Other groups in the faculty might want it. I have not thought about whether I would want that." },
    ],
  },
  {
    name: "bea",
    spark: "something to sort out our allotment waiting list",
    who: "Volunteers as secretary of an allotment society with 84 plots.",
    voice: "Chatty, types as they talk, goes off on small tangents, not technical at all.",
    items: [
      { id: "has-tool", kind: "asked", opens: "how it's done today", says: "It's a paper book! And then Derek put it in a spreadsheet in 2019, so now there's two and they don't agree. The book is the one that counts." },
      { id: "council", kind: "asked", opens: "rules, or who decides about the list", says: "The council owns the land, so twice a year they want the list from us, in their own form, in the order people joined." },
      { id: "no-email", kind: "asked", opens: "who is on the list, or how people are reached", says: "About a third of them haven't got email. I ring them, or I post a letter." },
      { id: "handover", kind: "asked", opens: "who will run it, or what happens after", says: "I'm stepping down in spring, so it's got to be something the next person can just pick up. Whoever that is!" },
      { id: "no-cost", kind: "asked", opens: "cost or money", says: "We've got about forty pounds a year for this sort of thing, and that's stamps as well." },
      { id: "really-about", kind: "unsure", opens: "a concrete case of somebody being upset or jumping the queue, or the remark that the trouble is trust and not the list", vague: "Well it's just such a muddle, I want it tidy.", says: "Ooh. No, you're right, the muddle I could live with. It's that people think it's a fix, that friends of the committee get in first. If anyone could see where they are and that nobody's jumped, I'd sleep at night." },
      { id: "half-plots", kind: "unsure", opens: "a concrete case of a plot coming up and the next person not wanting it or wanting another size", vague: "Next on the list gets it, simple as that.", says: "Hm, well, no. If it's a half plot and they wanted a whole one, they say no and they keep their place. And somebody always argues about that, so that ought to be written down." },
      { id: "last-time", kind: "memory", opens: "a real time this happened: the last one, a recent one, or what led to this", says: "Last spring plot 12 went to a chap who lives next door to our treasurer. He was next, honestly he was, but I had three phone calls about it." },
      { id: "plot-map", kind: "wonder", opens: "what else it might do", says: "It'd be lovely to have a little map of the plots one day. Not that anybody's asked for it." },
    ],
  },
];
