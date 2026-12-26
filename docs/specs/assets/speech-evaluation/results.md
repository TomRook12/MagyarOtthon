> Made on 2026-12-26 with synthetic voices, in a temporary folder that no longer exists. Only this file
> and `mfcc_dtw.mjs` were kept. "Sandbox" below means that temporary machine.

# Results: can software tell which line, that it's the wrong line, and that a word was said badly?

Held-out scenes (test half): homework, dinner, hide-seek, bed-in. Thresholds were chosen on the other four scenes. Synthetic voices only; see the limits in the report.

| Method | tau (tuned) | Pick right line of 4: good | Pick: beginner | Pick: noise +10 dB | Refused correct: good | Refused: beginner | Refused: noise | Wrong line accepted | Near miss accepted | Non-speech accepted | ms per attempt (median) | Model size |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A Whisper tiny (fuzzy) | 0.800 | 97% (93/96) | 88% (56/64) | 75% (72/96) | 5% (5/96) | 12% (8/64) | 32% (31/96) | 1% (1/96) | 93% (26/28) | 0% (0/16) | 142.0 | 104 MB |
| A Whisper tiny (exact) | exact | 0% (0/96) | 0% (0/64) | 0% (0/96) | 100% (96/96) | 100% (64/64) | 100% (96/96) | 0% (0/96) | 0% (0/28) | 0% (0/16) | 142.0 | 104 MB |
| A Whisper base (fuzzy) | 0.875 | 92% (88/96) | 81% (52/64) | 74% (71/96) | 9% (9/96) | 20% (13/64) | 27% (26/96) | 4% (4/96) | 89% (25/28) | 6% (1/16) | 289.1 | 161 MB |
| A Whisper base (exact) | exact | 6% (6/96) | 0% (0/64) | 0% (0/96) | 94% (90/96) | 100% (64/64) | 100% (96/96) | 0% (0/96) | 0% (0/28) | 0% (0/16) | 289.1 | 161 MB |
| A Whisper small (fuzzy) | 0.810 | 94% (90/96) | 88% (56/64) | 86% (83/96) | 6% (6/96) | 12% (8/64) | 17% (16/96) | 0% (0/96) | 89% (25/28) | 19% (3/16) | 836.4 | 375 MB |
| A Whisper small (exact) | exact | 17% (16/96) | 0% (0/64) | 6% (6/96) | 83% (80/96) | 100% (64/64) | 94% (90/96) | 0% (0/96) | 7% (2/28) | 0% (0/16) | 836.4 | 375 MB |
| A Whisper turbo (fuzzy) | 0.850 | 98% (94/96) | 95% (61/64) | 86% (83/96) | 3% (3/96) | 5% (3/64) | 15% (14/96) | 1% (1/96) | 100% (28/28) | 0% (0/16) | 1238.3 | 1037 MB |
| A Whisper turbo (exact) | exact | 20% (19/96) | 0% (0/64) | 9% (9/96) | 80% (77/96) | 100% (64/64) | 91% (87/96) | 0% (0/96) | 14% (4/28) | 0% (0/16) | 1238.3 | 1037 MB |
| B MFCC+DTW (1 ref) | 4.568 | 96% (92/96) | 72% (46/64) | 71% (68/96) | 4% (4/96) | 28% (18/64) | 29% (28/96) | 1% (1/96) | 93% (26/28) | 31% (5/16) | 4.7 | 0.60 MB |

Pick = the best of the scene's 4 lines is the line said (no threshold). Refused/accepted use tau.

## Second table: identification detail and tuning-half reference (same tau, same rule)

| Method | Pick the line said: wrong-line attempts | Pick the intended line: near misses | tau | balanced accuracy, tuning half |
|---|---|---|---|---|
| A Whisper tiny (fuzzy) | 94% (90/96) | 93% (26/28) | 0.800 | 83% |
| A Whisper tiny (exact) | 0% (0/96) | 0% (0/28) | exact | - |
| A Whisper base (fuzzy) | 88% (84/96) | 89% (25/28) | 0.875 | 84% |
| A Whisper base (exact) | 9% (9/96) | 0% (0/28) | exact | - |
| A Whisper small (fuzzy) | 97% (93/96) | 89% (25/28) | 0.810 | 87% |
| A Whisper small (exact) | 28% (27/96) | 7% (2/28) | exact | - |
| A Whisper turbo (fuzzy) | 97% (93/96) | 100% (28/28) | 0.850 | 88% |
| A Whisper turbo (exact) | 38% (36/96) | 14% (4/28) | exact | - |
| B MFCC+DTW (1 ref) | 97% (93/96) | 93% (26/28) | 4.568 | 77% |

Control = the shipped anna clips (the reference recordings themselves), held-out scenes only. For B this is a self-match check.

