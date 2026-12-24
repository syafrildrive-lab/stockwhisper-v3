import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bulls-v-bears.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Crossover", message: "Bullish overbought" },
  { id: "alert1", title: "Bearish Crossover", message: "Bearish oversold" },
  { id: "alert2", title: "Total Crossover", message: "BvB total crossover" },
  { id: "alert3", title: "Bearish Zero Cross", message: "Bulls v Bears: Bearish zero line cross" }
];
var defaultInputs = {
  len: 14,
  maType: "EMA",
  normType: "Normalized",
  barsBack: 120,
  rawLookback: 50,
  rawPercentile: 95,
  tline: 80,
  showThresholdLines: true,
  bullColor: String(color.new(color.green, 20)),
  bearColor: String(color.new(color.red, 20)),
  showSignals: true,
  bullishDotColor: "#ff00d4",
  bearishDotColor: "#eeff00"
};
var inputConfig = [
  { id: "len", type: "int", title: "BvB Period", defval: 14, min: 1 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["EMA", "SMA", "WMA"] },
  { id: "normType", type: "string", title: "Calculation Method", defval: "Normalized", options: ["Normalized", "Raw"] },
  { id: "barsBack", type: "int", title: "Normalized Bars Back", defval: 120, min: 1 },
  { id: "rawLookback", type: "int", title: "Raw Rolling Period", defval: 50, min: 10 },
  { id: "rawPercentile", type: "float", title: "Raw Threshold Percentile", defval: 95, min: 80, max: 99 },
  { id: "tline", type: "float", title: "Line Height", defval: 80, min: 0, max: 100 },
  { id: "showThresholdLines", type: "bool", title: "Show Threshold Lines", defval: true },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: String(color.new(color.green, 20)) },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: String(color.new(color.red, 20)) },
  { id: "showSignals", type: "bool", title: "Show Signal Dots", defval: true },
  { id: "bullishDotColor", type: "color", title: "Bullish Signal Color", defval: "#ff00d4" },
  { id: "bearishDotColor", type: "color", title: "Bearish Signal Color", defval: "#eeff00" }
];
var plotConfig = [
  { id: "plot0", title: "BvB", color: String(color.new(color.green, 20)), lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Upper Threshold (Raw)", color: String(color.new(color.gray, 50)), lineWidth: 1 },
  { id: "plot2", title: "Lower Threshold (Raw)", color: String(color.new(color.gray, 50)), lineWidth: 1 }
];
var metadata = {
  title: "Bulls v Bears v6",
  shortTitle: "BvB v6",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var div = (a, b) => b === 0 ? NaN : a / b;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const normalized = cfg.normType === "Normalized";
  const raw = cfg.normType === "Raw" && cfg.showThresholdLines;
  const thresholdColor = String(color.new(color.gray, 50));
  return {
    init() {
      let ma;
      if (cfg.maType === "SMA")
        ma = new WindowSma(cfg.len);
      else if (cfg.maType === "WMA") {
        const m = taStep.wma();
        ma = { step: (v) => m.step(v, cfg.len), commit: () => m.commit() };
      } else
        ma = taStep.ema(cfg.len);
      const s = {
        ma,
        minBulls: new WindowExtreme(true, cfg.barsBack),
        maxBulls: new WindowExtreme(false, cfg.barsBack),
        minBears: new WindowExtreme(true, cfg.barsBack),
        maxBears: new WindowExtreme(false, cfg.barsBack),
        rawHighest: new WindowExtreme(false, cfg.rawLookback),
        rawLowest: new WindowExtreme(true, cfg.rawLookback),
        total: [],
        plots: [[], [], []],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ma, s.minBulls, s.maxBulls, s.minBears, s.maxBears, s.rawHighest, s.rawLowest];
      s.lists = [...s.times, s.markers];
      s.series = [s.total, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const ma = s.ma.step(b.close);
      const bulls = b.high - ma;
      const bears = ma - b.low;
      let total;
      if (normalized) {
        const minBulls = s.minBulls.step(bulls);
        const maxBulls = s.maxBulls.step(bulls);
        const minBears = s.minBears.step(bears);
        const maxBears = s.maxBears.step(bears);
        const normBulls = (div(bulls - minBulls, maxBulls - minBulls) - 0.5) * 100;
        const normBears = (div(bears - minBears, maxBears - minBears) - 0.5) * 100;
        total = normBulls - normBears;
      } else {
        total = bulls - bears;
      }
      s.total[i] = total;
      const rawHighest = s.rawHighest.step(total);
      const rawLowest = s.rawLowest.step(total);
      const rawRange = rawHighest - rawLowest;
      const rawUpper = rawLowest + rawRange * (cfg.rawPercentile / 100);
      const rawLower = rawLowest + rawRange * ((100 - cfg.rawPercentile) / 100);
      const upper = normalized ? cfg.tline : rawUpper;
      const lower = normalized ? -cfg.tline : rawLower;
      const bullishO = gt(total, upper);
      const bearishO = lt(total, lower);
      if (cfg.showSignals && bullishO) {
        s.markers.push({ time, position: "top", shape: "circle", color: cfg.bullishDotColor, size: "auto" });
      }
      if (cfg.showSignals && bearishO) {
        s.markers.push({ time, position: "bottom", shape: "circle", color: cfg.bearishDotColor, size: "auto" });
      }
      const p = s.plots;
      p[0][i] = { time, value: total, color: ge(total, 0) ? cfg.bullColor : cfg.bearColor };
      p[1][i] = { time, value: raw ? upper : NaN, color: thresholdColor };
      p[2][i] = { time, value: raw ? lower : NaN, color: thresholdColor };
      const prev = i > 0 ? s.total[i - 1] : NaN;
      const f = s.flags;
      f[0][i] = bullishO;
      f[1][i] = bearishO;
      f[2][i] = total > 0 && prev <= 0;
      f[3][i] = total < 0 && prev >= 0;
      for (let k = 0; k < 4; k++)
        if (f[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const hlineOptions = { color: thresholdColor, linestyle: "dotted" };
      const hlines = normalized && cfg.showThresholdLines ? [
        { value: cfg.tline, options: { title: "Upper Threshold", ...hlineOptions } },
        { value: -cfg.tline, options: { title: "Lower Threshold", ...hlineOptions } }
      ] : [];
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice() },
        hlines,
        markers: s.markers.slice(),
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
var BullsVBears = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BullsVBears,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
