import sys, json, os, hashlib, collections, numpy as np, soundfile as sf
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import lexicon, ROOT
import gen
OUT = ROOT + "/testset"
main = json.load(open(OUT + "/manifest_partial.json"))
en = json.load(open(OUT + "/manifest_en.json"))
M = main + en
json.dump(M, open(OUT + "/manifest.json", "w"), ensure_ascii=False, indent=1)
L = lexicon()
LM = {(e["scene"], e["id"]): e for e in L}
ALLOWED_TYPES = {"vowel_length", "vowel_quality", "consonant", "gemination", "stress"}
problems = []
hashes = collections.Counter()
info = collections.Counter()
for m in M:
    p = OUT + "/" + m["path"]
    if not os.path.isfile(p):
        problems.append(("missing", m["path"])); continue
    i = sf.info(p)
    if (i.samplerate, i.channels, i.subtype) != (16000, 1, "PCM_16"):
        problems.append(("format", m["path"], i.samplerate, i.channels, i.subtype))
    x, _ = sf.read(p, dtype="int16")
    hashes[hashlib.md5(x.tobytes()).hexdigest()] += 1
    key = (m["scene"], m["id"])
    if key not in LM:
        problems.append(("unknown line", key)); continue
    e = LM[key]
    if m["kind"] not in {"correct", "error", "wrongline", "missingword", "nonspeech"}: problems.append(("kind", m))
    if m["cond"] not in {"clean", "phone"}: problems.append(("cond", m))
    if m["split"] not in {"tune", "test"}: problems.append(("split", m))
    if m["kind"] == "error":
        er = m["error"]
        if not er or set(er) != {"word", "phone", "from", "to", "type"}: problems.append(("error keys", m)); continue
        if er["type"] not in ALLOWED_TYPES: problems.append(("type", m))
        if er["word"] >= len(e["words"]): problems.append(("word idx", m))
        else:
            fv = e["words"][er["word"]]["variants"][0]
            if er["phone"] >= len(fv) or fv[er["phone"]] != er["from"]: problems.append(("from mismatch", m["path"], er, fv))
    else:
        if m["error"] is not None: problems.append(("error on non-error", m["path"]))
    # split rule: held-out scenes and imre/shifted voices only in test; tune voices only in tune
    held = m["scene"] in gen.HELD
    if m["voice"] in ("none",):
        if m["split"] != ("test" if held else "tune"): problems.append(("split scene rule", m["path"]))
    elif m["voice"].startswith("en-"):
        if m["split"] != "tune": problems.append(("en split", m["path"]))
    elif m["voice"] in gen.TEST_VOICES:
        if not (m["split"] == "test" and held): problems.append(("test voice split", m["path"], m["split"], held))
    elif m["voice"] in gen.TUNE_VOICES:
        if not (m["split"] == "tune" and not held): problems.append(("tune voice split", m["path"], m["split"], held))
    else:
        problems.append(("voice?", m["voice"]))
    info[("en" if m["voice"].startswith("en-") else "main", m["kind"], m["split"], m["cond"])] += 1
dups = [h for h, c in hashes.items() if c > 1]
print("entries", len(M), "main", len(main), "en", len(en))
print("problems", len(problems), problems[:5])
print("duplicate audio", len(dups))
# per-line counts (main set only), both conditions
cnt = collections.defaultdict(lambda: collections.Counter())
for m in main:
    if m["cond"] != "clean": continue
    cnt[(m["scene"], m["id"])][m["kind"]] += 1
short = [(k, dict(v)) for k, v in cnt.items() if v["correct"] < 6 or v["error"] < 10]
print("lines", len(cnt), "lines short of 6 correct or 10 error:", short)
kinds = collections.Counter(m["kind"] for m in main)
print("main by kind (clean+phone):", dict(kinds))
print("main by split x cond:", {f"{k[1]}/{k[2]}/{k[3]}": v for k, v in sorted(info.items()) if k[0] == "main"})
print("en:", {f"{k[1]}/{k[2]}/{k[3]}": v for k, v in sorted(info.items()) if k[0] == "en"})
et = collections.Counter(m["error"]["type"] for m in main if m["kind"] == "error" and m["cond"] == "clean")
print("error types (clean):", dict(et))
print("error to-phones:", dict(collections.Counter((m["error"]["from"], m["error"]["to"]) for m in main if m["kind"] == "error" and m["cond"] == "clean")))