| Method | Control: pick right line | Control: refused |
|---|---|---|
| A Whisper tiny (fuzzy) | 94% (15/16) | 6% (1/16) |
| A Whisper tiny (exact) | 0% (0/16) | 100% (16/16) |
| A Whisper base (fuzzy) | 88% (14/16) | 12% (2/16) |
| A Whisper base (exact) | 6% (1/16) | 94% (15/16) |
| A Whisper small (fuzzy) | 100% (16/16) | 0% (0/16) |
| A Whisper small (exact) | 25% (4/16) | 75% (12/16) |
| A Whisper turbo (fuzzy) | 100% (16/16) | 0% (0/16) |
| A Whisper turbo (exact) | 62% (10/16) | 38% (6/16) |
| B MFCC+DTW (1 ref) | 100% (16/16) | 0% (0/16) |

## Trade-off: near misses that still pass when false refusals are held to 10% (held-out scenes)

AUC = chance that a correct attempt scores better than a near miss (0.5 = no separation, 1.0 = perfect), using only attempts identified as the expected line. tau is the tightest value that refuses at most 10% of correct attempts on the tuning scenes.

| Method | AUC: Hungarian correct (good set) vs near miss | AUC: all correct vs near miss | AUC: all correct vs non-speech | tau at 10% refusal | Correct refused | Near miss accepted | Non-speech accepted |
|---|---|---|---|---|---|---|---|
| A Whisper tiny (fuzzy) | 0.58 | 0.44 | 0.91 | 0.943 | 14% | 93% | 25% |
| A Whisper base (fuzzy) | 0.59 | 0.47 | 0.89 | 0.833 | 20% | 89% | 6% |
| A Whisper small (fuzzy) | 0.63 | 0.49 | 0.91 | 0.643 | 20% | 79% | 0% |
| A Whisper turbo (fuzzy) | 0.63 | 0.48 | 0.96 | 0.643 | 17% | 93% | 0% |
| B MFCC+DTW (1 ref) | 0.65 | 0.43 | 0.65 | 4.568 | 20% | 93% | 31% |

## Most common confusions (all scenes; expected > identified; 'none' = rejected by threshold)

- **A Whisper tiny (fuzzy)**: found>where (13), tuck>come (6), come>more (4), shoes>coat (3), more>come (3), hurry>shoes (3), come>tuck (2), come>where (2)
- **A Whisper base (fuzzy)**: found>where (12), more>come (9), sit>cat (7), found>sit (7), shoes>coat (5), more>soup (5), soup>come (4), where>see (4)
- **A Whisper small (fuzzy)**: sit>cat (8), found>where (7), where>found (3), more>come (2), more>taste (2), more>soup (2), come>teddy (2), come>more (2)
- **A Whisper turbo (fuzzy)**: where>see (7), more>soup (2), duck>come (1), ball>last (1), night>come (1), warm>come (1), night>tuck (1), where>trousers (1)
- **B MFCC+DTW (1 ref)**: where>found (9), where>come (9), found>come (9), come>soup (8), taste>soup (7), coat>bag (7), taste>more (7), trousers>come (6)

## Timing and size

| Method | ms per attempt (median) | mean | load ms | size on disk |
|---|---|---|---|---|
| A Whisper tiny (fuzzy) | 142.0 | 153.7 | 336 | 103,609,903 bytes |
| A Whisper tiny (exact) | 142.0 | 153.7 | 336 | 103,609,903 bytes |
| A Whisper base (fuzzy) | 289.1 | 318.2 | 585 | 160,609,290 bytes |
| A Whisper base (exact) | 289.1 | 318.2 | 585 | 160,609,290 bytes |
| A Whisper small (fuzzy) | 836.4 | 846.4 | 7209 | 375,485,327 bytes |
| A Whisper small (exact) | 836.4 | 846.4 | 7209 | 375,485,327 bytes |
| A Whisper turbo (fuzzy) | 1238.3 | 1251.2 | 14320 | 1,036,613,791 bytes |
| A Whisper turbo (exact) | 1238.3 | 1251.2 | 14320 | 1,036,613,791 bytes |
| B MFCC+DTW (1 ref) | 4.7 | 5.4 | - | 595,701 bytes |

## Method and set notes

