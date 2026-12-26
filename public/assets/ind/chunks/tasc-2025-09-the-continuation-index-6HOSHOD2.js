import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2025-09-the-continuation-index.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  gamma: 0.8,
  order: 8,
  length: 40,
  upColor: color.green,
  downColor: color.red
};
var inputConfig = [
  { id: "source", type: "source", title: "Source:", defval: "close" },
  { id: "gamma", type: "float", title: "Gamma:", defval: 0.8, min: 0, max: 1, step: 0.05 },
  { id: "order", type: "int", title: "Order:", defval: 8, min: 1, max: 10 },
  { id: "length", type: "int", title: "Length:", defval: 40, min: 3 },
  { id: "upColor", type: "color", title: "Uptrend color:", defval: color.green },
  { id: "downColor", type: "color", title: "Downtrend color:", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "Continuation Index", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "TASC 2025.09 The Continuation Index",
  shortTitle: "CI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var UltimateSmoother = class {
  c1;
  c2;
  c3;
  constructor(period) {
    const a1 = Math.exp(-1.414 * Math.PI / period);
    this.c2 = 2 * a1 * Math.cos(1.414 * Math.PI / period);
    this.c3 = -a1 * a1;
    this.c1 = (1 + this.c2 - this.c3) / 4;
  }
  /** The value of bar `i` from the source values `src` and the values `us` of the earlier bars */
  value(src, us, i) {
    const { c1, c2, c3 } = this;
    if (i < 4)
      return src[i];
    return (1 - c1) * src[i] + (2 * c1 - c2) * src[i - 1] - (c1 + c3) * src[i - 2] + c2 * nz(us[i - 1]) + c3 * nz(us[i - 2]);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { gamma, order, length } = cfg;
  const source = barSource(cfg.source);
  const usSmoother = new UltimateSmoother(Math.trunc(length / 2));
  const firstSmoother = new UltimateSmoother(length);
  const gray = color.gray;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const sma = new WindowSma(length);
      const s = {
        sma,
        src: [],
        us: [],
        first: [],
        plot0: [],
        barColors: [],
        steps: [sma],
        vars: { cur: new Array(order).fill(0), prev: new Array(order).fill(0) },
        lists: [],
        series: []
      };
      s.series = [s.src, s.us, s.first, s.plot0, s.barColors];
      return s;
    },
    copyVars: (v) => ({ cur: v.cur.slice(), prev: v.prev.slice() }),
    bar(s, i, bars) {
      const time = bars[i].time;
      s.src[i] = source(bars[i]);
      const us = usSmoother.value(s.src, s.us, i);
      s.us[i] = us;
      const first = firstSmoother.value(s.src, s.first, i);
      s.first[i] = first;
      const { cur, prev } = s.vars;
      prev[0] = cur[0];
      cur[0] = first;
      let fir = cur[0];
      for (let k = 1; k < order; k++) {
        prev[k] = cur[k];
        cur[k] = gamma * (prev[k] - prev[k - 1]) + prev[k - 1];
        fir += cur[k];
      }
      const lg = fir / order;
      const diff = us - lg;
      const avgAbs = s.sma.step(Math.abs(diff));
      const ref = nz(2 * diff / avgAbs);
      const ci = (Math.exp(2 * ref) - 1) / (Math.exp(2 * ref) + 1);
      const c = gt(ci, 0.5) ? color.from_gradient(ci, 0.5, 1, gray, cfg.upColor) : lt(ci, -0.5) ? color.from_gradient(ci, -0.5, -1, cfg.downColor, gray) : gray;
      s.plot0[i] = { time, value: Number.isFinite(ci) ? ci : NaN, color: c };
      s.barColors[i] = { time, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice()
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
var Tasc202509TheContinuationIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Tasc202509TheContinuationIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
