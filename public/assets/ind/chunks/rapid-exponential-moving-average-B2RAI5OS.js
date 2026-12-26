import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rapid-exponential-moving-average.ts
import { taStep } from "oakscriptjs";
var FILTERS = [
  "jess()",
  "rema()",
  "drema()",
  "trema()",
  "qrema()",
  "ta.alma()",
  "ta.wma()",
  "ta.ema()",
  "ta.hma()",
  "hann()",
  "ta.sma()",
  "ta.vwma",
  "ta.rma()"
];
var defaultInputs = {
  source: "close",
  filter: "rema()"
};
var inputConfig = [
  { id: "source", type: "source", title: "Source Series", defval: "close" },
  { id: "filter", type: "string", title: "Filters+", defval: "rema()", options: FILTERS }
];
var PERIODS = Array.from({ length: 59 }, (_v, k) => k + 1);
var plotColor = (p) => p === 1 ? "#EDDDDD" : p % 10 === 0 ? "#CC33FF99" : "#CC33FF";
var plotConfig = PERIODS.map((p, k) => ({ id: `plot${k}`, title: String(p).padStart(2, "0"), color: plotColor(p), lineWidth: 1 }));
var metadata = {
  title: "[Pandora][Swarm] Rapid Exponential Moving Average",
  shortTitle: "REMA",
  overlay: true
};
var nz = (x, y) => isNaN(x) ? y : x;
var lt = (a, b) => b - a > 1e-10;
var SQRT17_8 = Math.sqrt(17.8);
var SQRT0_5 = Math.sqrt(0.5);
var PIx2 = Math.PI * 2;
function remaCoefs(period) {
  if (lt(period, 2))
    return null;
  const omega = PIx2 / (Math.pow(SQRT0_5, period) * SQRT17_8 + 1 + period);
  const alpha = Math.cos(omega);
  const coef0 = (Math.sin(omega) + alpha - 1) / alpha;
  return [coef0, 1 - coef0];
}
function almaWeights(length, offset, sigma) {
  const m = offset * (length - 1);
  const s = length / sigma;
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i < length; i++) {
    const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(s, 2)));
    weights.push(weight);
    weightSum += weight;
  }
  for (let i = 0; i < length; i++)
    weights[i] /= weightSum;
  return weights;
}
var SmaStep = class {
  values = [];
  kept = new Float64Array(64);
  keptCount = 0;
  next = new Float64Array(64);
  nextCount = 0;
  last = NaN;
  stepSum = NaN;
  stepValue = NaN;
  len;
  constructor(length) {
    taStep.sma().step(0, length);
    this.len = Math.floor(length);
  }
  add(x) {
    let p = this.next;
    const n = this.nextCount;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = p[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        p[i++] = lo;
      x = hi;
    }
    if (i === p.length) {
      const grown = new Float64Array(p.length * 2);
      grown.set(p);
      this.next = p = grown;
    }
    p[i] = x;
    this.nextCount = i + 1;
  }
  round() {
    const p = this.next;
    let n = this.nextCount;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
  step(v) {
    const len = this.len;
    if (!(len >= 1))
      return NaN;
    if (!Number.isFinite(v)) {
      this.stepValue = NaN;
      return this.last / len;
    }
    if (this.next.length < this.kept.length)
      this.next = new Float64Array(this.kept.length);
    this.next.set(this.kept.subarray(0, this.keptCount));
    this.nextCount = this.keptCount;
    const count = this.values.length;
    if (count >= len)
      this.add(-this.values[count - len]);
    this.add(v);
    this.stepValue = v;
    this.stepSum = count + 1 >= len ? this.round() : NaN;
    return this.stepSum / len;
  }
  commit() {
    if (Number.isNaN(this.stepValue))
      return;
    const k = this.kept;
    this.kept = this.next;
    this.keptCount = this.nextCount;
    this.next = k;
    this.values.push(this.stepValue);
    this.last = this.stepSum;
    this.stepValue = NaN;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const filter = cfg.filter;
  const depth = filter === "rema()" ? 1 : filter === "drema()" ? 2 : filter === "trema()" ? 3 : filter === "qrema()" ? 4 : 0;
  const coefs = PERIODS.map(remaCoefs);
  const colors = PERIODS.map(plotColor);
  const jessCoefs = PERIODS.map((period) => {
    const omega = Math.sqrt(2) * Math.PI / period;
    const alpha = Math.exp(-omega);
    const coef2 = Math.pow(alpha, 2);
    const coef1 = Math.cos(omega) * 2 * alpha;
    return [1 - coef1 + coef2, coef1, coef2];
  });
  const hannCoefs = PERIODS.map((period) => {
    const omega = Math.PI / (1 + period);
    return Array.from({ length: period }, (_v, j) => Math.pow(Math.sin(omega * (1 + j)), 2));
  });
  const hannSums = hannCoefs.map((c) => c.map((_v, top) => {
    let d = 0;
    for (let j = top; j >= 0; j--)
      d += c[j];
    return d;
  }));
  let weights = [];
  const machineOf = (p) => {
    switch (filter) {
      case "ta.wma()": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, p), commit: () => m.commit() };
      }
      case "ta.ema()": {
        const m = taStep.ema(p);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "ta.sma()":
        return new SmaStep(p);
      case "ta.hma()": {
        if (!(p > 1))
          return { step: (v) => v, commit: () => void 0 };
        const m = taStep.hma(p);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "ta.vwma()": {
        const m = taStep.vwma(p);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      case "jess()":
      case "rema()":
      case "drema()":
      case "trema()":
      case "qrema()":
      case "ta.alma()":
      case "hann()":
        return null;
      default: {
        const m = taStep.rma(p);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const machines = PERIODS.map(machineOf).filter((m) => m !== null);
      if (filter === "ta.alma()")
        weights = PERIODS.map((p) => almaWeights(p, 0.85, 6));
      const s = {
        machines,
        src: [],
        outs: new Array(PERIODS.length).fill(NaN),
        plots: PERIODS.map(() => []),
        steps: machines,
        vars: { prev: new Array(PERIODS.length * 4).fill(NaN) },
        lists: [],
        series: []
      };
      s.series = [s.src, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const src = s.src;
      const x = value(b);
      src[i] = x;
      const prev = s.vars.prev;
      const outs = s.outs;
      if (depth > 0) {
        for (let k = 0; k < PERIODS.length; k++) {
          const c = coefs[k];
          let out = x;
          if (c) {
            for (let j = 0; j < depth; j++) {
              const o = c[0] * out + c[1] * nz(prev[k * 4 + j], out);
              prev[k * 4 + j] = o;
              out = o;
            }
          }
          outs[k] = out;
        }
      } else if (filter === "jess()") {
        const s1 = i > 0 ? src[i - 1] : NaN;
        for (let k = 0; k < PERIODS.length; k++) {
          if (lt(PERIODS[k], 2)) {
            outs[k] = x;
            continue;
          }
          const c = jessCoefs[k];
          const sma2 = (x + nz(s1, x)) / 2;
          const f1 = prev[k * 4];
          const f2 = prev[k * 4 + 1];
          const out = c[0] * sma2 + c[1] * nz(f1, x) - c[2] * nz(f2, nz(f1, x));
          prev[k * 4 + 1] = f1;
          prev[k * 4] = out;
          outs[k] = out;
        }
      } else if (filter === "ta.alma()") {
        for (let k = 0; k < PERIODS.length; k++) {
          const p = PERIODS[k];
          if (i < p - 1) {
            outs[k] = NaN;
            continue;
          }
          const w = weights[k];
          let out = 0;
          for (let j = 0; j < p; j++)
            out += src[i - p + 1 + j] * w[j];
          outs[k] = out;
        }
      } else if (filter === "hann()") {
        for (let k = 0; k < PERIODS.length; k++) {
          const c = hannCoefs[k];
          let e = 0;
          const top = Math.min(i, PERIODS[k] - 1);
          for (let j = top; j >= 0; j--)
            e += c[j] * src[i - j];
          outs[k] = e / hannSums[k][top];
        }
      } else {
        const volume = b.volume ?? NaN;
        for (let k = 0; k < PERIODS.length; k++)
          outs[k] = s.machines[k].step(x, volume);
      }
      for (let k = 0; k < PERIODS.length; k++) {
        const out = outs[k];
        s.plots[k][i] = { time, value: Number.isFinite(out) ? out : NaN, color: colors[k] };
      }
    },
    copyVars: (v) => ({ prev: v.prev.slice() }),
    result(s) {
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var RapidExponentialMovingAverage = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  createRun
};
export {
  RapidExponentialMovingAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
