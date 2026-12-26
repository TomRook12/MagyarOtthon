import sys, json, os, hashlib, collections, numpy as np, soundfile as sf
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import lexicon, ROOT
import gen, gen2
OUT = ROOT + "/testset"
M1 = json.load(open(OUT + "/manifest.json"))
M2 = json.load(open(OUT + "/manifest2.json"))
L = lexicon(); LM = {(e["scene"], e["id"]): e for e in L}
RL = json.load(open(OUT + "/render_log2.json"))
ALLOWED = {"vowel_length", "vowel_quality", "consonant", "gemination", "stress"}
probs = []; hashes = collections.Counter()
TESTV, TUNEV = set(gen.TEST_VOICES), set(gen.TUNE_VOICES)
for m in M2:
    p = OUT + "/" + m["path"]
    if not m["path"].startswith("wav2/") or not os.path.isfile(p): probs.append(("path", m["path"])); continue
    i = sf.info(p)
    if (i.samplerate, i.channels, i.subtype) != (16000, 1, "PCM_16"): probs.append(("format", m["path"]))
    x, _ = sf.read(p, dtype="int16"); hashes[hashlib.md5(x.tobytes()).hexdigest()] += 1
    e = LM.get((m["scene"], m["id"]))
    if e is None: probs.append(("line", m["scene"], m["id"])); continue
    if m["kind"] not in {"correct", "error", "wrongline", "missingword", "nonspeech"}: probs.append(("kind", m["path"]))
    if m["cond"] not in {"clean", "phone"}: probs.append(("cond", m["path"]))
    held = m["scene"] in gen.HELD
    if m["split"] == "test" and not held: probs.append(("test scene", m["path"]))
    if m["split"] == "tune" and held: probs.append(("tune scene", m["path"]))
    if m["voice"] != "none" and m["voice"] not in (TESTV if m["split"] == "test" else TUNEV): probs.append(("voice split", m["path"]))
    if m["kind"] == "error":
        er = m["error"]
        if not er or set(er) != {"word", "phone", "from", "to", "type"} or er["type"] not in ALLOWED: probs.append(("error", m["path"])); continue
        fv = e["words"][er["word"]]["variants"][0]
        if er["phone"] >= len(fv) or fv[er["phone"]] != er["from"]: probs.append(("from mismatch", m["path"]))
    elif m["error"] is not None: probs.append(("error on non-error", m["path"]))
dups = [h for h in set(list(hashes) + [hashlib.md5(sf.read(OUT + "/" + m["path"], dtype="int16")[0].tobytes()).hexdigest() for m in M1 if m["cond"] == "clean"]) if
        hashes[h] + sum(1 for m in M1 if False) > 1]
cross = 0
h1 = set(hashlib.md5(sf.read(OUT + "/" + m["path"], dtype="int16")[0].tobytes()).hexdigest() for m in M1)
cross = sum(1 for h in hashes if h in h1)
print("batch2 entries", len(M2), "problems", len(probs), probs[:5])
print("duplicate audio within batch2", sum(1 for h, c in hashes.items() if c > 1), "shared with batch1", cross)
kc = collections.Counter()
for m in M2:
    if m["cond"] != "clean": continue
    tag = m["kind"]
    if m["kind"] == "wrongline" and "_other" in m["path"]: tag = "wrongline(other scene)"
    if m["kind"] == "nonspeech" and m["voice"] != "none": tag = "nonspeech(other)"
    kc[(m["split"], tag)] += 1
print("per split, clean-condition counts:", dict(sorted(kc.items())))
print("per split, both conditions:", dict(collections.Counter((m["split"], m["cond"]) for m in M2)))
ep = collections.Counter((m["split"], m["error"]["type"], m["error"]["from"], m["error"]["to"]) for m in M2 if m["kind"] == "error" and m["cond"] == "clean")
print("kept error takes (clean) by split/type/from->to:")
for k, v in sorted(ep.items()): print("  ", k, v)
dr = collections.Counter((r["split"], r["type"], r["frm"], r["to"], r["mode"], r["kept"]) for r in RL)
dropped = collections.Counter(); kept_n = collections.Counter()
for r in RL:
    (kept_n if r["kept"] else dropped)[(r["split"], r["type"], r["frm"], r["to"])] += 1
print("dropped (check failed) per split/type/from->to:", {k: v for k, v in sorted(dropped.items())})
print("total candidate takes checked:", len(RL), "kept:", sum(1 for r in RL if r["kept"]), "dropped:", sum(1 for r in RL if not r["kept"]))
# per-line counts of correct and missingword/wrongline in-scene
per = collections.Counter((m["scene"], m["id"], m["kind"]) for m in M2 if m["cond"] == "clean" and m["kind"] in ("correct", "missingword"))
print("lines with fewer than 5 correct:", [k for k in per if k[2] == "correct" and per[k] != 5])
print("missingword counts per line (min,max):", min(v for k, v in per.items() if k[2] == "missingword"), max(v for k, v in per.items() if k[2] == "missingword"))
