"""Batch 3. A: calibration set (wav3cal/, tune, anna/berta, 14 correct takes per line, clean + phone).
B: test set (wav3test/, test, imre only incl. shifts 0.92/0.96/1.05/1.10, phone only)."""
import sys, os, json, time, tempfile, numpy as np, soundfile as sf
from multiprocessing import Pool
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from errors import apply, measure, keep, seg_of
from gen import make_clean, make_phone, seed_of, THR, TUNE_GRID, TEST_GRID
from gen2 import TUNE2, TEST2, nonspeech_items
OUT = ROOT + "/testset"
WAV3C, WAV3T = OUT + "/wav3cal", OUT + "/wav3test"
os.makedirs(WAV3C, exist_ok=True); os.makedirs(WAV3T, exist_ok=True)
B_GRID = [(1.01, 0.61, 0.83), (0.97, 0.57, 0.93), (1.04, 0.74, 0.79), (1.09, 0.49, 0.86), (0.99, 0.66, 0.68), (1.06, 0.53, 0.74)]
SLOW_LS = 1.25
PAIRS = [("aː", "ɑ", "vowel_length"), ("eː", "ɛ", "vowel_length"), ("ɛ", "eː", "vowel_length"), ("ɟ", "d", "consonant"),
         ("ɟ", "ɡ", "consonant"), ("ts", "s", "consonant"), ("tʃ", "ts", "consonant"), ("ʃ", "s", "consonant"),
         ("s", "ʃ", "consonant"), ("ø", "ɛ", "vowel_quality"), ("ø", "o", "vowel_quality"), ("øː", "ɛ", "vowel_quality"),
         ("øː", "o", "vowel_quality"), ("y", "i", "vowel_quality"), ("y", "u", "vowel_quality"), ("ɲ", "n", "consonant"),
         ("o", "ɑ", "vowel_quality")]
B_SHIFTS = [1.00, 0.92, 0.96, 1.05, 1.10]
def global_places():
    """Places of each (from) phone across all 32 lines (first variants); used for the fewer-than-five rule."""
    from collections import Counter
    c = Counter()
    for e in lexicon():
        for w in e["words"]:
            for p in w["variants"][0]:
                c[p] += 1
    return c
GLOBAL = None
def vname_of(base, f):
    return base if abs(f - 1.0) < 1e-9 else f"{base}_s{int(round(f * 100)):03d}"

def insert_pauses(audio, spans, toks, rng):
    """Short silences (0.1-0.3 s) at every word boundary of a full-line rendering."""
    cuts = []
    for i in range(len(toks) - 1):
        if toks[i][1] is None:
            continue
        nxt = next((t for t in toks[i + 1:] if t[1] is not None), None)
        if nxt is not None and nxt[1] != toks[i][1]:
            cuts.append(spans[i][1])
    out, prev = [], 0
    for c in cuts:
        out.append(audio[prev:c]); out.append(np.zeros(int(rng.uniform(0.1, 0.3) * SR_PIPER), np.float32)); prev = c
    out.append(audio[prev:])
    return np.concatenate(out).astype(np.float32)

def emit(x16, stem, dirname, prefix, rng, meta, entries, both):
    """Writes the phone version (and the clean version when both=True) under dirname, paths prefixed with prefix."""
    if both:
        clean, _ = make_clean(x16, rng)
        sf.write(f"{dirname}/{stem}__clean.wav", clean.astype(np.float32), 16000, subtype="PCM_16")
        entries.append(dict(path=f"{prefix}/{stem}__clean.wav", **meta, cond="clean"))
    phone, kbps = make_phone(x16, rng)
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        y = opus_roundtrip(phone, int(kbps), td)
    sf.write(f"{dirname}/{stem}__phone.wav", np.clip(y, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path=f"{prefix}/{stem}__phone.wav", **meta, cond="phone"))

def emit_room(base, stem, dirname, prefix, rng, meta, entries):
    """Phone condition for non-speech: level drawn anew (-35..-20 dBFS RMS), 0.6-1.8 s pauses, Opus."""
    lev = rng.uniform(-35, -20)
    b = base * (10 ** (lev / 20) / (rms(base) + 1e-9))
    y = np.concatenate([np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32), b,
                        np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32)])
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        z = opus_roundtrip(np.clip(y, -0.999, 0.999), int(rng.choice([32, 48, 64])), td)
    sf.write(f"{dirname}/{stem}__phone.wav", np.clip(z, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path=f"{prefix}/{stem}__phone.wav", **meta, cond="phone"))

