// mfcc_dtw.mjs: MFCC + DTW utterance matcher, no dependencies (plain JavaScript).
// Input is 16 kHz mono PCM as Float32Array in [-1, 1]. Browser or node: nothing here touches the
// file system, so the app can feed it AudioContext.decodeAudioData output (resampled to 16 kHz).
//
// Pipeline: pre-emphasis -> 25 ms Hamming frames, 10 ms hop -> power spectrum (radix-2 FFT, 512)
// -> 26 mel bands -> log -> DCT-II -> c0..c12 -> energy endpointing -> cepstral mean normalisation
// -> deltas and delta-deltas (39 dims) -> per-dimension scale from the reference set.
// Distance: banded DTW (Sakoe-Chiba, symmetric steps), Euclidean local cost, divided by (n + m).

export const CFG = {
  sr: 16000, frame: 400, hop: 160, nfft: 512, nmel: 26, ncep: 13,
  vadDb: 30,      // keep frames within 30 dB of the loudest frame
  vadPad: 5,      // frames of context kept either side of the speech span
  band: 0.3,      // DTW window as a fraction of the longer sequence
};
export const DIM = CFG.ncep * 3;

const HAMMING = Float64Array.from({ length: CFG.frame }, (_, n) =>
  0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (CFG.frame - 1)));

const hzToMel = (f) => 2595 * Math.log10(1 + f / 700);
const melToHz = (m) => 700 * (10 ** (m / 2595) - 1);

// Triangular mel filters over the one-sided power spectrum (nfft/2 + 1 bins).
const MEL_FB = (() => {
  const { sr, nfft, nmel } = CFG;
  const lo = hzToMel(0), hi = hzToMel(sr / 2);
  const bin = Array.from({ length: nmel + 2 }, (_, i) =>
    Math.floor(((nfft + 1) * melToHz(lo + ((hi - lo) * i) / (nmel + 1))) / sr));
  const fb = [];
  for (let m = 1; m <= nmel; m++) {
    const row = new Float64Array(nfft / 2 + 1);
    const l = bin[m - 1], c = bin[m], r = bin[m + 1];
    for (let k = l; k < c; k++) row[k] = (c - l) ? (k - l) / (c - l) : 0;
    for (let k = c; k <= r; k++) row[k] = (r - c) ? (r - k) / (r - c) : 0;
    fb.push(row);
  }
  return fb;
})();

// DCT-II basis, c_k = sum_m cos(pi k (m + 0.5) / M) * logmel_m
const DCT = Array.from({ length: CFG.ncep }, (_, k) =>
  Float64Array.from({ length: CFG.nmel }, (_, m) => Math.cos((Math.PI * k * (m + 0.5)) / CFG.nmel)));

// In-place iterative radix-2 FFT on a real frame zero-padded to nfft; returns |X|^2 for bins 0..nfft/2.
function powerSpectrum(frame, re, im) {
  const n = CFG.nfft;
  re.fill(0); im.fill(0);
  re.set(frame);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < half; j++) {
        const a = i + j, b = a + half;
        const vr = re[b] * cr - im[b] * ci, vi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - vr; im[b] = im[a] - vi;
        re[a] += vr; im[a] += vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  const p = new Float64Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) p[k] = re[k] * re[k] + im[k] * im[k];
  return p;
}

// Static MFCCs for every frame: returns { cep: Float64Array(nf*13), energyDb: Float64Array(nf), nf }.
function staticFrames(pcm) {
  const n = pcm.length;
  const y = new Float64Array(n);
  y[0] = pcm[0];
  for (let i = 1; i < n; i++) y[i] = pcm[i] - 0.97 * pcm[i - 1];
  const nf = n >= CFG.frame ? 1 + Math.floor((n - CFG.frame) / CFG.hop) : 0;
  const cep = new Float64Array(nf * CFG.ncep), energyDb = new Float64Array(nf);
  const buf = new Float64Array(CFG.nfft), re = new Float64Array(CFG.nfft), im = new Float64Array(CFG.nfft);
  const logmel = new Float64Array(CFG.nmel);
  for (let t = 0; t < nf; t++) {
    const off = t * CFG.hop;
    let e = 0;
    buf.fill(0);
    for (let i = 0; i < CFG.frame; i++) {
      const v = y[off + i];
      e += v * v;
      buf[i] = v * HAMMING[i];
    }
    energyDb[t] = 10 * Math.log10(e + 1e-10);
    const P = powerSpectrum(buf, re, im);
    for (let m = 0; m < CFG.nmel; m++) {
      const row = MEL_FB[m];
      let s = 0;
      for (let k = 0; k < row.length; k++) if (row[k]) s += row[k] * P[k];
      logmel[m] = Math.log(Math.max(s, 1e-10));
    }
    for (let k = 0; k < CFG.ncep; k++) {
      let s = 0;
      const basis = DCT[k];
      for (let m = 0; m < CFG.nmel; m++) s += basis[m] * logmel[m];
      cep[t * CFG.ncep + k] = s;
    }
  }
  return { cep, energyDb, nf };
}

