import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/deviation-symmetry-breaker-c-h-i-p-a.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length: 33,
  secondMedianLen: 34,
  deviationLen: 25,
  upperBandMult: 1.72,
  lowerBandMult: -1.12
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "First Median Length", defval: 33, min: 1 },
  { id: "secondMedianLen", type: "int", title: "Second Median Length (Smoother)", defval: 34, min: 1 },
  { id: "deviationLen", type: "int", title: "Deviation Band Length", defval: 25, min: 1 },
  { id: "upperBandMult", type: "float", title: "Upper Band Multiplier", defval: 1.72, step: 0.01 },
  { id: "lowerBandMult", type: "float", title: "Lower Band Multiplier", defval: -1.12, step: 0.01 }
];
var BAND_COL = String(color.rgb(180, 180, 255));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: BAND_COL, lineWidth: 1 }
];
var metadata = {
  title: "Deviation Symmetry Breaker ~ C H I P A",
  shortTitle: "Deviation Symmetry Breaker ~ C H I P A",
  overlay: false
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
  const up = String(color.rgb(0, 180, 255));
  const down = String(color.rgb(255, 80, 60));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      if (!(cfg.length > 0))
        taStep.median(cfg.length);
      if (!(cfg.secondMedianLen > 0))
        taStep.median(cfg.secondMedianLen);
      const s = {
        firstMedian: new MedianWindow(cfg.length),
        centerline: new MedianWindow(cfg.secondMedianLen),
        dev: new WindowStdev(cfg.deviationLen),
        longX: taStep.crossover(),
        shortX: taStep.crossunder(),
        plot0: [],
        plot1: [],
        pane: [],
        overlay: [],
        // var trend = 0
        steps: [],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.firstMedian, s.centerline, s.dev, s.longX, s.shortX];
      s.series = [s.plot0, s.plot1, s.pane, s.overlay];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const centerline = s.centerline.step(s.firstMedian.step(src));
      const symmetryDev = s.dev.step(centerline);
      const upper = centerline + symmetryDev * cfg.upperBandMult;
      const lower = centerline - symmetryDev * cfg.lowerBandMult;
      const longSignal = s.longX.step(src, upper);
      const shortSignal = s.shortX.step(src, lower);
      if (longSignal)
        s.vars.trend = 1;
      if (shortSignal)
        s.vars.trend = -1;
      const trend = s.vars.trend;
      s.plot0[i] = { time: b.time, value: upper };
      s.plot1[i] = { time: b.time, value: lower };
      const c = trend === 1 ? up : trend === -1 ? down : "transparent";
      const candle = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: c, wickColor: c, borderColor: c };
      s.pane[i] = candle;
      s.overlay[i] = { ...candle, forceOverlay: true };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: [],
        plotCandles: { barColoring: s.pane.slice(), barColoringOverlay: s.overlay.slice() }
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
var DeviationSymmetryBreaker = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DeviationSymmetryBreaker,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
