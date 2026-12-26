import sys, numpy as np
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from piper_tts import SynthesisConfig
from scipy.signal import stft
def logspec(x):
    f, t, Z = stft(x, fs=SR_PIPER, nperseg=512, noverlap=256)
    return np.log10(np.abs(Z) ** 2 + 1e-10)
def norm(x): return x / (np.max(np.abs(x)) + 1e-12)
L = lexicon()
rows = []
for vname in ["anna", "imre"]:
    voice = load_voice(vname)
    for e in L:
        cfg = SynthesisConfig(length_scale=1.0, noise_scale=0.0, noise_w_scale=0.0)
        t_audio = np.concatenate([np.asarray(a.audio_float_array) for a in voice.synthesize(e["hu"], syn_config=cfg)])
        toks = line_tokens(e, [w["variants"][0] for w in e["words"]])
        lx, _ = synth(vname, toks, 1.0, 0.0, 0.0)
        lx = norm(lx)
        st, sl = logspec(t_audio), logspec(lx)
        m = min(st.shape[1], sl.shape[1])
        rows.append((vname, e["scene"], e["id"], len(t_audio), len(lx), round(len(lx)/len(t_audio), 3), round(float(np.sqrt(np.mean((st[:, :m]-sl[:, :m])**2))),3)))
import statistics
for r in rows[:3]+rows[32:35]: print(r)
for v in ["anna","imre"]:
    rr=[r for r in rows if r[0]==v]
    print(v, "len ratio lex/text median", round(statistics.median([r[5] for r in rr]),3), "min", min(r[5] for r in rr), "max", max(r[5] for r in rr), "spec rms median", round(statistics.median([r[6] for r in rr]),3))
json_out = rows
import json; json.dump(rows, open(WORK+"/route_lex_vs_text.json","w"))
