"""Batch 2: more correct takes, every-vowel and consonant errors, 3 wrongline and 3 missingword per line,
and 40 nonspeech items per split (half other-speaker Hungarian lines from other scenes, marked wrongline)."""
import sys, os, json, time, tempfile, subprocess, numpy as np, soundfile as sf
from multiprocessing import Pool
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from errors import apply, measure, keep, seg_of, seg_spectrum, dtw_cost
from gen import seed_of, HELD, VOICES, TUNE_VOICES, TEST_VOICES, THR
from gen import make_clean, make_phone
from scipy.signal import butter, sosfilt
OUT = ROOT + "/testset"
WAV2 = OUT + "/wav2"
os.makedirs(WAV2, exist_ok=True)
# new take settings, disjoint from batch 1 (TUNE_GRID, TEST_GRID in gen.py)
TUNE2 = [(0.98, 0.55, 0.75), (1.03, 0.72, 0.85), (1.07, 0.45, 0.65), (0.90, 0.62, 0.78), (1.14, 0.58, 0.92)]
TEST2 = [(1.06, 0.68, 0.70), (0.94, 0.52, 0.88), (1.10, 0.78, 0.66), (1.02, 0.44, 0.95), (1.16, 0.60, 0.80)]
assert not set(TUNE2) & set(TEST2)
from gen import TUNE_GRID, TEST_GRID
assert not set(TUNE2 + TEST2) & set(TUNE_GRID + TEST_GRID)
SCENES_TUNE = sorted({"bath-in", "dress-up", "out-door", "park-home"})
NS_KINDS = ["silence", "taps", "roomnoise", "cough", "breath"]

def plan_errors(wp):
    """(word, phone, from, to, type, mode, ntakes) for every target instance in one line."""
    out = []
    for wi, phones in enumerate(wp):
        for pi, p in enumerate(phones):
            def add(to, typ, mode="model", n=2):
                out.append(dict(word=wi, phone=pi, frm=p, to=to, type=typ, mode=mode, ntakes=n))
            if p == "aː":
                add("ɑ", "vowel_length"); add("a", "vowel_length", "splice")
            elif p == "eː":
                add("ɛ", "vowel_length"); add("e", "vowel_length", "splice")
            elif p == "oː": add("o", "vowel_length")
            elif p == "øː":
                add("ø", "vowel_length"); add("ɛ", "vowel_quality"); add("o", "vowel_quality")
            elif p == "iː": add("i", "vowel_length")
            elif p == "uː": add("u", "vowel_length")
            elif p == "ø":
                add("ɛ", "vowel_quality"); add("o", "vowel_quality")
            elif p == "y":
                add("u", "vowel_quality"); add("i", "vowel_quality")
            elif p == "ɟ":
                add("d", "consonant", n=1); add("ɡ", "consonant", n=1)
            elif p == "ts":
                add("s", "consonant", n=1); add("z", "consonant", n=1)
            elif p == "ʃ": add("s", "consonant", n=1)
            elif p == "s": add("ʃ", "consonant", n=1)
            elif p == "tʃ":
                add("ts", "consonant", n=1); add("k", "consonant", n=1)
            elif p == "ɲ": add("n", "consonant", n=1)
            elif p == "tː": add("t", "gemination", n=1)
            elif p == "zː": add("z", "gemination", n=1)
            elif p == "nː": add("n", "gemination", n=1)
    return out

def write_conds(x16, path_stem, rng, meta, entries):
    """Clean and phone versions of one take, written to wav2/."""
    clean, _pad = make_clean(x16, rng)
    sf.write(f"{WAV2}/{path_stem}__clean.wav", clean.astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path=f"wav2/{path_stem}__clean.wav", **meta, cond="clean"))
    phone, kbps = make_phone(x16, rng)
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        y = opus_roundtrip(phone, int(kbps), td)
    sf.write(f"{WAV2}/{path_stem}__phone.wav", np.clip(y, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path=f"wav2/{path_stem}__phone.wav", **meta, cond="phone"))

