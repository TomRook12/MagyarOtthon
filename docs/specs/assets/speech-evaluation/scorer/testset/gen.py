"""Builds scorer/testset: correct, error, wrongline, missingword, nonspeech recordings in clean and phone conditions."""
import sys, os, json, hashlib, random, time, numpy as np, soundfile as sf
from multiprocessing import Pool
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from errors import candidates, apply, measure, keep, seg_of
from piper_tts import SynthesisConfig

OUT = ROOT + "/testset"
WAV = OUT + "/wav"
os.makedirs(WAV, exist_ok=True)
HELD = {"homework", "dinner", "hide-seek", "bed-in"}
TUNE_GRID = [(1.00, 0.667, 0.80), (0.95, 0.50, 0.70), (1.05, 0.80, 0.90), (1.10, 0.60, 0.80), (0.92, 0.70, 0.60), (1.00, 0.40, 0.90)]
TEST_GRID = [(1.08, 0.60, 0.85), (0.96, 0.75, 0.75), (1.12, 0.50, 0.60), (1.04, 0.90, 0.95)]
VOICES = {"anna": ("anna", 1.0), "berta": ("berta", 1.0), "anna_s094": ("anna", 0.94), "berta_s106": ("berta", 1.06),
          "imre": ("imre", 1.0), "anna_s088": ("anna", 0.88), "berta_s112": ("berta", 1.12)}
TUNE_VOICES = ["anna", "berta", "anna_s094", "berta_s106"]
TEST_VOICES = ["imre", "anna_s088", "berta_s112"]
THR = dict(seg_db=3.0, log_dur=0.2, del_dtw=1.5)
N_ERR = 10
CORRECT_PLAN = {"tune": ["anna", "berta", "anna", "berta", "anna_s094", "berta_s106"],
                "test": ["imre", "anna_s088", "berta_s112", "imre", "anna_s088", "imre"]}

def seed_of(*parts):
    return int(hashlib.md5("|".join(map(str, parts)).encode()).hexdigest()[:8], 16)

def split_of(scene):
    return "test" if scene in HELD else "tune"

def render_take(base_voice, factor, toks, grid, rng):
    ls, ns, nw = grid
    a22, spans = synth(base_voice, toks, ls, ns, nw)
    a22s = shift(a22, factor)
    x16 = to16k(a22s)
    return x16, spans

