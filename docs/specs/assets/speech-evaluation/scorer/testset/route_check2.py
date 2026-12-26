import sys, json, numpy as np
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from piper_tts import SynthesisConfig
from scipy.signal import stft
def logspec(x):
    f, t, Z = stft(x, fs=SR_PIPER, nperseg=512, noverlap=256)
    return np.log10(np.abs(Z) ** 2 + 1e-10)
def norm(x): return x / (np.max(np.abs(x)) + 1e-12)
L = lexicon()
res = []
for vname in ["anna", "berta", "imre"]:
    voice = load_voice(vname)
    cfg = SynthesisConfig(length_scale=1.0, noise_scale=0.0, noise_w_scale=0.0)  # normalize_audio default True
    for e in L:
        if e["id"] not in ("come", "trousers", "hide", "night", "tuck", "last", "where"): continue
        txt = e["hu"]
        t_audio = np.concatenate([np.asarray(a.audio_float_array) for a in voice.synthesize(txt, syn_config=cfg)])
        ph = [c for sent in voice.phonemize(txt) for c in sent]
        p_audio = norm(np.asarray(voice.phoneme_ids_to_audio(voice.phonemes_to_ids(ph), SynthesisConfig(length_scale=1.0, noise_scale=0.0, noise_w_scale=0.0)), np.float32))
        n = min(len(t_audio), len(p_audio))
        ident = len(t_audio) == len(p_audio) and np.max(np.abs(t_audio[:n] - p_audio[:n])) < 1e-4
        # lexicon first-variant route vs text route: lengths and spectra
        toks = tokens_from_words([w["variants"][0] for w in e["words"]], tail="!")
        lx, spans = synth(vname, toks, 1.0, 0.0, 0.0)
        lx = norm(lx)
        st, sl = logspec(t_audio), logspec(lx)
        m = min(st.shape[1], sl.shape[1])
        res.append((vname, e["id"], len(t_audio), len(p_audio), bool(ident), len(lx), round(float(np.sqrt(np.mean((st[:, :m]-sl[:, :m])**2))),2), int(spans[-1][1]==len(lx))))
for r in res: print(r)