def stretch_segment(seg22, ratio):
    """Pitch-preserving time change of one segment (ffmpeg atempo); ratio = output/input length."""
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        a, b = f"{td}/a.wav", f"{td}/b.wav"
        sf.write(a, np.clip(seg22, -1, 1).astype(np.float32), SR_PIPER, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a, "-af", f"atempo={1.0/ratio:.5f}", b], check=True)
        y, _ = sf.read(b, dtype="float32")
    return y

SHORT_RATIO = 0.6  # pure shortening of aː / eː by splicing the vowel's own segment

def splice_short(audio, s, e):
    seg = stretch_segment(audio[s:e], SHORT_RATIO)
    return np.concatenate([audio[:s], seg, audio[e:]]).astype(np.float32), s, s + len(seg)

def nonspeech_items(rng, kind):
    n = int(rng.uniform(2.5, 4.0) * 16000)
    base = pink(n, rng) * 10 ** (rng.uniform(-55, -45) / 20)
    def burst(length_s, lo, hi, env_kind, level_db):
        m = int(length_s * 16000)
        sos = butter(2, [lo, hi], btype="band", fs=16000, output="sos")
        b = sosfilt(sos, rng.standard_normal(m))
        t = np.arange(m) / m
        env = (np.sin(np.pi * t) ** 2) if env_kind == "breath" else np.exp(-t * 6) * (1 - np.exp(-t * 200))
        b = b * env
        b = b / (np.max(np.abs(b)) + 1e-9)
        return (b * 10 ** (level_db / 20)).astype(np.float32)
    if kind == "taps":
        for _ in range(int(rng.integers(3, 6))):
            t = tap(rng, level=rng.uniform(0.3, 0.8))
            s = int(rng.uniform(0.1, (n - len(t)) / 16000 - 0.1) * 16000)
            base[s:s + len(t)] += t
    elif kind == "roomnoise":
        base = (pink(n, rng) * 0.7 + rng.standard_normal(n).astype(np.float32) * 0.3) * 10 ** (rng.uniform(-42, -34) / 20)
    elif kind == "cough":
        for _ in range(int(rng.integers(1, 3))):
            c = burst(rng.uniform(0.25, 0.4), 250, 1200, "cough", rng.uniform(-22, -16))
            s = int(rng.uniform(0.3, (n - len(c)) / 16000 - 0.3) * 16000)
            base[s:s + len(c)] += c
    elif kind == "breath":
        for _ in range(int(rng.integers(1, 3))):
            c = burst(rng.uniform(0.5, 0.9), 400, 2500, "breath", rng.uniform(-30, -26))
            s = int(rng.uniform(0.3, (n - len(c)) / 16000 - 0.3) * 16000)
            base[s:s + len(c)] += c
    return base.astype(np.float32)

def write_nonspeech(base, kind, rng, stem, meta, entries):
    sf.write(f"{WAV2}/{stem}__clean.wav", base, 16000, subtype="PCM_16")
    entries.append(dict(path=f"wav2/{stem}__clean.wav", **meta, cond="clean"))
    pre = np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32)
    post = np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32)
    y = np.concatenate([pre, base, post])
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        z = opus_roundtrip(np.clip(y, -0.999, 0.999), int(rng.choice([32, 48, 64])), td)
    sf.write(f"{WAV2}/{stem}__phone.wav", np.clip(z, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path=f"wav2/{stem}__phone.wav", **meta, cond="phone"))

