#!/usr/bin/env python3
"""Generate Hungarian audio clips for MOMENTS[] lines in src/content/.

Reads the lines from src/content/ (never duplicated here), synthesises each `hu` string with an
open Piper voice, optionally picks the take that an offline Whisper recogniser transcribes
exactly, trims silence, loudness-normalises and writes mono MP3 clips to
public/audio/<moment.audio>/<line.id>.mp3, plus a CREDITS.txt per moment folder.

  python3 .claude/skills/hungarian-voice/generate.py --voice-dir DIR --child-voice-dir DIR --recogniser DIR
  python3 .claude/skills/hungarian-voice/generate.py --moment bath-in --voice-dir DIR   # one take, unchecked
  python3 .claude/skills/hungarian-voice/generate.py --check --recogniser DIR          # checks + transcripts
  python3 .claude/skills/hungarian-voice/generate.py --stage s2 --voice-dir DIR --child-voice-dir DIR --recogniser DIR
  python3 .claude/skills/hungarian-voice/generate.py --words --voice-dir DIR --recogniser DIR  # word clips

--words reads WORDS and WORD_LESSONS from src/content/ and writes public/audio/words/<id>.mp3 for every
WORDS entry and every WORD_LESSONS phrase without a `clip` field (phrase ids such as p-dinner-words-2).

Requires: python3 with piper-tts, numpy and (for --recogniser) sherpa-onnx; ffmpeg and ffprobe
on PATH; node. Keep it to --threads 2 on small machines and run long jobs in the background.
Skips a clip when its text, voice, settings and the existing file all match the manifest.
"""
import argparse
import copy
import glob
import hashlib
import json
import os
import re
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
CONTENT = ROOT / "src" / "content" / "index.mjs"
DEFAULT_OUT = ROOT / "public" / "audio"
MANIFEST = HERE / "manifest.json"          # beside the script, never inside public/

# Who speaks and which voice says each line, and the speech settings, come from src/shared/people.mjs: the
# same file the app reads for the names and sides on screen. Read through node, as the content is.
PEOPLE_FILE = ROOT / "src" / "shared" / "people.mjs"
PEOPLE_READER = r"""
import { pathToFileURL } from "url";
const m = await import(pathToFileURL(process.argv[1]).href);
process.stdout.write(JSON.stringify({PEOPLE: m.PEOPLE, VOICES: m.VOICES, NORMAL_SPEED: m.NORMAL_SPEED, SLOWED: m.SLOWED}));
"""


def load_people():
    out = subprocess.run(["node", "--input-type=module", "-e", PEOPLE_READER, "--", str(PEOPLE_FILE)],
                         check=True, capture_output=True, text=True, cwd=ROOT)
    return json.loads(out.stdout)


PEOPLE_DATA = load_people()
OUT_SR = 22050
PARENT_LENGTH_SCALE = PEOPLE_DATA["VOICES"]["parent"]["lengthScale"]   # >1 is slower; slower speech for a beginner
CHILD_LENGTH_SCALE = PEOPLE_DATA["VOICES"]["child"]["lengthScale"]     # longer raw speech, so the sped-up child clip stays about 1 s or more
CHILD_PITCH_UP = PEOPLE_DATA["VOICES"]["child"]["pitchUp"]             # child: samples declared at 1.25x rate (higher and faster), then resampled
PAD_SHORT_S = 0.5           # clips shorter than this are padded with silence for loudnorm, then cut
START_PAD_S = 0.08          # silence kept before speech
END_PAD_S = 0.15            # silence kept after speech
SILENCE_DB = -45.0          # quieter than this (relative to full scale) counts as silence
TARGET_LUFS = -16.0
TRUE_PEAK_DB = -1.5         # headroom under the -1 dBTP ceiling
BITRATE = "64k"
TAKES = 12                  # takes per line when a recogniser is used
# Piper variation grid: 4 noise_scale x 3 noise_w = 12 distinct takes.
NOISE_GRID = [(ns, nw) for ns in (0.5, 0.667, 0.8, 0.9) for nw in (0.6, 0.8, 1.0)]
# Extra takes for SOUND_WORDS only, tried when the first TAKES do not verify. Not in the settings hash.
EXTRA_NOISE_GRID = [(ns, nw) for ns in (0.45, 0.55, 0.75, 0.95) for nw in (0.5, 0.7, 0.9)]
# Spelling pairs a recogniser may write for one spoken word; applied to both sides of the comparison.
ASR_SPELLING_EQUIVALENTS = [("gd", "kd")]   # "csukd" is said, and often transcribed, as "csugd"
SETTINGS_VERSION = 4        # bump to force every clip to regenerate
MIN_DUR_S = 0.5             # --check: shortest clip for moment folders
WORDS_MIN_DUR_S = 0.25      # --check: very short words (a, én, jó) can be under 0.5 s
WORDS_DIR_NAME = "words"    # public/audio/words/ for --words

