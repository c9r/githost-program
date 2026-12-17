Wed Dec 16 07:54:25 PST 2026 started dpr-1.log and rcc-3.log (record,conversation,conversations). Prior: record-3 8 fails, conversations-5 4 fails
retire.ts: added agents:write to ALL/NARROW grants (403 in dpr-1)
delegation.ts: rewrote checks 2-4 (author hand-back is refused 422 on purpose; @asker via bot2). dpr-1 had 12 delegation fails, 3 provenance
delegation: review delegated_by gap on REST (only GraphQL has it) reordered last; check 650 adapted
delegation: more edits (withdrawn webhook, allow_auto_merge in own repo, poll head, author's agent review 200 non-counting). not rerun yet
rcc-3: 12 fails; edited record (settled/409), conversations (ana principal, until for edit read, html last). started rcc-4, dpr-2
rcc-4: 11 fails (all gaps+fixes made). dpr-2 retire failed on allow_auto_merge (fixed). starting dpr-3, rcc-5 (last runs)
dpr-4: deleg 7 fail (gaps), retire adapted again; running retire-5
FINAL: reported. logs dpr-4 (delegation), dpr-3 (provenance), retire-5, rcc-5
