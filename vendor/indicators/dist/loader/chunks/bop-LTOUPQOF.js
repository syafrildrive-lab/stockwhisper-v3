import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/bop.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "BOP", color: "#FF0000", lineWidth: 1 }
];
var metadata = {
  title: "Balance of Power",
  shortTitle: "BOP",
  overlay: false
};
function study() {
  return {
    init() {
      const s = { plotData: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const bop = (bar.close - bar.open) / (bar.high - bar.low);
      s.plotData[i] = { time: bar.time, value: bop ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice()
        }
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
var BOP = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BOP,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