def job(idx):
    L = lexicon()
    e = L[idx]
    scene, lid = e["scene"], e["id"]
    sp = "test" if scene in HELD else "tune"
    G = TEST2 if sp == "test" else TUNE2
    pool = TEST_VOICES if sp == "test" else TUNE_VOICES
    wp = [w["variants"][0] for w in e["words"]]
    entries, log, takes = [], [], []
    rng = np.random.default_rng(seed_of("b2line", scene, lid))
    det = {}
    # 1. five more correct takes per line
    for k in range(5):
        vname = pool[(idx + k) % len(pool)]
        base, f = VOICES[vname]
        grid = G[k % len(G)]
        r = np.random.default_rng(seed_of("b2corr", scene, lid, k))
        x16, _ = (lambda a22, spn: (to16k(shift(a22, f)), spn))(*synth(base, line_tokens(e, wp), *grid))
        write_conds(x16, f"b2_{sp}_{scene}_{lid}_correct{k:02d}_{vname}", r,
                    dict(scene=scene, id=lid, voice=vname, split=sp, kind="correct", error=None), entries)
    # 2. every vowel and consonant target (two takes for vowels, one for consonants)
    counter = idx
    for c in plan_errors(wp):
        for t in range(c["ntakes"]):
            counter += 1
            vname = pool[(counter + t) % len(pool)]
            base, f = VOICES[vname]
            grid = G[counter % len(G)]
            ct = line_tokens(e, wp)
            wp2 = apply(wp, c) if c["mode"] == "model" else wp
            et = line_tokens(e, wp2)
            rec = dict(scene=scene, id=lid, split=sp, voice=vname, grid=list(grid), mode=c["mode"], word=c["word"],
                       phone=c["phone"], frm=c["frm"], to=c["to"], type=c["type"])
            key = (vname, grid[0])
            if c["mode"] == "model":
                if key not in det:
                    det[key] = (*synth(base, ct, grid[0], 0.0, 0.0), ct)
                ae, se = synth(base, et, grid[0], 0.0, 0.0)
                m = measure(det[key], (ae, se, et), c)
                ok = keep(m, THR)
                rec.update(m); rec["kept"] = bool(ok); log.append(rec)
                if not ok: continue
                r = np.random.default_rng(seed_of("b2err", scene, lid, c["frm"], c["to"], t, counter))
                a22, spn = synth(base, et, *grid)
                x16 = to16k(shift(a22, f))
                seg = seg_of(spn, et, c["word"], c["phone"])
            else:  # splice: pure shortening of the vowel itself (Piper's own segment, time-compressed)
                if key not in det:
                    det[key] = (*synth(base, ct, grid[0], 0.0, 0.0), ct)
                ad, sd, _ = det[key]
                s0, s1 = seg_of(sd, ct, c["word"], c["phone"])
                ad2, ss, se_ = splice_short(ad, s0, s1)
                m = dict(kind="change", dseg_db=float(np.sqrt(np.mean((seg_spectrum(ad, s0, s1) - seg_spectrum(ad2, ss, se_)) ** 2))),
                         dur_ratio=(se_ - ss) / max(1, s1 - s0), dur_corr_ms=1000 * (s1 - s0) / SR_PIPER, dur_err_ms=1000 * (se_ - ss) / SR_PIPER)
                ok = abs(np.log(m["dur_ratio"])) >= 0.2
                rec.update(m); rec["kept"] = bool(ok); log.append(rec)
                if not ok: continue
                r = np.random.default_rng(seed_of("b2spl", scene, lid, c["word"], c["phone"], t, counter))
                a22, spn = synth(base, ct, *grid)
                s0, s1 = seg_of(spn, ct, c["word"], c["phone"])
                a22b, ss, se_ = splice_short(a22, s0, s1)
                x16 = to16k(shift(a22b, f))
                seg = (ss, se_)
            stem = f"b2_{sp}_{scene}_{lid}_{c['type']}_{c['frm']}-{c['to']}_w{c['word']}p{c['phone']}_{t}_{vname}"
            err = dict(word=c["word"], phone=c["phone"], **{"from": c["frm"], "to": c["to"], "type": c["type"]})
            meta = dict(scene=scene, id=lid, voice=vname, split=sp, kind="error", error=err)
            write_conds(x16, stem, r, meta, entries)
    # 3. wrongline: the other three lines of the same scene
    others = [x for x in L if x["scene"] == scene and x["id"] != lid]
    for t, o in enumerate(others):
        vname = pool[(idx + t) % len(pool)]
        base, f = VOICES[vname]
        r = np.random.default_rng(seed_of("b2wrong", scene, lid, o["id"]))
        owp = [w["variants"][0] for w in o["words"]]
        x16 = to16k(shift(synth(base, line_tokens(o, owp), *G[t % len(G)])[0], f))
        write_conds(x16, f"b2_{sp}_{scene}_{lid}_wrongline_{o['id']}_{t}_{vname}", r,
                    dict(scene=scene, id=lid, voice=vname, split=sp, kind="wrongline", error=None), entries)
    # 4. missingword: up to three different words left out, non-article words first
    order = [i for i, w in enumerate(e["words"]) if w["text"].lower() not in ("a", "az")] + \
            [i for i, w in enumerate(e["words"]) if w["text"].lower() in ("a", "az")]
    for t, wi in enumerate(order[:3]):
        vname = pool[(idx + 2 + t) % len(pool)]
        base, f = VOICES[vname]
        keep_idx = [i for i in range(len(wp)) if i != wi]
        r = np.random.default_rng(seed_of("b2miss", scene, lid, wi))
        x16 = to16k(shift(synth(base, line_tokens_subset(e, wp, keep_idx), *G[(t + 1) % len(G)])[0], f))
        write_conds(x16, f"b2_{sp}_{scene}_{lid}_missingword_w{wi}_{e['words'][wi]['text']}_{vname}", r,
                    dict(scene=scene, id=lid, voice=vname, split=sp, kind="missingword", error=None), entries)
    return dict(idx=idx, sp=sp, entries=entries, log=log)

