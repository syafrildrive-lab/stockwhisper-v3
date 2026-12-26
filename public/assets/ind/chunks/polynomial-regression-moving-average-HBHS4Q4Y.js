import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/polynomial-regression-moving-average.ts
import {
  taStep,
  color,
  matrix,
  math
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  length: 100,
  degree: 4,
  colorUp: "rgb(36, 223, 23)",
  colorDn: color.fuchsia,
  smoothType: "EMA",
  smoothLen: 5,
  smoothIter: 1,
  showSig: true
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "Period", defval: 100, min: 2 },
  { id: "degree", type: "float", title: "Degree", defval: 4, min: 1, step: 0.1 },
  { id: "colorUp", type: "color", title: "Up", defval: "rgb(36, 223, 23)" },
  { id: "colorDn", type: "color", title: "Down", defval: color.fuchsia },
  {
    id: "smoothType",
    type: "string",
    title: "Smoothing Method",
    defval: "EMA",
    options: ["None", "SMA", "EMA", "WMA", "RMA", "HMA", "DEMA", "TEMA", "VWMA", "Gaussian"]
  },
  { id: "smoothLen", type: "int", title: "Smoothing Length", defval: 5, min: 1 },
  { id: "smoothIter", type: "int", title: "Smoothing Iterations", defval: 1, min: 1, max: 10 },
  { id: "showSig", type: "bool", title: "Show Signals", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "PRMA", color: "rgb(36, 223, 23)", lineWidth: 2 }
];
var metadata = {
  title: "Polynomial Regression Moving Average (PRMA)",
  shortTitle: "Polynomial Regression Moving Average (PRMA)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function olsWeights(length, deg) {
  const X = matrix.new_matrix(length, deg + 1, 0);
  for (let i = 0; i < length; i++) {
    for (let j = 0; j <= deg; j++)
      matrix.set(X, i, j, math.pow(i, j));
  }
  const Xt = matrix.transpose(X);
  const XtX = matrix.mult(Xt, X);
  const XtXInv = matrix.inv(XtX);
  if (XtXInv === null) {
    throw new Error("In the 'matrix.inv()' function. Cannot inverse a singular matrix (matrix  determinant is zero).");
  }
  const hFull = matrix.mult(XtXInv, Xt);
  const xLast = matrix.new_matrix(1, deg + 1, 0);
  for (let j = 0; j <= deg; j++)
    matrix.set(xLast, 0, j, math.pow(length - 1, j));
  return matrix.mult(xLast, hFull);
}
function matScale(m, s) {
  const r = matrix.rows(m);
  const c = matrix.columns(m);
  const res = matrix.new_matrix(r, c, 0);
  for (let i = 0; i < r; i++)
    for (let j = 0; j < c; j++)
      matrix.set(res, i, j, matrix.get(m, i, j) * s);
  return res;
}
function matAdd(m1, m2) {
  const r = matrix.rows(m1);
  const c = matrix.columns(m1);
  const res = matrix.new_matrix(r, c, 0);
  for (let i = 0; i < r; i++)
    for (let j = 0; j < c; j++)
      matrix.set(res, i, j, matrix.get(m1, i, j) + matrix.get(m2, i, j));
  return res;
}
var GaussianStep = class {
  constructor(len) {
    this.len = len;
    const sigma = len / 3;
    for (let i = 0; i < len; i++)
      this.w.push(math.exp(-0.5 * math.pow(i / sigma, 2)));
  }
  values = [];
  pending = NaN;
  stepped = false;
  w = [];
  step(x) {
    this.stepped = true;
    this.pending = x;
    const n = this.values.length;
    let sum = 0;
    let wsum = 0;
    for (let i = 0; i < this.len; i++) {
      const p = i === 0 ? x : n - i >= 0 ? this.values[n - i] : NaN;
      sum += (isNaN(p) ? 0 : p) * this.w[i];
      wsum += this.w[i];
    }
    return sum / wsum;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, degree, smoothType, smoothLen, smoothIter } = cfg;
  const value = barSource(cfg.source);
  const smoothOnce = (len) => {
    const ema = (l) => taStep.ema(l);
    switch (smoothType) {
      case "SMA":
        return new WindowSma(len);
      case "EMA": {
        const m = ema(len);
        return { step: (x) => m.step(x), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (x) => m.step(x, len), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (x) => m.step(x), commit: () => m.commit() };
      }
      case "HMA": {
        const halfLen = Math.max(Math.trunc(len / 2), 1);
        const sqrtLen = Math.max(Math.trunc(Math.sqrt(len)), 1);
        const wHalf = taStep.wma();
        const wFull = taStep.wma();
        const outer = taStep.wma();
        return {
          step: (x) => outer.step(2 * wHalf.step(x, halfLen) - wFull.step(x, len), sqrtLen),
          commit: () => {
            wHalf.commit();
            wFull.commit();
            outer.commit();
          }
        };
      }
      case "DEMA": {
        const e1 = ema(len);
        const e2 = ema(len);
        return {
          step: (x) => {
            const v = e1.step(x);
            return 2 * v - e2.step(v);
          },
          commit: () => {
            e1.commit();
            e2.commit();
          }
        };
      }
      case "TEMA": {
        const e1 = ema(len);
        const e2 = ema(len);
        const e3 = ema(len);
        return {
          step: (x) => {
            const v = e1.step(x);
            const v2 = e2.step(v);
            return 3 * (v - v2) + e3.step(v2);
          },
          commit: () => {
            e1.commit();
            e2.commit();
            e3.commit();
          }
        };
      }
      case "VWMA":
        return new WindowVwma(len);
      case "Gaussian": {
        const m = new GaussianStep(len);
        return { step: (x) => m.step(x), commit: () => m.commit() };
      }
      default:
        return { step: (x) => x, commit: () => {
        } };
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const smoothers = [];
      if (smoothType !== "None") {
        for (let k = 1; k <= Math.min(smoothIter, 10); k++)
          smoothers.push(smoothOnce(smoothLen));
      }
      const s = {
        kernel: [],
        smoothers,
        src: [],
        prma: [],
        plot0: [],
        markers: [],
        steps: smoothers,
        vars: { prevUp: false, prevDn: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.src, s.prma, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      s.src[i] = src;
      if (i === 0) {
        const degF = Math.floor(degree);
        const degC = Math.ceil(degree);
        const weight = degree - degF;
        const kFloor = olsWeights(length, Math.trunc(degF));
        const kernel = degF === degC ? kFloor : matAdd(matScale(kFloor, 1 - weight), matScale(olsWeights(length, Math.trunc(degC)), weight));
        s.kernel = [];
        for (let k = 0; k < length; k++)
          s.kernel.push(matrix.get(kernel, 0, k));
      }
      let nrPred = 0;
      if (i >= length && !isNaN(s.src[i - length])) {
        let sum = 0;
        for (let k = 0; k < length; k++)
          sum += s.kernel[k] * s.src[i - (length - 1 - k)];
        nrPred = sum;
      }
      let prma = nrPred;
      const volume = b.volume ?? NaN;
      for (const m of s.smoothers)
        prma = m.step(prma, volume);
      s.prma[i] = prma;
      const v = s.vars;
      const prev = i > 0 ? s.prma[i - 1] : NaN;
      const up = gt(prma, prev);
      const dn = lt(prma, prev);
      const t = b.time;
      s.plot0[i] = { time: t, value: Number.isFinite(prma) ? prma : NaN, color: up ? cfg.colorUp : cfg.colorDn };
      if (cfg.showSig && up && v.prevDn && gt(b.close, prma)) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: cfg.colorUp,
          text: "L",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (cfg.showSig && dn && v.prevUp && lt(b.close, prma)) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: cfg.colorDn,
          text: "S",
          textColor: color.white,
          size: "tiny"
        });
      }
      v.prevUp = up;
      v.prevDn = dn;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice()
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
var PolynomialRegressionMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PolynomialRegressionMovingAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
