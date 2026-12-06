/* grade.js — make a real photo take on the colour mood of an anime frame. Written from the published methods:
 *   - CIELAB colour statistics (Reinhard et al. 2001, "Color Transfer between Images")
 *   - linear Monge–Kantorovich (MKL) mapping of the colour distribution (Pitié & Kokaram 2007)
 *   - luminance histogram (CDF) matching for the tonal curve
 *   - a soft bloom (bright-pass, blur, screen blend) for the glowy anime look
 * Usage: const st = Grade.stats(refCanvas); const plan = Grade.prepare(photoCanvas, st);
 *        Grade.render(plan, params, outCanvas);   params: see Grade.DEFAULTS
 */
"use strict";
const Grade = (() => {
  // mode 0 = natural (per-axis Lab transfer, keeps hues), 1 = precise (full MKL, also matches hue relations)
  const DEFAULTS = { mode: 0, strength: 0.7, tone: 0.4, sat: 0, bright: 0, contrast: 0, temp: 0, bloom: 0.25 };

  /* ---------- sRGB <-> CIELAB (D65) ---------- */
  const S2L = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; S2L[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
  const LN = 4096, L2S = new Uint8ClampedArray(LN + 1);
  for (let i = 0; i <= LN; i++) { const c = i / LN; L2S[i] = Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)); }
  const XN = 0.95047, ZN = 1.08883, E = 0.008856, K = 7.787, O = 16 / 116;
  const f = (t) => (t > E ? Math.cbrt(t) : K * t + O);
  const fi = (t) => { const t3 = t * t * t; return t3 > E ? t3 : (t - O) / K; };

  function toLab(d, n) {
    const lab = new Float32Array(n * 3);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const r = S2L[d[j]], g = S2L[d[j + 1]], b = S2L[d[j + 2]];
      const fx = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / XN);
      const fy = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
      const fz = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / ZN);
      lab[i * 3] = 116 * fy - 16; lab[i * 3 + 1] = 500 * (fx - fy); lab[i * 3 + 2] = 200 * (fy - fz);
    }
    return lab;
  }
  function labToRgb(L, a, b, d, j) {
    const fy = (L + 16) / 116, X = XN * fi(fy + a / 500), Y = fi(fy), Z = ZN * fi(fy - b / 200);
    const r = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
    const g = -0.969266 * X + 1.8760108 * Y + 0.041556 * Z;
    const bl = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;
    d[j] = L2S[r <= 0 ? 0 : r >= 1 ? LN : (r * LN) | 0];
    d[j + 1] = L2S[g <= 0 ? 0 : g >= 1 ? LN : (g * LN) | 0];
    d[j + 2] = L2S[bl <= 0 ? 0 : bl >= 1 ? LN : (bl * LN) | 0];
    d[j + 3] = 255;
  }

  /* ---------- statistics ---------- */
  const BINS = 256;
  function labStats(lab, n) {
    const m = [0, 0, 0], C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], hist = new Float64Array(BINS);
    for (let i = 0; i < n; i++) {
      const L = lab[i * 3];
      m[0] += L; m[1] += lab[i * 3 + 1]; m[2] += lab[i * 3 + 2];
      hist[Math.max(0, Math.min(BINS - 1, (L * 2.55) | 0))]++;
    }
    m[0] /= n; m[1] /= n; m[2] /= n;
    for (let i = 0; i < n; i++) {
      const v = [lab[i * 3] - m[0], lab[i * 3 + 1] - m[1], lab[i * 3 + 2] - m[2]];
      for (let p = 0; p < 3; p++) for (let q = p; q < 3; q++) C[p][q] += v[p] * v[q];
    }
    for (let p = 0; p < 3; p++) for (let q = p; q < 3; q++) { C[p][q] /= n; C[q][p] = C[p][q]; }
    const cdf = new Float64Array(BINS);
    let acc = 0;
    for (let i = 0; i < BINS; i++) { acc += hist[i]; cdf[i] = acc / n; }
    return { mean: m, cov: C, cdf };
  }
  function canvasData(cv) { return cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height); }

  /* ---------- 3x3 symmetric matrix helpers (Jacobi eigen-decomposition) ---------- */
  function eig(A) {
    const a = A.map((r) => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sweep = 0; sweep < 40; sweep++) {
      if (a[0][1] ** 2 + a[0][2] ** 2 + a[1][2] ** 2 < 1e-18) break;
      for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
        if (Math.abs(a[p][q]) < 1e-20) continue;
        const th = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
        for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
        for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
      }
    }
    return { V, d: [a[0][0], a[1][1], a[2][2]] };
  }
  function symPow(A, e) {
    const { V, d } = eig(A), w = d.map((x) => Math.max(x, 1e-6) ** e), R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) R[i][j] += V[i][k] * w[k] * V[j][k];
    return R;
  }
  const mul = (A, B) => A.map((r, i) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));

  // T with T·Σs·Tᵀ = Σt (the closed-form linear optimal-transport map)
  function mkl(Cs, Ct) {
    // floor the source spread so flat regions (grey sky, white wall) are not blown up into noise
    const S = Cs.map((r, i) => r.map((v, j) => v + (i === j ? (i ? 16 : 4) : 0)));
    const As = symPow(S, 0.5), Ai = symPow(S, -0.5);
    return mul(mul(Ai, symPow(mul(mul(As, Ct), As), 0.5)), Ai);
  }
  // tonal curve: source L -> target L with the same rank (quantile)
  function cdfMap(cs, ct) {
    const map = new Float32Array(BINS);
    let j = 0;
    for (let i = 0; i < BINS; i++) {
      const q = (cs[i] + (i ? cs[i - 1] : 0)) / 2;
      while (j < BINS - 1 && ct[j] < q) j++;
      const lo = j ? ct[j - 1] : 0, w = ct[j] > lo ? (q - lo) / (ct[j] - lo) : 0.5;
      map[i] = (j + Math.max(0, Math.min(1, w))) / 2.55;
    }
    // light smoothing so banding in the anime histogram does not show up as steps
    const sm = new Float32Array(BINS);
    for (let i = 0; i < BINS; i++) {
      let s = 0, c = 0;
      for (let k = -3; k <= 3; k++) { const x = i + k; if (x >= 0 && x < BINS) { s += map[x]; c++; } }
      sm[i] = s / c;
    }
    return sm;
  }

  /* ---------- public ---------- */
  function stats(cv) { const d = canvasData(cv); const n = cv.width * cv.height; return labStats(toLab(d.data, n), n); }

  function prepare(cv, ref) {
    const w = cv.width, h = cv.height, n = w * h, lab = toLab(canvasData(cv).data, n), src = labStats(lab, n);
    // natural: scale each Lab axis by the std ratio (clamped so flat or busy photos are not pushed too far)
    const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j
      ? Math.max(0.6, Math.min(1.8, Math.sqrt(ref.cov[i][i] / (src.cov[i][i] + (i ? 16 : 4))))) : 0)));
    return { w, h, n, lab, ms: src.mean, mt: ref.mean, Tm: mkl(src.cov, ref.cov), Tr: R, lmap: cdfMap(src.cdf, ref.cdf) };
  }

  function render(plan, p, out) {
    const { w, h, n, lab, ms, mt, lmap } = plan, md = p.mode ? 1 : 0;
    const T = plan.Tm.map((r, i) => r.map((v, j) => v * md + plan.Tr[i][j] * (1 - md)));
    if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
    const ctx = out.getContext("2d"), img = ctx.createImageData(w, h), d = img.data;
    const st = p.strength, tone = p.tone, sat = 1 + p.sat, con = 1 + p.contrast, br = p.bright;
    const ta = p.temp * 0.12, tb = p.temp * 0.6;
    for (let i = 0; i < n; i++) {
      const L = lab[i * 3], a = lab[i * 3 + 1], b = lab[i * 3 + 2];
      const x = L - ms[0], y = a - ms[1], z = b - ms[2];
      let L2 = T[0][0] * x + T[0][1] * y + T[0][2] * z + mt[0];
      let a2 = T[1][0] * x + T[1][1] * y + T[1][2] * z + mt[1];
      let b2 = T[2][0] * x + T[2][1] * y + T[2][2] * z + mt[2];
      L2 += (lmap[L <= 0 ? 0 : L >= 100 ? BINS - 1 : (L * 2.55) | 0] - L2) * tone;
      L2 = L + (L2 - L) * st; a2 = a + (a2 - a) * st; b2 = b + (b2 - b) * st;
      L2 = (L2 - 50) * con + 50 + br;
      a2 = a2 * sat + ta; b2 = b2 * sat + tb;
      labToRgb(L2 < 0 ? 0 : L2 > 100 ? 100 : L2, a2, b2, d, i * 4);
    }
    ctx.putImageData(img, 0, 0);
    if (p.bloom > 0) bloom(out, p.bloom);
    return out;
  }

  // bright-pass at 1/4 size, separable box blur x2, screen-blended back
  function bloom(cv, gain) {
    const w = Math.max(8, Math.round(cv.width / 4)), h = Math.max(8, Math.round(cv.height / 4));
    const sm = document.createElement("canvas"); sm.width = w; sm.height = h;
    const sx = sm.getContext("2d", { willReadFrequently: true });
    sx.drawImage(cv, 0, 0, w, h);
    const img = sx.getImageData(0, 0, w, h), d = img.data;
    const buf = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const k = Math.max(0, (y - 0.55) / 0.45);
      buf[i * 3] = r * k; buf[i * 3 + 1] = g * k; buf[i * 3 + 2] = b * k;
    }
    const rad = Math.max(2, Math.round(w / 45));
    for (let pass = 0; pass < 2; pass++) { blur(buf, w, h, rad, true); blur(buf, w, h, rad, false); }
    for (let i = 0; i < w * h; i++) { d[i * 4] = buf[i * 3]; d[i * 4 + 1] = buf[i * 3 + 1]; d[i * 4 + 2] = buf[i * 3 + 2]; d[i * 4 + 3] = 255; }
    sx.putImageData(img, 0, 0);
    const ctx = cv.getContext("2d");
    ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = Math.min(1, gain * 0.9);
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(sm, 0, 0, cv.width, cv.height); ctx.restore();
  }
  function blur(a, w, h, r, horiz) {
    const len = horiz ? w : h, lines = horiz ? h : w, tmp = new Float32Array(len * 3), win = 2 * r + 1;
    for (let l = 0; l < lines; l++) {
      const idx = (i) => (horiz ? l * w + i : i * w + l) * 3;
      for (let c = 0; c < 3; c++) {
        let s = 0;
        for (let i = -r; i <= r; i++) s += a[idx(Math.min(len - 1, Math.max(0, i))) + c];
        for (let i = 0; i < len; i++) {
          tmp[i * 3 + c] = s / win;
          s += a[idx(Math.min(len - 1, i + r + 1)) + c] - a[idx(Math.max(0, i - r)) + c];
        }
      }
      for (let i = 0; i < len; i++) { const j = idx(i); a[j] = tmp[i * 3]; a[j + 1] = tmp[i * 3 + 1]; a[j + 2] = tmp[i * 3 + 2]; }
    }
  }

  return { DEFAULTS, stats, prepare, render, _t: { eig, symPow, mul, mkl, toLab, labToRgb } };
})();
if (typeof module !== "undefined") module.exports = Grade;