# The course content is plain ES modules under src/content/, so node can import it as it is.
NODE_READER = r"""
import { pathToFileURL } from "url";
const m = await import(pathToFileURL(process.argv[1]).href);
process.stdout.write(JSON.stringify({MOMENTS: m.MOMENTS, WORDS: m.WORDS, WORD_LESSONS: m.WORD_LESSONS,
  SOUND_WORDS: m.SOUND_WORDS, SENTENCES: m.SENTENCES, CHATS: m.CHATS, STORIES: m.STORIES, TALKS: m.TALKS}));
"""


def log(msg):
    print(msg, file=sys.stderr, flush=True)


def load_app():
    out = subprocess.run(["node", "--input-type=module", "-e", NODE_READER, "--", str(CONTENT)],
                         check=True, capture_output=True, text=True, cwd=ROOT)
    return json.loads(out.stdout)


def load_moments():
    return load_app()["MOMENTS"]


def word_lines(app):
    """Pseudo-moment lines for --words: every WORDS entry, then every phrase without a `clip`,
    then every SOUND_WORDS entry (flagged `sound`: they get extra takes when the first ones fail)."""
    lines = [{"id": w["id"], "hu": w["hu"]} for w in app["WORDS"] if "audio" not in w]
    for lesson in app["WORD_LESSONS"]:
        lines += [{"id": p["id"], "hu": p["hu"]} for p in lesson["phrases"]
                  if "clip" not in p and "audio" not in p]
    lines += [{"id": s["id"], "hu": s["hu"], "sound": True} for s in app.get("SOUND_WORDS", [])]
    ids = [l["id"] for l in lines]
    dupes = sorted({i for i in ids if ids.count(i) > 1})
    if dupes:
        sys.exit(f"duplicate word clip ids in src/content/: {dupes}")
    return lines


def stage_lines(app, folder):
    """Every clip in a Stage's folder: its words, its sentences, and the lines of its chats and stories."""
    lines = [{"id": w["id"], "hu": w["hu"]} for w in app["WORDS"] if w.get("audio") == folder]
    lines += [{"id": p["id"], "hu": p["hu"]} for p in app["SENTENCES"] if p.get("audio") == folder and "clip" not in p]
    normal = folder in PEOPLE_DATA["NORMAL_SPEED"]      # heard lines at normal speed, not a beginner's
    for kind in ("CHATS", "STORIES", "TALKS"):
        for item in app[kind]:
            if item["audio"] == folder:
                lines += [{"id": x["id"], "hu": x["hu"], "who": x["who"], "normal": normal and kind != "TALKS"} for x in item["lines"]]
    # Built lines are named after what is said, so two stories may share a clip. The same id with other words is a mistake.
    once = {}
    for x in lines:
        if once.setdefault(x["id"], x)["hu"] != x["hu"]:
            sys.exit(f"clip id {x['id']} in {folder} names two different lines")
    return list(once.values())


def at_normal_speed(voice):
    fast = copy.copy(voice)
    fast.length_scale = voice.length_scale / PEOPLE_DATA["SLOWED"]
    return fast


def ffmpeg_resample(audio, sr_in, sr_out):
    if sr_in == sr_out:
        return audio
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(sr_in), "-ac", "1",
         "-i", "pipe:0", "-f", "f32le", "-ar", str(sr_out), "-ac", "1", "pipe:1"],
        input=audio.astype("<f4").tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype="<f4").astype(np.float32)


