import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/median-macd-mattes.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 6,
  slowlength: 36,
  MACDLength: 21,
  MedLookBack: 11
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 6, min: 1, step: 1, group: "Median MACD" },
  { id: "slowlength", type: "int", title: "Slow Length", defval: 36, min: 1, step: 1, group: "Median MACD" },
  { id: "MACDLength", type: "int", title: "MACD Length", defval: 21, min: 1, step: 1, group: "Median MACD" },
  { id: "MedLookBack", type: "int", title: "Median Period", defval: 11, min: 1, step: 1, group: "Median MACD" }
];
var plotConfig = [
  { id: "plot0", title: "Delta", color: "#4caf50", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Median MACD - Mattes",
  shortTitle: "Median MACD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PercentileNearestRankStep = class {
  constructor(length, percentage) {
    this.length = length;
    taCore.percentile_nearest_rank([], length, percentage);
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  /** Sorted window of the confirmed bars and the bar of each value */
  values = [];
  bars = [];
  count = 0;
  pending = NaN;
  stepped = false;
  rank;
  /** Insertion position of `v` in the committed window */
  place(v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    return k;
  }
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.count;
    if (i < this.length - 1)
      return NaN;
    const k = this.place(v);
    let removed = -1;
    if (i >= this.length) {
      const old = this.bars.indexOf(i - this.length);
      removed = old < 0 ? -1 : old >= k ? old + 1 : old;
    }
    let j = this.rank - 1;
    if (removed >= 0 && j >= removed)
      j++;
    const value = j < k ? this.values[j] : j === k ? v : this.values[j - 1];
    return value;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.count++;
    const v = this.pending;
    const k = this.place(v);
    this.values.splice(k, 0, v);
    this.bars.splice(k, 0, i);
    if (i >= this.length) {
      const old = this.bars.indexOf(i - this.length);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const median = new PercentileNearestRankStep(cfg.MedLookBack, 50);
      const fast = taStep.ema(cfg.fastLength);
      const slow = taStep.ema(cfg.slowlength);
      const signal = taStep.ema(cfg.MACDLength);
      const s = {
        median,
        fast,
        slow,
        signal,
        delta: [],
        plot0: [],
        steps: [median, fast, slow, signal],
        vars: { col: "#4caf50" },
        lists: [],
        series: []
      };
      s.series = [s.delta, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const median = s.median.step(b.close);
      const macd = s.fast.step(median) - s.slow.step(median);
      const aMacd = s.signal.step(macd);
      const delta = macd - aMacd;
      s.delta[i] = delta;
      const prev = i > 0 ? s.delta[i - 1] : NaN;
      const posroc = gt(delta, prev);
      const negroc = lt(delta, prev);
      let col = s.vars.col;
      if (gt(delta, 0) && posroc)
        col = "#57a9ed";
      if (gt(delta, 0) && negroc)
        col = "#0a8090";
      if (lt(delta, 0) && negroc)
        col = "#a354b1";
      if (lt(delta, 0) && posroc)
        col = "#67356f";
      s.vars.col = col;
      s.plot0[i] = { time: b.time, value: delta, color: col };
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
var MedianMacdMattes = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MedianMacdMattes,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