def write_conds(x16, path_stem, rng, meta, entries, takes=None, extra=None):
    """Writes the clean and phone versions of one take and appends manifest entries."""
    clean, pad = make_clean(x16, rng)
    clean = clean.astype(np.float32)
    p = f"{path_stem}__clean.wav"
    sf.write(f"{WAV}/{p}", clean, 16000, subtype="PCM_16")
    entries.append(dict(path="wav/" + p, **meta, cond="clean"))
    if takes is not None:
        takes.append(dict(path="wav/" + p, pad16k=int(pad), **meta, **(extra or {})))
    phone, kbps = make_phone(x16, rng)
    import tempfile
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        y = opus_roundtrip(phone, int(kbps), td)
    p2 = f"{path_stem}__phone.wav"
    sf.write(f"{WAV}/{p2}", np.clip(y, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
    entries.append(dict(path="wav/" + p2, **meta, cond="phone"))

def nonspeech_base(kind, rng):
    """Room noise only (silence) or taps over room noise (taps). 2.5-4 s."""
    n = int(rng.uniform(2.5, 4.0) * 16000)
    base = pink(n, rng) * 10 ** (rng.uniform(-50, -42) / 20)
    if kind == "taps":
        for _ in range(int(rng.integers(3, 6))):
            t = tap(rng, level=rng.uniform(0.3, 0.8))
            s = int(rng.uniform(0.1, (n - len(t)) / 16000 - 0.1) * 16000)
            base[s:s + len(t)] += t
    return base.astype(np.float32)

def job(entry_idx):
    L = lexicon()
    e = L[entry_idx]
    scene, lid = e["scene"], e["id"]
    sp = split_of(scene)
    wp = [w["variants"][0] for w in e["words"]]
    entries, log = [], []
    rng = np.random.default_rng(seed_of("line", scene, lid))
    same_scene = [x for x in L if x["scene"] == scene and x["id"] != lid]
    other_scene = [x for x in L if x["scene"] != scene]
    det_cache = {}
    takes_out = []
    # 1. correct takes (6 per line)
    plan = CORRECT_PLAN[sp]
    grids = TEST_GRID if sp == "test" else TUNE_GRID
    for k, vname in enumerate(plan):
        base, f = VOICES[vname]
        grid = grids[k % len(grids)]
        r = np.random.default_rng(seed_of("corr", scene, lid, k))
        toks = line_tokens(e, wp)
        x16, _ = render_take(base, f, toks, grid, r)
        stem = f"{sp}_{scene}_{lid}_correct{k:02d}_{vname}"
        meta = dict(scene=scene, id=lid, voice=vname, split=sp, kind="correct", error=None)
        write_conds(x16, stem, r, meta, entries)
    # 2. error takes: N_ERR kept per line, each one changed sound, verified deterministically
    combos = [(v, g) for v in (TEST_VOICES if sp == "test" else TUNE_VOICES) for g in (TEST_GRID if sp == "test" else TUNE_GRID)]
    cands = candidates(wp)
    crng = random.Random(seed_of("cand", scene, lid))
    crng.shuffle(cands)
    kept, attempts, dropped = 0, 0, []
    corr_key = None
    ci = 0
    while kept < N_ERR and attempts < 60:
        c = cands[attempts % len(cands)]
        vname, grid = combos[attempts % len(combos)]
        attempts += 1
        base, f = VOICES[vname]
        # deterministic verification with the same voice and length_scale
        key = (vname, grid[0])
        ct = line_tokens(e, wp)
        if key not in det_cache:
            a, s = synth(base, ct, grid[0], 0.0, 0.0)
            det_cache[key] = (a, s, ct)
        wp2 = apply(wp, c)
        et = line_tokens(e, wp2)
        ae, se = synth(base, et, grid[0], 0.0, 0.0)
        m = measure(det_cache[key], (ae, se, et), c)
        ok = keep(m, THR)
        rec = dict(scene=scene, id=lid, voice=vname, grid=list(grid), word=c["word"], phone=c["phone"],
                   frm=c["frm"], to=c["to"], type=c["type"], **{k2: v2 for k2, v2 in m.items()}, kept=bool(ok))
        log.append(rec)
        if not ok:
            dropped.append(rec); continue
        # the recording itself (noisy take, the grid's noise settings)
        r = np.random.default_rng(seed_of("err", scene, lid, attempts))
        x16, spans = render_take(base, f, et, grid, r)
        stem = f"{sp}_{scene}_{lid}_error{kept:02d}_{vname}"
        err = dict(word=c["word"], phone=c["phone"], **{"from": c["frm"], "to": c["to"], "type": c["type"]})
        meta = dict(scene=scene, id=lid, voice=vname, split=sp, kind="error", error=err)
        seg = seg_of(spans, et, c["word"], c["phone"])
        ext = dict(grid=list(grid), span22_ms=None if seg is None else [1000*seg[0]/SR_PIPER, 1000*seg[1]/SR_PIPER])
        write_conds(x16, stem, r, meta, entries, takes=takes_out, extra=ext)
        kept += 1
    # 3. wrongline: another line of the same scene (parent lines only), shown as this line
    other = same_scene[0] if same_scene else other_scene[0]
    owp = [w["variants"][0] for w in other["words"]]
    vname = "imre" if sp == "test" else "anna"
    base, f = VOICES[vname]
    r = np.random.default_rng(seed_of("wrong", scene, lid))
    x16, _ = render_take(base, f, line_tokens(other, owp), grids[1 % len(grids)], r)
    write_conds(x16, f"{sp}_{scene}_{lid}_wrongline00_{vname}", r,
                dict(scene=scene, id=lid, voice=vname, split=sp, kind="wrongline", error=None), entries)
    # 4. missingword: one non-article word left out
    cand_w = [i for i, w in enumerate(e["words"]) if w["text"].lower() not in ("a", "az")] or [0]
    drop_w = cand_w[len(cand_w) // 2]
    mwp = [p for i, p in enumerate(wp) if i != drop_w]
    mwe = dict(e); mwe["words"] = [w for i, w in enumerate(e["words"]) if i != drop_w]
    mwe["hu"] = e["hu"]  # punctuation kept; the missing word is removed from the phones only
    toks_mw = []
    pieces = [w for w in e["hu"].split(" ")]
    # rebuild tokens from the words that remain, keeping punctuation
    keep_idx = [i for i in range(len(wp)) if i != drop_w]
    toks_mw = line_tokens_subset(e, wp, keep_idx)
    vname = "imre" if sp == "test" else "berta"
    base, f = VOICES[vname]
    r = np.random.default_rng(seed_of("miss", scene, lid))
    x16, _ = render_take(base, f, toks_mw, grids[2 % len(grids)], r)
    write_conds(x16, f"{sp}_{scene}_{lid}_missingword00_{vname}", r,
                dict(scene=scene, id=lid, voice=vname, split=sp, kind="missingword", error=None), entries)
    # 5. nonspeech: silence, taps only, other people talking (a line from another scene)
    for kind in ("silence", "taps"):
        r = np.random.default_rng(seed_of("ns", kind, scene, lid))
        base_clean = nonspeech_base(kind if kind == "taps" else "silence", r)
        stem = f"{sp}_{scene}_{lid}_nonspeech_{kind}"
        # clean: the noise only (no pads); phone: pauses + tap + Opus, handled like speech
        sf.write(f"{WAV}/{stem}__clean.wav", base_clean, 16000, subtype="PCM_16")
        entries.append(dict(path=f"wav/{stem}__clean.wav", scene=scene, id=lid, voice="none", split=sp, kind="nonspeech", error=None, cond="clean"))
        ph = base_clean * (10 ** (rng.uniform(-30, -20) / 20) / (rms(base_clean) + 1e-9))
        ph = np.concatenate([np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32), ph, np.zeros(int(rng.uniform(0.6, 1.8) * 16000), np.float32)])
        import tempfile
        with tempfile.TemporaryDirectory(dir=WORK) as td:
            y = opus_roundtrip(np.clip(ph, -0.999, 0.999), int(rng.choice([32, 48, 64])), td)
        sf.write(f"{WAV}/{stem}__phone.wav", np.clip(y, -1, 1).astype(np.float32), 16000, subtype="PCM_16")
        entries.append(dict(path=f"wav/{stem}__phone.wav", scene=scene, id=lid, voice="none", split=sp, kind="nonspeech", error=None, cond="phone"))
    # other people talking: a different line from another scene in another voice
    oth = other_scene[(entry_idx * 7) % len(other_scene)]
    owp2 = [w["variants"][0] for w in oth["words"]]
    vname = "imre" if sp == "test" else "berta_s106"
    base, f = VOICES[vname]
    r = np.random.default_rng(seed_of("other", scene, lid))
    x16, _ = render_take(base, f, line_tokens(oth, owp2), grids[3 % len(grids)], r)
    write_conds(x16, f"{sp}_{scene}_{lid}_nonspeech_other_{vname}", r,
                dict(scene=scene, id=lid, voice=vname, split=sp, kind="nonspeech", error=None), entries)
    return dict(idx=entry_idx, scene=scene, id=lid, split=sp, entries=entries, log=log, kept=kept, attempts=attempts, takes=takes_out)

def line_tokens_subset(e, wp, keep_idx):
    """line_tokens for a line with some words removed; punctuation of removed words is dropped too."""
    pieces = e["hu"].split(" ")
    toks = []
    wi = 0
    first = True
    for piece in pieces:
        core = piece.rstrip(PUNCT)
        tail = piece[len(core):]
        if wi in keep_idx:
            if not first:
                toks.append((" ", None, None))
            first = False
            new_i = keep_idx.index(wi)
            for pi, p in enumerate(wp[wi]):
                for c in p:
                    toks.append((c, new_i, pi))
            for ch in tail:
                toks.append((ch, None, None))
        wi += 1
    return toks

if __name__ == "__main__":
    os.makedirs(WAV, exist_ok=True)
    t0 = time.time()
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 32
    idxs = list(range(n))
    results = []
    with Pool(2) as pool:
        for res in pool.imap_unordered(job, idxs):
            results.append(res)
            print("done", res["scene"], res["id"], res["split"], "kept", res["kept"], "attempts", res["attempts"], round(time.time()-t0), flush=True)
    results.sort(key=lambda r: r["idx"])
    manifest = []
    for r in results:
        manifest += r["entries"]
    log = [x for r in results for x in r["log"]]
    takes = [x for r in results for x in r["takes"]]
    json.dump(takes, open(OUT + "/error_takes.json", "w"), ensure_ascii=False, indent=1)
    json.dump(manifest, open(OUT + "/manifest_partial.json", "w"), ensure_ascii=False, indent=1)
    json.dump(log, open(OUT + "/render_log.json", "w"), ensure_ascii=False, indent=1, default=float)
    print("entries", len(manifest), "error log rows", len(log), "elapsed", round(time.time()-t0))