def trim(audio, sr):
    thr = 10 ** (SILENCE_DB / 20)
    idx = np.flatnonzero(np.abs(audio) > thr)
    if idx.size == 0:
        raise RuntimeError("clip is silent after synthesis")
    start = max(0, idx[0] - int(START_PAD_S * sr))
    end = min(len(audio), idx[-1] + 1 + int(END_PAD_S * sr))
    return audio[start:end]


def voice_files(voice_dir):
    d = Path(voice_dir)
    onnx = sorted(d.glob("*.onnx"))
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
    def __init__(self, voice_dir, length_scale, pitch_up=1.0):
        self.dir = Path(voice_dir).resolve()
        self.model, self.config = voice_files(self.dir)
        self.name = self.model.name.replace(".onnx", "")
        self.piper = PiperVoice.load(str(self.model), config_path=str(self.config))
        self.sha = hashlib.sha256(self.model.read_bytes()).hexdigest()[:16]
        self.length_scale = length_scale
        self.pitch_up = pitch_up
        self.source_url = ("https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/"
                           f"vits-piper-{self.name}.tar.bz2")

    def take(self, text, k, grid=NOISE_GRID):
        """One take at OUT_SR, trimmed. k picks a (noise_scale, noise_w) pair from grid."""
        ns, nw = grid[k % len(grid)]
        cfg = SynthesisConfig(length_scale=self.length_scale, noise_scale=ns, noise_w_scale=nw)
        chunks = list(self.piper.synthesize(text, syn_config=cfg))
        if not chunks:
            raise RuntimeError(f"no audio produced for {text!r}")
        audio = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
        sr = self.piper.config.sample_rate
        if self.pitch_up != 1.0:
            # Declare the samples at a higher rate: pitch and speed both rise by pitch_up.
            audio = ffmpeg_resample(audio, int(round(sr * self.pitch_up)), OUT_SR)
        else:
            audio = ffmpeg_resample(audio, sr, OUT_SR)
        return trim(audio, OUT_SR), (ns, nw)


class Recogniser:
    """Offline Whisper via sherpa-onnx. DIR must hold *encoder*.onnx, *decoder*.onnx and *tokens.txt."""

    def __init__(self, model_dir, threads=2):
        import sherpa_onnx
        d = Path(model_dir)

        def pick(pat):
            found = sorted(glob.glob(str(d / pat)))
            return found[0] if found else None
        enc, dec, tok = pick("*encoder*.onnx"), pick("*decoder*.onnx"), pick("*tokens.txt")
        if not (enc and dec and tok):
            sys.exit(f"{d}: need *encoder*.onnx, *decoder*.onnx and *tokens.txt")
        self.r = sherpa_onnx.OfflineRecognizer.from_whisper(
            encoder=enc, decoder=dec, tokens=tok, language="hu", task="transcribe", num_threads=threads)

    def text(self, audio, sr=OUT_SR):
        s = self.r.create_stream()
        pad_in, pad_out = np.zeros(int(sr * 0.4), np.float32), np.zeros(int(sr * 0.6), np.float32)
        s.accept_waveform(sr, np.concatenate([pad_in, audio.astype(np.float32), pad_out]))
        self.r.decode_stream(s)
        return s.result.text.strip()


def norm(text):
    t = " ".join(re.sub(r"[^\w ]", " ", text.lower()).split())
    for a, b in ASR_SPELLING_EQUIVALENTS:
        t = t.replace(a, b)
    return t


def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def synth_takes(voice, text, recogniser, grid=NOISE_GRID, count=None):
    """(audio, noise, transcript) for each take; one unchecked take when there is no recogniser."""
    out = []
    for k in range(count or (TAKES if recogniser else 1)):
        audio, noise = voice.take(text, k, grid)
        out.append((audio, noise, None))
    return out


def transcripts(takes, recogniser):
    """Fills in what the recogniser hears in every take."""
    return [(a, n, recogniser.text(a) if t is None else t) for a, n, t in takes]


def respell(text):
    """Synthesis-only respelling: word-final 'kd' is said as 'gd' (csukd -> csugd)."""
    return re.sub(r"kd\b", "gd", text)


