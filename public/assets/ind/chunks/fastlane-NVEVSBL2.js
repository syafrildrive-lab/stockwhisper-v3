import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fastlane.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  use: true,
  vol: 5e5,
  per: 5
};
var inputConfig = [
  { id: "use", type: "bool", title: "Combine the conditions?", defval: true },
  { id: "vol", type: "int", title: "Volume Above", defval: 5e5 },
  { id: "per", type: "int", title: "% check", defval: 5 }
];
var plotConfig = [];
var metadata = {
  title: "Fastlane",
  shortTitle: "Fastlane",
  overlay: true
};
var DRAWING_BLUE = "#2962FF";
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const yellow = String(color.new(color.yellow, 0));
  return {
    init() {
      const roc1 = taStep.roc(1);
      const s = { roc1, markers: [], fastlane: [], times: [[]], steps: [roc1], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, ...s.times];
      s.series = [s.fastlane];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const roc = ge(Math.abs(s.roc1.step(b.close)), cfg.per);
      const check = ge(b.volume ?? NaN, cfg.vol);
      const f = cfg.use && roc && check;
      s.fastlane[i] = f;
      if (f)
        s.times[0].push(b.time);
      if (!cfg.use) {
        if (roc)
          s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: DRAWING_BLUE, id: "shape0" });
        if (check)
          s.markers.push({ time: b.time, position: "aboveBar", shape: "xcross", color: DRAWING_BLUE, id: "shape1" });
      } else if (roc && check) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: yellow, id: "shape2" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, [n > 0 && s.fastlane[n - 1]])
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
  { id: "alert0", title: "Fastlane", message: "Fastlane" }
];
var Fastlane = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  Fastlane,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
