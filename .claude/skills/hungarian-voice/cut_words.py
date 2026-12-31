#!/usr/bin/env python3
"""Remake single-word clips that sound wrong on their own.

Piper starts a lone word badly ("hol" came out as "töl"). This says the word after a short lead-in, cuts it
out at the longest pause (the first one, for a line with pauses of its own), and keeps the first take that Whisper hears correctly after a spoken lead-in.

  python3 .claude/skills/hungarian-voice/cut_words.py VOICE_DIR RECOGNISER_DIR id [id ...]

It overwrites the word's clip (public/audio/words/, or its Stage's folder) only when a take passes. A word can fail because Whisper spells it
its own way (cica -> cicca, öltözz fel -> öltöz fel): read what it heard before deciding.
Lines in the child's voice also need HUNGARIAN_CHILD_VOICE_DIR. Several runs may go side by side on different ids.
"""
import os
import sys
import numpy as np
import generate as g

LEADS = ("Igen, ", "A szó az, hogy: ", "Ez az a szó: ")
ONE_PAUSE = ("Igen. ", "Jó. ", "Kész. ")   # for a line with commas or stops inside: only one pause comes before it
NOISE = ((.5, .6), (.667, .8), (.3, .3))
MAX_S = 1.3          # for a word, plus .45 s for each further word; longer means part of the lead-in is still there


def after_pause(a, first=False, sr=g.OUT_SR):
    w = int(sr * .01)
    e = np.array([np.sqrt((a[k:k + w] ** 2).mean()) for k in range(0, len(a) - w, w)])
    for quiet in (.008, .015, .03):
        loud = np.flatnonzero(e >= quiet)
        if len(loud) > 1:
            d = np.diff(loud)
            m = np.argmax(d >= 7) if first else d.argmax()
            if d[m] >= 7:
                return a[max(0, loud[m + 1] - 6) * w:]
    return None


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    voice, asr = g.Voice(sys.argv[1], g.PARENT_LENGTH_SCALE), g.Recogniser(sys.argv[2], 2)
    app = g.load_app()
    folder = {w["id"]: w.get("audio", g.WORDS_DIR_NAME) for w in app["WORDS"]}
    lines = {l["id"]: l["hu"] for l in g.word_lines(app)}
    lines.update({w["id"]: w["hu"] for w in app["WORDS"]})
    for p in app["SENTENCES"]:                       # a parent sentence that failed its check can be remade the same way
        if p.get("audio") and "clip" not in p:
            lines[p["id"]], folder[p["id"]] = p["hu"], p["audio"]
    normal = {l["id"] for s in g.PEOPLE_DATA["NORMAL_SPEED"] for l in g.stage_lines(app, s) if l.get("normal")}
    child, kid = set(), os.environ.get("HUNGARIAN_CHILD_VOICE_DIR")
    kid = kid and g.Voice(kid, g.CHILD_LENGTH_SCALE, g.CHILD_PITCH_UP)
    for item in app["CHATS"] + app["STORIES"] + app["TALKS"]:
        for l in item["lines"]:
            lines[l["id"]], folder[l["id"]] = l["hu"], item["audio"]
            if l["who"] == "child":
                child.add(l["id"])
    intro = np.concatenate([g.ffmpeg_resample(voice.take("Ismételd utánam ezt a szót:", 1)[0], g.OUT_SR, 16000),
                            np.zeros(3200, np.float32)])
    for i in sys.argv[3:]:
        tmp = g.DEFAULT_OUT / folder.get(i, g.WORDS_DIR_NAME) / f".try-{i}.mp3"
        heard, done = [], False
        if i in child and not kid:
            print("FAIL", i, lines[i], "needs HUNGARIAN_CHILD_VOICE_DIR", flush=True)
            continue
        say = kid if i in child else voice
        inner = any(c in lines[i].rstrip("!?.") for c in ",.!?:")
        for scale in (g.CHILD_LENGTH_SCALE, g.CHILD_LENGTH_SCALE * 1.1) if i in child else (1.3, 1.45):
            scale /= g.PEOPLE_DATA["SLOWED"] if i in normal else 1
            for ns, nw in NOISE:
                for lead in ONE_PAUSE if inner else LEADS:
                    if done:
                        continue
                    cfg = g.SynthesisConfig(length_scale=scale, noise_scale=ns, noise_w_scale=nw)
                    a = np.concatenate([c.audio_float_array for c in say.piper.synthesize(
                        lead + lines[i].rstrip("!.") + ("" if lines[i].endswith("?") else "."), syn_config=cfg)]).astype(np.float32)
                    if say.pitch_up != 1.0:
                        a = g.ffmpeg_resample(a, int(round(g.OUT_SR * say.pitch_up)), g.OUT_SR)
                    cut = after_pause(a, inner)
                    if cut is None:
                        continue
                    cut = g.trim(cut, g.OUT_SR)
                    if len(cut) > (MAX_S + .45 * lines[i].count(" ") + (.4 if inner else 0)) * g.OUT_SR:
                        continue
                    g.encode(cut, tmp)
                    text = asr.text(np.concatenate([intro, g.pcm16k(tmp)]), 16000)
                    heard.append(text[-24:])
                    if g.norm(text).endswith(" " + g.norm(lines[i])):
                        tmp.replace(tmp.with_name(f"{i}.mp3"))
                        done = True
        print("OK  " if done else "FAIL", i, lines[i], "" if done else heard, flush=True)
        tmp.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
