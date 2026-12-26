import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/double-median-atr-bands-misinkomaster.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  medianLength: 23,
  src: "close",
  atrLength: 17,
  multiplier: 1.05
};
var inputConfig = [
  { id: "medianLength", type: "int", title: "Median Length", defval: 23, min: 2, step: 1, group: "Median" },
  { id: "src", type: "source", title: "src", defval: "close", group: "Median" },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 17, min: 2, step: 1, group: "ATR" },
  { id: "multiplier", type: "float", title: "ATR Multiplier", defval: 1.05, min: 0.05, step: 0.02, group: "ATR" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: color.white, lineWidth: 2 },
  { id: "plot1", title: "Lower Band", color: color.white, lineWidth: 2 },
  { id: "plot2", title: "Median", color: color.white, lineWidth: 1 }
];
var metadata = {
  title: "Double Median ATR Bands | MisinkoMaster",
  shortTitle: "Double Median ATR Bands",
  overlay: true
};
var MedianWindow = class {
  sorted = [];
  /** Kept (non-na) values committed, from position `base` on */
  kept = [];
  base = 0;
  count = 0;
  pending = false;
  insIdx = -1;
  remIdx = -1;
  remVal = NaN;
  pendVal = NaN;
  len;
  mid;
  constructor(length) {
    this.len = Math.floor(length);
    this.mid = Math.floor(this.len / 2);
  }
  /** First position whose value is >= v (`after`: > v) */
  bound(v, after) {
    const sorted = this.sorted;
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const m = lo + hi >> 1;
      if (after ? sorted[m] <= v : sorted[m] < v)
        lo = m + 1;
      else
        hi = m;
    }
    return lo;
  }
  undo() {
    if (this.remIdx >= 0)
      this.sorted.splice(this.remIdx, 0, this.remVal);
    if (this.insIdx >= 0)
      this.sorted.splice(this.insIdx, 1);
    this.insIdx = -1;
    this.remIdx = -1;
  }
  step(value) {
    if (this.pending)
      this.undo();
    this.pending = true;
    this.insIdx = -1;
    this.remIdx = -1;
    const len = this.len;
    const sorted = this.sorted;
    let count = this.count;
    if (!(len >= 1))
      return NaN;
    if (Number.isFinite(value)) {
      count++;
      const at = this.bound(value, false);
      sorted.splice(at, 0, value);
      this.insIdx = at;
      if (count > len) {
        const k = count - 1 - len;
        const leaving = k === this.count ? value : this.kept[k - this.base];
        const r = this.bound(leaving, true) - 1;
        this.remVal = sorted[r];
        sorted.splice(r, 1);
        this.remIdx = r;
      }
      this.pendVal = value;
    }
    if (count < len)
      return NaN;
    const mid = this.mid;
    return len % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  }
  commit() {
    if (!this.pending)
      return;
    this.pending = false;
    if (this.insIdx < 0)
      return;
    this.insIdx = -1;
    this.remIdx = -1;
    this.kept.push(this.pendVal);
    this.count++;
    if (this.kept.length > this.len * 2 + 1024) {
      const drop = this.kept.length - this.len;
      this.kept = this.kept.slice(drop);
      this.base += drop;
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const sqrtLength = Math.abs(Math.round(Math.sqrt(cfg.medianLength)));
  const upLine = String(color.rgb(0, 175, 255, 10));
  const upFill = String(color.rgb(0, 175, 255, 70));
  const downLine = String(color.rgb(175, 0, 255, 10));
  const downFill = String(color.rgb(175, 0, 255, 70));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      if (!(cfg.medianLength > 0))
        taStep.median(cfg.medianLength);
      if (!(sqrtLength > 0))
        taStep.median(sqrtLength);
      const s = {
        median: new MedianWindow(cfg.medianLength),
        atr: taStep.atr(cfg.atrLength),
        upper: new MedianWindow(sqrtLength),
        lower: new MedianWindow(sqrtLength),
        longX: taStep.crossover(),
        shortX: taStep.crossunder(),
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        steps: [],
        vars: { col: color.white, colT: color.white },
        lists: [],
        series: []
      };
      s.steps = [s.median, s.atr, s.upper, s.lower, s.longX, s.shortX];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const median = s.median.step(src);
      const atr = s.atr.step(b.high, b.low, b.close);
      const upper = s.upper.step(median + atr * cfg.multiplier);
      const lower = s.lower.step(median - atr * cfg.multiplier);
      const l = s.longX.step(src, upper);
      const sh = s.shortX.step(src, lower);
      const v = s.vars;
      if (l && !sh) {
        v.col = upLine;
        v.colT = upFill;
      }
      if (sh) {
        v.col = downLine;
        v.colT = downFill;
      }
      const time = b.time;
      s.plot0[i] = { time, value: upper, color: v.col };
      s.plot1[i] = { time, value: lower, color: v.col };
      s.plot2[i] = { time, value: median, color: v.col };
      s.fillColors[i] = v.colT;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }]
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
var DoubleMedianAtrBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DoubleMedianAtrBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
