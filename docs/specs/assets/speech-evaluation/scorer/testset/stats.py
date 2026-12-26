import sys, json, random, numpy as np, soundfile as sf
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from scipy.signal import stft
from piper_tts import SynthesisConfig
OUT = ROOT + "/testset"
M = json.load(open(OUT + "/manifest.json"))
rng = random.Random(3)
def active(x, thr_db=-45):
    fr = 160
    n = len(x) // fr
    e = 10 * np.log10(np.mean(x[:n*fr].reshape(n, fr) ** 2, axis=1) + 1e-12)
    peak = e.max()
    idx = np.where(e > max(thr_db, peak - 30))[0]
    return idx[0] * fr, (idx[-1] + 1) * fr
lev, lead, lead_c = [], [], []
for m in rng.sample([m for m in M if m["kind"] == "correct" and not m["voice"].startswith("en-")], 60):
    x, sr = sf.read(OUT + "/" + m["path"], dtype="float32")
    a, b = active(x)
    if m["cond"] == "phone":
        lev.append(20*np.log10(np.sqrt(np.mean(x[a:b]**2)) + 1e-9)); lead.append(a/16000)
    else:
        lead_c.append(a/16000)
print("phone active RMS dBFS: min %.1f max %.1f" % (min(lev), max(lev)))
print("phone leading silence s: min %.2f max %.2f" % (min(lead), max(lead)))
print("clean leading silence s: min %.2f max %.2f" % (min(lead_c), max(lead_c)))
# lexicon route vs text route: spectrum over active frames, dB, 0-4 kHz
def dbspec(x):
    f, t, Z = stft(x, fs=SR_PIPER, nperseg=512, noverlap=256)
    S = 10*np.log10(np.abs(Z)**2 + 1e-12)[:93]
    e = S.max(axis=0)
    keep = e > e.max() - 30
    return S[:, keep].mean(axis=1)
L = lexicon(); d = []; r = []
for v in ["anna", "berta", "imre"]:
    voice = load_voice(v)
    for e in L:
        cfg = SynthesisConfig(length_scale=1.0, noise_scale=0.0, noise_w_scale=0.0)
        t_audio = np.concatenate([np.asarray(a.audio_float_array) for a in voice.synthesize(e["hu"], syn_config=cfg)])
        toks = line_tokens(e, [w["variants"][0] for w in e["words"]])
        lx, _ = synth(v, toks, 1.0, 0.0, 0.0)
        lx = lx / (np.max(np.abs(lx)) + 1e-12)
        d.append(float(np.sqrt(np.mean((dbspec(t_audio) - dbspec(lx))**2))))
        r.append(len(lx) / len(t_audio))
print("lexicon vs text route (deterministic, 3 voices x 32 lines): length ratio median %.3f, 10-90%% %.3f-%.3f; spectrum RMS diff (voiced frames, 0-4 kHz) median %.1f dB, 10-90%% %.1f-%.1f dB" % (
    np.median(r), np.quantile(r, .1), np.quantile(r, .9), np.median(d), np.quantile(d, .1), np.quantile(d, .9)))
