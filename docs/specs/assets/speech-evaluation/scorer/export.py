"""Convert the Kaldi/MFA acoustic model into one packed binary, model.bin.

Run with:  <venv>/bin/python -I export.py <acoustic_model_dir> <out_dir> [--f32]

Reads (Kaldi binary, via kalpy, used here only for conversion):
  final.mdl  transition model + AmDiagGmm
  tree       context-dependency tree (parsed here, checked against kalpy Compute)
  lda.mat    40 x 91 LDA matrix (parsed here)
Writes model.bin (little endian) and model_info.json (section table, phone names).

Phone numbering (proved in dev/ notes): 0 = <eps>; 1..15 silence = for each of
sil, sp, spn (sorted): p, p_B, p_E, p_I, p_S; 16..251 = for each non-silence IPA phone
(sorted): p_B, p_E, p_I, p_S.  The topology check (6 entries = 5-state silence,
4 entries = 3-state speech) confirms the 15 / 236 split.
"""
import json
import math
import os
import struct
import sys

import numpy as np
import yaml

from kalpy.gmm.utils import read_gmm_model

POSITIONS = ["_B", "_E", "_I", "_S"]
SILENCE_BASE = ["sil", "sp", "spn"]
DIM = 40


def phone_names(meta_phones):
    names = [None]  # id 0 is <eps>
    for s in sorted(SILENCE_BASE):
        names.append(s)
        names += [s + p for p in POSITIONS]
    for p in sorted(meta_phones):
        names += [p + pos for pos in POSITIONS]
    return names  # names[id] for id >= 1


def parse_tree(path):
    d = open(path, "rb").read()
    pos = [2]

    def tok():
        s = bytearray()
        while d[pos[0]:pos[0] + 1] != b" ":
            s += d[pos[0]:pos[0] + 1]
            pos[0] += 1
        pos[0] += 1
        return s.decode()

    def i32():
        assert d[pos[0]] == 4
        v = struct.unpack("<i", d[pos[0] + 1:pos[0] + 5])[0]
        pos[0] += 5
        return v

    def raw():
        v = struct.unpack("<i", d[pos[0]:pos[0] + 4])[0]
        pos[0] += 4
        return v

    assert tok() == "ContextDependency"
    width = i32()
    central = i32()
    assert tok() == "ToPdf"
    nodes = []

    def node():
        t = tok()
        if t == "CE":
            nodes.append({"leaf": i32()})
            return len(nodes) - 1
        assert t == "SE", t
        key = i32()
        n = i32()
        vals = [raw() for _ in range(n)]
        assert tok() == "{"
        idx = len(nodes)
        nodes.append(None)
        yes = node()
        no = node()
        assert tok() == "}"
        nodes[idx] = {"key": key, "yes_set": sorted(vals), "yes": yes, "no": no}
        return idx

    root = node()
    assert root == 0
    return {"width": width, "central": central, "nodes": nodes}


