import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2026-04-a-synthetic-oscillator.ts
var defaultInputs = {
  src: "close",
  lb: 15,
  ub: 25
};
var inputConfig = [
  { id: "src", type: "source", title: "Source Series:", defval: "close" },
  { id: "lb", type: "int", title: "Lower Bound:", defval: 15, min: 3 },
  { id: "ub", type: "int", title: "Upper Bound:", defval: 25, min: 4 }
];
var plotConfig = [
  { id: "plot0", title: "Synthetic Oscillator", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "TASC 2026.04 A Synthetic Oscillator",
  shortTitle: "SO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
function consts(period) {
  const q = Math.exp(-1.414 * Math.PI / period);
  const c1 = 2 * q * Math.cos(1.414 * Math.PI / period);
  return [q, c1, q * q];
}
function highPassAt(hp, src, i, a0, c1, c2) {
  return i < 4 ? 0 : nz(a0 * (src[i] - 2 * src[i - 1] + src[i - 2]) + c1 * hp[i - 1] - c2 * hp[i - 2]);
}
function superSmootherAt(ss, src, i, a0, c1, c2) {
  return i < 4 ? src[i] : a0 * (src[i] + src[i - 1]) + c1 * ss[i - 1] - c2 * ss[i - 2];
}
function ultimateSmootherAt(us, src, i, a0, c1, c2) {
  if (i < 4)
    return src[i];
  return (1 - a0) * src[i] + (2 * a0 - c1) * src[i - 1] + (c2 - a0) * src[i - 2] + c1 * nz(us[i - 1]) - c2 * nz(us[i - 2]);
}
function rmsAt(src, i, length) {
  let s = NaN;
  if (i >= length - 1) {
    s = 0;
    for (let k = i - length + 1; k <= i; k++)
      s += src[k] * src[k];
  }
  return ne(s, 0) ? Math.sqrt(s / length) : 0;
}
function hannAt(src, i, length) {
  let filt = 0;
  let coef = 0;
  for (let c = 1; c <= length; c++) {
    const p = Math.cos(2 * Math.PI * c / (length + 1));
    filt += (1 - p) * nz(i - (c - 1) >= 0 ? src[i - (c - 1)] : NaN);
    coef += 1 - p;
  }
  return ne(coef, 0) ? filt / coef : 0;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { lb, ub } = cfg;
  const value = barSource(cfg.src);
  const [, c1U, c2U] = consts(ub);
  const hpA0 = (1 + c1U + c2U) / 4;
  const [, c1L, c2L] = consts(lb);
  const ssA0 = (1 - c1L + c2L) / 2;
  const mid = Math.trunc(Math.sqrt(lb * ub));
  const [, c1M, c2M] = consts(mid);
  const hpMidA0 = (1 + c1M + c2M) / 4;
  const usA0 = (1 + c1M + c2M) / 4;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      if (lb >= ub) {
        throw new Error("The 'Upper Bound' value must be greater than the 'Lower Bound' value.");
      }
      const s = {
        src: [],
        price: [],
        hp: [],
        lp: [],
        re: [],
        roc: [],
        im: [],
        hpMid: [],
        bp: [],
        so: [],
        plot: [],
        steps: [],
        vars: { ph: 0 },
        lists: [],
        series: []
      };
      s.series = [s.src, s.price, s.hp, s.lp, s.re, s.roc, s.im, s.hpMid, s.bp, s.so, s.plot];
      return s;
    },
    bar(s, i, bars) {
      const src = value(bars[i]);
      s.src[i] = src;
      s.price[i] = hannAt(s.src, i, 12);
      s.hp[i] = highPassAt(s.hp, s.price, i, hpA0, c1U, c2U);
      const lp = superSmootherAt(s.lp, s.hp, i, ssA0, c1L, c2L);
      s.lp[i] = lp;
      const lpRms = rmsAt(s.lp, i, 100);
      const re = ne(lpRms, 0) ? lp / lpRms : 0;
      s.re[i] = re;
      const roc = i > 0 ? re - s.re[i - 1] : NaN;
      s.roc[i] = roc;
      const rocRms = rmsAt(s.roc, i, 100);
      const im = ne(rocRms, 0) ? roc / rocRms : 0;
      s.im[i] = im;
      s.hpMid[i] = highPassAt(s.hpMid, s.src, i, hpMidA0, c1M, c2M);
      const bp = ultimateSmootherAt(s.bp, s.hpMid, i, usA0, c1M, c2M);
      s.bp[i] = bp;
      const denom = roc * im - (im - (i > 0 ? s.im[i - 1] : NaN)) * re;
      let dc = ne(denom, 0) ? 6.28 * (re * re + im * im) / denom : 0;
      dc = Math.max(lb, Math.min(ub, dc));
      const v = s.vars;
      v.ph += 2 * Math.PI / dc;
      const xo = i > 0 && bp > 0 && s.bp[i - 1] <= 0;
      const xu = i > 0 && bp < 0 && s.bp[i - 1] >= 0;
      if (xo)
        v.ph = Math.PI / dc;
      else if (xu)
        v.ph = Math.PI + Math.PI / dc;
      const ph = v.ph;
      let so = Math.sin(ph);
      const prev = i > 0 ? s.so[i - 1] : NaN;
      if (gt(ph, 0) && lt(ph, Math.PI / 2) && lt(so, prev))
        so = prev;
      else if (gt(ph, Math.PI) && lt(ph, 3 * Math.PI / 2) && gt(so, prev))
        so = prev;
      s.so[i] = so;
      s.plot[i] = { time: bars[i].time, value: so };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot.slice() },
        // hline(0, "Zero Line"): Pine default colour, dashed, width 1
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var TascSyntheticOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TascSyntheticOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
