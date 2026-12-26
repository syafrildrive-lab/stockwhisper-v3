import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/minimalist-doji-highlighter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  accuracy: 0.15,
  showcross: false
};
var inputConfig = [
  { id: "accuracy", type: "float", title: "Doji Maximum Body Size", defval: 0.15, min: 1e-3 },
  { id: "showcross", type: "bool", title: "Show Cross Above Bar?", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "Minimalist Doji Highlighter",
  shortTitle: "Minimalist Doji Highlighter",
  overlay: true
};
var EPS = 1e-10;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const white = String(color.white);
  const crossColor = String(color.new(color.white, 0));
  return {
    init() {
      const s = { barColors: [], markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors, s.markers];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const doji = le(Math.abs(b.open - b.close), (b.high - b.low) * cfg.accuracy);
      if (doji)
        s.barColors.push({ time: b.time, color: white });
      if (cfg.showcross && doji) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "cross", color: crossColor, size: "tiny" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var MinimalistDojiHighlighter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MinimalistDojiHighlighter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
