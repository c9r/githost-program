# The queue migration on copies of stored data. usage: check.py offline <state> <0003.sql> | after <before-state> <after-state>
import sqlite3,sys,glob,os,shutil,tempfile,collections
def dbs(root): return sorted(p for p in glob.glob(root+'/**/*.sqlite',recursive=True))
def has(c): return c.execute("select count(*) from sqlite_master where type='table' and name='actor_queue'").fetchone()[0]
def rows(c):
    cols=[r[1] for r in c.execute("pragma table_info(actor_queue)")]
    c.row_factory=sqlite3.Row
    return cols,[dict(r) for r in c.execute("select * from actor_queue")]
def group(rs):
    g=collections.defaultdict(list)
    for r in rs: g[(r['type'],r['payload'])].append(r)
    return g
mode=sys.argv[1]; print('sqlite',sqlite3.sqlite_version)
if mode=='offline':
    sql=open(sys.argv[3]).read(); n=q=tot=multi=bad=0; types=collections.Counter()
    for p in dbs(sys.argv[2]):
        d=tempfile.mkdtemp(); f=d+'/x.sqlite'
        for s in('','-wal','-shm'):
            if os.path.exists(p+s): shutil.copy(p+s,f+s)
        c=sqlite3.connect(f)
        if not has(c): c.close(); shutil.rmtree(d); continue
        n+=1; _,b=rows(c); B=group(b)
        c.executescript(sql); _,a=rows(c); A=group(a)
        if b: q+=1
        tot+=len(b); multi+=sum(len(v)>1 for v in B.values())
        for k in B: types[k[0]]+=1
        ok=set(A)==set(B) and all(len(v)==1 for v in A.values())
        for k,v in B.items():
            r=A[k][0]; s=[x['scheduled'] for x in v]
            ok&=r['scheduled']==min(s) and r['latest']==(max(s) if max(s)>min(s) else None) and r['attempts']==max(x['attempts'] for x in v) and r['messageId']==min(x['messageId'] for x in v) and r['priority']==min(max(min(x['priority'] for x in v),0),2)
        ok&=c.execute('pragma integrity_check').fetchone()[0]=='ok'
        if not ok: bad+=1; print('BAD',p)
        c.close(); shutil.rmtree(d)
    print(f'{n} objects with a queue, {q} with messages waiting, {tot} rows, {multi} keys with several rows, {bad} wrong'); print(dict(types))
else:
    before={os.path.relpath(p,sys.argv[2]):p for p in dbs(sys.argv[2])}; mig=kept=ran=0; gone=collections.Counter(); over=[]
    import time; now=time.time()*1000
    for p in dbs(sys.argv[3]):
        c=sqlite3.connect(p)
        if not has(c): continue
        cols,a=rows(c)
        if 'latest' not in cols: continue
        o=before.get(os.path.relpath(p,sys.argv[3]))
        if o is None: continue
        c0=sqlite3.connect(o)
        if not has(c0): continue
        mig+=1; _,b=rows(c0); A=group(a)
        for k,v in group(b).items():
            s=min(x['scheduled'] for x in v)
            if k in A: kept+=1
            else:
                ran+=1; gone[k[0]]+=1
                if s>now+60000: over.append((k,round((s-now)/60000)))
        for r in a:
            if r['scheduled']<now-60000: over.append(('overdue',r['type'],r['attempts'],r['heldUntil']))
    print(f'{mig} objects migrated by running; of their old messages {kept} still wait, {ran} gone (run)'); print('gone by type',dict(gone)); print('gone before their time, or overdue:',over)
