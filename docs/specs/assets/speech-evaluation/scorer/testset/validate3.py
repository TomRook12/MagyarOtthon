import sys, json, os, hashlib, collections, numpy as np, soundfile as sf
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import lexicon, ROOT
OUT = ROOT + "/testset"
LM = {(e["scene"], e["id"]): e for e in lexicon()}
def md5(p):
    x, _ = sf.read(p, dtype="int16"); return hashlib.md5(x.tobytes()).hexdigest()
prev = set()
for m in ["manifest.json", "manifest2.json"]:
    for x in json.load(open(OUT + "/" + m)):
        prev.add(md5(OUT + "/" + x["path"]))
def check(entries, prefix, label):
    probs, hs = [], collections.Counter()
    for m in entries:
        p = OUT + "/" + m["path"]
        if not m["path"].startswith(prefix) or not os.path.isfile(p): probs.append(("path", m["path"])); continue
        i = sf.info(p)
        if (i.samplerate, i.channels, i.subtype) != (16000, 1, "PCM_16"): probs.append(("format", m["path"]))
        hs[md5(p)] += 1
        e = LM.get((m["scene"], m["id"]))
        if e is None: probs.append(("line", m["path"])); continue
        if m["kind"] == "error":
            er = m["error"]; fv = e["words"][er["word"]]["variants"][0]
            if er["phone"] >= len(fv) or fv[er["phone"]] != er["from"]: probs.append(("from", m["path"]))
        if m["kind"] == "missingword" and (not m.get("word") or m["word"].lower() == "a"): probs.append(("word", m["path"]))
    dup = sum(1 for h, c in hs.items() if c > 1)
    shared = sum(1 for h in hs if h in prev)
    print(label, "entries", len(entries), "problems", len(probs), probs[:3], "dup audio", dup, "shared with batches 1-2", shared)
    return hs
if os.path.isfile(OUT + "/manifest3cal.json"):
    A = json.load(open(OUT + "/manifest3cal.json"))
    check(A, "wav3cal/", "A cal")
    print("A kinds/split/cond:", dict(collections.Counter((m["kind"], m["split"], m["cond"]) for m in A)))
    print("A voices:", dict(collections.Counter(m["voice"].split("_")[0] for m in A if m["cond"] == "clean")))
    per = collections.Counter((m["scene"], m["id"]) for m in A if m["cond"] == "clean")
    print("A lines with 14 takes:", sum(1 for v in per.values() if v == 14), "of", len(per))
    shifts = sorted({m["voice"] for m in A})
    print("A distinct voice names:", len(shifts), shifts[:3], "...", shifts[-2:])
    lg = json.load(open(OUT + "/render_log3_cal.json"))
    sp = [r["speed"] for r in lg]; print("A speed min/max", min(sp), max(sp), "slow-with-pauses takes:", sum(r["slow_pauses"] for r in lg))
if os.path.isfile(OUT + "/manifest3test.json"):
    B = json.load(open(OUT + "/manifest3test.json"))
    check(B, "wav3test/", "B test")
    print("B by kind (phone only):", dict(collections.Counter(m["kind"] for m in B)))
    print("B voices:", dict(collections.Counter(m["voice"] for m in B)))
    print("B split:", collections.Counter(m["split"] for m in B), "cond:", collections.Counter(m["cond"] for m in B))
    cor = collections.Counter((m["scene"], m["id"]) for m in B if m["kind"] == "correct")
    print("B correct per line (min,max):", min(cor.values()), max(cor.values()), "lines", len(cor))
    ep = collections.Counter((m["error"]["from"], m["error"]["to"]) for m in B if m["kind"] == "error")
    print("B error kept per pair:", dict(ep))
    lg = json.load(open(OUT + "/render_log3_test.json"))
    dr = collections.Counter((r["frm"], r["to"]) for r in lg if not r["kept"])
    print("B candidate takes checked:", len(lg), "kept:", sum(r["kept"] for r in lg), "dropped:", sum(1 for r in lg if not r["kept"]), dict(dr))
    print("B missingword per line:", collections.Counter(collections.Counter((m["scene"], m["id"]) for m in B if m["kind"] == "missingword").values()))