// Regression deltas over a window of 2 frames (edges clamped).
function deltas(x, nf, dim) {
  const out = new Float64Array(nf * dim);
  const denom = 2 * (1 + 4);
  for (let t = 0; t < nf; t++) {
    for (let k = 0; k < dim; k++) {
      let s = 0;
      for (let i = 1; i <= 2; i++) {
        const a = Math.min(nf - 1, t + i), b = Math.max(0, t - i);
        s += i * (x[a * dim + k] - x[b * dim + k]);
      }
      out[t * dim + k] = s / denom;
    }
  }
  return out;
}

// Full front end. Returns { data: Float32Array(n*DIM), n } for the speech span only; n = 0 if silent.
export function mfccFeatures(pcm) {
  const { cep, energyDb, nf } = staticFrames(pcm);
  if (nf === 0) return { data: new Float32Array(0), n: 0 };
  let maxE = -Infinity;
  for (let t = 0; t < nf; t++) if (energyDb[t] > maxE) maxE = energyDb[t];
  let a = -1, b = -1;
  for (let t = 0; t < nf; t++) if (energyDb[t] > maxE - CFG.vadDb) { if (a < 0) a = t; b = t; }
  if (a < 0) return { data: new Float32Array(0), n: 0 };
  a = Math.max(0, a - CFG.vadPad);
  b = Math.min(nf - 1, b + CFG.vadPad);
  const n = b - a + 1;
  const c = cep.slice(a * CFG.ncep, (b + 1) * CFG.ncep);
  // cepstral mean normalisation over the span
  const mean = new Float64Array(CFG.ncep);
  for (let t = 0; t < n; t++) for (let k = 0; k < CFG.ncep; k++) mean[k] += c[t * CFG.ncep + k];
  for (let k = 0; k < CFG.ncep; k++) mean[k] /= n;
  for (let t = 0; t < n; t++) for (let k = 0; k < CFG.ncep; k++) c[t * CFG.ncep + k] -= mean[k];
  const d1 = deltas(c, n, CFG.ncep);
  const d2 = deltas(d1, n, CFG.ncep);
  const data = new Float32Array(n * DIM);
  for (let t = 0; t < n; t++) {
    for (let k = 0; k < CFG.ncep; k++) {
      data[t * DIM + k] = c[t * CFG.ncep + k];
      data[t * DIM + CFG.ncep + k] = d1[t * CFG.ncep + k];
      data[t * DIM + 2 * CFG.ncep + k] = d2[t * CFG.ncep + k];
    }
  }
  return { data, n };
}

// Per-dimension scale (std over all reference frames); stored with the reference set.
export function scaleFor(refs) {
  const sum = new Float64Array(DIM), sq = new Float64Array(DIM);
  let count = 0;
  for (const r of refs) {
    for (let t = 0; t < r.n; t++) {
      count++;
      for (let k = 0; k < DIM; k++) { const v = r.data[t * DIM + k]; sum[k] += v; sq[k] += v * v; }
    }
  }
  const scale = new Float32Array(DIM);
  for (let k = 0; k < DIM; k++) {
    const m = sum[k] / count;
    scale[k] = Math.sqrt(Math.max(1e-6, sq[k] / count - m * m));
  }
  return scale;
}

export function applyScale(feat, scale) {
  const out = new Float32Array(feat.data.length);
  for (let i = 0; i < feat.data.length; i++) out[i] = feat.data[i] / scale[i % DIM];
  return { data: out, n: feat.n };
}

// Banded DTW between two feature sequences. Returns the path cost per step: D(n, m) / (n + m).
export function dtwDistance(a, b) {
  const na = a.n, nb = b.n;
  if (na === 0 || nb === 0) return Infinity;
  const A = a.data, B = b.data;
  const band = Math.max(Math.abs(na - nb), Math.ceil(CFG.band * Math.max(na, nb)));
  let prev = new Float64Array(nb + 1).fill(Infinity);
  let cur = new Float64Array(nb + 1);
  prev[0] = 0;
  for (let i = 1; i <= na; i++) {
    cur.fill(Infinity);
    const centre = Math.round((i * nb) / na);
    const jlo = Math.max(1, centre - band), jhi = Math.min(nb, centre + band);
    const oa = (i - 1) * DIM;
    for (let j = jlo; j <= jhi; j++) {
      const ob = (j - 1) * DIM;
      let s = 0;
      for (let k = 0; k < DIM; k++) { const d = A[oa + k] - B[ob + k]; s += d * d; }
      let best = prev[j - 1];
      if (prev[j] < best) best = prev[j];
      if (cur[j - 1] < best) best = cur[j - 1];
      cur[j] = Math.sqrt(s) + best;
    }
    const t = prev; prev = cur; cur = t;
  }
  return prev[nb] / (na + nb);
}

// Minimal WAV reader for 16-bit PCM mono (what ffmpeg writes); returns Float32Array in [-1, 1].
export function readWav16Mono(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("not WAV");
  let p = 12, data = null;
  while (p + 8 <= buf.length) {
    const id = buf.toString("ascii", p, p + 4), size = buf.readUInt32LE(p + 4);
    if (id === "data") { data = buf.subarray(p + 8, p + 8 + size); break; }
    p += 8 + size + (size & 1);
  }
  if (!data) throw new Error("no data chunk");
  const n = data.length >> 1, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = data.readInt16LE(2 * i) / 32768;
  return out;
}
