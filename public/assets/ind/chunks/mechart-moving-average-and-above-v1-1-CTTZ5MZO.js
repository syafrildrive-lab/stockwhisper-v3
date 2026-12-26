import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mechart-moving-average-and-above-v1-1.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Price Above Target Price (Red)", message: "Price is above the target price" },
  { id: "alert1", title: "Price Below Moving Average (Green)", message: "Price is below the moving average" }
];
var defaultInputs = {
  maType: "SMA",
  smaPeriod: 200,
  percentage: 100,
  priceTypeRed: "high",
  priceTypeGreen: "high"
};
var PRICE_TYPES = ["close", "open", "high", "low"];
var inputConfig = [
  { id: "maType", type: "string", title: "Moving Average Type", defval: "SMA", options: ["SMA", "EMA", "WMA", "VWMA"] },
  { id: "smaPeriod", type: "int", title: "SMA Period", defval: 200, min: 1, max: 500 },
  { id: "percentage", type: "int", title: "Percentage Above MA", defval: 100, min: 1, max: 500 },
  { id: "priceTypeRed", type: "string", title: "Price Type for Red Trigger (Above Target)", defval: "high", options: PRICE_TYPES },
  { id: "priceTypeGreen", type: "string", title: "Price Type for Green Trigger (Below MA)", defval: "high", options: PRICE_TYPES }
];
var plotConfig = [
  { id: "plot0", title: "Moving Average", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "Target Price", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "MechArt Moving Average and % Above V1.1",
  shortTitle: "MechArt Moving Average and % Above V1.1",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function maStep(maType, len) {
  switch (maType) {
    case "EMA":
      return taStep.ema(len);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "VWMA":
      return new WindowVwma(len);
    default:
      return new WindowSma(len);
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const price = (b, type) => b[type];
  const red = String(color.new(color.red, 90));
  const green = String(color.new(color.green, 90));
  return {
    init() {
      const s = {
        ma: maStep(cfg.maType, cfg.smaPeriod),
        plot0: [],
        plot1: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.ma];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ma = s.ma.step(b.close, b.volume ?? NaN);
      const target = ma * (1 + cfg.percentage / 100);
      const conditionAbove = gt(price(b, cfg.priceTypeRed), target);
      const conditionBelow = lt(price(b, cfg.priceTypeGreen), ma);
      if (conditionAbove)
        s.bgColors.push({ time: b.time, color: red });
      if (conditionBelow)
        s.bgColors.push({ time: b.time, color: green });
      s.plot0[i] = { time: b.time, value: ma, color: color.blue };
      s.plot1[i] = { time: b.time, value: target, color: color.red };
      s.flags[0][i] = conditionAbove;
      s.flags[1][i] = conditionBelow;
      if (conditionAbove)
        s.times[0].push(b.time);
      if (conditionBelow)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        bgColors: s.bgColors.slice(),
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
var MechartMovingAverageAndAboveV11 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MechartMovingAverageAndAboveV11,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
