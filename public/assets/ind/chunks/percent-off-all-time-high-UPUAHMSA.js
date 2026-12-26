import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/percent-off-all-time-high.ts
var defaultInputs = {};
var inputConfig = [];
var PLOT_COLOR = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "% Off High", color: PLOT_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "% off high",
  shortTitle: "% off high",
  overlay: false,
  format: "percent"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study() {
  return {
    init() {
      const s = { plot0: [], steps: [], vars: { ath: NaN }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      if (i === 0)
        v.ath = b.high;
      if (gt(b.high, isNaN(v.ath) ? -1e10 : v.ath))
        v.ath = b.high;
      const val = (b.close / v.ath - 1) * 100;
      s.plot0[i] = { time: b.time, value: Number.isFinite(val) ? val : NaN, color: PLOT_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice() }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun().update(bars));
}
var PercentOffAllTimeHigh = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PercentOffAllTimeHigh,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
