#!/usr/bin/env python3
"""Generate Hungarian audio clips for MOMENTS[] lines in src/App.jsx.

Reads the lines from App.jsx (never duplicated here), synthesises each `hu` string with
an open Piper voice, trims silence, loudness-normalises and writes mono MP3 clips to
public/audio/<moment.audio>/<line.id>.mp3, plus a CREDITS.txt per moment folder.

  python3 .claude/skills/hungarian-voice/generate.py --voice-dir DIR --child-voice-dir DIR
  python3 .claude/skills/hungarian-voice/generate.py --moment bath-in --voice-dir DIR
  python3 .claude/skills/hungarian-voice/generate.py --check            # mechanical checks only

Requires: python3 with piper-tts and numpy; ffmpeg and ffprobe on PATH; node.
Skips a clip when its text, voice, settings and the existing file all match the manifest.
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:  # older piper-tts releases
    from piper import PiperVoice, SynthesisConfig  # type: ignore

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]                     # .claude/skills/hungarian-voice -> repo root
APP = ROOT / "src" / "App.jsx"
DEFAULT_OUT = ROOT / "public" / "audio"
MANIFEST = HERE / "manifest.json"          # beside the script, never inside public/

LENGTH_SCALE = 1.1          # >1 is slower; slightly slower than the voice's default
START_PAD_S = 0.08          # silence kept before speech
END_PAD_S = 0.15            # silence kept after speech
SILENCE_DB = -45.0          # anything quieter than this (relative to full scale) is silence
TARGET_LUFS = -16.0
TRUE_PEAK_DB = -1.5         # headroom under the -1 dBTP ceiling
BITRATE = "64k"
SETTINGS_VERSION = 2        # bump to force every clip to regenerate

# Reads MOMENTS from App.jsx the way scripts/validate-curriculum.mjs does: everything above
# the STYLES banner is JSX-free, so it can be evaluated with React hooks stubbed out.
NODE_READER = r"""
import fs from "fs";
const src = fs.readFileSync(process.argv[1], "utf8");
const logic = src.split("// ─── STYLES")[0].replace(/^import .*$/gm, "");
const stub = "const useState=()=>[],useEffect=()=>{},useCallback=f=>f,useMemo=f=>f,useRef=()=>({});" +
             "const localStorage={getItem:()=>null,setItem:()=>{}};";
const mod = await import("data:text/javascript;base64," +
  Buffer.from(stub + logic + "\nexport {MOMENTS};").toString("base64"));
process.stdout.write(JSON.stringify(mod.MOMENTS));
"""


def log(msg):
    print(msg, file=sys.stderr)


def load_moments():
    out = subprocess.run(
        ["node", "--input-type=module", "-e", NODE_READER, "--", str(APP)],
        check=True, capture_output=True, text=True, cwd=ROOT,
    )
    return json.loads(out.stdout)


def voice_files(voice_dir):
    d = Path(voice_dir)
    onnx = sorted(p for p in d.glob("*.onnx") if p.suffix == ".onnx")
    if len(onnx) != 1:
        sys.exit(f"{d}: expected exactly one .onnx model, found {len(onnx)}")
    cfg = Path(str(onnx[0]) + ".json")
    if not cfg.exists():
        sys.exit(f"{d}: missing {cfg.name}")
    return onnx[0], cfg


def model_card(voice_dir):
    card = Path(voice_dir) / "MODEL_CARD"
    return card.read_text(encoding="utf-8").strip() if card.exists() else "(no MODEL_CARD found)"


class Voice:
    def __init__(self, voice_dir):
        self.dir = Path(voice_dir).resolve()
        self.model, self.config = voice_files(self.dir)
        self.name = self.model.name.replace(".onnx", "")
        self.piper = PiperVoice.load(str(self.model), config_path=str(self.config))
        self.sha = hashlib.sha256(self.model.read_bytes()).hexdigest()[:16]
        # Archive name the voice was unpacked from, used to cite the source URL in CREDITS.
        self.source_url = (
            "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/"
            f"vits-piper-{self.name}.tar.bz2"
        )

    def synth(self, text):
        chunks = list(self.piper.synthesize(text, syn_config=SynthesisConfig(length_scale=LENGTH_SCALE)))
        if not chunks:
            raise RuntimeError(f"no audio produced for {text!r}")
        audio = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
        return audio, self.piper.config.sample_rate


def trim(audio, sr):
    thr = 10 ** (SILENCE_DB / 20)
    idx = np.flatnonzero(np.abs(audio) > thr)
    if idx.size == 0:
        raise RuntimeError("clip is silent after synthesis")
    start = max(0, idx[0] - int(START_PAD_S * sr))
    end = min(len(audio), idx[-1] + 1 + int(END_PAD_S * sr))
    return audio[start:end]


def encode(audio, sr, out_path):
    """Two-pass loudnorm: measure first, then apply linear gain so short clips hit the target."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    raw = audio.astype("<f4").tobytes()
    base = f"loudnorm=I={TARGET_LUFS}:TP={TRUE_PEAK_DB}:LRA=11"
    measure = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
         "-af", base + ":print_format=json", "-f", "null", "-"],
        input=raw, capture_output=True, check=True).stderr.decode("utf-8", "replace")
    j = json.loads(measure[measure.rindex("{"):measure.rindex("}") + 1])
    applied = (f"{base}:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}"
               f":measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}"
               f":offset={j['target_offset']}")
    cmd = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
        "-af", applied, "-ac", "1", "-c:a", "libmp3lame", "-b:a", BITRATE, str(out_path),
    ]
    subprocess.run(cmd, input=raw, check=True)


