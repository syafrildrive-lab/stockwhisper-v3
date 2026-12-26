import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/enhanced-vsa-volume-candle-colors-with-ma-selection.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 200,
  highMult: 1.5,
  lowMult: 0.5,
  percentileThreshold: 90,
  colorBars: true,
  maType: "SMA",
  refEmaLength: 400,
  neutralTransp: 80,
  lowTranspOffset: 20,
  highColor: color.purple,
  lowColor: color.gray,
  neutralColor: color.blue,
  veryHighColor: color.orange
};
var inputConfig = [
  { id: "length", type: "int", title: "Volume Lookback Period", defval: 200 },
  { id: "highMult", type: "float", title: "High Volume Multiplier", defval: 1.5 },
  { id: "lowMult", type: "float", title: "Low Volume Multiplier", defval: 0.5 },
  { id: "percentileThreshold", type: "int", title: "Extreme Volume Percentile", defval: 90, min: 1, max: 99 },
  { id: "colorBars", type: "bool", title: "Color Price Bars Based on Volume", defval: true },
  { id: "maType", type: "string", title: "Select Moving Average", defval: "SMA", options: ["SMA", "EMA", "VWMA"] },
  { id: "refEmaLength", type: "int", title: "Reference EMA Length", defval: 400, min: 1 },
  { id: "neutralTransp", type: "int", title: "Neutral Volume Transparency", defval: 80, min: 0, max: 100 },
  { id: "lowTranspOffset", type: "int", title: "Low Volume Extra Transparency", defval: 20, min: 0, max: 100 },
  { id: "highColor", type: "color", title: "High Volume Color", defval: color.purple },
  { id: "lowColor", type: "color", title: "Low Volume Color", defval: color.gray },
  { id: "neutralColor", type: "color", title: "Neutral Volume Color", defval: color.blue },
  { id: "veryHighColor", type: "color", title: "Extreme Volume Color", defval: color.orange }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.blue, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Selected MA (SMA, EMA, or VWMA)", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "Reference Smoothed Volume (EMA)", color: color.purple, lineWidth: 2 }
];
var metadata = {
  title: "Enhanced VSA Volume & Candle Colors with MA Selection",
  shortTitle: "Enhanced VSA Volume & Candle Colors with MA Selection",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var PercentileNearestRank = class {
  constructor(length, percentage) {
    this.length = length;
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  values = [];
  bars = [];
  rank;
  pending = null;
  step(i, v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.pending = { i, v, k };
    if (i < this.length - 1)
      return NaN;
    const removed = i >= this.length ? this.bars.indexOf(i - this.length) : -1;
    const removedW = removed < 0 ? -1 : removed < k ? removed : removed + 1;
    const j = this.rank - 1;
    const w = removedW >= 0 && j >= removedW ? j + 1 : j;
    return w < k ? values[w] : w === k ? v : values[w - 1];
  }
  commit() {
    const p = this.pending;
    if (!p)
      return;
    this.pending = null;
    this.values.splice(p.k, 0, p.v);
    this.bars.splice(p.k, 0, p.i);
    if (p.i >= this.length) {
      const old = this.bars.indexOf(p.i - this.length);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const neutral = String(color.new(cfg.neutralColor, cfg.neutralTransp));
  const veryHigh = String(color.new(cfg.veryHighColor, 40));
  return {
    init() {
      let userMa;
      if (cfg.maType === "SMA")
        userMa = new WindowSma(cfg.length);
      else if (cfg.maType === "EMA")
        userMa = taStep.ema(cfg.length);
      else {
        const m = taStep.vwma(cfg.length);
        userMa = { step: (v) => m.step(v, v), commit: () => m.commit() };
      }
      const s = {
        userMa,
        pct: new PercentileNearestRank(cfg.length, cfg.percentileThreshold),
        refEma: taStep.ema(cfg.refEmaLength),
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.userMa, s.pct, s.refEma];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = bars[i].volume ?? NaN;
      const ma = s.userMa.step(v);
      const pct = s.pct.step(i, v);
      const refEma = s.refEma.step(v);
      const veryHighVol = gt(v, pct);
      const isHighVol = gt(v, ma * cfg.highMult) && !veryHighVol;
      const isLowVol = lt(v, ma * cfg.lowMult);
      const r = v / ma * 30;
      const transp = 60 - Math.min(Math.max(r, 0), 40);
      const highC = String(color.new(cfg.highColor, transp));
      const lowC = String(color.new(cfg.lowColor, Math.min(transp + cfg.lowTranspOffset, 100)));
      const c = veryHighVol ? veryHigh : isHighVol ? highC : isLowVol ? lowC : neutral;
      s.plot0[i] = { time: t, value: Number.isFinite(v) ? v : NaN, color: c };
      s.plot1[i] = { time: t, value: Number.isFinite(ma) ? ma : NaN };
      s.plot2[i] = { time: t, value: Number.isFinite(refEma) ? refEma : NaN };
      if (cfg.colorBars && (veryHighVol || isHighVol || isLowVol))
        s.barColors.push({ time: t, color: c });
      s.flags[0][i] = veryHighVol;
      s.flags[1][i] = isHighVol;
      s.flags[2][i] = isLowVol;
      if (veryHighVol)
        s.times[0].push(t);
      if (isHighVol)
        s.times[1].push(t);
      if (isLowVol)
        s.times[2].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Extreme Volume", message: "Extreme volume spike detected!" },
  { id: "alert1", title: "High Volume", message: "High volume detected." },
  { id: "alert2", title: "Low Volume", message: "Low volume detected." }
];
var EnhancedVsaVolumeCandleColorsWithMaSelection = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EnhancedVsaVolumeCandleColorsWithMaSelection,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
