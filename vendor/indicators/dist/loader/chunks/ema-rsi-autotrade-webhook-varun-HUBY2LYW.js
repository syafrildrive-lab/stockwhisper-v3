import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-rsi-autotrade-webhook-varun.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaFast: 9,
  emaSlow: 21,
  rsiLength: 14,
  rsiLong: 52,
  rsiShort: 48
};
var inputConfig = [
  { id: "emaFast", type: "int", title: "Fast EMA", defval: 9, min: 1 },
  { id: "emaSlow", type: "int", title: "Slow EMA", defval: 21, min: 1 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rsiLong", type: "int", title: "RSI Long Threshold", defval: 52, min: 1, max: 100 },
  { id: "rsiShort", type: "int", title: "RSI Short Threshold", defval: 48, min: 1, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "EMA 9", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "EMA 21", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "EMA + RSI Autotrade Webhook",
  shortTitle: "EMA + RSI Autotrade Webhook",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fast = taStep.ema(cfg.emaFast);
      const slow = taStep.ema(cfg.emaSlow);
      const rsi = taStep.rsi(cfg.rsiLength);
      const s = {
        fast,
        slow,
        rsi,
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fast, slow, rsi],
        vars: { prevA: NaN, prevB: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const c = bar.close;
      const a = s.fast.step(c);
      const b = s.slow.step(c);
      const rsi = s.rsi.step(c);
      const valid = !isNaN(a) && !isNaN(b);
      const bullCross = valid && !isNaN(v.prevA) && a > b && v.prevA <= v.prevB;
      const bearCross = valid && !isNaN(v.prevA) && a < b && v.prevA >= v.prevB;
      if (valid) {
        v.prevA = a;
        v.prevB = b;
      }
      const longEntry = bullCross && gt(rsi, cfg.rsiLong);
      const shortEntry = bearCross && gt(cfg.rsiShort, rsi);
      s.flags[0][i] = longEntry;
      s.flags[1][i] = shortEntry;
      if (longEntry) {
        s.times[0].push(bar.time);
        s.markers.push({ time: bar.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "small" });
      }
      if (shortEntry) {
        s.times[1].push(bar.time);
        s.markers.push({ time: bar.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
      }
      s.plot0[i] = { time: bar.time, value: a };
      s.plot1[i] = { time: bar.time, value: b };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        // alertcondition(longEntry, "LONG Entry") / alertcondition(shortEntry, "SHORT Entry")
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
  { id: "alert0", title: "LONG Entry", message: "Entry LONG {{ticker}} @ {{close}}" },
  { id: "alert1", title: "SHORT Entry", message: "Entry SHORT {{ticker}} @ {{close}}" }
];
var EmaRsiAutotradeWebhookVarun = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  EmaRsiAutotradeWebhookVarun,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