def settings_hash(line_hu, voice):
    payload = {
        "v": SETTINGS_VERSION, "text": line_hu, "voice": voice.name, "model_sha": voice.sha,
        "length_scale": LENGTH_SCALE, "start": START_PAD_S, "end": END_PAD_S,
        "silence_db": SILENCE_DB, "lufs": TARGET_LUFS, "tp": TRUE_PEAK_DB, "bitrate": BITRATE,
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def write_credits(folder, voices):
    lines = [
        "Hungarian voice clips — credits and licence",
        "=" * 44,
        "Generated with Piper (VITS) voices run through piper-tts.",
        "Clips are trimmed, loudness-normalised and re-encoded from the model output.",
        "",
    ]
    for label, v in voices:
        lines += [
            f"Role: {label}",
            f"Voice: {v.name}",
            f"Source archive: {v.source_url}",
            "Model card (verbatim, as shipped with the voice):",
            "-" * 44,
            model_card(v.dir),
            "-" * 44,
            "",
        ]
    (folder / "CREDITS.txt").write_text("\n".join(lines), encoding="utf-8")


def generate(args):
    moments = load_moments()
    targets = [m for m in moments if args.moment in (None, "all", m["id"])]
    if not targets:
        sys.exit(f"no moment named {args.moment!r} in MOMENTS[]")

    parent = Voice(args.voice_dir)
    child = Voice(args.child_voice_dir) if args.child_voice_dir else None
    if child is None:
        log("warning: no --child-voice-dir; child lines will use the parent voice (not distinct)")
    elif child.name == parent.name:
        log("warning: child and parent voice are the same model")

    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    made = skipped = 0
    for m in targets:
        folder = Path(args.out) / m["audio"]
        used = {}
        for line in m["lines"]:
            if "hu" not in line:
                continue
            voice = child if (line.get("who") == "child" and child) else parent
            used.setdefault("child" if voice is child else "parent", voice)
            key = f"{m['id']}.{line['id']}"
            path = folder / f"{line['id']}.mp3"
            h = settings_hash(line["hu"], voice)
            if manifest.get(key) == h and path.exists():
                skipped += 1
                continue
            audio, sr = voice.synth(line["hu"])
            encode(trim(audio, sr), sr, path)
            manifest[key] = h
            made += 1
            log(f"wrote {path.relative_to(ROOT) if path.is_relative_to(ROOT) else path}")
        if used:
            labels = {"parent": "Parent and praise lines", "child": 'Child lines (who:"child")'}
            write_credits(folder, [(labels[k], v) for k, v in used.items()])
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
    log(f"done: {made} written, {skipped} unchanged")


def probe(path):
    dur = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        check=True, capture_output=True, text=True).stdout.strip()
    stats = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    # ebur128 writes a running log then a summary; the summary's last "I:" is integrated
    # loudness, and the last "Peak:" is the true peak (sample peak comes first).
    lufs = tp = None
    for ln in stats.splitlines():
        s = ln.strip()
        if s.startswith("I:"):
            lufs = float(s.split()[1])
        elif s.startswith("Peak:"):
            tp = float(s.split()[1])
    return float(dur), lufs, tp


def check(args):
    folder_root = Path(args.out)
    problems = 0
    for mp3 in sorted(folder_root.glob("*/*.mp3")):
        dur, lufs, tp = probe(mp3)
        size = mp3.stat().st_size
        flags = []
        if not (0.5 <= dur <= 3.0):
            flags.append("duration outside 0.5-3 s")
        if size < 1000:
            flags.append("file too small")
        if tp is None or tp > -1.0:
            flags.append("true peak above -1 dBTP")
        if lufs is None or lufs < -60:
            flags.append("silent")
        problems += len(flags)
        print(f"{mp3.relative_to(ROOT) if mp3.is_relative_to(ROOT) else mp3}\t{dur:.2f}s\t"
              f"{size/1024:.1f} KiB\t{lufs} LUFS\t{tp} dBTP\t{'; '.join(flags) or 'ok'}")
    if problems:
        sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--moment", help="moment id from MOMENTS[] (default: all)")
    ap.add_argument("--voice-dir", default=os.environ.get("HUNGARIAN_VOICE_DIR"),
                    help="unpacked Piper voice directory (or set HUNGARIAN_VOICE_DIR)")
    ap.add_argument("--child-voice-dir", default=os.environ.get("HUNGARIAN_CHILD_VOICE_DIR"),
                    help="second voice for who:\"child\" lines (or HUNGARIAN_CHILD_VOICE_DIR)")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="output root (default public/audio)")
    ap.add_argument("--check", action="store_true", help="only run mechanical checks on existing clips")
    args = ap.parse_args()
    if args.check:
        check(args)
        return
    if not args.voice_dir:
        ap.error("--voice-dir is required (or set HUNGARIAN_VOICE_DIR)")
    generate(args)


if __name__ == "__main__":
    main()
