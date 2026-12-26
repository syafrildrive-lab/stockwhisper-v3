import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dead-simple-reversal.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  nearTerm: 3,
  longTerm: 50,
  upColor: "#00BCD4",
  downColor: "#00BCD4",
  opacity: 100
};
var inputConfig = [
  { id: "nearTerm", type: "int", title: "Near Term Period", defval: 3, min: 1 },
  { id: "longTerm", type: "int", title: "Long Term Period", defval: 50, min: 1 },
  { id: "upColor", type: "color", title: "Up Color", defval: "#00BCD4" },
  { id: "downColor", type: "color", title: "Down Color", defval: "#00BCD4" },
  { id: "opacity", type: "int", title: "Opacity", defval: 100, min: 0, max: 100 }
];
var plotConfig = [];
var metadata = {
  title: "Dead Simple Reversal",
  shortTitle: "Dead Simple Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(cfg.upColor, 100 - cfg.opacity));
  const sellColor = String(color.new(cfg.downColor, 100 - cfg.opacity));
  return {
    init() {
      const s = {
        nearHighStep: new WindowExtreme(false, cfg.nearTerm),
        nearLowStep: new WindowExtreme(true, cfg.nearTerm),
        longHighStep: new WindowExtreme(false, cfg.longTerm),
        longLowStep: new WindowExtreme(true, cfg.longTerm),
        longHigh: [],
        longLow: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.nearHighStep, s.nearLowStep, s.longHighStep, s.longLowStep];
      s.lists = [s.markers, ...s.times];
      s.series = [s.longHigh, s.longLow, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const nearHigh = s.nearHighStep.step(b.high);
      const nearLow = s.nearLowStep.step(b.low);
      s.longHigh[i] = s.longHighStep.step(b.high);
      s.longLow[i] = s.longLowStep.step(b.low);
      const { longHigh, longLow } = s;
      const at = (a, k) => k >= 0 ? a[k] : NaN;
      const p = i > 0 ? bars[i - 1] : void 0;
      const close1 = p ? p.close : NaN;
      const open1 = p ? p.open : NaN;
      const c1 = lt(close1, open1) && gt(b.close, b.open);
      const c2 = gt(b.close, open1);
      const c3 = gt(at(longLow, i - 1), nearLow) || gt(at(longLow, i - 2), nearLow) || gt(at(longLow, i - 3), nearLow) || gt(at(longLow, i - 4), nearLow);
      const buy = c1 && c2 && c3;
      const c4 = gt(close1, open1) && lt(b.close, b.open);
      const c5 = lt(b.close, open1);
      const c6 = lt(at(longHigh, i - 1), nearHigh) || lt(at(longHigh, i - 2), nearHigh) || lt(at(longHigh, i - 3), nearHigh) || lt(at(longHigh, i - 4), nearHigh);
      const sell = c4 && c5 && c6;
      [buy, sell].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
      if (buy) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: buyColor, size: "small" });
      }
      if (sell) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: sellColor, size: "small" });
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
  { id: "alert0", title: "Buy Signal", message: "Dead Simple Reversal \u2014 Buy" },
  { id: "alert1", title: "Sell Signal", message: "Dead Simple Reversal \u2014 Sell" }
];
var DeadSimpleReversal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  DeadSimpleReversal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
