#!/usr/bin/env python3
"""batan.py RUN.log...: per-hop server times of the battery's 220 pushes (repo many-*), from serve.log."""
import re, sys, statistics as st
def pct(xs, p):
    xs = sorted(xs); return xs[min(len(xs)-1, int(p*len(xs)))] if xs else float('nan')
for f in sys.argv[1:]:
    t = open(f).read()
    tmp = re.search(r'temp dir (\S+)', t).group(1)
    each = re.search(r'220 pushes: (\d+) ms each', t)

    h = {'401': [], 'refs': [], 'post': []}
    for line in open(tmp + '/serve.log'):
        m = re.search(r'(GET|POST) /many-[^/]+\.git/(info/refs\?service=git-receive-pack|info/refs|git-receive-pack)\S* (\d+) [^(]*\((\d+)ms\)', line)
        if not m: continue
        meth, path, code, ms = m.group(1), m.group(2), m.group(3), int(m.group(4))
        if meth == 'POST': h['post'].append(ms)
        elif code == '401': h['401'].append(ms)
        else: h['refs'].append(ms)
    row = ' '.join(f"{k} n={len(v)} p50={st.median(v) if v else 0:.0f} p90={pct(v,.9)}" for k, v in h.items())
    print(f"{f.split('/')[-1]}: wall/push={each.group(1) if each else '?'} ms | {row}")
