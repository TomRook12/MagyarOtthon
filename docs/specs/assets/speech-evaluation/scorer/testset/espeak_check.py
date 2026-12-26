import json, sys
from piper_tts import PiperVoice
V = "/tmp/claude-0/s/693879099353/scratchpad/voice/voice-anna/vits-piper-hu_HU-anna-medium/hu_HU-anna-medium.onnx"
v = PiperVoice.load(V)
L = json.load(open("/tmp/claude-0/s/693879099353/scratchpad/speech/exp/lines.json", encoding="utf-8"))
out = {}
for x in L:
    if x["who"] != "parent": continue
    ph = v.phonemize(x["hu"])
    out[x["scene"] + "." + x["id"]] = ["".join(p) for p in ph]
    print(x["scene"], x["id"], x["hu"], "=>", ["".join(p) for p in ph])
json.dump(out, open("/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work/espeak_lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