def line_tokens_subset(e, wp, keep_idx):
    from gen import line_tokens_subset as lts
    return lts(e, wp, keep_idx)

def extra_job(j):
    """Nonspeech items for split lines assigned by position: 20 other-speaker (wrongline) and 20 nonspeech per split."""
    L = lexicon()
    sp, slot = j
    lines = [e for e in L if (("test" if e["scene"] in HELD else "tune") == sp)]
    others_all = [e for e in L if (e["scene"] not in HELD) == (sp == "test")]  # other scenes
    pool = TEST_VOICES if sp == "test" else TUNE_VOICES
    G = TEST2 if sp == "test" else TUNE2
    entries, log = [], []
    if slot < 20:  # other people talking, Hungarian lines from other scenes, marked wrongline
        tgt = lines[slot % len(lines)]
        oth = others_all[(slot * 7) % len(others_all)]
        vname = pool[slot % len(pool)]
        base, f = VOICES[vname]
        owp = [w["variants"][0] for w in oth["words"]]
        r = np.random.default_rng(seed_of("b2oth", sp, slot))
        x16 = to16k(shift(synth(base, line_tokens(oth, owp), *G[slot % len(G)])[0], f))
        write_conds(x16, f"b2_{sp}_{tgt['scene']}_{tgt['id']}_wrongline_other{slot:02d}_{vname}", r,
                    dict(scene=tgt["scene"], id=tgt["id"], voice=vname, split=sp, kind="wrongline", error=None), entries)
    else:  # room sounds, marked nonspeech
        s = slot - 20
        tgt = lines[s % len(lines)]
        kind = NS_KINDS[s % len(NS_KINDS)]
        r = np.random.default_rng(seed_of("b2ns", sp, s))
        base = nonspeech_items(r, kind)
        write_nonspeech(base, kind, r, f"b2_{sp}_{tgt['scene']}_{tgt['id']}_nonspeech_{kind}{s:02d}",
                        dict(scene=tgt["scene"], id=tgt["id"], voice="none", split=sp, kind="nonspeech", error=None), entries)
    return dict(sp=sp, slot=slot, entries=entries)

if __name__ == "__main__":
    t0 = time.time()
    L = lexicon()
    jobs_line = list(range(len(L)))
    jobs_extra = [(sp, s) for sp in ("test", "tune") for s in range(40)]
    results, extras = [], []
    with Pool(2) as pool:
        for r in pool.imap_unordered(job, jobs_line):
            results.append(r)
            print("line", L[r["idx"]]["scene"], L[r["idx"]]["id"], r["sp"], "entries", len(r["entries"]), round(time.time() - t0), flush=True)
        for r in pool.imap_unordered(extra_job, jobs_extra):
            extras.append(r)
    manifest = []
    for r in sorted(results, key=lambda x: x["idx"]):
        manifest += r["entries"]
    for r in sorted(extras, key=lambda x: (x["sp"], x["slot"])):
        manifest += r["entries"]
    log = [x for r in results for x in r["log"]]
    json.dump(manifest, open(OUT + "/manifest2.json", "w"), ensure_ascii=False, indent=1)
    json.dump(log, open(OUT + "/render_log2.json", "w"), ensure_ascii=False, indent=1, default=float)
    print("manifest2 entries", len(manifest), "candidate rows", len(log), "elapsed", round(time.time() - t0), flush=True)
