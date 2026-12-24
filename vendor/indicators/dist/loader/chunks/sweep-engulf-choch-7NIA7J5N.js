import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sweep-engulf-choch.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Entry", message: "Bullish Entry Signal Detected!" },
  { id: "alert1", title: "Bearish Entry", message: "Bearish Entry Signal Detected!" }
];
var hasAlertFunction = true;
var defaultInputs = {
  showBullish: true,
  showBearish: true,
  enableAlert: true
};
var inputConfig = [
  { id: "showBullish", type: "bool", title: "Show Bullish Entry", defval: true },
  { id: "showBearish", type: "bool", title: "Show Bearish Entry", defval: true },
  { id: "enableAlert", type: "bool", title: "Enable Alerts", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Sweep Engulf CHoCH",
  shortTitle: "Sweep Engulf CHoCH",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], alertCalls: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.alertCalls, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      if (i < 2) {
        s.flags[0][i] = false;
        s.flags[1][i] = false;
        return;
      }
      const b = bars[i];
      const b1 = bars[i - 1];
      const b2 = bars[i - 2];
      const bullishEntry = lt(b2.close, b2.open) && lt(b1.low, b2.low) && gt(b1.close, b2.close) && gt(b.close, b2.open);
      const bearishEntry = gt(b2.close, b2.open) && gt(b1.high, b2.high) && gt(b1.close, b2.open) && lt(b.close, b2.open);
      const bull = cfg.showBullish && bullishEntry;
      const bear = cfg.showBearish && bearishEntry;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(b.time);
      if (bear)
        s.times[1].push(b.time);
      if (cfg.enableAlert) {
        const t = b.time;
        if (bullishEntry)
          s.alertCalls.push({ time: t, message: "Bullish Entry Signal Detected!", freq: "once_per_bar_close" });
        if (bearishEntry)
          s.alertCalls.push({ time: t, message: "Bearish Entry Signal Detected!", freq: "once_per_bar_close" });
      }
      if (cfg.showBullish && bullishEntry) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
      }
      if (cfg.showBearish && bearishEntry) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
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
var SweepEngulfChoch = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, hasAlertFunction };
export {
  SweepEngulfChoch,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
