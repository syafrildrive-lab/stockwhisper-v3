import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/strong-engulfing-candlestick.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Strong Engulfing Candlestick (With Alerts)",
  shortTitle: "Strong Engulfing Candlestick (With Alerts)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study() {
  return {
    init() {
      const s = { markers: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      let bullish = false;
      let bearish = false;
      const b = bars[i];
      if (i >= 1) {
        const p = bars[i - 1];
        bullish = gt(b.close, b.open) && lt(p.close, p.open) && ge(b.high, p.high) && le(b.low, p.low) && gt(b.close - b.open, p.open - p.close);
        bearish = lt(b.close, b.open) && gt(p.close, p.open) && ge(b.high, p.high) && le(b.low, p.low) && gt(b.open - b.close, p.close - p.open);
        if (bullish)
          s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green, size: "small" });
        if (bearish)
          s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, size: "small" });
      }
      s.flags[0][i] = bullish;
      s.flags[1][i] = bearish;
      if (bullish)
        s.times[0].push(b.time);
      if (bearish)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(bullish_engulfing) / alertcondition(bearish_engulfing)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Engulfing Alert", message: "Strong Bullish Engulfing detected!" },
  { id: "alert1", title: "Bearish Engulfing Alert", message: "Strong Bearish Engulfing detected!" }
];
var StrongEngulfingCandlestick = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  StrongEngulfingCandlestick,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
