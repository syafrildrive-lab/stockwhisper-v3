import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/quasimodo-pattern.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Quasimodo Pattern", message: "A Quasimodo Pattern has appeared!" }
];
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Quasimodo Pattern",
  shortTitle: "Quasimodo Pattern",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  const bullColor = String(color.rgb(240, 243, 33));
  const bearColor = String(color.rgb(255, 0, 191));
  return {
    init() {
      const s = { barColors: [], flags: [], times: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors, s.times];
      s.series = [s.flags];
      return s;
    },
    bar(s, i, bars) {
      s.flags[i] = false;
      if (i < 2)
        return;
      const b = bars[i];
      const b1 = bars[i - 1];
      const b2 = bars[i - 2];
      const bullishQuasimodo = gt(b.low, b2.high) && gt(b1.close, b1.open) && lt(b2.close, b2.open) && gt(b2.low, b1.low);
      const bearishQuasimodo = lt(b.high, b2.low) && lt(b1.close, b1.open) && gt(b2.close, b2.open) && gt(b1.high, b2.high);
      const f = bullishQuasimodo || bearishQuasimodo;
      s.flags[i] = f;
      if (f)
        s.times.push(b.time);
      if (bearishQuasimodo)
        s.barColors.push({ time: b2.time, color: bearColor });
      else if (bullishQuasimodo)
        s.barColors.push({ time: b2.time, color: bullColor });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice(),
        // alertcondition(bullishQuasimodo or bearishQuasimodo, "Quasimodo Pattern"): on the bar of the condition
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.flags[n - 1]])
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
var QuasimodoPattern = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  QuasimodoPattern,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