def choose_take(takes, text, recogniser):
    """takes: list of (audio, noise, transcript). Returns (audio, info, verified)."""
    durs = [len(a) / OUT_SR for a, _, _ in takes]
    median = float(np.median(durs))

    def closest(idx):
        return min(idx, key=lambda i: abs(durs[i] - median))
    if recogniser is None:
        i = closest(range(len(takes)))
        return takes[i][0], {"take": i, "transcript": None}, False
    target = norm(text)
    exact = [i for i, (_, _, t) in enumerate(takes) if norm(t) == target]
    if exact:
        i = closest(exact)
        return takes[i][0], {"take": i, "transcript": takes[i][2]}, True
    best = min(range(len(takes)), key=lambda i: (edit_distance(norm(takes[i][2]), target),
                                                 abs(durs[i] - median)))
    dist = edit_distance(norm(takes[best][2]), target)
    log(f"  WARNING: no take transcribed as {text!r}; kept take {best} "
        f"(transcript {takes[best][2]!r}, edit distance {dist}). Listen before shipping.")
    return takes[best][0], {"take": best, "transcript": takes[best][2]}, False


def choose_verified(takes, text, recogniser, path):
    """Like choose_take, but accepts a take only when the ENCODED MP3 transcribes exactly.

    Loudness normalisation and MP3 coding can change a transcript, so candidates are checked
    on the file that will ship. Falls back to choose_take (flagged unverified) if none passes."""
    durs = [len(a) / OUT_SR for a, _, _ in takes]
    median = float(np.median(durs))
    target = norm(text)
    # Nearest to the median length first, listening to one take at a time: the first that passes is the one kept.
    for i in sorted(range(len(takes)), key=lambda i: abs(durs[i] - median)):
        encode(takes[i][0], path)
        final = recogniser.text(pcm16k(path), sr=16000)
        if norm(final) == target:
            return takes[i][0], {"take": i, "transcript": final}, True
        takes[i] = (takes[i][0], takes[i][1], final)
    return choose_take(transcripts(takes, recogniser), text, recogniser)


def pcm16k(path):
    out = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "f32le", "-ar", "16000",
                          "-ac", "1", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32)


