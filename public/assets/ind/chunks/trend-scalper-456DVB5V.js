import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-scalper.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  ema1Length: 9,
  ema2Length: 21,
  ema3Length: 89,
  emaColor1: color.gray,
  emaColor2: color.gray,
  emaColor3: color.gray,
  longColor: color.green,
  shortColor: color.red,
  showEMA1: true,
  showEMA2: true,
  showEMA3: true,
  onlyFirstTriangle: false,
  lookbackBars: 50
};
var inputConfig = [
  { id: "ema1Length", type: "int", title: "EMA 1 Length", defval: 9, min: 1 },
  { id: "ema2Length", type: "int", title: "EMA 2 Length", defval: 21, min: 1 },
  { id: "ema3Length", type: "int", title: "EMA 3 Length", defval: 89, min: 1 },
  { id: "emaColor1", type: "color", title: "EMA 1 Color", defval: color.gray },
  { id: "emaColor2", type: "color", title: "EMA 2 Color", defval: color.gray },
  { id: "emaColor3", type: "color", title: "EMA 3 Color", defval: color.gray },
  { id: "longColor", type: "color", title: "Long Signal Color", defval: color.green },
  { id: "shortColor", type: "color", title: "Short Signal Color", defval: color.red },
  { id: "showEMA1", type: "bool", title: "Show EMA 1", defval: true },
  { id: "showEMA2", type: "bool", title: "Show EMA 2", defval: true },
  { id: "showEMA3", type: "bool", title: "Show EMA 3", defval: true },
  { id: "onlyFirstTriangle", type: "bool", title: "First signals only?", defval: false },
  { id: "lookbackBars", type: "int", title: "Lookback Bars for Trend Validation", defval: 50, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 1", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "EMA 2", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "EMA 3", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Trend Scalper",
  shortTitle: "Trend Scalper",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema1 = taStep.ema(cfg.ema1Length);
      const ema2 = taStep.ema(cfg.ema2Length);
      const ema3 = taStep.ema(cfg.ema3Length);
      const sinceBull = taStep.barssince();
      const sinceBear = taStep.barssince();
      const s = {
        ema1,
        ema2,
        ema3,
        sinceBull,
        sinceBear,
        plot0: [],
        plot1: [],
        plot2: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema1, ema2, ema3, sinceBull, sinceBear],
        vars: { lastSignal: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { low, high, close, time } = bars[i];
      const e1 = s.ema1.step(close);
      const e2 = s.ema2.step(close);
      const e3 = s.ema3.step(close);
      const bullish = gt(e1, e2) && gt(e2, e3);
      const bearish = lt(e1, e2) && lt(e2, e3);
      const recentBull = le(s.sinceBull.step(bullish ? 1 : 0), cfg.lookbackBars);
      const recentBear = le(s.sinceBear.step(bearish ? 1 : 0), cfg.lookbackBars);
      const longCond = bullish && le(low, e1) && ge(low, e2);
      const shortCond = bearish && ge(high, e1) && le(high, e2);
      const rawBuy = le(low, e1) && ge(low, e2) && bullish && recentBear;
      const rawSell = ge(high, e1) && le(high, e2) && bearish && recentBull;
      const buySignal = rawBuy && v.lastSignal !== 1;
      const sellSignal = rawSell && v.lastSignal !== -1;
      if (buySignal)
        v.lastSignal = 1;
      if (sellSignal)
        v.lastSignal = -1;
      const plotLong = cfg.onlyFirstTriangle ? buySignal : longCond;
      const plotShort = cfg.onlyFirstTriangle ? sellSignal : shortCond;
      if (!cfg.onlyFirstTriangle && !(longCond || shortCond))
        v.lastSignal = 0;
      if (plotLong)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: cfg.longColor, size: "small" });
      if (plotShort)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: cfg.shortColor, size: "small" });
      s.plot0[i] = { time, value: cfg.showEMA1 ? e1 : NaN, color: cfg.emaColor1 };
      s.plot1[i] = { time, value: cfg.showEMA2 ? e2 : NaN, color: cfg.emaColor2 };
      s.plot2[i] = { time, value: cfg.showEMA3 ? e3 : NaN, color: cfg.emaColor3 };
      s.flags[0][i] = plotLong;
      s.flags[1][i] = plotShort;
      if (plotLong)
        s.times[0].push(time);
      if (plotShort)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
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
var alertConditions = [
  { id: "alert0", title: "Long Alert", message: "Trend Scalper Long Signal" },
  { id: "alert1", title: "Short Alert", message: "Trend Scalper Short Signal" }
];
var TrendScalper = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendScalper,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
