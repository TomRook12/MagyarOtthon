import sys, json, random, numpy as np, soundfile as sf
sys.path.insert(0, "/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work")
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.signal import stft
OUT = "/tmp/claude-0/s/693879099353/scratchpad/scorer/testset"
M = json.load(open(OUT + "/manifest.json"))
T = json.load(open(OUT + "/error_takes.json"))
R = json.load(open(OUT + "/render_log.json"))
clean = {m["path"]: m for m in M if m["kind"] == "error" and m["cond"] == "clean" and m["split"] in ("tune", "test") and not m["voice"].startswith("en-")}
tk = [t for t in T if t["path"] in clean and clean[t["path"]]["error"]["to"] != ""]  # deletions have no phone span
rng = random.Random(7)
pick = rng.sample(tk, 20)
rows, figs = [], []
for t in pick:
    er = clean[t["path"]]["error"]
    x, sr = sf.read(OUT + "/" + t["path"], dtype="float32")
    assert sr == 16000
    if t["span22_ms"] is None:
        rows.append(dict(path=t["path"], kind="deletion", note="no phone span; checked by DTW only", ok=None)); continue
    s0 = int(t["pad16k"] + t["span22_ms"][0] * 16); s1 = int(t["pad16k"] + t["span22_ms"][1] * 16)
    act_ms = (s1 - s0) / 16
    ref = [r for r in R if r["kept"] and r.get("kind") != "deletion" and "dur_corr_ms" in r and r["scene"] == clean[t["path"]]["scene"] and r["id"] == clean[t["path"]]["id"]
           and r["voice"] == t["voice"] and r["word"] == er["word"] and r["phone"] == er["phone"] and r["frm"] == er["from"] and r["to"] == er["to"]]
    ref = ref[0] if ref else None
    seg = x[s0:s1]
    rows.append(dict(path=t["path"].split("/")[-1], type=er["type"], frm=er["from"], to=er["to"],
                     actual_ms=round(act_ms, 1),
                     det_correct_ms=round(ref["dur_corr_ms"], 1) if ref else None,
                     dur_ratio_actual_vs_correct=round(act_ms / ref["dur_corr_ms"], 2) if ref else None,
                     det_spectral_db=round(ref["dseg_db"], 2) if ref else None,
                     seg_rms_dbfs=round(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9), 1)))
    f, tt, Z = stft(x, fs=16000, nperseg=400, noverlap=240)
    figs.append((np.log10(np.abs(Z[:129]) ** 2 + 1e-10) * 10, tt, s0 / 16000, s1 / 16000, f[:129], rows[-1]))
fig, axes = plt.subplots(4, 5, figsize=(15, 10))
for ax, (S, tt, a, b, f, info) in zip(axes.flat, figs):
    ax.imshow(S, origin="lower", aspect="auto", extent=[tt[0], tt[-1], 0, 8000], vmin=-120, vmax=-20, cmap="magma")
    ax.axvline(a, color="cyan", lw=0.8); ax.axvline(b, color="cyan", lw=0.8)
    ax.set_title(f"{info['frm']}->{info['to'] or 'deleted'} {info['type']}", fontsize=8); ax.set_ylim(0, 5000)
for ax in list(axes.flat)[len(figs):]: ax.axis("off")
plt.tight_layout(); plt.savefig("/tmp/claude-0/s/693879099353/scratchpad/scorer-build/work/spot20.png", dpi=70)
for r in rows: print(r)
print("saved spot20.png")
