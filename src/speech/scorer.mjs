// Hungarian pronunciation scorer: Kaldi-compatible MFCC -> CMVN (speech frames) -> splice+LDA ->
// GMM-HMM (triphone tree, packed model.bin) -> Viterbi alignment of a line -> GOP per phone and LLR per word.
// Plain JavaScript, no packages, no file access. Runs in browsers and in node.
// Interfaces (CONTRACT.md):
//   loadModel(arrayBuffer) -> model
//   score(model, pcm /*Float32Array 16 kHz, -1..1*/, line) -> {speech, ms, words:[...]}

const DIM = 40;          // GMM input dimension (after LDA)
const SPLICE = 3;        // frames either side for LDA
const NCEP = 13;         // MFCC coefficients (c0 kept, use_energy false)
const NMEL = 23;
const FRAME_LEN = 400;   // 25 ms at 16 kHz
const FRAME_SHIFT = 160; // 10 ms
const NFFT = 512;
const LOW_HZ = 20, HIGH_HZ = 7800, SAMPLE_HZ = 16000;
const LIFTER = 22;
const FLT_EPS = 1.1920928955078125e-7;
const NEG = -Infinity;

// ---------------------------------------------------------------- model
export function loadModel(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== "HUGM") throw new Error("not a model.bin (magic " + magic + ")");
  const dv = new DataView(arrayBuffer);
  const jlen = dv.getUint32(8, true);
  const header = JSON.parse(new TextDecoder().decode(bytes.subarray(12, 12 + jlen)));
  const dataStart = (12 + jlen + 3) & ~3;
  const sec = (name) => {
    const [o, l] = header.sections[name];
    return arrayBuffer.slice(dataStart + o, dataStart + o + l);
  };
  if (header.dim !== DIM) throw new Error("unsupported model layout");
  const lda = new Float32Array(sec("lda"));
  const gaussStart = new Uint32Array(sec("gauss_start"));
  const gconst = new Float32Array(sec("gconst"));
  const G = gconst.length;
  const means = new Float32Array(G * DIM);
  const invvar = new Float32Array(G * DIM);
  if (header.quant === "f32") {
    means.set(new Float32Array(sec("means")));
    const lv = new Float32Array(sec("logvar"));
    for (let i = 0; i < G * DIM; i++) invvar[i] = Math.exp(-lv[i]);
  } else {
    const mscale = new Float32Array(sec("mscale"));
    const lo = new Float32Array(sec("lo"));
    const step = new Float32Array(sec("step"));
    const meansI = new Int16Array(sec("means"));
    const logvarU = new Uint8Array(sec("logvar"));
    for (let g = 0; g < G; g++) {
      for (let d = 0; d < DIM; d++) {
        const i = g * DIM + d;
        means[i] = meansI[i] * mscale[d];
        invvar[i] = Math.exp(-(lo[d] + step[d] * logvarU[i]));
      }
    }
  }
  let maxGauss = 1;
  for (let i = 0; i + 1 < gaussStart.length; i++) maxGauss = Math.max(maxGauss, gaussStart[i + 1] - gaussStart[i]);
  const tb = new DataView(sec("tree"));
  const nNodes = header.tree_nodes;
  const tKind = new Uint8Array(nNodes), tKey = new Int8Array(nNodes);
  const tYes = new Uint16Array(nNodes), tNo = new Uint16Array(nNodes), tVal = new Uint16Array(nNodes);
  for (let i = 0; i < nNodes; i++) {
    const o = i * 8;
    tKind[i] = tb.getUint8(o);
    tKey[i] = tb.getInt8(o + 1);
    tYes[i] = tb.getUint16(o + 2, true);
    tNo[i] = tb.getUint16(o + 4, true);
    tVal[i] = tb.getUint16(o + 6, true);
  }
  const bits = new Uint8Array(sec("tree_bits"));
  // transition states: key (p,s,fpdf,spdf) -> {dest[], logp[]}
  const ts = new DataView(sec("tstates"));
  const tsMap = new Map();
  let o = 0;
  for (let i = 0; i < header.tstates; i++) {
    const p = ts.getUint8(o), s = ts.getUint8(o + 1), f = ts.getUint16(o + 2, true), sp = ts.getUint16(o + 4, true), n = ts.getUint8(o + 6);
    o += 7;
    const dest = new Uint8Array(n), logp = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      dest[k] = ts.getUint8(o);
      logp[k] = ts.getFloat32(o + 1, true);
      o += 5;
    }
    tsMap.set(tsKey(p, s, f, sp), { dest, logp });
  }
  const phoneStates = new Uint8Array(sec("phone_states"));
  const names = header.phones;
  const idOf = new Map();
  for (let i = 1; i < names.length; i++) idOf.set(names[i], i);
  return {
    header, names, idOf, phoneStates, lda, means, invvar, gconst, gaussStart,
    numPdfs: header.num_pdfs, numPhones: header.num_phones,
    tKind, tKey, tYes, tNo, tVal, bits, tsMap,
    pdfCache: new Map(), defaultTs: new Map(), fallbacks: 0,
    tmp: new Float64Array(maxGauss),
  };
}

