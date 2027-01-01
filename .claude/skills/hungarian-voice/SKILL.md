---
name: hungarian-voice
description: |
  Generates and checks the Hungarian audio clips for MOMENTS[] lines in src/content/ using open-source Piper voices, choosing takes with an offline Whisper recogniser.

  TRIGGER this skill when:
  - A line is added to MOMENTS[] in src/content/stage-1.mjs (or a Stage's WORDS, SENTENCES, CHATS or STORIES), or a line's `hu` text is changed
  - Someone asks for audio, a voice, a recording, a spoken clip, or "say it out loud" for a moment or lesson
  - A moment's `audio` folder needs regenerating, or its clips fail the checks below

  Do NOT use for the pronunciation guide (`pr`) or translation review; those belong to the hungarian-teacher skill.
---

# Hungarian voice clips

Turns each `hu` line in `MOMENTS[]` into `public/audio/<moment.audio>/<line.id>.mp3`, plus a
`CREDITS.txt` in the same folder. The script reads the lines from `src/content/`; the Hungarian
text is never copied into the script.

Files:
- `generate.py`: reads MOMENTS, synthesises takes, picks one by transcription, trims, loudness-normalises, encodes, writes CREDITS, and runs `--check`.
- `manifest.json` (created on first run, git-ignored): per-clip hash, verification result, chosen take, and transcripts.

## Setup

Needs Python 3, `ffmpeg` and `ffprobe` on PATH, and `node`. Voice models and the recogniser are
not in the repo and must never be committed.

```bash
python3 -m venv ~/.venvs/hungarian-voice
~/.venvs/hungarian-voice/bin/pip install piper-tts numpy sherpa-onnx

# Voices: one directory per voice, each unpacked into its own empty directory
mkdir -p ~/voices/anna && cd ~/voices/anna
curl -sSL -o v.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-hu_HU-anna-medium.tar.bz2
tar -xjf v.tar.bz2 && rm v.tar.bz2          # berta and imre the same way
```

Recogniser: a directory with `*encoder*.onnx`, `*decoder*.onnx` and `*tokens.txt` for the
sherpa-onnx Whisper turbo int8 export. Unpack it into its own empty directory. Hugging Face may be
blocked; if so, use a copy that is already on the machine.

Do not run any script that came out of a voice or recogniser archive. Use `python3 -I` when working
with the unpacked files.

## Choosing a voice

- **Parent and `praise` lines:** `anna`. Across the five parent lines of bath-in, anna matched
  29 of 60 takes exactly; imre matched 16 and berta 20.
- **Child lines (`who:"child"`):** `berta`, played back at 1.25x (see below).

- **Other grown-ups, from Stage 4:** `man` is `imre`, `woman` is `berta` at its own pitch. Pass `--man-voice-dir`. The name on
  the line picks the voice, from `SPEAKERS` in `src/shared/people.mjs`; the build stops at a name that is not there.

Voices available: `anna`, `berta`, `imre` (Piper `hu_HU` medium, 22.05 kHz). Before changing a
voice, score it: run the parent lines through the recogniser and compare exact-match counts.

Licence: read each `MODEL_CARD` (the script copies it verbatim into CREDITS.txt). The cards for
anna and berta name the dataset as CC0; they do not state the licence of the upstream base model
(lessac). If a card is unclear or non-commercial, say so and do not ship that voice.

## Generate

```bash
python3 .claude/skills/hungarian-voice/generate.py --moment bath-in \
  --voice-dir ~/voices/anna/vits-piper-hu_HU-anna-medium \
  --child-voice-dir ~/voices/berta/vits-piper-hu_HU-berta-medium \
  --recogniser ~/recognisers/whisper-turbo --threads 2
```

Environment variables `HUNGARIAN_VOICE_DIR`, `HUNGARIAN_CHILD_VOICE_DIR` and `HUNGARIAN_ASR_DIR`
replace the flags. Without `--recogniser` the script makes one take per line and does not check it
(it says so). Run long jobs in the background (`nohup ... &`), with `--threads 2`.

### How a take is chosen

1. Each line is synthesised up to 12 times. Piper's output varies between runs, so each take uses a
   different `noise_scale` / `noise_w` pair from a fixed grid of 12.
2. Each take goes through the same pipeline as the shipped clip (speed, trim, resample) and is
   transcribed.
3. Takes are tried one at a time, closest to the median duration first. Each is encoded to MP3 and
   the **MP3 file** is transcribed. The first one that matches the line is kept.
   The check is on the file that ships, because loudness normalisation and MP3 coding can change a
   transcript.
4. **Respelling fallback.** Only if no take verifies for the original spelling: the line is
   synthesised with word-final `kd` written `gd` (`csukd` -> `csugd`), which the voice says the same
   way, and the same verification runs. A clip made this way is recorded as `respelt`, and CREDITS.txt
   names it.
5. If nothing verifies, the take closest to the line (by edit distance) is kept, the manifest records
   `verified: false`, and the script prints a warning. Treat that clip as not ready.

Transcript comparison is on lowercase words with punctuation removed, plus the `gd`/`kd` spelling
equivalence. The script never fudges a match.

### Child voice

The child voice is the same model family, sped up and raised: synthesis uses `length_scale` 2.25
(longer raw speech) and the samples are declared at 1.25x the rate and resampled to 22.05 kHz. That
makes the clip higher and quicker, and leaves it about 1.1-1.2 s long. The script keeps the parent
median pitch below the child's by at least 25%; `--check` prints the median pitch of each clip so
you can compare.

### Settings (in the script)

Mono, 64 kbps MP3, `length_scale` 1.3 for the parent (slower than the default, for beginners),
silence trimmed to about 80 ms before and 150 ms after speech, two-pass loudnorm towards -16 LUFS with
a -1.5 dBTP ceiling. Bump `SETTINGS_VERSION` to regenerate every clip after changing any of these.

Skipping: a clip is skipped only when its text, voice and settings are unchanged, the file exists, and
(with a recogniser) its manifest entry says it was verified. Editing one line's `hu` regenerates only
that clip.

## Check

```bash
python3 .claude/skills/hungarian-voice/generate.py --check --recogniser ~/recognisers/whisper-turbo
```

Prints, per clip: duration, size, integrated loudness, true peak, median pitch, and the transcript of
the shipped MP3. It exits non-zero if a clip is outside 0.5-3 s, under 1 KB, silent, or above -1 dBTP.
Compare each transcript with the line's `hu`; a mismatch is a clip to fix or listen to.

## Stages

`--stage s2` makes the clips for one Stage's folder, `public/audio/s2/`: its `WORDS`, its `SENTENCES` without a `clip`, and the lines of its `CHATS` and `STORIES`. Lone words (no space in `hu`) are included only when `--part` is not used.

Folders in `NORMAL_SPEED` (`src/shared/people.mjs`, from Stage 8) have their chat and story lines said at normal speed. The app's "Slower" button slows the same clip down.

`--new` makes only the clips that have no file yet. It also skips lines listed in `no-clip.txt`; delete a line there to try it again. Use it for Stages built from drafts: their ids come from the Hungarian text, so a changed line gets a new name and
an unchanged one is never remade. Two chats that say the same line share one clip. Without `--new`, a fresh machine has no manifest and would remake everything.
A clip that fails every try, `cut_words.py` included, is deleted and listed in `docs/curriculum/lessons/no-clip.txt`; the app then uses the phone's own voice for it. Expect about 25 seconds a clip for each part. Delete clips no line uses any more; `npm run validate:curriculum` names missing ones.

`--part K/N` (such as `1/3`) runs part K of N at the same time as the other parts. Each part takes every Nth sentence from position K, so the parts do not overlap. Lone words are skipped with `--part` and must be made by `cut_words.py`. Each part writes its own manifest (`manifest.KofN.json`), and only part 1 writes `CREDITS.txt`.

```bash
for k in 1 2 3; do
  ~/.venvs/hungarian-voice/bin/python3 .claude/skills/hungarian-voice/generate.py --stage s2 --part $k/3 \
    --voice-dir ~/voices/anna/vits-piper-hu_HU-anna-medium --child-voice-dir ~/voices/berta/vits-piper-hu_HU-berta-medium \
    --recogniser ~/recognisers/whisper-turbo/sherpa-onnx-whisper-turbo --threads 1 &
done; wait
```

## Words

`--words` makes the beginner word clips in `public/audio/words/<id>.mp3`. It reads `WORDS` and
`WORD_LESSONS` from `src/content/` and makes one clip for every `WORDS` entry and every
`WORD_LESSONS` phrase that has no `clip` field (phrases with `clip` reuse a moment's audio). Phrase
ids such as `p-dinner-words-2` name the file. Voice, settings, take selection, verification and
`CREDITS.txt` are the same as for moments; `--words` cannot be combined with `--moment`.

```bash
~/.venvs/hungarian-voice/bin/python3 .claude/skills/hungarian-voice/generate.py --words \
  --voice-dir ~/voices/anna/vits-piper-hu_HU-anna-medium \
  --recogniser ~/recognisers/whisper-turbo/sherpa-onnx-whisper-turbo --threads 2
```

- `SOUND_WORDS` (pronunciation examples, flagged `sound`) are included. When the first 12 takes do not
  verify, 12 more takes from `EXTRA_NOISE_GRID` are tried. Those extra takes are not in the settings hash.
- In the words folder, an existing clip with unchanged text is kept even if unverified (synthesis is
  deterministic, so a retry would give the same take). Its manifest entry still says `verified: false`.
- Reruns regenerate only entries whose `hu` text (or settings) changed. After a language review,
  run the same command: the changed id is regenerated and the rest are skipped.
- The whole set (about 73 clips, 12 takes each) takes a long time on two threads. Run it in the
  background with a log, e.g. `nohup ... > log 2>&1 &`.
- `--check` covers the words folder too. Words use a 0.25 s minimum duration (a, én, jó are short);
  moment clips keep 0.5 s.
- A word the recogniser misreads on every take is kept as the closest take, recorded with
  `verified: false` in the manifest, and reported. Do not change the comparison to make it pass.

## A reported sound

Don't trust the recogniser alone: it guesses the word from context. Measure the sound and compare it with its neighbours in the
same voice. Tom reported a weak t in *kutya*. Its stop was as long as a plain t (about 100 ms), but the hiss after it lasted 70 ms,
close to *cs*. The new take has 100 ms of stop and 45 ms of hiss. Nine slower takes (1.3 and 1.45) were heard as *kútya*; at 1.1 and
1.2 after "Igen, " they passed. Other clips that end in a ty syllable were measured and close as firmly as a t.

## What this cannot tell you

- **Whether it sounds right.** Nobody has listened to these clips. A person who speaks Hungarian
  must listen to each one on a phone speaker and judge stress, vowel length and warmth. A transcript
  match shows the words came out; it does not show they sound natural.
- Whether the child and parent voices are distinct to a child's ear. Pitch numbers suggest it; only a
  listen confirms it.
- Whether a clip is good when the transcript matches by chance on one take. Verification is a filter,
  not proof.
- The recogniser's own errors. It can mishear a correct clip (or pass a wrong one). Its reading is
  evidence, not ground truth.
- Loudness. Short clips do not reach -16 LUFS exactly (the current range is about -16.4 to -19.7 LUFS),
  because the true-peak ceiling limits gain.
- Licence suitability beyond what the model card says (see Choosing a voice).
- Whether a clip matches its cue, or whether a child will understand it. That is a product judgement.

## When a line changes

Changing `hu` changes the clip. Regenerate with this skill, run `--check`, and ask for a listen. The
hungarian-teacher skill must review the new `hu` before this runs.

## A line that never verifies

`homework/nopencil.mp3` ("Nincs ceruzám!") never passed: the child voice turned `ruz` into `rosz`. It was made by hand:
synthesise with a comma ("Nincs, ceruzám!") at the normal child settings (noise 0.8 / 0.8), cut the pause to 50 ms, and
keep a take only if Whisper hears the line after each of several different spoken lead-ins. About 1 take in 50 passed.
Heard with no lead-in, Whisper writes "cerúzám". Don't remake the homework folder on a fresh machine: `generate.py` would
replace this clip. Use `--new`.

## Single words that sound wrong

About half of the lone words came out badly from `--words`, so about 35 clips in `public/audio/words/` were remade.
Don't run `--words` over the whole folder on a fresh machine: without the manifest it remakes every clip and loses them.
To remake one word, use `cut_words.py`. It says the word after a lead-in, cuts it out, and checks it in context.
`ejt` is the scene clip `bed/night.mp3`, and `p-bed-words-2` joins that clip to `maci`.
For a pair that differs only in length (kor/kór, örül/őrül, vagy/vágy), also compare the vowel lengths.

## Lines with a pause inside

`cut_words.py` cuts a line with commas or stops of its own at the first pause, not the longest, or it would lose the start.
`s2/s2-egy-ketto-csukd-be-a-szemed` never passed whole. It is "Egy, kettő," in `anna`, 120 ms of silence, then the
clip `bath/eyes`. It was heard right after one spoken lead-in out of two. Use `--new`, so it is not remade.
