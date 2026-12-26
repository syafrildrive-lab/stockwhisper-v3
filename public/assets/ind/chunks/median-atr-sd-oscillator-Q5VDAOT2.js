import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/median-atr-sd-oscillator.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  medSrc: "hl2",
  medLen: 63,
  atrLen: 4,
  atrFactor: 1,
  sdLen: 29,
  useEma: true,
  emaLen: 35,
  barColoring: true,
  ShowBGCol: false,
  Transparency: 85
};
var inputConfig = [
  { id: "medSrc", type: "source", title: "Median Source", defval: "hl2" },
  { id: "medLen", type: "int", title: "Median Length", defval: 63, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 4, min: 1 },
  { id: "atrFactor", type: "float", title: "ATR Factor", defval: 1, min: 0.05, step: 0.05 },
  { id: "sdLen", type: "int", title: "SD Length", defval: 29, min: 1 },
  { id: "useEma", type: "bool", title: "Use EMA", defval: true },
  { id: "emaLen", type: "int", title: "EMA Length", defval: 35, min: 2 },
  { id: "barColoring", type: "bool", title: "Use Bar Coloring?", defval: true },
  { id: "ShowBGCol", type: "bool", title: "Color Background", defval: false },
  { id: "Transparency", type: "int", title: "Background Transparency", defval: 85, min: 0, max: 100 }
];
var LONG = "rgb(0, 200, 255)";
var SHORT = "rgb(255, 0, 0)";
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: LONG, lineWidth: 2, style: "area" },
  { id: "plot1", title: "EMA", color: "rgb(255, 255, 255)", lineWidth: 2 },
  { id: "plot2", title: "Zero Line", color: color.gray, lineWidth: 2, style: "stepline" }
];
var metadata = {
  title: "Median ATR SD Oscillator",
  shortTitle: "Median ATR SD Oscillator",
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
  const value = barSource(cfg.medSrc);
  const bgLong = String(color.new(LONG, cfg.Transparency));
  const bgShort = String(color.new(SHORT, cfg.Transparency));
  return {
    fullRunReason: () => isBarSource(cfg.medSrc) ? null : "source of another study",
    init() {
      const median = new PercentileNearestRankStep(cfg.medLen, 50);
      const atr = taStep.atr(cfg.atrLen);
      const stdev = new WindowStdev(cfg.sdLen);
      const ema = taStep.ema(cfg.emaLen);
      const s = {
        median,
        atr,
        stdev,
        ema,
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        bgColors: [],
        steps: [median, atr, stdev, ema],
        vars: { trend: 0, hodl: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const t = b.time;
      const close = b.close;
      const median = s.median.step(i, value(b)) ?? NaN;
      const atrRaw = s.atr.step(b.high, b.low, close);
      const stdev = s.stdev.step(close);
      const atrLvl = median + atrRaw * cfg.atrFactor;
      const sdLvl = median + stdev;
      if (gt(close, sdLvl))
        v.trend = 1;
      if (lt(close, atrLvl))
        v.trend = -1;
      const tr = v.trend;
      const diff = tr === 1 ? close - atrLvl : close - sdLvl;
      const ema = s.ema.step(diff);
      if (cfg.useEma) {
        v.hodl = tr === 1 && gt(diff, ema) ? 1 : tr === -1 && lt(diff, ema) ? -1 : v.hodl;
      } else {
        v.hodl = tr === 1 ? 1 : tr === -1 ? -1 : v.hodl;
      }
      const hodl = v.hodl;
      s.plot0[i] = { time: t, value: diff, color: hodl === 1 ? LONG : SHORT };
      s.plot1[i] = { time: t, value: ema, color: "rgb(255, 255, 255)" };
      s.plot2[i] = { time: t, value: 0, color: color.gray };
      if (cfg.barColoring && hodl === 1)
        s.barColors.push({ time: t, color: LONG });
      else if (cfg.barColoring && hodl === -1)
        s.barColors.push({ time: t, color: SHORT });
      if (cfg.ShowBGCol)
        s.bgColors.push({ time: t, color: hodl === 1 ? bgLong : bgShort, forceOverlay: true });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice()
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
var MedianAtrSdOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MedianAtrSdOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
