import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/inside-outside-bars.ts
var defaultInputs = {
  ibOn: true,
  ibColor: "rgba(255, 152, 0, 0.8)",
  obOn: true,
  obColor: "rgba(224, 64, 251, 0.8)"
};
var inputConfig = [
  { id: "ibOn", type: "bool", title: "Enable Inside Bars", defval: true, group: "\u2501\u2501\u2501\u2501\u2501\u2501  Inside Bars  \u2501\u2501\u2501\u2501\u2501\u2501" },
  { id: "ibColor", type: "color", title: "Inside Bar Color", defval: "rgba(255, 152, 0, 0.8)", group: "\u2501\u2501\u2501\u2501\u2501\u2501  Inside Bars  \u2501\u2501\u2501\u2501\u2501\u2501" },
  { id: "obOn", type: "bool", title: "Enable Outside Bars", defval: true, group: "\u2501\u2501\u2501\u2501\u2501\u2501  Outside Bars  \u2501\u2501\u2501\u2501\u2501\u2501" },
  { id: "obColor", type: "color", title: "Outside Bar Color", defval: "rgba(224, 64, 251, 0.8)", group: "\u2501\u2501\u2501\u2501\u2501\u2501  Outside Bars  \u2501\u2501\u2501\u2501\u2501\u2501" }
];
var plotConfig = [];
var metadata = {
  title: "Inside / Outside Bars",
  shortTitle: "Inside / Outside Bars",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { barColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      const isInside = lt(b.high, high1) && gt(b.low, low1);
      const isOutside = gt(b.high, high1) && lt(b.low, low1);
      if (cfg.ibOn && isInside)
        s.barColors.push({ time: b.time, color: cfg.ibColor });
      if (cfg.obOn && isOutside)
        s.barColors.push({ time: b.time, color: cfg.obColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var InsideOutsideBars = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  InsideOutsideBars,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