function tsKey(p, s, f, sp) { return ((p * 8 + s) * 4096 + f) * 4096 + sp; }

// Triphone tree lookup: returns the pdf id for (left, centre, right) at HMM state index s.
function pdfOf(m, l, p, r, s) {
  const ck = (((l * 256 + p) * 256 + r) * 8) + s;
  let v = m.pdfCache.get(ck);
  if (v !== undefined) return v;
  let i = 0;
  const ctx = [l, p, r];
  for (;;) {
    if (m.tKind[i] === 1) break;
    const key = m.tKey[i];
    const x = key === -1 ? s : ctx[key];
    const inSet = x >= 0 && x < 256 && ((m.bits[m.tVal[i] * 32 + (x >> 3)] >> (x & 7)) & 1) === 1;
    i = inSet ? m.tYes[i] : m.tNo[i];
  }
  v = m.tVal[i];
  m.pdfCache.set(ck, v);
  return v;
}

// Transition probabilities for state s of phone p with pdf q; falls back to topology defaults.
function transOf(m, p, s, q) {
  const e = m.tsMap.get(tsKey(p, s, q, q));
  if (e) return e;
  let d = m.defaultTs.get(p * 8 + s);
  if (!d) {
    const n = m.phoneStates[p];
    if (n === 5) {                // silence: skip-capable topology, equal weights
      const dest = [], logp = [];
      for (let k = s; k <= Math.min(s + 3, 5); k++) { dest.push(k === 5 ? n : k); logp.push(Math.log(0.25)); }
      d = { dest: Uint8Array.from(dest), logp: Float64Array.from(logp) };
    } else {                      // speech: self 0.75, forward 0.25
      d = s < n - 1
        ? { dest: Uint8Array.from([s, s + 1]), logp: Float64Array.from([Math.log(0.75), Math.log(0.25)]) }
        : { dest: Uint8Array.from([s, n]), logp: Float64Array.from([Math.log(0.75), Math.log(0.25)]) };
    }
    m.defaultTs.set(p * 8 + s, d);
  }
  m.fallbacks++;
  return d;
}

// ---------------------------------------------------------------- acoustic likelihood
function frameLL(m, cache, T, t, pdf, F) {
  const idx = t * m.numPdfs + pdf;
  let v = cache[idx];
  if (v === v) return v; // not NaN: cached
  const g0 = m.gaussStart[pdf], g1 = m.gaussStart[pdf + 1];
  const tmp = m.tmp;
  let mx = NEG;
  const fo = t * DIM;
  for (let g = g0; g < g1; g++) {
    const base = g * DIM;
    let acc = m.gconst[g];
    for (let d = 0; d < DIM; d++) {
      const df = F[fo + d] - m.means[base + d];
      acc -= 0.5 * df * df * m.invvar[base + d];
    }
    tmp[g - g0] = acc;
    if (acc > mx) mx = acc;
  }
  let sum = 0;
  for (let g = g0; g < g1; g++) sum += Math.exp(tmp[g - g0] - mx);
  v = mx + Math.log(sum);
  cache[idx] = v;
  return v;
}