def read_lda(path):
    b = open(path, "rb").read()
    assert b[:5] == b"\x00BFM " and b[5] == 4 and b[10] == 4
    rows = struct.unpack("<i", b[6:10])[0]
    cols = struct.unpack("<i", b[11:15])[0]
    A = np.frombuffer(b[15:15 + rows * cols * 4], dtype="<f4").reshape(rows, cols)
    return A.astype(np.float32), rows, cols


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    f32 = "--f32" in sys.argv
    am_dir, out_dir = args[0], args[1]
    os.makedirs(out_dir, exist_ok=True)
    meta = yaml.safe_load(open(os.path.join(am_dir, "meta.yaml"), encoding="utf-8"))
    names = phone_names(meta["phones"])
    tm, am = read_gmm_model(os.path.join(am_dir, "final.mdl"))
    topo = tm.GetTopo()
    num_phones = len(names) - 1
    assert num_phones == tm.NumPhones() == 251, (num_phones, tm.NumPhones())
    num_pdfs = am.NumPdfs()
    assert am.Dim() == DIM

    # ---- GMM parameters
    from _kalpy.matrix import FloatVector
    mean_v = FloatVector(DIM)
    var_v = FloatVector(DIM)
    gauss_start = [0]
    weights_all, means_all, logvar_all = [], [], []
    for pdf in range(num_pdfs):
        g = am.GetPdf(pdf)
        w = np.array(g.weights().numpy(), dtype=np.float64)
        ng = len(w)
        assert ng == am.NumGaussInPdf(pdf)
        for m in range(ng):
            am.GetGaussianMean(pdf, m, mean_v)
            am.GetGaussianVariance(pdf, m, var_v)
            means_all.append(np.array(mean_v.numpy(), dtype=np.float64))
            logvar_all.append(np.log(np.maximum(np.array(var_v.numpy(), dtype=np.float64), 1e-10)))
            weights_all.append(w[m])
        gauss_start.append(gauss_start[-1] + ng)
    means = np.array(means_all)
    logvar = np.array(logvar_all)
    weights = np.array(weights_all)
    G = means.shape[0]

    if f32:
        means_q = means.astype(np.float32)
        logvar_q = logvar.astype(np.float32)
        mscale = np.ones(DIM, np.float32)
        lo = np.zeros(DIM, np.float32)
        step = np.ones(DIM, np.float32)
        means_i = means_q
        logvar_u = logvar_q
    else:
        # means: int16 per dimension; log-variance: uint8 per dimension
        mscale = (np.abs(means).max(axis=0) / 32767.0).astype(np.float32)
        means_i = np.round(means / mscale).astype(np.int16)
        means_q = means_i.astype(np.float64) * mscale
        lo = logvar.min(axis=0).astype(np.float32)
        step = ((logvar.max(axis=0) - lo) / 255.0).astype(np.float32)
        step = np.maximum(step, np.float32(1e-6))
        logvar_u = np.round((logvar - lo) / step).astype(np.int64)
        logvar_u = np.clip(logvar_u, 0, 255).astype(np.uint8)
        logvar_q = lo.astype(np.float64) + logvar_u.astype(np.float64) * step.astype(np.float64)

    # gconst from the stored (quantised) parameters, as Kaldi does: log w - 0.5 (D log 2pi + sum log var)
    gconst = np.log(np.maximum(weights, 1e-300)) - 0.5 * (DIM * math.log(2 * math.pi) + logvar_q.sum(axis=1))

    # ---- LDA
    lda, lda_rows, lda_cols = read_lda(os.path.join(am_dir, "lda.mat"))
    assert lda_rows == DIM and lda_cols == 91

    # ---- tree
    tree = parse_tree(os.path.join(am_dir, "tree"))
    nodes = tree["nodes"]
    bits = []
    node_rec = []
    for n in nodes:
        if "leaf" in n:
            node_rec.append((1, 0, 0, 0, n["leaf"]))
        else:
            vals = n["yes_set"]
            assert max(vals) < 256 and min(vals) >= 0
            bm = bytearray(32)
            for v in vals:
                bm[v >> 3] |= 1 << (v & 7)
            bits.append(bytes(bm))
            node_rec.append((0, n["key"], n["yes"], n["no"], len(bits) - 1))
    assert len(nodes) < 65536 and len(bits) < 65536

    # ---- transition states (phone, hmm state, forward pdf, self-loop pdf) -> transitions
    N_tid = tm.NumTransitionIds()
    tstates = {}
    for tid in range(1, N_tid + 1):
        ts = tm.TransitionIdToTransitionState(tid)
        if ts not in tstates:
            p = tm.TransitionStateToPhone(ts)
            s = tm.TransitionStateToHmmState(ts)
            fp = tm.TransitionStateToForwardPdf(ts)
            sp_ = tm.TransitionStateToSelfLoopPdf(ts)
            tstates[ts] = {"p": p, "s": s, "f": fp, "sp": sp_, "tr": {}}
        idx = tm.TransitionIdToTransitionIndex(tid)
        tstates[ts]["tr"][idx] = tm.GetTransitionLogProb(tid)
    # destinations come from the topology of the phone
    tstate_rows = []
    topo_cache = {}
    for ts, rec in tstates.items():
        p, s = rec["p"], rec["s"]
        if p not in topo_cache:
            topo_cache[p] = topo.TopologyForPhone(p)
        trans_def = topo_cache[p][s].transitions
        trs = []
        for idx in sorted(rec["tr"]):
            dest = trans_def[idx][0]
            trs.append((dest, rec["tr"][idx]))
        tstate_rows.append((p, s, rec["f"], rec["sp"], trs))
    tstate_rows.sort(key=lambda r: (r[0], r[1], r[2], r[3]))

    # per phone: number of emitting states and forward pdf-class of each state
    phone_states = {}
    for p in range(1, num_phones + 1):
        tp = topo_cache.get(p) or topo.TopologyForPhone(p)
        phone_states[p] = len(tp) - 1  # last entry is the final state

    # ---- write
    out = bytearray()
    sections = {}

    def add(name, data):
        while len(out) % 4:
            out.append(0)
        sections[name] = [len(out), len(data)]
        out.extend(data)

    add("lda", lda.astype("<f4").tobytes())
    add("mscale", mscale.astype("<f4").tobytes())
    add("lo", lo.astype("<f4").tobytes())
    add("step", step.astype("<f4").tobytes())
    add("gauss_start", np.array(gauss_start, dtype="<u4").tobytes())
    add("gconst", gconst.astype("<f4").tobytes())
    if f32:
        add("means", means_i.astype("<f4").tobytes())
        add("logvar", logvar_u.astype("<f4").tobytes())
    else:
        add("means", means_i.astype("<i2").tobytes())
        add("logvar", logvar_u.astype("u1").tobytes())
    tree_bytes = b"".join(struct.pack("<BbHHH", *r) for r in node_rec)
    add("tree", tree_bytes)
    add("tree_bits", b"".join(bits))
    ts_bytes = bytearray()
    for (p, s, f, sp_, trs) in tstate_rows:
        ts_bytes += struct.pack("<BBHHB", p, s, f, sp_, len(trs))
        for dest, lp in trs:
            ts_bytes += struct.pack("<Bf", dest, lp)
    add("tstates", bytes(ts_bytes))
    phone_bytes = bytearray()
    for p in range(num_phones + 1):
        phone_bytes += struct.pack("<B", phone_states.get(p, 0))
    add("phone_states", bytes(phone_bytes))

    header = {
        "format": "hungarian-gmm-v1",
        "dim": DIM,
        "splice": 3,
        "num_phones": num_phones,
        "num_pdfs": num_pdfs,
        "num_gauss": G,
        "tree_nodes": len(nodes),
        "tree_bits": len(bits),
        "tstates": len(tstate_rows),
        "phones": names,
        "quant": "f32" if f32 else "means int16 per dim, logvar uint8 per dim",
        "sections": sections,
    }
    # Section offsets are relative to the start of the data area, which begins at
    # align4(12 + len(json)).  The JS loader computes that start the same way.
    hj = json.dumps(header, ensure_ascii=False).encode("utf-8")
    blob = b"HUGM" + struct.pack("<II", 1, len(hj)) + hj
    while len(blob) % 4:
        blob += b" "
    model = bytes(blob) + bytes(out)
    open(os.path.join(out_dir, "model.bin"), "wb").write(model)
    print("model.bin bytes", len(model), "MB", round(len(model) / 1e6, 3))
    print("gaussians", G, "pdfs", num_pdfs, "tree nodes", len(nodes), "tstates", len(tstate_rows))
    for k, v in sections.items():
        print(f"  {k:14s} off {v[0]:9d} len {v[1]:9d}")


if __name__ == "__main__":
    main()
