import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sweep-engulf-2-candle.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showBullish: true,
  showBearish: true,
  enableAlert: true
};
var inputConfig = [
  { id: "showBullish", type: "bool", title: "Tampilkan Bullish Engulfing", defval: true },
  { id: "showBearish", type: "bool", title: "Tampilkan Bearish Engulfing", defval: true },
  { id: "enableAlert", type: "bool", title: "Aktifkan Notifikasi", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Sweep Engulf 2 Candle",
  shortTitle: "Sweep Engulf 2 Candle",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const green = String(color.green);
  const red = String(color.red);
  return {
    init() {
      const s = { markers: [], times: [[], []], alertCalls: [], steps: [], vars: { bull: false, bear: false }, lists: [], series: [] };
      s.lists = [s.markers, ...s.times, s.alertCalls];
      return s;
    },
    bar(s, i, bars) {
      if (i === 0) {
        s.vars.bull = false;
        s.vars.bear = false;
        return;
      }
      const { markers, alertCalls } = s;
      const b = bars[i];
      const p = bars[i - 1];
      const bullishEngulfing = lt(b.low, p.low) && (gt(b.close, p.open) && lt(p.close, p.open) || gt(b.close, p.close) && gt(p.close, p.open));
      const bearishEngulfing = gt(b.high, p.high) && (lt(b.close, p.close) && lt(p.close, p.open) || lt(b.close, p.open) && gt(p.close, p.open));
      if (cfg.showBullish && bullishEngulfing) {
        markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: green, size: "tiny" });
      }
      if (cfg.showBearish && bearishEngulfing) {
        markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: red, size: "tiny" });
      }
      const bull = cfg.showBullish && bullishEngulfing;
      const bear = cfg.showBearish && bearishEngulfing;
      s.vars.bull = bull;
      s.vars.bear = bear;
      if (bull)
        s.times[0].push(b.time);
      if (bear)
        s.times[1].push(b.time);
      if (cfg.enableAlert) {
        if (bullishEngulfing)
          alertCalls.push({ time: b.time, message: "Bullish Engulfing Terbentuk!", freq: "once_per_bar_close" });
        if (bearishEngulfing)
          alertCalls.push({ time: b.time, message: "Bearish Engulfing Terbentuk!", freq: "once_per_bar_close" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && s.vars.bull, n > 0 && s.vars.bear]),
        alertCalls: s.alertCalls.slice()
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
  { id: "alert0", title: "Bullish Engulfing", message: "Bullish Engulfing Terbentuk!" },
  { id: "alert1", title: "Bearish Engulfing", message: "Bearish Engulfing Terbentuk!" }
];
var hasAlertFunction = true;
var SweepEngulf2Candle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, hasAlertFunction };
export {
  SweepEngulf2Candle,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