def job_cal(idx):
    L = lexicon(); e = L[idx]; scene, lid = e["scene"], e["id"]
    wp = [w["variants"][0] for w in e["words"]]
    entries, log = [], []
    rng = np.random.default_rng(seed_of("c3line", scene, lid))
    perm = rng.permutation(14)
    shifts = np.linspace(0.84, 1.16, 14)
    for k in range(14):
        base = "anna" if k % 2 == 0 else "berta"
        f = shifts[perm[k]]
        slow = k in (2, 6, 10, 13)
        speed = rng.uniform(0.8, 0.9) if slow else rng.uniform(0.95, 1.3)
        ls = 1.0 / speed
        ns, nw = rng.uniform(0.3, 0.9), rng.uniform(0.5, 1.0)
        a22, spans = synth(base, line_tokens(e, wp), ls, ns, nw)
        if slow:
            a22 = insert_pauses(a22, spans, line_tokens(e, wp), rng)
        x16 = to16k(shift(a22, f))
        vn = vname_of(base, f)
        stem = f"cal_{scene}_{lid}_correct{k:02d}_{vn}"
        emit(x16, stem, WAV3C, "wav3cal", rng, dict(scene=scene, id=lid, voice=vn, split="tune", kind="correct", error=None), entries, both=True)
        log.append(dict(scene=scene, id=lid, k=k, voice=vn, speed=round(float(speed), 3), ls=round(float(ls), 3), ns=round(float(ns), 3), nw=round(float(nw), 3), slow_pauses=slow))
    return dict(mode="cal", idx=idx, entries=entries, log=log)