def encode(audio, out_path):
    """Two-pass loudnorm: measure, then apply linear gain so short clips reach the target."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    raw = audio.astype("<f4").tobytes()
    base = f"loudnorm=I={TARGET_LUFS}:TP={TRUE_PEAK_DB}:LRA=11"
    # loudnorm cannot measure less than about 0.4 s ("Numerical result out of range"). Short words get
    # trailing silence for the measurement and the pass; gating ignores silence, so the gain is the same.
    # Clips of PAD_SHORT_S or more are unchanged.
    n = len(audio)
    dur_args = []
    if n < int(PAD_SHORT_S * OUT_SR):
        raw = (audio.astype("<f4").tobytes() + np.zeros(int(PAD_SHORT_S * OUT_SR) - n, "<f4").tobytes())
        dur_args = ["-t", f"{n / OUT_SR:.6f}"]
    measure = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(OUT_SR), "-ac", "1", "-i", "pipe:0",
         "-af", base + ":print_format=json", "-f", "null", "-"],
        input=raw, capture_output=True, check=True).stderr.decode("utf-8", "replace")
    j = json.loads(measure[measure.rindex("{"):measure.rindex("}") + 1])
    applied = (f"{base}:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}"
               f":measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}"
               f":offset={j['target_offset']}")
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(OUT_SR), "-ac", "1",
         "-i", "pipe:0", "-af", applied, *dur_args, "-ac", "1", "-ar", str(OUT_SR), "-c:a", "libmp3lame",
         "-b:a", BITRATE, str(out_path)],
        input=raw, check=True)


def settings_hash(text, voice, takes_on):
    payload = {
        "v": SETTINGS_VERSION, "text": text, "voice": voice.name, "model_sha": voice.sha,
        "length_scale": voice.length_scale, "pitch_up": voice.pitch_up,
        "takes": (TAKES, NOISE_GRID) if takes_on else 1, "out_sr": OUT_SR,
        "start": START_PAD_S, "end": END_PAD_S, "silence_db": SILENCE_DB,
        "lufs": TARGET_LUFS, "tp": TRUE_PEAK_DB, "bitrate": BITRATE, "respell": "kd->gd fallback",
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True, default=str).encode()).hexdigest()


def write_credits(folder, voices, respelt_ids):
    lines = [
        "Hungarian voice clips — credits and licence",
        "=" * 44,
        "Generated with Piper (VITS) voices run through piper-tts.",
        "Clips are trimmed, loudness-normalised and re-encoded from the model output.",
        "Takes were chosen by transcription with Whisper turbo (int8 ONNX export, run via sherpa-onnx).",
        "",
    ]
    if respelt_ids:
        lines += [f"Respelled for synthesis (the recogniser transcribes the original, the voice says the "
                  f"same sound): {', '.join(respelt_ids)}. Only word-final 'kd' is written 'gd'.", ""]
    for label, v, desc in voices:
        lines += [
            f"Role: {label}",
            f"Voice: {v.name}",
            f"Settings: {desc}",
            f"Source archive: {v.source_url}",
            "Model card (verbatim, as shipped with the voice):",
            "-" * 44,
            model_card(v.dir),
            "-" * 44,
            "",
        ]
    (folder / "CREDITS.txt").write_text("\n".join(lines), encoding="utf-8")


def generate(args):
    if args.stage:
        targets = [{"id": args.stage, "audio": args.stage, "credit": "Words, sentences and parent lines",
                    "lines": stage_lines(load_app(), args.stage)}]
        if args.part:   # "2/3": every third line, starting from the second
            k, n = map(int, args.part.split("/"))
            sentences = [x for x in targets[0]["lines"] if " " in x["hu"]]   # lone words are cut_words.py's job
            targets[0]["lines"] = sentences[k - 1::n]
    elif args.words:
        # Same pipeline as a moment: one pseudo-moment whose folder is public/audio/words.
        targets = [{"id": WORDS_DIR_NAME, "audio": WORDS_DIR_NAME, "credit": "Word and phrase clips",
                    "lines": word_lines(load_app())}]
    else:
        moments = load_moments()
        targets = [m for m in moments if args.moment in (None, "all", m["id"])]
        if not targets:
            sys.exit(f"no moment named {args.moment!r} in MOMENTS[]")

    parent = Voice(args.voice_dir, PARENT_LENGTH_SCALE)
    child = Voice(args.child_voice_dir, CHILD_LENGTH_SCALE, CHILD_PITCH_UP) if args.child_voice_dir else None
    # Grown-ups who are not the learner (from Stage 4). A woman is the child's voice model at its own pitch.
    others = {who: Voice(d, PEOPLE_DATA["VOICES"][who]["lengthScale"]) if d else None
              for who, d in (("man", args.man_voice_dir), ("woman", args.woman_voice_dir or args.child_voice_dir))}
    if child is None:
        log("warning: no --child-voice-dir; child lines will use the parent voice (not distinct)")
    elif child.name == parent.name:
        log("warning: child and parent voice are the same model")
    recogniser = Recogniser(args.recogniser, args.threads) if args.recogniser else None
    if recogniser is None:
        log("note: no --recogniser; each clip is a single take and is NOT checked against its text")

    MANIFEST = HERE / f"manifest.{args.part.replace('/', 'of')}.json" if args.part else globals()["MANIFEST"]   # one per part
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    made = skipped = not_verified = 0
    # --new leaves alone the lines that failed every try before. To try one again, delete its line in no-clip.txt.
    listed = ROOT / "docs/curriculum/lessons/no-clip.txt"
    no_clip = {l.split(" ")[0] for l in listed.read_text().splitlines()} if listed.exists() else set()
    takes_on = recogniser is not None
    for m in targets:
        folder = Path(args.out) / m["audio"]
        used = {}
        for line in m["lines"]:
            if "hu" not in line:
                continue
            who = PEOPLE_DATA["PEOPLE"].get(line.get("who"), {}).get("voice", "parent")
            if who in others and others[who] is None:
                sys.exit(f"{m['id']}.{line['id']} is said by a {who}: give --{who}-voice-dir")
            voice = others[who] if who in others else child if who == "child" and child is not None else parent
            used.setdefault(who if voice is not parent else "parent", voice)
            if line.get("normal"):
                voice = at_normal_speed(voice)
            key = f"{m['id']}.{line['id']}"
            path = folder / f"{line['id']}.mp3"
            if args.new and (path.exists() or f"{m['audio']}/{line['id']}" in no_clip):
                skipped += 1
                continue
            h = settings_hash(line["hu"], voice, takes_on)
            entry = manifest.get(key) if isinstance(manifest.get(key), dict) else {}
            # Words folder: an existing clip with the same text is kept even if unverified. Synthesis is
            # deterministic, so a retry would give the same take; it is reported from the manifest instead.
            kept_unverified = folder.name == WORDS_DIR_NAME
            if entry.get("hash") == h and path.exists() and (not takes_on or entry.get("verified") or kept_unverified):
                skipped += 1
                continue
            takes = synth_takes(voice, line["hu"], recogniser)
            respelt = False
            if takes_on:
                audio, info, ok = choose_verified(takes, line["hu"], recogniser, path)
                if not ok and line.get("sound"):
                    # SOUND_WORDS: teach the exact vowel, so try more takes before giving up.
                    takes = takes + synth_takes(voice, line["hu"], recogniser, grid=EXTRA_NOISE_GRID)
                    audio, info, ok = choose_verified(takes, line["hu"], recogniser, path)
                if not ok and respell(line["hu"]) != line["hu"]:
                    # Fallback only: a respelling the voice says the same way, verified the same way.
                    alt = synth_takes(voice, respell(line["hu"]), recogniser)
                    a2, i2, ok2 = choose_verified(alt, line["hu"], recogniser, path)
                    if ok2:
                        audio, info, ok, respelt = a2, i2, ok2, True
                        log(f"  {key}: original spelling never verified; used respelling {respell(line['hu'])!r}")
            else:
                audio, info, ok = choose_take(takes, line["hu"], recogniser)
            info["respelt"] = respelt
            if ok and takes_on:
                info["shipped_transcript"] = info["transcript"]   # choose_verified listened to this very file
            else:
                encode(audio, path)
            if takes_on and not ok:
                # Read back the file that ships, in a fresh stream, and record what it says.
                shipped = recogniser.text(pcm16k(path), sr=16000)
                ok = norm(shipped) == norm(line["hu"])
                info["shipped_transcript"] = shipped
            not_verified += 0 if (ok or not takes_on) else 1
            manifest[key] = {"hash": h, "verified": ok, "duration": round(len(audio) / OUT_SR, 3), **info}
            MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
            made += 1
            log(f"wrote {path.relative_to(ROOT)} take={info['take']} verified={ok} respelt={respelt} "
                f"transcript={info['transcript']!r}")
        if used:
            labels = {"parent": m.get("credit", "Parent and praise lines"), "child": 'Child lines (who:"child")',
                      "man": "Men's lines (who:\"man\")", "woman": "Women's lines (who:\"woman\")"}
            desc = {"parent": f"length_scale {PARENT_LENGTH_SCALE}, no pitch change",
                    "child": f"length_scale {CHILD_LENGTH_SCALE}, samples played at {CHILD_PITCH_UP}x rate",
                    **{w: f"length_scale {PEOPLE_DATA['VOICES'][w]['lengthScale']}, no pitch change" for w in others}}
            respelt_ids = [l["id"] for l in m["lines"] if manifest.get(f"{m['id']}.{l['id']}", {}).get("respelt")]
            if not args.part or args.part.startswith("1/"):
              write_credits(folder, [(labels[k], v, desc[k]) for k, v in used.items()], respelt_ids)
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
    log(f"done: {made} written, {skipped} unchanged, {not_verified} not transcription-verified")


def median_pitch(audio, sr=16000):
    """Median pitch in Hz over voiced frames, by autocorrelation (same method as pitch.py)."""
    p = []
    for i in range(0, len(audio) - 640, 160):
        w = audio[i:i + 640] * np.hanning(640)
        if np.sqrt((w ** 2).mean()) < .03:
            continue
        c = np.correlate(w, w, "full")[639:]
        k = 40 + np.argmax(c[40:200])
        if c[k] > .5 * c[0]:
            p.append(sr / k)
    return round(float(np.median(p))) if p else None


def probe(path):
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                          str(path)], check=True, capture_output=True, text=True).stdout.strip()
    stats = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true",
                            "-f", "null", "-"], capture_output=True, text=True).stderr
    # The summary's last "I:" is integrated loudness; the last "Peak:" is the true peak.
    lufs = tp = None
    for ln in stats.splitlines():
        s = ln.strip()
        if s.startswith("I:"):
            lufs = float(s.split()[1])
        elif s.startswith("Peak:"):
            tp = float(s.split()[1])
    return float(dur), lufs, tp


def check(args):
    problems = 0
    recogniser = Recogniser(args.recogniser, args.threads) if args.recogniser else None
    for mp3 in sorted(Path(args.out).glob("*/*.mp3")):
        dur, lufs, tp = probe(mp3)
        size = mp3.stat().st_size
        pcm = pcm16k(mp3)
        pitch = median_pitch(pcm)
        flags = []
        min_dur = WORDS_MIN_DUR_S if mp3.parent.name == WORDS_DIR_NAME else MIN_DUR_S
        if not (min_dur <= dur <= 3.0):
            flags.append(f"duration outside {min_dur}-3 s")
        if size < 1000:
            flags.append("file too small")
        if tp is None or tp > -1.0:
            flags.append("true peak above -1 dBTP")
        if lufs is None or lufs < -60:
            flags.append("silent")
        text = recogniser.text(pcm, sr=16000) if recogniser else None
        problems += len(flags)
        print(f"{mp3.relative_to(ROOT)}\t{dur:.2f}s\t{size / 1024:.1f} KiB\t{lufs} LUFS\t{tp} dBTP\t"
              f"pitch {pitch} Hz\t" + (f"asr {text!r}\t" if recogniser else "") + ("; ".join(flags) or "ok"),
              flush=True)
    if problems:
        sys.exit(1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--moment", help="moment id from MOMENTS[] (default: all)")
    ap.add_argument("--voice-dir", default=os.environ.get("HUNGARIAN_VOICE_DIR"),
                    help="unpacked Piper voice directory (or set HUNGARIAN_VOICE_DIR)")
    ap.add_argument("--child-voice-dir", default=os.environ.get("HUNGARIAN_CHILD_VOICE_DIR"),
                    help="second voice for who:\"child\" lines (or HUNGARIAN_CHILD_VOICE_DIR)")
    ap.add_argument("--man-voice-dir", default=os.environ.get("HUNGARIAN_MAN_VOICE_DIR"),
                    help="voice for who:\"man\" lines, Stage 4 on: imre (or HUNGARIAN_MAN_VOICE_DIR)")
    ap.add_argument("--woman-voice-dir", default=os.environ.get("HUNGARIAN_WOMAN_VOICE_DIR"),
                    help="voice for who:\"woman\" lines, Stage 4 on (default: the child's voice, at its own pitch)")
    ap.add_argument("--recogniser", default=os.environ.get("HUNGARIAN_ASR_DIR"),
                    help="sherpa-onnx Whisper directory; enables take selection (or HUNGARIAN_ASR_DIR)")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="output root (default public/audio)")
    ap.add_argument("--threads", type=int, default=2, help="recogniser threads (default 2)")
    ap.add_argument("--check", action="store_true", help="only run checks on existing clips")
    ap.add_argument("--stage", help="a Stage's clip folder, such as s2: words, sentences, chats and stories")
    ap.add_argument("--new", action="store_true", help="only make clips that have no file yet")
    ap.add_argument("--part", help="with --stage: do part K of N at the same time as the others, such as 1/3. Skips lone words")
    ap.add_argument("--words", action="store_true",
                    help="make public/audio/words/ from WORDS and phrases without a clip (not with --moment)")
    args = ap.parse_args()
    if args.check:
        check(args)
        return
    if args.words and args.moment:
        ap.error("--words and --moment are separate runs")
    if not args.voice_dir:
        ap.error("--voice-dir is required (or set HUNGARIAN_VOICE_DIR)")
    generate(args)


if __name__ == "__main__":
    main()
