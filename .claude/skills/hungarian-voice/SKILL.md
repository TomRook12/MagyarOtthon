---
name: hungarian-voice
description: |
  Generates and checks the Hungarian audio clips for MOMENTS[] lines in src/App.jsx using an open-source Piper voice.

  TRIGGER this skill when:
  - A line is added to MOMENTS[] in src/App.jsx, or a line's `hu` text is changed
  - Someone asks for audio, a voice, a recording, a spoken clip, or "say it out loud" for a moment or lesson
  - A moment's `audio` folder needs regenerating, or its clips fail the checks below

  Do NOT use for the pronunciation guide (`pr`) or translation review; those belong to the hungarian-teacher skill.
---

# Hungarian voice clips

Turns each `hu` line in `MOMENTS[]` into `public/audio/<moment.audio>/<line.id>.mp3`, plus a
`CREDITS.txt` in the same folder. The script reads the lines straight from `src/App.jsx`; the
Hungarian text is never copied into the script.

Files:
- `generate.py`: reads MOMENTS, synthesises, trims, loudness-normalises, encodes, writes CREDITS, `--check`.
- `manifest.json` (created on first run, git-ignored): text and settings hash per clip, so unchanged clips are skipped.

## Setup

Needs Python 3, `ffmpeg` and `ffprobe` on PATH, and `node`. The voice models are not in the
repo and must never be committed.

```bash
python3 -m venv ~/.venvs/hungarian-voice
~/.venvs/hungarian-voice/bin/pip install piper-tts numpy

# one directory per voice, each unpacked into its own empty directory
mkdir -p ~/voices/anna && cd ~/voices/anna
curl -sSL -o v.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-hu_HU-anna-medium.tar.bz2
tar -xjf v.tar.bz2 && rm v.tar.bz2
# repeat for berta or imre (about 67 MB each)
```

Do not run any script that came out of a voice archive. Only the `.onnx`, `.onnx.json` and
`MODEL_CARD` files are used. Use `python3 -I` when working with the unpacked files.

## Choosing a voice

Current choice (see the licence section in the generated CREDITS.txt):
- **Parent and `praise` lines:** `anna`.
- **Child lines (`who:"child"`):** `berta`. It must be a different model so the two speakers differ.
  If it is missing the script warns and uses the parent voice for both.

Voices available: `anna`, `berta`, `imre` (all Piper `hu_HU` medium, 22.05 kHz). Swap a voice only
after a human has listened to both candidates on the same lines. Pitch-shifting a voice to
make a child voice is not implemented; only do it if someone has listened and it sounds clean.

Before adopting any voice, read its `MODEL_CARD` and record the licence and dataset wording
in the CREDITS. If the card is unclear or says non-commercial, stop and say so; do not guess.

### Licence

The Hungarian recordings behind all three voices are CC0. The models were fine-tuned from Piper's
English `lessac` voice, whose data has a research licence that rules out commercial use
(https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html). Whether that
carries over to clips made with a fine-tuned voice is not settled. Treat these clips as
**non-commercial**: fine for this app, which is not monetised (`CLAUDE.md`). If that ever changes,
replace the clips first.

## Generate

```bash
# one moment
python3 .claude/skills/hungarian-voice/generate.py --moment bath-in \
  --voice-dir ~/voices/anna/vits-piper-hu_HU-anna-medium \
  --child-voice-dir ~/voices/berta/vits-piper-hu_HU-berta-medium

# every moment (environment variables avoid repeating the paths)
export HUNGARIAN_VOICE_DIR=~/voices/anna/vits-piper-hu_HU-anna-medium
export HUNGARIAN_CHILD_VOICE_DIR=~/voices/berta/vits-piper-hu_HU-berta-medium
python3 .claude/skills/hungarian-voice/generate.py
```

Output settings (in the script, not the command line): mono, 64 kbps MP3, `length_scale` 1.1
(slightly slower), silence trimmed to about 80 ms before and 150 ms after speech, two-pass
loudnorm towards -16 LUFS with a -1.5 dBTP ceiling. Bump `SETTINGS_VERSION` in the script to
regenerate everything after changing any of them.

A run prints `wrote …` for new clips and `done: N written, M unchanged`. Editing one line's `hu`
regenerates only that clip.

## Check

```bash
python3 .claude/skills/hungarian-voice/generate.py --check
```

Prints duration, size, integrated loudness and true peak per clip, and exits non-zero if a clip is
outside 0.5–3 s, under 1 KB, silent, or above -1 dBTP. Run it after every generate.

Transcription check: optional. It needs an open recogniser whose model is reachable. Hugging Face
hosts most models and may be blocked; if so, skip it and say so in the report.

## What this cannot tell you

- **Whether it sounds right.** Nobody has listened to these clips. A person who speaks Hungarian
  must listen to each clip, on a phone speaker, and judge stress, vowel length and warmth.
- Whether the child and parent voices are distinct enough to a child. Only a listen can settle that.
- Whether the loudness feels even across clips. Short clips do not reach -16 LUFS exactly
  (current range is about -16.4 to -18.8 LUFS), because the true-peak ceiling limits gain.
- Whether a clip matches its cue, or whether a child will understand it. That is a product judgement.

## When a line changes

Changing `hu` changes the clip. Regenerate with this skill, run `--check`, and ask for a listen.
The hungarian-teacher skill must review the new `hu` before this runs.
