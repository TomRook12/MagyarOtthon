import shutil, onnx, sys
from piper_tts.patch_voice_with_alignment import add_alignment_output
S = "/tmp/claude-0/s/693879099353/scratchpad/voice"
D = "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work/models"
SRC = {"anna": "voice-anna/vits-piper-hu_HU-anna-medium/hu_HU-anna-medium",
       "berta": "voice-berta/vits-piper-hu_HU-berta-medium/hu_HU-berta-medium",
       "imre": "voice-imre/vits-piper-hu_HU-imre-medium/hu_HU-imre-medium"}
for name, rel in SRC.items():
    m = onnx.load(f"{S}/{rel}.onnx")
    t = add_alignment_output(m)
    onnx.save(m, f"{D}/{name}/hu_HU-{name}-medium.onnx")
    shutil.copy(f"{S}/{rel}.onnx.json", f"{D}/{name}/hu_HU-{name}-medium.onnx.json")
    print(name, "ceil tensor", t)
