import {
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trendcylinder.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  volatilityPeriod: 100,
  trendFactor: 9,
  trendStep: 0.7,
  bullishTrendColor: "#493893",
  bearishTrendColor: "#862458",
  colorForUpperBand: String(color.new("#862458", 10)),
  colorForLowerBand: String(color.new("#493893", 10))
};
var inputConfig = [
  { id: "volatilityPeriod", type: "int", title: "Period", defval: 100, min: 2, max: 1e3, step: 10 },
  { id: "trendFactor", type: "float", title: "Factor", defval: 9, min: 0.1, step: 0.1 },
  { id: "trendStep", type: "float", title: "Step", defval: 0.7, min: 0.5, max: 5, step: 0.1 },
  { id: "bullishTrendColor", type: "color", title: "Bullish Trend", defval: "#493893" },
  { id: "bearishTrendColor", type: "color", title: "Bearish Trend", defval: "#862458" },
  { id: "colorForUpperBand", type: "color", title: "Upper Band", defval: String(color.new("#862458", 10)) },
  { id: "colorForLowerBand", type: "color", title: "Lower Band", defval: String(color.new("#493893", 10)) }
];
var BAND_COL = String(color.new(color.black, 100));
var plotConfig = [
  { id: "plot0", title: "Trend Line", color: "#493893", lineWidth: 2 },
  { id: "plot1", title: "Upper Band", color: BAND_COL, lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: BAND_COL, lineWidth: 1 }
];
var metadata = {
  title: "Trend Cylinder (Zeiierman)",
  shortTitle: "Trend Cylinder (Zeiierman)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const noColor = String(color.new(color.black, 100));
  return {
    init() {
      const s = {
        atr: taStep.atr(200),
        atrRma: taStep.rma(10),
        stdev: new WindowStdev(cfg.volatilityPeriod),
        stdevEma: taStep.ema(200),
        trend: [],
        direction: [],
        upperBand: [],
        lowerBand: [],
        plots: [[], [], []],
        topColor: [],
        bottomColor: [],
        lowerBottomColor: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        // var color colorForPlot = bullishTrendColor, then colorForPlot := ... : colorForPlot[1] on every bar: on the
        // first bar colorForPlot[1] is na, so the colour stays na until the first rise or fall of the trend line
        vars: { currentTrend: 0, prevArg: NaN, colorForPlot: "transparent", prevBullish: false, prevBearish: false },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.atrRma, s.stdev, s.stdevEma];
      s.lists = s.times;
      s.series = [
        s.trend,
        s.direction,
        s.upperBand,
        s.lowerBand,
        ...s.plots,
        s.topColor,
        s.bottomColor,
        s.lowerBottomColor,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const averageTrueRange = s.atrRma.step(s.atr.step(b.high, b.low, b.close));
      const stdevEma = s.stdevEma.step(s.stdev.step(close));
      const scaledStandardDev = (isNaN(averageTrueRange) ? 0 : averageTrueRange) * cfg.trendFactor;
      const d = v.currentTrend - v.prevArg;
      const direction = gt(d, 0) ? 1 : lt(d, 0) ? -1 : 0;
      s.direction[i] = direction;
      v.prevArg = v.currentTrend;
      const priceTrendDiff = Math.abs(close - v.currentTrend);
      const reciprocalFactor = scaledStandardDev * (1 / cfg.trendFactor) * 1 / Math.pow(2, 100);
      v.currentTrend = gt(priceTrendDiff, scaledStandardDev * cfg.trendStep) ? (close + v.currentTrend) / 2 : direction * reciprocalFactor + v.currentTrend;
      const trend = v.currentTrend;
      s.trend[i] = trend;
      const upperBand = trend + scaledStandardDev - averageTrueRange - stdevEma;
      const lowerBand = trend - scaledStandardDev + averageTrueRange + stdevEma;
      s.upperBand[i] = upperBand;
      s.lowerBand[i] = lowerBand;
      const consistent = i > 0 && direction === s.direction[i - 1];
      const isBullishTrend = i > 0 && gt(trend, s.trend[i - 1]);
      const isBearishTrend = i > 0 && lt(trend, s.trend[i - 1]);
      const bull = isBullishTrend && v.prevBearish;
      const bear = isBearishTrend && v.prevBullish;
      v.prevBullish = isBullishTrend;
      v.prevBearish = isBearishTrend;
      v.colorForPlot = isBullishTrend ? cfg.bullishTrendColor : isBearishTrend ? cfg.bearishTrendColor : v.colorForPlot;
      s.plots[0][i] = { time: t, value: consistent ? trend : NaN, color: v.colorForPlot };
      s.plots[1][i] = { time: t, value: consistent ? upperBand : NaN, color: BAND_COL };
      s.plots[2][i] = { time: t, value: consistent ? lowerBand : NaN, color: BAND_COL };
      s.topColor[i] = cfg.colorForLowerBand;
      s.bottomColor[i] = noColor;
      s.lowerBottomColor[i] = cfg.colorForUpperBand;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(t);
      if (bear)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const fills = [
        {
          plot1: "plot1",
          plot2: "plot0",
          options: { title: "Background Upper" },
          gradient: { topValue: s.upperBand.slice(), bottomValue: s.trend.slice(), topColor: s.topColor.slice(), bottomColor: s.bottomColor.slice() }
        },
        {
          plot1: "plot0",
          plot2: "plot2",
          options: { title: "Background Lower" },
          gradient: {
            topValue: s.trend.slice(),
            bottomValue: s.lowerBand.slice(),
            topColor: s.bottomColor.slice(),
            bottomColor: s.lowerBottomColor.slice()
          }
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        fills,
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
  { id: "alert0", title: "Bullish Trend Shift", message: "Trend Cylinder: Bullish trend shift detected" },
  { id: "alert1", title: "Bearish Trend Shift", message: "Trend Cylinder: Bearish trend shift detected" }
];
var TrendCylinder = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendCylinder,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