def job_test(idx):
    L = lexicon(); e = L[idx]; scene, lid = e["scene"], e["id"]
    wp = [w["variants"][0] for w in e["words"]]
    others = [x for x in L if x["scene"] == scene and x["id"] != lid]
    entries, log = [], []
    rng = np.random.default_rng(seed_of("t3line", scene, lid))
    # 1. six correct takes, two slow with pauses
    for k in range(6):
        f = B_SHIFTS[k % 5]
        slow = k >= 4
        ls = SLOW_LS if slow else B_GRID[k][0]
        ns, nw = B_GRID[k][1], B_GRID[k][2]
        a22, spans = synth("imre", line_tokens(e, wp), ls, ns, nw)
        if slow:
            a22 = insert_pauses(a22, spans, line_tokens(e, wp), rng)
        vn = vname_of("imre", f)
        stem = f"t3_test_{scene}_{lid}_correct{k:02d}_{vn}"
        emit_phone_only = to16k(shift(a22, f))
        emit(emit_phone_only, stem, WAV3T, "wav3test", rng, dict(scene=scene, id=lid, voice=vn, split="test", kind="correct", error=None), entries, both=False)
    # 2. error takes: every place of every pair; two takes for pairs with fewer than five places
    counter = idx * 7
    det = {}
    for (frm, to, typ) in PAIRS:
        places = [(wi, pi) for wi, ph in enumerate(wp) for pi, p in enumerate(ph) if p == frm]
        global GLOBAL
        if GLOBAL is None:
            GLOBAL = global_places()
        ntk = 2 if GLOBAL[frm] < 5 else 1
        for (wi, pi) in places:
            c = dict(word=wi, phone=pi, frm=frm, to=to, type=typ)
            for t in range(ntk):
                counter += 1
                f = B_SHIFTS[counter % 5]
                grid = B_GRID[counter % 6]
                ls, ns, nw = grid
                ct = line_tokens(e, wp)
                et = line_tokens(e, apply(wp, c))
                if ls not in det:
                    det[ls] = (*synth("imre", ct, ls, 0.0, 0.0), ct)
                ae, se = synth("imre", et, ls, 0.0, 0.0)
                m = measure(det[ls], (ae, se, et), c)
                ok = keep(m, THR)
                log.append(dict(scene=scene, id=lid, frm=frm, to=to, type=typ, word=wi, phone=pi, shift=f, kept=bool(ok), **{k2: v2 for k2, v2 in m.items()}))
                if not ok:
                    continue
                a22, _ = synth("imre", et, ls, ns, nw)
                x16 = to16k(shift(a22, f))
                vn = vname_of("imre", f)
                stem = f"t3_test_{scene}_{lid}_error_{frm}-{to}_w{wi}p{pi}_{t}_{vn}"
                err = dict(word=wi, phone=pi, **{"from": frm, "to": to, "type": typ})
                emit(x16, stem, WAV3T, "wav3test", rng, dict(scene=scene, id=lid, voice=vn, split="test", kind="error", error=err), entries, both=False)
    # 3. wrongline: two other lines of the same scene
    for t, o in enumerate(others[:2]):
        f = B_SHIFTS[(idx + t) % 5]
        owp = [w["variants"][0] for w in o["words"]]
        a22, _ = synth("imre", line_tokens(o, owp), B_GRID[t][0], B_GRID[t][1], B_GRID[t][2])
        vn = vname_of("imre", f)
        emit(to16k(shift(a22, f)), f"t3_test_{scene}_{lid}_wrongline_{o['id']}_{vn}", WAV3T, "wav3test", rng,
             dict(scene=scene, id=lid, voice=vn, split="test", kind="wrongline", error=None), entries, both=False)
    # 4. missingword: two different non-article words left out (the article "a" is never removed)
    cand = [i for i, w in enumerate(e["words"]) if w["text"].lower() != "a"]
    for t, wi in enumerate(cand[:2]):
        f = B_SHIFTS[(idx + 2 + t) % 5]
        keep_idx = [i for i in range(len(wp)) if i != wi]
        toks = line_tokens_subset(e, wp, keep_idx)
        a22, _ = synth("imre", toks, B_GRID[(t + 3) % 6][0], B_GRID[(t + 3) % 6][1], B_GRID[(t + 3) % 6][2])
        vn = vname_of("imre", f)
        meta = dict(scene=scene, id=lid, voice=vn, split="test", kind="missingword", error=None, word=e["words"][wi]["text"])
        emit(to16k(shift(a22, f)), f"t3_test_{scene}_{lid}_missingword_w{wi}_{t}_{vn}", WAV3T, "wav3test", rng, meta, entries, both=False)
    # 5. nonspeech (40 items overall: i % 32 == idx) and other-scene speech marked wrongline (20 items: i % 32 == idx, i < 20)
    L_other = [x for x in L if x["scene"] != scene]
    for i in range(40):
        if i % 32 != idx:
            continue
        kind = ["silence", "roomnoise", "taps", "breath", "cough"][i % 5]
        r = np.random.default_rng(seed_of("t3ns", i))
        base = nonspeech_items(r, kind)
        emit_room(base, f"t3_test_{scene}_{lid}_nonspeech_{kind}{i:02d}", WAV3T, "wav3test", r,
                  dict(scene=scene, id=lid, voice="none", split="test", kind="nonspeech", error=None), entries)
    for i in range(20):
        if i % 32 != idx:
            continue
        oth = L_other[(i * 5) % len(L_other)]
        f = B_SHIFTS[i % 5]
        owp = [w["variants"][0] for w in oth["words"]]
        r = np.random.default_rng(seed_of("t3oth", i))
        a22, _ = synth("imre", line_tokens(oth, owp), B_GRID[i % 6][0], B_GRID[i % 6][1], B_GRID[i % 6][2])
        vn = vname_of("imre", f)
        emit(to16k(shift(a22, f)), f"t3_test_{scene}_{lid}_wrongline_other{i:02d}_{vn}", WAV3T, "wav3test", r,
             dict(scene=scene, id=lid, voice=vn, split="test", kind="wrongline", error=None), entries, both=False)
    return dict(mode="test", idx=idx, entries=entries, log=log)

def line_tokens_subset(e, wp, keep_idx):
    from gen import line_tokens_subset as lts
    return lts(e, wp, keep_idx)

if __name__ == "__main__":
    t0 = time.time()
    which = sys.argv[1]
    n = len(lexicon())
    fn = job_cal if which == "cal" else job_test
    res = []
    with Pool(2) as pool:
        for r in pool.imap_unordered(fn, range(n)):
            res.append(r); print(which, "line", r["idx"], len(r["entries"]), round(time.time() - t0), flush=True)
    res.sort(key=lambda r: r["idx"])
    entries = [x for r in res for x in r["entries"]]
    log = [x for r in res for x in r["log"]]
    name = "manifest3cal.json" if which == "cal" else "manifest3test.json"
    json.dump(entries, open(f"{OUT}/{name}", "w"), ensure_ascii=False, indent=1)
    json.dump(log, open(f"{OUT}/render_log3_{which}.json", "w"), ensure_ascii=False, indent=1, default=float)
    print("done", which, len(entries), round(time.time() - t0), flush=True)
