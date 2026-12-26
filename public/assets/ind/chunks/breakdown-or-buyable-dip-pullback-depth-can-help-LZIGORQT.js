import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/breakdown-or-buyable-dip-pullback-depth-can-help.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookback: 125
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Max Lookback Bars", defval: 125, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Bars Since Lower Low", color: color.red, lineWidth: 2, style: "histogram" }
];
var metadata = {
  title: "Pullback Depth",
  shortTitle: "Pullback Depth",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { lookback } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { plot0: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const actualLookback = Math.max(1, Math.min(lookback, i));
      let barsBack = NaN;
      if (i > 0) {
        barsBack = actualLookback;
        const low = b.low;
        for (let k = 1; k <= actualLookback; k++) {
          if (i - k >= 0 && lt(bars[i - k].low, low)) {
            barsBack = k;
            break;
          }
        }
      }
      s.plot0[i] = { time: b.time, value: -barsBack, color: color.red };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [{ value: 0, options: { title: "Zero", color: String(color.new(color.gray, 70)), linestyle: "dashed" } }]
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
var PullbackDepth = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PullbackDepth,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
