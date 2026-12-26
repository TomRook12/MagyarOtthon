import sys, json, numpy as np, collections
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from errors import *
L = lexicon()
rows = []
for e in L[:32]:
    wp = [w["variants"][0] for w in e["words"]]
    voice = "anna"
    ls = 1.0
    ct = line_tokens(e, wp)
    corr = (*synth(voice, ct, ls, 0.0, 0.0), ct)
    for c in candidates(wp):
        wp2 = apply(wp, c)
        et = line_tokens(e, wp2)
        err = (*synth(voice, et, ls, 0.0, 0.0), et)
        m = measure(corr, err, c)
        rows.append(dict(scene=e["scene"], id=e["id"], **c, **m))
json.dump(rows, open(WORK+"/calib.json","w"), ensure_ascii=False)
ch = [r for r in rows if r["kind"]=="change"]
de = [r for r in rows if r["kind"]=="deletion"]
print("candidates", len(rows), "changes", len(ch), "deletions", len(de))
print("dseg_db quantiles", np.round(np.quantile([r["dseg_db"] for r in ch],[0,.1,.25,.5,.75,.9,1]),2))
print("|log dur ratio| quantiles", np.round(np.quantile([abs(np.log(r["dur_ratio"])) for r in ch],[0,.1,.25,.5,.75,.9,1]),3))
print("dtw deletions quantiles", np.round(np.quantile([r["dtw"] for r in de],[0,.1,.25,.5,.75,.9,1]),2) if de else None)
bytype=collections.defaultdict(list)
for r in ch: bytype[(r["frm"],r["to"])].append(round(r["dseg_db"],1))
for k,v in sorted(bytype.items(), key=lambda kv: kv[0])[:60]: print(k, v[:6])
