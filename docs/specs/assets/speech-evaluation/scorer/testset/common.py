"""Shared helpers: Piper phoneme-id synthesis with per-token alignment, resampling, DSP, Opus."""
import json, os, subprocess, tempfile, numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.const import BOS, EOS, PAD

WORK = "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work"
ROOT = "/tmp/claude-0/s/693879099353/scratchpad/scorer"
MODELS = WORK + "/models"
SR_PIPER = 22050
VOICE_NAMES = ["anna", "berta", "imre"]
_cache = {}

def load_voice(name):
    if name not in _cache:
        m = f"{MODELS}/{name}/hu_HU-{name}-medium.onnx"
        _cache[name] = PiperVoice.load(m, config_path=m + ".json")
    return _cache[name]

def lexicon():
    return json.load(open(ROOT + "/lexicon.json", encoding="utf-8"))

def tokens_from_words(words_phones, tail="!"):
    """words_phones: list of phone-lists (first variant). Returns tokens [(char, word_idx, phone_idx)].
    Each MFA phone is split into characters for Piper (aː -> a, ː); spaces between words."""
    toks = []
    for wi, phones in enumerate(words_phones):
        if wi > 0:
            toks.append((" ", None, None))
        for pi, p in enumerate(phones):
            for c in p:
                toks.append((c, wi, pi))
    if tail:
        toks.append((tail, None, None))
    return toks

def synth(voice, toks, ls=1.0, ns=0.667, nw=0.8, want_spans=True):
    """Synthesise token list. Returns (audio float32 @22050, spans[(start,end)] per token in samples)."""
    chars = [t[0] for t in toks]
    v = load_voice(voice)
    ids = v.phonemes_to_ids(chars)
    cfg = SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw)
    audio, samples = v.phoneme_ids_to_audio(ids, cfg, include_alignments=True)
    audio = np.asarray(audio, dtype=np.float32)
    samples = np.asarray(samples, dtype=np.int64)
    assert len(samples) == len(ids), (len(samples), len(ids))
    offs = np.concatenate([[0], np.cumsum(samples)])
    n_pre = 2  # BOS + PAD
    spans = []
    for k in range(len(chars)):
        s = offs[n_pre + 2 * k]
        e = offs[n_pre + 2 * k + 2]
        spans.append((int(s), int(e)))
    return audio, spans

def phones_of(toks):
    return "".join(t[0] for t in toks)

def to16k(x):
    return resample_poly(x, 16000, SR_PIPER).astype(np.float32)

def shift(x22, f):
    """Pitch and formant shift by factor f with duration kept (asetrate then atempo 1/f) via ffmpeg."""
    if abs(f - 1.0) < 1e-9:
        return x22
    with tempfile.TemporaryDirectory(dir=WORK) as td:
        a, b = f"{td}/a.wav", f"{td}/b.wav"
        sf.write(a, (np.clip(x22, -1, 1) * 32767).astype(np.int16), SR_PIPER, subtype="PCM_16")
        af = f"asetrate={SR_PIPER}*{f:.5f},aresample={SR_PIPER},atempo={1.0/f:.5f}"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a, "-af", af, b], check=True)
        y, _ = sf.read(b, dtype="float32")
    return y

def opus_roundtrip(x16, kbps, td):
    a, w, b = f"{td}/o.wav", f"{td}/o.webm", f"{td}/d.wav"
    sf.write(a, np.clip(x16, -1, 1), 16000, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a, "-c:a", "libopus", "-b:a", f"{kbps}k", w], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", w, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", b], check=True)
    y, sr = sf.read(b, dtype="float32")
    assert sr == 16000
    return y

def db(x):
    return 20 * np.log10(max(float(x), 1e-9))

def rms(x):
    return float(np.sqrt(np.mean(np.square(x)) + 1e-12))

def pink(n, rng):
    w = rng.standard_normal(n)
    W = np.fft.rfft(w)
    f = np.arange(W.shape[0]); f[0] = 1
    y = np.fft.irfft(W / np.sqrt(f), n)
    return (y / (rms(y) + 1e-12)).astype(np.float32)

