"""Extra set (kind correct, voice en-*): Piper English voices fed the nearest English phonemes. Rough accent picture only."""
import sys, json, numpy as np, soundfile as sf, tempfile
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
from common import *
from piper_tts import PiperVoice, SynthesisConfig
from scipy.signal import resample_poly
from gen import write_conds, WAV, seed_of, HELD
EN = {"en-alba": "/tmp/claude-0/s/693879099353/scratchpad/speech/exp/dl/alba/vits-piper-en_GB-alba-medium/en_GB-alba-medium.onnx",
      "en-amy": "/tmp/claude-0/s/693879099353/scratchpad/speech/exp/dl/amy/vits-piper-en_US-amy-low/en_US-amy-low.onnx"}
# Hungarian phone -> English espeak characters (nearest available)
EN_MAP = {"ɑ": "ɑ", "aː": "æː", "ɛ": "ɛ", "eː": "eː", "i": "ɪ", "iː": "iː", "o": "ɒ", "oː": "ɔː", "u": "ʊ", "uː": "uː",
          "ø": "ɜ", "øː": "ɜː", "y": "ɪ", "yː": "iː", "tʃ": "tʃ", "ts": "ts", "ɟ": "dj", "ɲ": "nj", "j": "j"}
def en_chars(phone):
    return list(EN_MAP[phone]) if phone in EN_MAP else list(phone)
def run():
    L = lexicon()
    manifest = []
    rows = []
    for vname, onnx in EN.items():
        v = PiperVoice.load(onnx, config_path=onnx + ".json")
        sr = v.config.sample_rate
        for e in L:
            wp = [w["variants"][0] for w in e["words"]]
            chars = []
            for wi_, phones in enumerate(wp):
                if wi_ > 0: chars.append(" ")
                for p in phones:
                    chars.extend(en_chars(p))
            # punctuation from the hu line
            tail = "".join(c for c in e["hu"] if c in ",.!?")
            chars = chars + [c for c in tail if c != ","]
            rng = np.random.default_rng(seed_of("en", vname, e["scene"], e["id"]))
            cfg = SynthesisConfig(length_scale=1.0, noise_scale=0.667, noise_w_scale=0.8)
            ids = v.phonemes_to_ids(chars)
            a = np.asarray(v.phoneme_ids_to_audio(ids, cfg), np.float32)
            a = a / (np.max(np.abs(a)) + 1e-9) * 0.8
            x16 = resample_poly(a, 16000, sr).astype(np.float32) if sr != 16000 else a
            sp = "tune"  # en-* voices are never held-out voices, so they are tune
            stem = f"{sp}_{e['scene']}_{e['id']}_correct90_{vname}"
            meta = dict(scene=e["scene"], id=e["id"], voice=vname, split=sp, kind="correct", error=None)
            write_conds(x16, stem, rng, meta, manifest)
            rows.append(dict(voice=vname, scene=e["scene"], id=e["id"], chars=len(chars), sr=sr))
    return manifest, rows
if __name__ == "__main__":
    manifest, rows = run()
    json.dump(manifest, open(ROOT + "/testset/manifest_en.json", "w"), ensure_ascii=False, indent=1)
    print("en entries", len(manifest))