// ---------------------------------------------------------------- front end
let _fft = null;
function fftSetup() {
  if (_fft) return _fft;
  const N = NFFT;
  const cos = new Float64Array(N / 2), sin = new Float64Array(N / 2);
  for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(-2 * Math.PI * i / N); sin[i] = Math.sin(-2 * Math.PI * i / N); }
  const rev = new Uint32Array(N);
  let bitsN = Math.log2(N);
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bitsN; b++) r |= ((i >> b) & 1) << (bitsN - 1 - b); rev[i] = r; }
  // povey window
  const win = new Float64Array(FRAME_LEN);
  for (let i = 0; i < FRAME_LEN; i++) win[i] = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FRAME_LEN - 1)), 0.85);
  // mel filter banks (Kaldi: HTK mel scale, no normalisation), bins k < NFFT/2
  const mel = (f) => 1127 * Math.log(1 + f / 700);
  const melLo = mel(LOW_HZ), melHi = mel(HIGH_HZ);
  const delta = (melHi - melLo) / (NMEL + 1);
  const binW = SAMPLE_HZ / NFFT;
  const filt = [];
  for (let b = 0; b < NMEL; b++) {
    const left = melLo + b * delta, center = left + delta, right = left + 2 * delta;
    const ks = [], ws = [];
    for (let k = 0; k < NFFT / 2; k++) {
      const mk = mel(binW * k);
      if (mk > left && mk < right) {
        ks.push(k);
        ws.push(mk <= center ? (mk - left) / (center - left) : (right - mk) / (right - center));
      }
    }
    filt.push({ ks: Uint16Array.from(ks), ws: Float64Array.from(ws) });
  }
  // DCT-II (Kaldi normalisation) and cepstral lifter
  const dct = new Float64Array(NCEP * NMEL);
  for (let i = 0; i < NCEP; i++) for (let j = 0; j < NMEL; j++) {
    dct[i * NMEL + j] = i === 0 ? Math.sqrt(1 / NMEL) : Math.sqrt(2 / NMEL) * Math.cos(Math.PI / NMEL * (j + 0.5) * i);
  }
  const lifter = new Float64Array(NCEP);
  for (let i = 0; i < NCEP; i++) lifter[i] = 1 + 0.5 * LIFTER * Math.sin(Math.PI * i / LIFTER);
  _fft = { cos, sin, rev, win, filt, dct, lifter, re: new Float64Array(NFFT), im: new Float64Array(NFFT), pw: new Float64Array(NFFT / 2 + 1) };
  return _fft;
}

