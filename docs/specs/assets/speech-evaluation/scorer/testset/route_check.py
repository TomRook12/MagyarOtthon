import sys, json, numpy as np
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from scipy.signal import stft
def logspec(x):
    f, t, Z = stft(x, fs=SR_PIPER, nperseg=512, noverlap=256)
    return np.log10(np.abs(Z) ** 2 + 1e-10).mean(axis=1)
L = lexicon()
out = []
for e in L:
    if e["id"] not in ("come", "trousers", "hide", "night", "tuck", "last"): continue
    v = "anna"
    voice = load_voice(v)
    txt = e["hu"]
    # text route (deterministic)
    cfg = SynthesisConfig(length_scale=1.0, noise_scale=0.0, noise_w_scale=0.0)
    txt_audio = np.concatenate([np.asarray(a.audio_float_array) for a in voice.synthesize(txt, syn_config=cfg)])
    # phoneme route with espeak's own phonemes from the text
    ph = [c for sent in voice.phonemize(txt) for c in sent]
    ids = voice.phonemes_to_ids(ph)
    ph_audio = voice.phoneme_ids_to_audio(ids, cfg)
    # phoneme route with the lexicon's first-variant phones (no stress marks)
    toks = tokens_from_words([w["variants"][0] for w in e["words"]], tail="!")
    lex_audio, _ = synth(v, toks, 1.0, 0.0, 0.0)
    ls_t, ls_p, ls_l = len(txt_audio), len(ph_audio), len(lex_audio)
    st, sp, sl = logspec(txt_audio), logspec(np.asarray(ph_audio)), logspec(lex_audio)
    same = np.array_equal(np.asarray(ph_audio, np.float32), txt_audio) if ls_t == ls_p else False
    out.append(dict(id=e["id"], len_text=ls_t, len_espeak_route=ls_p, len_lex_route=ls_l,
                    identical_text_vs_espeak_phonemes=bool(same),
                    maxabs_diff=float(np.max(np.abs(np.asarray(ph_audio, np.float32)[:ls_t] - txt_audio[:ls_p]))) if ls_t == ls_p else None,
                    spec_rms_diff_db_espeak=float(10*np.sqrt(np.mean((st-sp)**2))) if False else float(np.sqrt(np.mean(((st-sp)*10)**2))),
                    spec_rms_diff_db_lex=float(np.sqrt(np.mean(((st-sl)*10)**2)))))
    print(out[-1])
