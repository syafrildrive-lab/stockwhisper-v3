import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/combined-up-down-with-volume.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  use: true,
  vol: 1e6,
  per: 5
};
var inputConfig = [
  { id: "use", type: "bool", title: "--Combine the conditions?", defval: true },
  { id: "vol", type: "int", title: "Volume above", defval: 1e6 },
  { id: "per", type: "float", title: "% check", defval: 5 }
];
var plotConfig = [];
var metadata = {
  title: "Combined Up down with volume",
  shortTitle: "Combined Up down with volume",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const blue = String(color.blue);
  const purple = String(color.purple);
  return {
    init() {
      const roc = taStep.roc(1);
      const s = { roc, markers: [], steps: [roc], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const r = s.roc.step(b.close);
      const roc = ge(Math.abs(r ?? NaN), cfg.per);
      const check = ge(b.volume ?? NaN, cfg.vol);
      const markers = s.markers;
      if (!cfg.use && roc)
        markers.push({ time: b.time, position: "belowBar", shape: "circle", color: blue, id: "shape0" });
      if (!cfg.use && check)
        markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: blue, id: "shape1" });
      if (cfg.use && roc && check)
        markers.push({ time: b.time, position: "belowBar", shape: "circle", color: purple, id: "shape2" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var CombinedUpDownWithVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CombinedUpDownWithVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
