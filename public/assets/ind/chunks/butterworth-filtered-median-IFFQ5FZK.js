import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/butterworth-filtered-median.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  len: 50,
  cutoffFreq: 0.1,
  emalen: 7
};
var inputConfig = [
  { id: "len", type: "int", title: "Median Length", defval: 50, min: 1 },
  { id: "cutoffFreq", type: "float", title: "Cutoff Frequency", defval: 0.1, min: 0.01, max: 1, step: 0.01 },
  { id: "emalen", type: "int", title: "EMA Length", defval: 7 }
];
var plotConfig = [
  { id: "plot0", title: "Filtered Median (Butterworth)", color: "#00F1FF", lineWidth: 2 }
];
var metadata = {
  title: "Smoothed Low-Pass Butterworth Filtered Median [AlphaAlgos]",
  shortTitle: "Smoothed Low-Pass Butterworth Filtered Median [AlphaAlgos]",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var PercentileNearestRankStep = class {
  constructor(length, percentage) {
    this.length = length;
    taCore.percentile_nearest_rank([], length, percentage);
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  values = [];
  bars = [];
  pendingBar = -1;
  pendingValue = NaN;
  pendingK = 0;
  rank;
  step(i, v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.pendingBar = i;
    this.pendingValue = v;
    this.pendingK = k;
    if (i < this.length - 1)
      return NaN;
    let old = -1;
    if (i >= this.length) {
      const p = this.bars.indexOf(i - this.length);
      old = p < k ? p : p + 1;
    }
    const at = (j) => j < k ? values[j] : j === k ? v : values[j - 1];
    const r = this.rank - 1;
    return old >= 0 && r >= old ? at(r + 1) : at(r);
  }
  commit() {
    if (this.pendingBar < 0)
      return;
    const i = this.pendingBar;
    this.pendingBar = -1;
    this.values.splice(this.pendingK, 0, this.pendingValue);
    this.bars.splice(this.pendingK, 0, i);
    if (i >= this.length) {
      const old = this.bars.indexOf(i - this.length);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const a = Math.exp(-2 * Math.PI * cfg.cutoffFreq * 1);
  const b = 1 - a;
  return {
    init() {
      const percentile = new PercentileNearestRankStep(cfg.len, 50);
      const ema = taStep.ema(cfg.emalen);
      const s = { percentile, ema, plot0: [], steps: [percentile, ema], vars: { prev: NaN }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const close = bar.close;
      const percentile = s.percentile.step(i, close);
      const prev = s.vars.prev;
      const filtered = isNaN(prev) ? percentile : a * prev + b * percentile;
      s.vars.prev = filtered;
      const ema = s.ema.step(filtered);
      const up = lt(ema, close) && i > 0 && lt(ema, bars[i - 1].close);
      s.plot0[i] = { time: bar.time, value: ema, color: up ? "#00F1FF" : "#FF019A" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var ButterworthFilteredMedian = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ButterworthFilteredMedian,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
