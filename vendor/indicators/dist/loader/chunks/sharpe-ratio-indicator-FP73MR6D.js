import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sharpe-ratio-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  riskFreeRate: 0.04,
  lookback: 180,
  overValued: 5,
  underValued: -1,
  criticallyUnderValued: -3
};
var inputConfig = [
  { id: "riskFreeRate", type: "float", title: "Risk-Free Rate (annualized, in decimal)", defval: 0.04, min: 0 },
  { id: "lookback", type: "int", title: "Lookback Period (180 Days)", defval: 180, min: 1 },
  { id: "overValued", type: "float", title: "OverValued", defval: 5 },
  { id: "underValued", type: "float", title: "UnderValued", defval: -1 },
  { id: "criticallyUnderValued", type: "float", title: "CriticallyUnderValued", defval: -3 }
];
var plotConfig = [
  { id: "plot0", title: "Sharpe Ratio (180)", color: color.yellow, lineWidth: 2 }
];
var metadata = {
  title: "Sharpe Ratio Indicator (180)",
  shortTitle: "Sharpe Ratio (180)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { riskFreeRate, lookback, overValued, underValued, criticallyUnderValued } = cfg;
  return {
    init() {
      const mean = new WindowSma(lookback);
      const sd = new WindowStdev(lookback);
      const s = { mean, sd, plot0: [], steps: [mean, sd], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ret = i > 0 ? (b.close - bars[i - 1].close) / bars[i - 1].close : NaN;
      const mean = s.mean.step(ret);
      const stdDev = s.sd.step(ret) * Math.sqrt(lookback);
      const sharpe = (mean * 365 - riskFreeRate) / stdDev;
      const isOver = gt(sharpe, overValued);
      const isUnder = gt(underValued, sharpe) && gt(sharpe, criticallyUnderValued);
      const isCritical = gt(criticallyUnderValued, sharpe);
      const c = isOver ? color.red : isUnder ? color.green : isCritical ? color.blue : color.yellow;
      s.plot0[i] = { time: b.time, value: Number.isFinite(sharpe) ? sharpe : NaN, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: overValued, options: { title: "Overvalued Zone", color: color.red, linestyle: "dashed" } },
          { value: underValued, options: { title: "Undervalued Zone", color: color.green, linestyle: "dashed" } },
          { value: criticallyUnderValued, options: { title: "Critically Undervalued Zone", color: color.blue, linestyle: "dashed" } },
          { value: 0, options: { title: "Neutral Zone", color: color.gray, linestyle: "dotted" } }
        ]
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
var SharpeRatioIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SharpeRatioIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
