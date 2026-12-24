import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/projected-crossover-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fastLen: 10,
  slowLen: 30,
  smoothLen: 5,
  colorBars: true,
  showSignals: true,
  longColor: "rgb(57, 255, 20)",
  shortColor: "rgb(138, 43, 226)"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fastLen", type: "int", title: "Fast MA Length", defval: 10, min: 2 },
  { id: "slowLen", type: "int", title: "Slow MA Length", defval: 30, min: 3 },
  { id: "smoothLen", type: "int", title: "MDI Smooth Length", defval: 5, min: 1 },
  { id: "colorBars", type: "bool", title: "Color Bars", defval: true },
  { id: "showSignals", type: "bool", title: "Show Signals", defval: true },
  { id: "longColor", type: "color", title: "Bullish Color", defval: "rgb(57, 255, 20)" },
  { id: "shortColor", type: "color", title: "Bearish Color", defval: "rgb(138, 43, 226)" }
];
var plotConfig = [
  { id: "plot0", title: "Fast MA", color: "rgb(57, 255, 20)", lineWidth: 2 },
  { id: "plot1", title: "Slow MA", color: "rgb(138, 43, 226)", lineWidth: 2 }
];
var metadata = {
  title: "Projected Crossover Trend",
  shortTitle: "Projected Crossover Trend",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        fast: taStep.ema(cfg.fastLen),
        slow: new WindowSma(cfg.slowLen),
        mdi: taStep.ema(cfg.smoothLen),
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { sq: 0, prevCross: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.slow, s.mdi];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = value(b);
      const fastMA = s.fast.step(src);
      const slowMA = s.slow.step(src);
      const projectedCross = cfg.fastLen * (fastMA - slowMA);
      const c = b.close;
      const mdiRaw = i > 0 && c !== 0 ? 100 * (projectedCross - v.prevCross) / c : NaN;
      v.prevCross = projectedCross;
      const mdi = s.mdi.step(mdiRaw);
      const time = b.time;
      const prevSq = v.sq;
      const closeBack = i - cfg.slowLen >= 0 ? bars[i - cfg.slowLen].close : NaN;
      if (gt(mdi, 0) && gt(b.close, closeBack))
        v.sq = 1;
      if (lt(mdi, 0) && lt(b.close, closeBack))
        v.sq = -1;
      const sq = v.sq;
      const longSignal = i > 0 && sq === 1 && prevSq !== 1;
      const shortSignal = i > 0 && sq === -1 && prevSq !== -1;
      if (cfg.colorBars)
        s.barColors.push({ time, color: sq === 1 ? cfg.longColor : cfg.shortColor });
      if (cfg.showSignals && longSignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "triangleUp",
          color: cfg.longColor,
          size: "small",
          text: "LONG",
          textColor: color.white
        });
      }
      if (cfg.showSignals && shortSignal) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "triangleDown",
          color: cfg.shortColor,
          size: "small",
          text: "SHORT",
          textColor: color.white
        });
      }
      s.plot0[i] = { time, value: fastMA, color: cfg.longColor };
      s.plot1[i] = { time, value: slowMA, color: cfg.shortColor };
      s.flags[0][i] = longSignal;
      s.flags[1][i] = shortSignal;
      if (longSignal)
        s.times[0].push(time);
      if (shortSignal)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Long Signal", message: "Projected Crossover Trend LONG Signal on {{ticker}}" },
  { id: "alert1", title: "Short Signal", message: "Projected Crossover Trend SHORT Signal on {{ticker}}" }
];
var ProjectedCrossoverTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ProjectedCrossoverTrend,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