def tap(rng, sr=16000, level=1.0):
    """A sharp tap: 3-5 bursts of 2-20 ms, each a different colour (bandpass), with fast decay."""
    dur = int(0.12 * sr)
    out = np.zeros(dur, np.float32)
    for _ in range(int(rng.integers(3, 6))):
        ms = rng.uniform(2, 20)
        n = max(4, int(ms / 1000 * sr))
        pos = int(rng.uniform(0, 0.03) * sr)
        centre = rng.choice([400, 900, 1800, 3200, 5500, 7000])
        lo, hi = max(120, centre * 0.6), min(7600, centre * 1.6)
        sos = butter(2, [lo, hi], btype="band", fs=sr, output="sos")
        b = sosfilt(sos, rng.standard_normal(n))
        env = np.exp(-np.arange(n) / max(1.0, n / 4.0))
        b = (b * env).astype(np.float32)
        b /= (np.max(np.abs(b)) + 1e-9)
        b *= rng.uniform(0.3, 1.0)
        out[pos:pos + n] += b[: max(0, dur - pos)][: dur - pos]
    out /= (np.max(np.abs(out)) + 1e-9)
    return out * level

def room_ir(rng, sr=16000):
    n = int(0.45 * sr)
    t = np.arange(n) / sr
    t60 = rng.uniform(0.2, 0.4)
    ir = rng.standard_normal(n) * np.exp(-6.9 * t / t60)
    ir[0] = 1.0
    for _ in range(int(rng.integers(3, 6))):
        k = int(rng.uniform(0.01, 0.06) * sr)
        ir[k] += rng.uniform(0.2, 0.4)
    return (ir / (np.sqrt(np.sum(ir ** 2)) + 1e-9)).astype(np.float32)

def make_clean(x16, rng):
    """Studio-like: short pads, very low room noise, level -20..-26 dBFS RMS."""
    pad = int(rng.uniform(0.3, 0.6) * 16000)
    y = np.concatenate([np.zeros(pad, np.float32), x16, np.zeros(pad, np.float32)])
    noise = pink(len(y), rng) * rms(x16) * 10 ** (-55 / 20)
    y = y + noise
    y = y * (10 ** (rng.uniform(-26, -20) / 20) / (rms(x16) + 1e-9))
    return np.clip(y, -1, 1), pad

def make_phone(x16, rng):
    """Phone condition: 0.6-1.8 s pauses, taps at both ends, room noise 20-40 dB below voice,
    mild room echo, level -20..-35 dBFS, then Opus 32-64 kbit/s webm roundtrip (done by caller)."""
    p1 = int(rng.uniform(0.6, 1.8) * 16000)
    p2 = int(rng.uniform(0.6, 1.8) * 16000)
    y = np.concatenate([np.zeros(p1, np.float32), x16, np.zeros(p2, np.float32)])
    wet = np.convolve(y, room_ir(rng), mode="full")[: len(y)]
    mix = (1 - rng.uniform(0.15, 0.3)) * y + rng.uniform(0.15, 0.3) * wet
    # room noise: relative to the voice's RMS, 20-40 dB below
    snr = rng.uniform(20, 40)
    noise = pink(len(mix), rng) * rms(x16) * 10 ** (-snr / 20)
    mix = mix + noise
    t1 = tap(rng, level=rng.uniform(0.3, 0.7))
    t2 = tap(rng, level=rng.uniform(0.3, 0.7))
    s1 = int(rng.uniform(0.08, 0.2) * 16000)
    mix[s1:s1 + len(t1)] += t1
    s2 = len(mix) - int(rng.uniform(0.08, 0.2) * 16000) - len(t2)
    mix[s2:s2 + len(t2)] += t2
    target = rng.uniform(-35, -20)
    mix = mix * (10 ** (target / 20) / (rms(x16) + 1e-9))
    mix = np.clip(mix, -0.999, 0.999)
    return mix.astype(np.float32), rng.choice([32, 48, 64])

PUNCT = ",.!?"
def line_tokens(entry, words_phones):
    """Tokens for a lexicon line, keeping the hu line's punctuation (commas inside, ! or ? at the end)."""
    pieces = entry["hu"].split(" ")
    toks = []
    wi = 0
    for pi_idx, piece in enumerate(pieces):
        if pi_idx > 0:
            toks.append((" ", None, None))
        core = piece.rstrip(PUNCT)
        tail = piece[len(core):]
        for pi, p in enumerate(words_phones[wi]):
            for c in p:
                toks.append((c, wi, pi))
        wi += 1
        for ch in tail:
            toks.append((ch, None, None))
    assert wi == len(words_phones), (entry["hu"], wi, len(words_phones))
    return toks