**Sets (828 scored items; 636 unique audio files).** Held-out scenes: homework, dinner, hide-seek, bed-in. Tuning scenes: bath-in, dress-up, out-door, park-home.
- **good** (192): berta and imre, 32 parent lines, 3 takes. Take 1 at shipped settings (Piper length_scale 1.3); take 2 tempo x1.2 (faster); take 3 pitch +3 semitones at the same speed.
- **beginner** (128): English Piper voices alba (en_GB, medium) and amy (en_US, low) reading the `pr` guide respelled in English-like spelling (accents become ah/ay/ee/oh/er/oo/ew; hyphens become spaces). Take 2 at tempo x0.8. Rough stand-in only; it does not reproduce a real beginner's errors.
- **wrong** (192): each line said in place of each of the other three lines of its scene (berta and imre; reuses good take 1). Expected = the line the app shows; spoken = the other line.
- **near** (60): 30 near misses (one word swapped or one vowel length changed; the list is `NEAR` in `src/gen_sets.py`), each by berta and imre, one take. Includes "Itt a kabátod!" said for "Itt a leves!" and "Gyere a kadba!" (short a) for "Gyere a kádba!".
- **nonspeech** (32): digital silence, room tone (-40 to -55 dBFS), babble from other lines only, and loud pink noise (-10 to -20 dBFS). All 2 to 4 s. Counted as held-out: 16.
- **noise** (192): every good clip mixed with babble from the other voice at 10 dB SNR (measured median 9.99 dB, range 9.75 to 10.39 dB).
- **control** (32): the shipped anna reference clips themselves (a ceiling check, not in the main table).

**Decision rule (all methods).** Accept for the expected line only if that line is the best of the scene's four parent lines and its best distance is at most tau. tau was chosen on the tuning scenes by balanced accuracy (accepts: good + beginner + noise; rejects: wrong + near + nonspeech) and then fixed for the held-out scenes. Results are on the held-out scenes only.

**Method A (Whisper via sherpa-onnx 2.0.4).** int8 exports, language `hu`, 2 threads. Distance = normalised Levenshtein on lower-cased, punctuation-stripped text (accents kept). Decoder token cap raised from sherpa's default of 6 tokens/s to 30 tokens/s: the default cut 321+ transcripts short in the first run, and that run was discarded. The sandbox reported that sherpa loads rewritten copies of the int8 Whisper files; `SANDBOX_SHERPA_ONNX_WHISPER_FILES=0` was set so the original files were used for all reported runs (the sandbox's claim of equal output was not checked further).

**Method B (MFCC + DTW, `src/mfcc_dtw.mjs`).** Plain JavaScript, no packages, 16 kHz input. 25 ms Hamming frames, 10 ms hop, 512-point FFT, 26 mel bands, 13 cepstra, energy endpointing at 30 dB below the loudest frame, cepstral mean normalisation, deltas and delta-deltas (39 dims), per-dimension scale from the 32 references. Banded DTW (30% window), cost per step = DTW sum / (n + m). Reference = the shipped anna clip for each line, decoded from mp3 to 16 kHz WAV. Test voices are different speakers from the reference.

**Timing.** Whisper: 40 fixed clips per model, idle machine, 2 threads (`asr/timing_idle.json`). DTW: all 828 items, one thread in node 22 (`dtw/timing.json`, measured with nothing else running). String matching is microseconds and is not included. This is a 4-core Linux container, not a phone.

**Size on disk.** Whisper int8 encoder + decoder + tokens: tiny 103.6 MB, base 160.6 MB, small 375.5 MB, turbo 1,036.6 MB. DTW: 595,701 bytes (features as float32 plus a JSON index); `mfcc_dtw.mjs` is about 9 KB.

**Vowel-length check (`src/vowel_check.py`, `vowel_check.txt`).** For the 9 vowel-length near misses (berta), turbo wrote the intended spelling in 5, the spoken form in 3, and something else in 1 (e.g. "Gyere a kadba!" became "Gyere a kádba!", "Kostold meg!" became "Kóstold meg!"). Small: 2 intended, 3 spoken, 4 other. Tiny and base: never the intended spelling.

**Changes made during the run (for transparency).** (1) Token cap change above; the first tiny output was discarded and all four models were re-run. (2) The eight non-speech clips first landed all in tuning scenes; scenes were reassigned in the manifest only (audio unchanged, `src/fix_nonspeech.py`). (3) 24 more non-speech clips were added (`src/gen_nonspeech2.py`) and the 32 shipped clips as control, after the first scoring; each model was then run on the new files only (`asr_run.py` is incremental). No threshold or rule was changed after seeing held-out results.

**Limits.** Synthetic voices only. No real speaker, no phone microphone, codec or AGC, no real room noise. The English voices are a rough stand-in. Non-speech held-out n = 16 and control n = 16, so those figures are rough. Four choices per scene is easier than a real app's choice set may be.

**Files.** `sets/manifest.json` (items), `sets/` (audio), `asr/*.json` (transcripts and per-clip times), `dtw/distances.json`, `dtw/model.f32` + `dtw/model.json` (reference set as shipped), `results.json`. Scripts: `src/dump_lines.mjs`, `src/gen_sets.py`, `src/gen_nonspeech2.py`, `src/fix_nonspeech.py`, `src/asr_run.py`, `src/asr_time.py`, `src/mfcc_dtw.mjs`, `src/dtw_eval.mjs`, `src/evaluate.py`, `src/vowel_check.py`.
