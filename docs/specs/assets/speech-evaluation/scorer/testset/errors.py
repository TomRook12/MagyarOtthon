"""Error candidates (one changed sound per recording) and the deterministic verification of each change."""
import numpy as np
from scipy.signal import stft
from common import SR_PIPER

# phone -> list of (replacement, type). Covers the English-speaker errors the task lists.
SUBST = {
 "aː": [("ɑ", "vowel_length"), ("ɛ", "vowel_quality")],
 "ɑ":  [("aː", "vowel_length"), ("æ", "vowel_quality")],
 "eː": [("ɛ", "vowel_length")],
 "ɛ":  [("eː", "vowel_length")],
 "iː": [("i", "vowel_length")],
 "i":  [("iː", "vowel_length")],
 "oː": [("o", "vowel_length")],
 "o":  [("oː", "vowel_length"), ("ɑ", "vowel_quality")],
 "uː": [("u", "vowel_length")],
 "u":  [("uː", "vowel_length")],
 "øː": [("ø", "vowel_length"), ("eː", "vowel_quality"), ("oː", "vowel_quality")],
 "ø":  [("øː", "vowel_length"), ("ɛ", "vowel_quality"), ("o", "vowel_quality")],
 "yː": [("yː", "x"), ("y", "vowel_length"), ("iː", "vowel_quality"), ("uː", "vowel_quality")],
 "y":  [("yː", "vowel_length"), ("i", "vowel_quality"), ("u", "vowel_quality")],
 "tʃ": [("ʃ", "consonant"), ("ts", "consonant")],
 "ts": [("s", "consonant"), ("tʃ", "consonant")],
 "ʃ":  [("s", "consonant"), ("tʃ", "consonant"), ("ts", "consonant")],
 "s":  [("ʃ", "consonant"), ("tʃ", "consonant")],
 "ɟ":  [("d", "consonant"), ("ɡ", "consonant")],
 "ɲ":  [("n", "consonant")],
 "j":  [("ɟ", "consonant"), ("ʒ", "consonant")],
 "ɡ":  [("k", "consonant")],
 "d":  [("t", "consonant"), ("dː", "gemination")],
 "t":  [("tː", "gemination")],
 "tː": [("t", "gemination")],
 "dː": [("d", "gemination")],
 "nː": [("n", "gemination")],
 "sː": [("s", "gemination")],
 "zː": [("z", "gemination")],
 "ɛ":  [("eː", "vowel_length")],
 "r":  [("rː", "gemination")],
 "m":  [("mː", "gemination")],
 "k":  [("kː", "gemination")],
 "b":  [("p", "consonant")],
}
DELETABLE = set("vhlbdmnzktrɡfj")

def candidates(words_phones):
    """All single-change candidates on the first-variant phones. Returns dicts with word, phone, from, to, type."""
    out = []
    for wi, phones in enumerate(words_phones):
        for pi, p in enumerate(phones):
            for to, typ in SUBST.get(p, []):
                if typ == "x":
                    continue
                out.append(dict(word=wi, phone=pi, frm=p, to=to, type=typ, phones_after=None))
            if p in DELETABLE and not p.endswith("ː"):
                out.append(dict(word=wi, phone=pi, frm=p, to="", type="consonant", phones_after=None))
    return out

def apply(words_phones, c):
    wp = [list(p) for p in words_phones]
    ph = wp[c["word"]]
    if c["to"] == "":
        del ph[c["phone"]]
    else:
        ph[c["phone"]] = c["to"]
    return wp

def spec_frames(x, sr=SR_PIPER):
    f, t, Z = stft(x, fs=sr, nperseg=512, noverlap=256, boundary=None, padded=False)
    db_ = 10 * np.log10(np.abs(Z) ** 2 + 1e-10)
    return t, db_

def seg_spectrum(x, start, end, sr=SR_PIPER):
    t, S = spec_frames(x, sr)
    centres = t * sr
    m = (centres >= start) & (centres < end)
    if m.sum() < 2:
        i = int(np.argmin(np.abs(centres - (start + end) / 2)))
        m = np.zeros_like(centres, bool); m[i] = True
    return S[:, m].mean(axis=1)

def dtw_cost(x, y, sr=SR_PIPER):
    _, A = spec_frames(x, sr); _, B = spec_frames(y, sr)
    A = A[:128].T; B = B[:128].T                  # 0..~2.7 kHz
    A = A.reshape(A.shape[0], 16, -1).mean(axis=2); B = B.reshape(B.shape[0], 16, -1).mean(axis=2)
    n, m = len(A), len(B)
    D = np.full((n + 1, m + 1), np.inf); D[0, 0] = 0
    C = np.sqrt(((A[:, None, :] - B[None, :, :]) ** 2).mean(axis=2))
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i, j] = C[i - 1, j - 1] + min(D[i - 1, j], D[i, j - 1], D[i - 1, j - 1])
    return float(D[n, m] / (n + m))

def seg_of(spans, toks, wi, pi):
    idx = [k for k, t in enumerate(toks) if t[1] == wi and t[2] == pi]
    if not idx:
        return None
    return spans[idx[0]][0], spans[idx[-1]][1]

def measure(corr, err, c):
    """corr/err = (audio, spans, toks) rendered deterministically. Returns dict with the change measures."""
    ac, sc, tc = corr; ae, se, te = err
    if c["to"] == "":
        cost = dtw_cost(ac, ae)
        return dict(kind="deletion", dtw=cost)
    cs = seg_of(sc, tc, c["word"], c["phone"]); es = seg_of(se, te, c["word"], c["phone"])
    d = seg_spectrum(ac, *cs); e = seg_spectrum(ae, *es)
    dseg = float(np.sqrt(np.mean((d - e) ** 2)))
    r = (es[1] - es[0]) / max(1, (cs[1] - cs[0]))
    return dict(kind="change", dseg_db=dseg, dur_ratio=float(r),
                dur_corr_ms=1000 * (cs[1] - cs[0]) / SR_PIPER, dur_err_ms=1000 * (es[1] - es[0]) / SR_PIPER)

def keep(m, thr):
    if m["kind"] == "deletion":
        return m["dtw"] >= thr["del_dtw"]
    return (m["dseg_db"] >= thr["seg_db"]) or (abs(np.log(max(m["dur_ratio"], 1e-6))) >= thr["log_dur"])
