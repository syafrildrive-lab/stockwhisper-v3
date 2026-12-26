import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/aggregated-scores-oscillator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  period: 150,
  targetReturn: 0,
  rollingWindow: 200,
  upperMultiplier: 1.75,
  lowerMultiplier: 1.5,
  rollingMultiplier: 1.8,
  upperBandAdjust: 0.9,
  omegaSma: 5,
  sortinoSma: 7
};
var inputConfig = [
  { id: "period", type: "int", title: "Calculation Period", defval: 150, min: 10, max: 500 },
  { id: "targetReturn", type: "float", title: "Target Return", defval: 0, step: 1e-3 },
  { id: "rollingWindow", type: "int", title: "Rolling Window", defval: 200, min: 50, max: 300 },
  { id: "upperMultiplier", type: "float", title: "Upper Band Multiplier (Expanding)", defval: 1.75, min: 0.5, max: 3, step: 0.1 },
  { id: "lowerMultiplier", type: "float", title: "Lower Band Multiplier (Expanding)", defval: 1.5, min: 0.5, max: 3, step: 0.1 },
  { id: "rollingMultiplier", type: "float", title: "Rolling Band Multiplier", defval: 1.8, min: 0.5, max: 3, step: 0.1 },
  { id: "upperBandAdjust", type: "float", title: "Upper Band Sensitivity", defval: 0.9, min: 0.5, max: 1, step: 0.01 },
  { id: "omegaSma", type: "int", title: "Omega SMA Length", defval: 5, min: 1, max: 20 },
  { id: "sortinoSma", type: "int", title: "Sortino SMA Length", defval: 7, min: 1, max: 20 }
];
var BULLISH = String(color.new("#00ff88", 0));
var BEARISH = String(color.new("#ff3366", 0));
var NEUTRAL = String(color.new("#ffffff", 20));
var UPPER_BAND = String(color.new("#ff0066", 30));
var LOWER_BAND = String(color.new("#00cc88", 30));
var OS_COL = String(color.new("#00ff88", 80));
var OB_COL = String(color.new("#ff3366", 80));
var CHANNEL_FILL = String(color.new(color.purple, 96));
var plotConfig = [
  { id: "plot0", title: "Aggregated Score", color: NEUTRAL, lineWidth: 3 },
  { id: "plot1", title: "Upper Threshold", color: UPPER_BAND, lineWidth: 2 },
  { id: "plot2", title: "Lower Threshold", color: LOWER_BAND, lineWidth: 2 }
];
var metadata = {
  title: "Aggregated Scores Oscillator [Alpha Extract]",
  shortTitle: "Aggregated Scores Oscillator [Alpha Extract]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nonZero = (x) => !isNaN(x) && Math.abs(x) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { period, targetReturn } = cfg;
  return {
    init() {
      const meanReturn = new WindowSma(period);
      const omegaSma = new WindowSma(cfg.omegaSma);
      const sortinoSma = new WindowSma(cfg.sortinoSma);
      const rollingMean = new WindowSma(cfg.rollingWindow);
      const rollingStd = new WindowStdev(cfg.rollingWindow);
      const s = {
        meanReturn,
        omegaSma,
        sortinoSma,
        rollingMean,
        rollingStd,
        up: [],
        down: [],
        downSq: [],
        plot0: [],
        plot1: [],
        plot2: [],
        bgColors: [],
        steps: [meanReturn, omegaSma, sortinoSma, rollingMean, rollingStd],
        vars: { cumSum: 0, cumSq: 0, count: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.up, s.down, s.downSq, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { up, down, downSq } = s;
      const r = i > 0 ? b.close / bars[i - 1].close - 1 : NaN;
      up[i] = gt(r, targetReturn) ? r - targetReturn : 0;
      down[i] = lt(r, targetReturn) ? targetReturn - r : 0;
      const d = lt(r, targetReturn) ? r - targetReturn : 0;
      downSq[i] = d * d;
      const meanReturn = s.meanReturn.step(r);
      let excess = NaN;
      let deficit = NaN;
      if (i >= period - 1) {
        excess = 0;
        deficit = 0;
        for (let j = i - period + 1; j <= i; j++) {
          excess += up[j];
          deficit += down[j];
        }
      }
      const omega = nonZero(deficit) ? excess / deficit : NaN;
      let dd = 0;
      for (let j = 0; j < period; j++) {
        if (i - j >= 0)
          dd += downSq[i - j];
      }
      dd = Math.sqrt(dd / period);
      const sortino = nonZero(dd) ? meanReturn / dd * Math.sqrt(365) : NaN;
      const score = s.omegaSma.step(omega) + s.sortinoSma.step(sortino);
      const rollingMean = s.rollingMean.step(score);
      const rollingStd = s.rollingStd.step(score);
      const v = s.vars;
      if (!isNaN(score)) {
        v.cumSum += score;
        v.cumSq += score * score;
        v.count += 1;
      }
      const expandingMean = v.count === 0 ? NaN : v.cumSum / v.count;
      const variance = (v.count === 0 ? NaN : v.cumSq / v.count) - expandingMean * expandingMean;
      const expandingStd = Math.sqrt(variance);
      const expUpper = expandingMean + expandingStd * cfg.upperMultiplier;
      const expLower = expandingMean - expandingStd * cfg.lowerMultiplier;
      const rollUpper = rollingMean + rollingStd * cfg.rollingMultiplier;
      const rollLower = rollingMean - rollingStd * cfg.rollingMultiplier;
      const upper = (expUpper + rollUpper) / 2 * cfg.upperBandAdjust;
      const lower = (expLower + rollLower) / 2;
      const ob = gt(score, upper);
      const os = lt(score, lower);
      if (ob)
        s.bgColors.push({ time: b.time, color: OB_COL, forceOverlay: true });
      else if (os)
        s.bgColors.push({ time: b.time, color: OS_COL, forceOverlay: true });
      s.plot0[i] = { time: b.time, value: score, color: ob ? BEARISH : os ? BULLISH : NEUTRAL };
      s.plot1[i] = { time: b.time, value: upper, color: UPPER_BAND };
      s.plot2[i] = { time: b.time, value: lower, color: LOWER_BAND };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 0, options: { title: "\u2501\u2501\u2501 Zero Line \u2501\u2501\u2501", color: String(color.new(color.gray, 50)), linestyle: "dashed", linewidth: 1 } }
        ],
        fills: [
          { plot1: "plot1", plot2: "plot2", options: { title: "Channel Fill", color: CHANNEL_FILL } }
        ],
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
var AggregatedScoresOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AggregatedScoresOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
