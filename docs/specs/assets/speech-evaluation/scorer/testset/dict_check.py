import json, unicodedata
ROOT="/tmp/claude-0/s/693879099353/scratchpad/scorer"
D={}
for line in open(ROOT+"/dl/mfa_dict/d.dict",encoding="utf-8"):
    parts=line.rstrip("\n").split("\t")
    if len(parts)<2: continue
    D.setdefault(parts[0].lower(),[]).append(parts[1].split())
L=json.load(open(ROOT+"/lexicon.json",encoding="utf-8"))
seen=set()
for e in L:
    for x in e["words"]:
        t=x["text"].lower()
        if t in seen: continue
        seen.add(t)
        mine=[" ".join(v) for v in x["variants"]]
        d=D.get(t)
        dd=[" ".join(p) for p in d] if d else None
        flag = "" if (dd and any(m in dd for m in mine)) else ("  <-- MISSING" if not dd else "  <-- DIFF")
        print(f"{x['text']:10s} mine={mine}  dict={dd}{flag}")
