import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/3-bar-reversal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "3 Bar Reversal",
  shortTitle: "3 BAR",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study() {
  return {
    init() {
      const a = taStep.barssince();
      const b = taStep.barssince();
      const s = { a, b, markers: [], barColors: [], reversal: [], times: [[]], steps: [a, b], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.reversal];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const prev = i > 0 ? bars[i - 1].close : NaN;
      const up = ge(bar.close, prev);
      const down = le(bar.close, prev);
      const a = s.a.step(up ? 1 : 0);
      const b = s.b.step(down ? 1 : 0);
      const t = bar.time;
      const reversal = b === 3 || a === 3;
      s.reversal[i] = reversal;
      if (reversal)
        s.times[0].push(t);
      if ((b === 3 || a === 3) && i >= 2)
        s.barColors.push({ time: bars[i - 2].time, color: color.purple });
      if (b === 4)
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.lime, size: "tiny" });
      if (a === 4)
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && s.reversal[n - 1]])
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
  { id: "alert0", title: "Market Reversal", message: "REVERSAL" }
];
var ThreeBarReversal = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ThreeBarReversal,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
