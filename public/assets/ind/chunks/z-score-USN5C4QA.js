import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/z-score.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  source: "close",
  colorScore: color.orange,
  colorHigh: color.red,
  colorLow: color.blue,
  colorAverage: color.purple,
  colorRms: color.white
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "colorScore", type: "color", title: "Z-Score", defval: color.orange },
  { id: "colorHigh", type: "color", title: "High", defval: color.red },
  { id: "colorLow", type: "color", title: "Low", defval: color.blue },
  { id: "colorAverage", type: "color", title: "Average", defval: color.purple },
  { id: "colorRms", type: "color", title: "RMS", defval: color.white }
];
var plotConfig = [
  { id: "plot0", title: "Z-Score", color: color.orange, lineWidth: 1 },
  { id: "plot1", title: "High", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Low", color: color.blue, lineWidth: 1 },
  { id: "plot3", title: "Average", color: color.purple, lineWidth: 1 },
  { id: "plot4", title: "Pos RMS", color: color.white, lineWidth: 1 },
  { id: "plot5", title: "Neg RMS", color: color.white, lineWidth: 1 }
];
var metadata = {
  title: "Z-Score",
  shortTitle: "Zscore",
  overlay: false
};
var PercentileLinearStep = class {
  constructor(length, percentage) {
    this.length = length;
    this.percentage = percentage;
  }
  values = [];
  ids = [];
  bars = 0;
  stepped = false;
  pending = NaN;
  /** Insertion place of the pending value, place of the leaving value in the kept window (-1: none) */
  at = 0;
  leaving = -1;
  /** Value `p` of the window after the insertion and the removal */
  get(p) {
    const k = this.at;
    const r = this.leaving < 0 ? -1 : this.leaving < k ? this.leaving : this.leaving + 1;
    const q = r >= 0 && p >= r ? p + 1 : p;
    return q < k ? this.values[q] : q === k ? this.pending : this.values[q - 1];
  }
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.bars;
    const length = this.length;
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.at = k;
    this.leaving = i >= length ? this.ids.indexOf(i - length) : -1;
    if (i < length - 1)
      return NaN;
    const pos = this.percentage / 100 * length - 0.5;
    if (pos <= 0)
      return this.get(0);
    if (pos >= length - 1)
      return this.get(length - 1);
    const lo = Math.floor(pos);
    const a = this.get(lo);
    return a + (pos - lo) * (this.get(lo + 1) - a);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const i = this.bars++;
    this.values.splice(this.at, 0, this.pending);
    this.ids.splice(this.at, 0, i);
    if (i >= this.length) {
      const old = this.ids.indexOf(i - this.length);
      this.values.splice(old, 1);
      this.ids.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const value = barSource(cfg.source);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const colors = [cfg.colorScore, cfg.colorHigh, cfg.colorLow, cfg.colorAverage, cfg.colorRms, cfg.colorRms];
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        mean: new WindowSma(length),
        deviation: new WindowStdev(length),
        ranklo: new PercentileLinearStep(length, 0),
        rankhi: new PercentileLinearStep(length, 100),
        zmean: new WindowSma(length),
        zrms: new WindowSma(length),
        plots: colors.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.mean, s.deviation, s.ranklo, s.rankhi, s.zmean, s.zrms];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const x = value(bars[i]);
      const mean = s.mean.step(x);
      const deviation = s.deviation.step(x);
      const zscore = (x - mean) / deviation;
      const zranklo = s.ranklo.step(zscore);
      const zrankhi = s.rankhi.step(zscore);
      const zmean = s.zmean.step(zscore);
      const zrms = Math.sqrt(s.zrms.step(zscore * zscore));
      const p = s.plots;
      p[0][i] = { time, value: fin(zscore), color: colors[0] };
      p[1][i] = { time, value: fin(zrankhi), color: colors[1] };
      p[2][i] = { time, value: fin(zranklo), color: colors[2] };
      p[3][i] = { time, value: fin(zmean), color: colors[3] };
      p[4][i] = { time, value: fin(zrms), color: colors[4] };
      p[5][i] = { time, value: fin(zrms * -1), color: colors[5] };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice()
        }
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
var ZScore = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ZScore,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
