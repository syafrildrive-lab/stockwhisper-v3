import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/spx500-quick-drop-rise-alerts.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  dropThreshold: 0.05,
  lookbackBars: 1
};
var inputConfig = [
  { id: "dropThreshold", type: "float", title: "Drop Threshold (%)", defval: 0.05, min: 1e-3, step: 1e-3 },
  { id: "lookbackBars", type: "int", title: "Lookback Bars", defval: 1, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "SPX500 Quick Drop & Rise Alerts",
  shortTitle: "SPX500 Quick Drop & Rise Alerts",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { markers: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const pastPrice = i - cfg.lookbackBars >= 0 ? bars[i - cfg.lookbackBars].close : NaN;
      const changePct = 100 * (b.close - pastPrice) / pastPrice;
      const dropCondition = le(changePct, -cfg.dropThreshold);
      const riseCondition = ge(changePct, cfg.dropThreshold);
      if (dropCondition) {
        s.markers.push({ time: b.time, position: "top", shape: "circle", color: color.red, size: "tiny" });
      }
      if (riseCondition) {
        s.markers.push({ time: b.time, position: "bottom", shape: "circle", color: color.green, size: "tiny" });
      }
      [dropCondition, riseCondition].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(dropCondition, "Quick Price Drop") / alertcondition(riseCondition, "Quick Price Rise")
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
  { id: "alert0", title: "Quick Price Drop", message: "SPX500 dropped more than {{dropThreshold}}% in {{lookbackBars}} bars!" },
  { id: "alert1", title: "Quick Price Rise", message: "SPX500 rose more than {{dropThreshold}}% in {{lookbackBars}} bars!" }
];
var Spx500QuickDropRiseAlerts = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  Spx500QuickDropRiseAlerts,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
