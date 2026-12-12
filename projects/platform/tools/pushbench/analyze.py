#!/usr/bin/env python3
"""Join pushbench records with serve.log timing lines; print p50/p90/p99 per hop for a case prefix.
  analyze.py RUNS.jsonl SERVE.log CASE [CASE...]
"""
import json, re, sys
from collections import defaultdict

runs_path, log_path, *cases = sys.argv[1:]
runs = [json.loads(l) for l in open(runs_path)]
front = defaultdict(list)
gw = {}
puts = {}
for line in open(log_path, errors="replace"):
    if line.startswith("fronttiming "):
        f = json.loads(line[len("fronttiming "):])
        front[f["id"]].append(f)
    elif "] timing {" in line:
        g = json.loads(line[line.index("timing {") + 7:])
        if g["kind"] == "internal-put":
            puts[g["key"]] = g
        elif g.get("id"):
            gw[(g["id"], g["kind"])] = g


def pct(xs, p):
    xs = sorted(xs)
    if not xs:
        return float("nan")
    k = (len(xs) - 1) * p / 100
    lo, hi = int(k), min(int(k) + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


for case in cases:
    rs = [r for r in runs if r.get("case") == case]
    cols = defaultdict(list)
    for r in rs:
        i = r["id"]
        cols["client: git push wall"].append(r["wall"])
        cols["client: git CPU (user+sys)"].append(r["cpu"])
        cols["load1"].append(r["load"][0])
        fs = front.get(i, [])
        g401 = [f for f in fs if f["method"] == "GET" and f["status"] == 401]
        g200 = [f for f in fs if f["method"] == "GET" and f["status"] == 200]
        post = [f for f in fs if f["method"] == "POST"]
        server = sum(f["end"] for f in fs)
        cols["server: all requests (front end-to-end)"].append(server)
        cols["client: wall - server"].append(r["wall"] - server)
        if g401:
            cols["GET 401 challenge: front"].append(g401[0]["end"])
        if g200:
            cols["GET info/refs: front"].append(g200[0]["end"])
        ig = gw.get((i, "info-refs"))
        if ig:
            cols["GET info/refs: gateway total"].append(ig["total"])
            cols["GET   auth"].append(ig["hops"].get("auth", 0))
            cols["GET   advertise (Repo DO)"].append(ig["hops"].get("advertise", 0))
        if post:
            cols["POST receive-pack: front"].append(post[0]["end"])
        pg = gw.get((i, "receive-pack"))
        if pg:
            h, e = pg["hops"], pg.get("engine") or {}
            cols["POST receive-pack: gateway total"].append(pg["total"])
            for k in ["auth", "packList", "engineReceive", "repoUpdate", "engine_commit"]:
                cols[f"POST   {k}"].append(h.get(k, 0))
            for k in ["parse", "ensure", "index", "check", "upload"]:
                cols[f"POST     engine.{k}"].append(e.get(k, 0))
            cols["POST     engine: HTTP hop (gw engineReceive - engine handler)"].append(h.get("engineReceive", 0) - e.get("handler", 0))
            p = puts.get(pg.get("key"))
            if p:
                cols["POST     R2 put inside /internal/packs"].append(p["r2Put"])
            if post:
                cols["POST   front - gateway (local front + wrangler hop)"].append(post[0]["end"] - pg["total"])
            if "receiveSent" in pg and e.get("arrived"):
                cols["POST     engine receive: request leg (gw send -> engine handler entry)"].append(e["arrived"] - pg["receiveSent"])
                cols["POST     engine receive: response leg (handler end -> gw has JSON)"].append(pg["receiveDone"] - e["arrived"] - e.get("handler", 0))
            cb = pg.get("commitBody")
            if cb and "commitSent" in pg:
                c = json.loads(cb)
                if c.get("arrived"):
                    cols["POST     engine commit: request leg"].append(c["arrived"] - pg["commitSent"])
                    cols["POST     engine commit: engine work"].append(c["ms"])
                    cols["POST     engine commit: response leg"].append(pg["commitDone"] - c["arrived"] - c["ms"])
            cols["packs (live, before push)"].append(pg.get("packs", 0))
    ok = sum(r["ok"] for r in rs)
    print(f"\n### {case}: {len(rs)} pushes, {ok} ok\n")
    print("| measure (ms) | n | p50 | p90 | p99 |\n|---|---|---|---|---|")
    for k, v in cols.items():
        print(f"| {k} | {len(v)} | {pct(v,50):.1f} | {pct(v,90):.1f} | {pct(v,99):.1f} |")
