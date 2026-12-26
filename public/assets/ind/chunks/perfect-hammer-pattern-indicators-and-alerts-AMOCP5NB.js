import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/perfect-hammer-pattern-indicators-and-alerts.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  consecutivePatterns: 2
};
var inputConfig = [
  { id: "consecutivePatterns", type: "int", title: "Consecutive Perfect Patterns", defval: 2, min: 1, max: 10 }
];
var plotConfig = [];
var metadata = {
  title: "Perfect Hammer Pattern",
  shortTitle: "PerfectHammer",
  overlay: true
};
var TOLERANCE = 0.03;
var DOJI_TOLERANCE = 1e-3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const { consecutivePatterns } = { ...defaultInputs, ...inputs };
  const NA_BAR = { open: NaN, high: NaN, low: NaN, close: NaN };
  const isDoji = (b) => le(Math.abs(b.close - b.open), DOJI_TOLERANCE);
  const isPerfectBullish = (b) => eq(b.low, b.open) && gt(b.high, b.close) && gt(b.close, b.open) && le(Math.abs(b.low - b.open), TOLERANCE) && gt(b.high, b.close);
  const isPerfectBearish = (b) => eq(b.high, b.open) && gt(b.close, b.low) && gt(b.open, b.close) && le(Math.abs(b.high - b.open), TOLERANCE) && gt(b.close, b.low);
  const white = String(color.white);
  const green = String(color.green);
  const red = String(color.red);
  return {
    init() {
      const s = { markers: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      let bullishPattern = true;
      let bearishPattern = true;
      for (let k = 0; k <= consecutivePatterns - 1; k++) {
        const b = i - k >= 0 ? bars[i - k] : NA_BAR;
        bullishPattern = bullishPattern && isPerfectBullish(b);
        bearishPattern = bearishPattern && isPerfectBearish(b);
      }
      const prior = i - consecutivePatterns >= 0 ? bars[i - consecutivePatterns] : NA_BAR;
      bullishPattern = bullishPattern && (gt(prior.open, prior.close) || isDoji(prior));
      bearishPattern = bearishPattern && (gt(prior.close, prior.open) || isDoji(prior));
      s.flags[0][i] = bullishPattern;
      s.flags[1][i] = bearishPattern;
      const time = bars[i].time;
      if (bullishPattern) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: green,
          text: "H",
          textColor: white,
          size: "tiny"
        });
        s.times[0].push(time);
      }
      if (bearishPattern) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: red,
          text: "H",
          textColor: white,
          size: "tiny"
        });
        s.times[1].push(time);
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
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Pattern Alert", message: "Perfect Bullish Hammers Found!" },
  { id: "alert1", title: "Bearish Pattern Alert", message: "Perfect Bearish Hammers Found!" }
];
var PerfectHammerPattern = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PerfectHammerPattern,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
