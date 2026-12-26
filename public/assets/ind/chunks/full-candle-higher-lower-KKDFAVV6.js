import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/full-candle-higher-lower.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Full Candle Higher/Lower (No Repeats)",
  shortTitle: "Full Candle Higher/Lower (No Repeats)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => !isNaN(a) && !isNaN(b) && a - b > EPS;
var lt = (a, b) => !isNaN(a) && !isNaN(b) && b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study() {
  return {
    init() {
      const s = {
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { lastSignal: "none" },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const close = bars[i].close;
      const high1 = i >= 1 ? bars[i - 1].high : NaN;
      const low1 = i >= 1 ? bars[i - 1].low : NaN;
      const high2 = i >= 2 ? bars[i - 2].high : NaN;
      const low2 = i >= 2 ? bars[i - 2].low : NaN;
      const isNewHigher = gt(close, high1) && le(low1, high2);
      const isNewLower = lt(close, low1) && ge(high1, low2);
      const v = s.vars;
      const newHigher = isNewHigher && v.lastSignal !== "newHigher";
      const newLower = isNewLower && v.lastSignal !== "newLower";
      const t = bars[i].time;
      s.flags[0][i] = newHigher;
      s.flags[1][i] = newLower;
      if (newHigher)
        s.times[0].push(t);
      if (newLower)
        s.times[1].push(t);
      if (newHigher)
        v.lastSignal = "newHigher";
      else if (newLower)
        v.lastSignal = "newLower";
      if (newHigher) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: color.green, text: "Higher", textColor: color.white, size: "tiny" });
      }
      if (newLower) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: color.red, text: "Lower", textColor: color.white, size: "tiny" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Higher Flag", message: "Higher flag detected" },
  { id: "alert1", title: "Lower Flag", message: "Lower flag detected" }
];
var FullCandleHigherLower = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FullCandleHigherLower,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