function fftInPlace(S) {
  const { re, im, rev, cos, sin } = S;
  const N = NFFT;
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, step = N / size;
    for (let start = 0; start < N; start += size) {
      for (let k = 0; k < half; k++) {
        const wr = cos[k * step], wi = sin[k * step];
        const a = start + k, b = a + half;
        const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
}

// Kaldi-compatible MFCC (use_energy false, snip_edges, povey window, dither 0). Returns Float64Array(T*13).
export function mfcc(pcm) {
  const S = fftSetup();
  const N = pcm.length;
  if (N < FRAME_LEN) return { T: 0, feats: new Float64Array(0) };
  const T = 1 + Math.floor((N - FRAME_LEN) / FRAME_SHIFT);
  const feats = new Float64Array(T * NCEP);
  const x = new Float64Array(FRAME_LEN);
  const logmel = new Float64Array(NMEL);
  for (let t = 0; t < T; t++) {
    const off = t * FRAME_SHIFT;
    let mean = 0;
    for (let n = 0; n < FRAME_LEN; n++) { x[n] = pcm[off + n] * 32768; mean += x[n]; }
    mean /= FRAME_LEN;
    for (let n = FRAME_LEN - 1; n >= 1; n--) x[n] = (x[n] - mean) - 0.97 * (x[n - 1] - mean);
    x[0] = (x[0] - mean) - 0.97 * (x[0] - mean);
    for (let n = 0; n < FRAME_LEN; n++) { S.re[n] = x[n] * S.win[n]; S.im[n] = 0; }
    for (let n = FRAME_LEN; n < NFFT; n++) { S.re[n] = 0; S.im[n] = 0; }
    fftInPlace(S);
    for (let k = 0; k <= NFFT / 2; k++) S.pw[k] = S.re[k] * S.re[k] + S.im[k] * S.im[k];
    for (let b = 0; b < NMEL; b++) {
      const f = S.filt[b];
      let e = 0;
      for (let j = 0; j < f.ks.length; j++) e += f.ws[j] * S.pw[f.ks[j]];
      logmel[b] = Math.log(Math.max(e, FLT_EPS));
    }
    for (let i = 0; i < NCEP; i++) {
      let c = 0;
      for (let b = 0; b < NMEL; b++) c += S.dct[i * NMEL + b] * logmel[b];
      feats[t * NCEP + i] = c * S.lifter[i];
    }
  }
  return { T, feats };
}

// CMVN: mean subtraction (Kaldi apply-cmvn with norm_vars=false, which MFA uses), estimated over
// frames where mask[t] is true (all frames if mask is null). Returns Float64Array(T*13).
export function cmvnSplice(feats, T, mask) {
  const D = NCEP;
  const mu = new Float64Array(D);
  let n = 0;
  for (let t = 0; t < T; t++) {
    if (mask && !mask[t]) continue;
    n++;
    for (let d = 0; d < D; d++) mu[d] += feats[t * D + d];
  }
  if (n === 0) { n = T; for (let t = 0; t < T; t++) for (let d = 0; d < D; d++) mu[d] += feats[t * D + d]; }
  for (let d = 0; d < D; d++) mu[d] /= n;
  const norm = new Float64Array(T * D);
  for (let t = 0; t < T; t++) for (let d = 0; d < D; d++) norm[t * D + d] = feats[t * D + d] - mu[d];
  return norm;
}

export function spliceLda(model, norm, T) {
  const D = NCEP, W = 2 * SPLICE + 1, IN = D * W;
  const out = new Float32Array(T * DIM);
  const x = new Float64Array(IN);
  for (let t = 0; t < T; t++) {
    for (let w = 0; w < W; w++) {
      let tt = t + w - SPLICE;
      if (tt < 0) tt = 0; else if (tt >= T) tt = T - 1;
      for (let d = 0; d < D; d++) x[w * D + d] = norm[tt * D + d];
    }
    for (let r = 0; r < DIM; r++) {
      let acc = 0;
      const base = r * IN;
      for (let c = 0; c < IN; c++) acc += model.lda[base + c] * x[c];
      out[t * DIM + r] = acc;
    }
  }
  return out;
}

// ---------------------------------------------------------------- HMM networks and Viterbi
// A network is a list of phone nodes {p, l, r} (phone id, left context, right context), with successor
// lists. States are (node, s) for s < phoneStates[p]. Arcs: within-node transitions from the trained
// transition model, and exits (dest == n) to successor nodes' first state with the exit log-probability.
function buildNet(m, nodes, succ, startNodes, finalNodes, flat = false) {
  const base = new Int32Array(nodes.length + 1);
  const stPdf = [], stNode = [], stS = [];
  for (let k = 0; k < nodes.length; k++) {
    const nd = nodes[k];
    const n = m.phoneStates[nd.p];
    base[k] = stPdf.length;
    for (let s = 0; s < n; s++) {
      stPdf.push(pdfOf(m, nd.l, nd.p, nd.r, s));
      stNode.push(k);
      stS.push(s);
    }
  }
  base[nodes.length] = stPdf.length;
  const S = stPdf.length;
  const from = [], to = [], cost = [];
  const finalCost = new Float64Array(S).fill(NEG);
  const finalSet = new Set(finalNodes);
  for (let k = 0; k < nodes.length; k++) {
    const nd = nodes[k];
    const n = m.phoneStates[nd.p];
    for (let s = 0; s < n; s++) {
      const j = base[k] + s;
      const tr = transOf(m, nd.p, s, stPdf[j]);
      for (let q = 0; q < tr.dest.length; q++) {
        const dest = tr.dest[q], lp = flat ? 0 : tr.logp[q];
        if (dest < n) {
          from.push(j); to.push(base[k] + dest); cost.push(lp);
        } else {
          for (const k2 of succ[k]) { from.push(j); to.push(base[k2]); cost.push(lp); }
          if (finalSet.has(k)) finalCost[j] = Math.max(finalCost[j], lp);
        }
      }
    }
  }
  // CSR in-arcs
  const inStart = new Int32Array(S + 1);
  for (const j of to) inStart[j + 1]++;
  for (let j = 0; j < S; j++) inStart[j + 1] += inStart[j];
  const fill = inStart.slice(0, S);
  const inFrom = new Int32Array(to.length), inCost = new Float64Array(to.length);
  for (let a = 0; a < to.length; a++) { const j = to[a]; inFrom[fill[j]] = from[a]; inCost[fill[j]] = cost[a]; fill[j]++; }
  const startStates = [];
  for (const k of startNodes) startStates.push(base[k]);
  const finals = [];
  for (const k of finalNodes) {
    const n = m.phoneStates[nodes[k].p];
    finals.push(base[k] + n - 1);
  }
  return {
    S, stPdf: Int32Array.from(stPdf), stNode: Int32Array.from(stNode), stS: Int32Array.from(stS),
    inStart, inFrom, inCost, finalCost, startStates, finals: Int32Array.from(finals), nodes, base,
  };
}

// Viterbi over frames [t0, t1) of the feature matrix. Returns {score, path(Int32Array of state per frame)}.
function viterbi(m, net, F, cache, numPdfs, t0, t1, forcedEnd) {
  const T = t1 - t0;
  if (T <= 0) return { score: NEG, path: null };
  const S = net.S;
  let prev = new Float64Array(S).fill(NEG);
  let cur = new Float64Array(S);
  const bp = new Int32Array(T * S).fill(-1);
  for (const j of net.startStates) prev[j] = frameLL(m, cache, 0, t0, net.stPdf[j], F);
  for (let t = 1; t < T; t++) {
    const tt = t0 + t;
    for (let j = 0; j < S; j++) {
      let best = NEG, arg = -1;
      for (let a = net.inStart[j], e = net.inStart[j + 1]; a < e; a++) {
        const i = net.inFrom[a];
        const v = prev[i];
        if (v === NEG) continue;
        const c = v + net.inCost[a];
        if (c > best) { best = c; arg = i; }
      }
      if (arg >= 0) { cur[j] = best + frameLL(m, cache, 0, tt, net.stPdf[j], F); bp[t * S + j] = arg; }
      else cur[j] = NEG;
    }
    const tmp = prev; prev = cur; cur = tmp;
  }
  let score = NEG, last = -1;
  for (const j of net.finals) {
    const v = prev[j];
    if (v === NEG) continue;
    const c = v + net.finalCost[j];
    if (c > score) { score = c; last = j; }
  }
  if (last < 0) return { score: NEG, path: null };
  const path = new Int32Array(T);
  path[T - 1] = last;
  for (let t = T - 1; t >= 1; t--) path[t - 1] = bp[t * S + path[t]];
  return { score, path };
}

// Free loop over all listed phone nodes (start and end anywhere), frames [t0, t1).
function loopScore(m, phones, F, cache, t0, t1, flat = GOP_FLAT) {
  const nodes = phones.map((p) => ({ p, l: 0, r: 0 }));
  const all = nodes.map((_, k) => k);
  const succ = nodes.map(() => all);
  const net = buildNet(m, nodes, succ, all, all, flat);
  return viterbi(m, net, F, cache, m.numPdfs, t0, t1, false).score;
}

// Scoring of GOP and word LLR uses acoustic likelihoods only (transition costs set to zero), so that
// the trained self-loop probabilities do not turn duration into a score. Duration is reported separately.
let GOP_FLAT = true;
export function setFlatScoring(on) { GOP_FLAT = !!on; }

// ---------------------------------------------------------------- phone classes for competitors
const SUB = {
  "ø": ["ɛ", "o", "eː"], "øː": ["ɛ", "o", "eː"],
  "y": ["u", "uː", "i"], "yː": ["u", "uː", "i"],
  "ɟ": ["d", "ɡ"], "ɲ": ["n"], "ɑ": ["ɛ", "aː"],
  "r": ["l", "j"], "c": ["ɟ", "t", "k", "tʃ"],
  "ts": ["tʃ", "s", "t", "ʃ"], "tʃ": ["ts", "ʃ", "t", "c"],
  "ʃ": ["s", "tʃ", "ʒ", "ts"], "s": ["ʃ", "ts", "z"], "z": ["s", "ʒ"],
};
const NEAR_V = {
  "i": ["ɛ", "y"], "iː": ["eː", "yː"], "y": ["ø", "u", "i"], "yː": ["øː", "uː", "iː"],
  "ɛ": ["ɑ", "ø", "i", "eː"], "eː": ["ɛ", "øː", "iː", "aː"], "ø": ["ɛ", "o", "y", "eː"],
  "øː": ["ɛ", "oː", "yː", "eː"], "ɑ": ["ɛ", "o", "aː"], "aː": ["ɛ", "oː", "eː", "ɑ"],
  "o": ["u", "ɑ", "ø"], "oː": ["uː", "aː", "øː"], "u": ["o", "y"], "uː": ["oː", "yː"],
};
const GROUPS = [
  ["p", "b", "t", "d", "k", "ɡ", "c", "ɟ"],
  ["f", "v", "s", "z", "ʃ", "ʒ", "h"],
  ["ts", "tʃ"],
  ["m", "n", "ɲ"],
  ["l", "r"],
];
const VOWELS = new Set(Object.keys(NEAR_V));
function partner(b) {
  if (b === "ɑ") return "aː";
  if (b === "aː") return "ɑ";
  if (b === "ɛ") return "eː";
  if (b === "eː") return "ɛ";
  if (b.endsWith("ː")) return b.slice(0, -1);
  return b + "ː";
}
function competitorsOf(b) {
  const out = new Set([partner(b)]);
  for (const x of NEAR_V[b] || []) out.add(x);
  for (const x of SUB[b] || []) out.add(x);
  const g = GROUPS.find((gr) => gr.includes(b.replace(/ː$/, "")));
  if (g && !VOWELS.has(b)) for (const x of g) if (x !== b.replace(/ː$/, "")) out.add(x);
  out.delete(b);
  return [...out];
}

// ---------------------------------------------------------------- sentence network
// slots: [{ word: index or -1, alts: [{ ids: [phone ids], ipa: [...], variant }] }]
function buildSlots(m, line) {
  const slots = [];
  const gap = ["sil", "spn", "sp"].map((g) => ({ ids: [m.idOf.get(g)], ipa: [g], variant: -1 }));
  gap.push({ ids: [], ipa: [], variant: -1 });
  slots.push({ word: -1, alts: gap });
  line.words.forEach((w, wi) => {
    const alts = w.variants.map((v, vi) => {
      const n = v.length;
      const ids = v.map((p, k) => {
        const pos = n === 1 ? "_S" : k === 0 ? "_B" : k === n - 1 ? "_E" : "_I";
        const id = m.idOf.get(p + pos);
        if (id === undefined) throw new Error("phone not in model: " + p + pos + " in " + w.text);
        return id;
      });
      return { ids, ipa: v.slice(), variant: vi };
    });
    slots.push({ word: wi, alts });
    slots.push({ word: -1, alts: gap });
  });
  return slots;
}

function buildSentence(m, slots) {
  // instances: one per phone occurrence in each alternative
  const inst = [];
  const instOf = slots.map((sl) => sl.alts.map((a) => {
    return a.ids.map((id, p) => {
      inst.push({ id, word: sl.word, ipa: a.ipa[p], variant: a.variant });
      return inst.length - 1;
    });
  }));
  const K = slots.length;
  const START = -1, END = -2;
  // entry sets: instances (or END) that can start slot k
  const entry = new Array(K + 1);
  entry[K] = [END];
  for (let k = K - 1; k >= 0; k--) {
    const set = new Set();
    for (const list of instOf[k]) {
      if (list.length) set.add(list[0]);
      else for (const x of entry[k + 1]) set.add(x);
    }
    entry[k] = [...set];
  }
  const succ = new Map();   // instance -> successor list (instance ids or END)
  for (let k = 0; k < K; k++) {
    for (const list of instOf[k]) {
      for (let p = 0; p < list.length; p++) {
        succ.set(list[p], p < list.length - 1 ? [list[p + 1]] : entry[k + 1]);
      }
    }
  }
  const pred = new Map();   // instance -> predecessor list (instance ids or START)
  for (const u of succ.keys()) pred.set(u, []);
  for (const [u, ws] of succ) for (const w of ws) if (w !== END) pred.get(w).push(u);
  for (const w of entry[0]) pred.get(w).push(START);
  // expanded nodes: (instance, left context phone, right context phone)
  const nodes = [];
  const nodeIndex = new Map();
  const key = (u, l, r) => (u * 256 + l) * 256 + r;
  const Lset = new Map(), Rset = new Map();
  for (const u of succ.keys()) {
    const ls = new Set(pred.get(u).map((v) => (v === START ? 0 : inst[v].id)));
    const rs = new Set(succ.get(u).map((w) => (w === END ? 0 : inst[w].id)));
    Lset.set(u, [...ls]); Rset.set(u, [...rs]);
    for (const l of ls) for (const r of rs) {
      nodeIndex.set(key(u, l, r), nodes.length);
      nodes.push({ p: inst[u].id, l, r, u, inst: u });
    }
  }
  const nsucc = nodes.map(() => []);
  for (const [v, ws] of succ) {
    for (const w of ws) {
      if (w === END) continue;
      for (const lv of Lset.get(v)) for (const rw of Rset.get(w)) {
        const A = nodeIndex.get(key(v, lv, inst[w].id));
        const B = nodeIndex.get(key(w, inst[v].id, rw));
        if (A === undefined || B === undefined) throw new Error("context expansion failed");
        nsucc[A].push(B);
      }
    }
  }
  const startNodes = [], finalNodes = [];
  for (const u of succ.keys()) {
    if (pred.get(u).includes(START)) for (const r of Rset.get(u)) startNodes.push(nodeIndex.get(key(u, 0, r)));
    if (succ.get(u).includes(END)) for (const l of Lset.get(u)) finalNodes.push(nodeIndex.get(key(u, l, 0)));
  }
  const net = buildNet(m, nodes, nsucc, [...new Set(startNodes)], [...new Set(finalNodes)]);
  return { net, nodes, inst, slots };
}

// ---------------------------------------------------------------- scoring
function forcedSpan(m, F, cache, T, p, l, r, t0, t1) {
  const n = m.phoneStates[p];
  // widen the window symmetrically if it is too short to hold the HMM
  let a = t0, b = t1;
  while (b - a < n && (a > 0 || b < T)) {
    if (a > 0) a--;
    if (b < T) b++;
  }
  const net = buildNet(m, [{ p, l, r }], [[]], [0], [0], GOP_FLAT);
  const res = viterbi(m, net, F, cache, m.numPdfs, a, b, true);
  return { ll: res.score, len: b - a, a, b };
}

function chainScore(m, F, cache, nodesList, t0, t1) {
  const nodes = nodesList.map((x) => ({ p: x.p, l: x.l, r: x.r }));
  const succ = nodes.map((_, k) => (k + 1 < nodes.length ? [k + 1] : []));
  const net = buildNet(m, nodes, succ, [0], [nodes.length - 1], GOP_FLAT);
  return viterbi(m, net, F, cache, m.numPdfs, t0, t1, true).score;
}

// Segments of the best path: list of {inst, t0, t1} (frames, end exclusive)
function segmentsOf(sent, path, t0) {
  const segs = [];
  let cur = null;
  for (let t = 0; t < path.length; t++) {
    const st = path[t];
    const node = sent.net.stNode[st];
    const u = sent.nodes[node].u;
    if (!cur || cur.u !== u) {
      cur = { u, t0: t + t0, t1: t + t0 + 1, node };
      segs.push(cur);
    } else cur.t1 = t + t0 + 1;
  }
  return segs;
}

export function score(model, pcm, line) {
  const t_start = (typeof performance !== "undefined" ? performance.now() : Date.now());
  const m = model;
  const { T, feats } = mfcc(pcm);
  const out = { speech: false, ms: 0, words: [] };
  if (T < 10) { out.ms = 0; return out; }
  const slots = buildSlots(m, line);
  // pass 1: CMVN over all frames, align to find speech frames
  let F = spliceLda(m, cmvnSplice(feats, T, null), T);
  let fc = new Float32Array(T * m.numPdfs).fill(NaN);
  let sent = buildSentence(m, slots);
  let res = viterbi(m, sent.net, F, fc, m.numPdfs, 0, T, false);
  if (!res.path) { out.ms = elapsed(t_start); return out; }
  let segs = segmentsOf(sent, res.path, 0);
  const mask = new Uint8Array(T);
  for (const s of segs) {
    const inst = sent.inst[sent.nodes[s.node].u];
    if (inst.word >= 0) for (let t = s.t0; t < s.t1; t++) mask[t] = 1;
  }
  // pass 2: CMVN over the speech frames only, align again
  F = spliceLda(m, cmvnSplice(feats, T, mask), T);
  fc = new Float32Array(T * m.numPdfs).fill(NaN);
  sent = buildSentence(m, slots);
  res = viterbi(m, sent.net, F, fc, m.numPdfs, 0, T, false);
  if (!res.path) { out.ms = elapsed(t_start); return out; }
  segs = segmentsOf(sent, res.path, 0);
  // speech decision: phone loop over speech phones vs silence/noise loop, whole utterance, no threshold
  const basePhones = [];
  for (let i = 1; i < m.names.length; i++) {
    const nm = m.names[i];
    if (nm.endsWith("_S") && !/^(sil|sp|spn)_S$/.test(nm)) basePhones.push(i);
  }
  const silPhones = ["sil", "sp", "spn"].map((g) => m.idOf.get(g));
  const llSpeech = loopScore(m, basePhones, F, fc, 0, T, false);
  const llSil = loopScore(m, silPhones, F, fc, 0, T, false);
  out.speech = llSpeech - llSil > 0;
  if (line.debug) {
    out.debugPath = segs.map((sg) => ({ ipa: sent.inst[sg.u].ipa, word: sent.inst[sg.u].word, t0: sg.t0, t1: sg.t1, p: sent.nodes[sg.node].p, l: sent.nodes[sg.node].l, r: sent.nodes[sg.node].r }));
    out.debugLL = { llSpeech, llSil };
    out.debugF = F;
    out.debugT = T;
  }
  // per-instance frame spans
  const instSpan = new Map();
  for (const s of segs) {
    const u = s.u;
    if (!instSpan.has(u)) instSpan.set(u, { t0: s.t0, t1: s.t1, node: s.node });
    else { const sp = instSpan.get(u); sp.t1 = s.t1; }
  }
  // words: chosen variant is the instances of that word on the path
  const wordInsts = new Map();
  for (const [u, sp] of instSpan) {
    const ins = sent.inst[u];
    if (ins.word < 0) continue;
    if (!wordInsts.has(ins.word)) wordInsts.set(ins.word, []);
    wordInsts.get(ins.word).push({ u, ...sp });
  }
  line.words.forEach((w, wi) => {
    const list = (wordInsts.get(wi) || []).sort((a, b) => a.t0 - b.t0);
    if (!list.length) {
      out.words.push({ text: w.text, start: 0, end: 0, llr: NaN, phones: [] });
      return;
    }
    const ws = list[0].t0, we = list[list.length - 1].t1;
    // word: expected chain (contexts from the path) vs free phone loop over the same frames
    const chain = list.map((x) => ({ p: sent.nodes[x.node].p, l: sent.nodes[x.node].l, r: sent.nodes[x.node].r }));
    const llW = chainScore(m, F, fc, chain, ws, we);
    const llL = loopScore(m, basePhones, F, fc, ws, we);
    const llr = (llW - llL) / Math.max(1, we - ws);
    const phones = list.map((x) => {
      const nd = sent.nodes[x.node];
      const ins = sent.inst[x.u];
      const dur = (x.t1 - x.t0);
      const tw = forcedSpan(m, F, fc, T, nd.p, nd.l, nd.r, x.t0, x.t1);
      const lExp = tw.ll / tw.len;
      const pos = ins.ipa;
      const suffix = m.names[nd.p].slice(ins.ipa.length);
      const alt = {};
      let best = pos, bestVal = lExp;
      let maxAlt = NEG;
      for (const cb of competitorsOf(pos)) {
        const cid = m.idOf.get(cb + suffix);
        if (cid === undefined) continue;
        const r2 = forcedSpan(m, F, fc, T, cid, nd.l, nd.r, tw.a, tw.b);
        const lc = r2.ll / r2.len;
        const d = lc - lExp;
        alt[cb] = d;
        if (d > maxAlt) maxAlt = d;
        if (lc > bestVal) { bestVal = lc; best = cb; }
      }
      const gop = maxAlt > 0 ? -maxAlt : 0;
      return {
        p: pos,
        start: x.t0 * 0.01,
        end: x.t1 * 0.01,
        gop,
        best,
        alt,
        dur: dur * 0.01,
      };
    });
    out.words.push({ text: w.text, start: ws * 0.01, end: we * 0.01, llr, phones });
  });
  out.ms = elapsed(t_start);
  return out;
}

function elapsed(t0) {
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  return Math.round(now - t0);
}

// Diagnostics: Viterbi score and state path for given features (no CMVN applied here).
export function alignFeatures(model, F, T, line) {
  const slots = buildSlots(model, line);
  const sent = buildSentence(model, slots);
  const fc = new Float32Array(T * model.numPdfs).fill(NaN);
  const res = viterbi(model, sent.net, F, fc, model.numPdfs, 0, T, false);
  return { score: res.score, path: res.path, sent };
}
export { mfcc as _mfcc };

// Diagnostics: per-frame log-likelihood of one pdf for features F (T x 40).
export function pdfLogLik(model, F, T, pdf) {
  const out = new Float64Array(T);
  const tmp = model.tmp;
  for (let t = 0; t < T; t++) {
    const g0 = model.gaussStart[pdf], g1 = model.gaussStart[pdf + 1];
    let mx = NEG;
    for (let g = g0; g < g1; g++) {
      let acc = model.gconst[g];
      for (let d = 0; d < DIM; d++) { const df = F[t * DIM + d] - model.means[g * DIM + d]; acc -= 0.5 * df * df * model.invvar[g * DIM + d]; }
      tmp[g - g0] = acc; if (acc > mx) mx = acc;
    }
    let sum = 0;
    for (let g = g0; g < g1; g++) sum += Math.exp(tmp[g - g0] - mx);
    out[t] = mx + Math.log(sum);
  }
  return out;
}
