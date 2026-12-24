import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/stdev.ts
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "StDev", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Standard Deviation",
  shortTitle: "StDev",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const dev = new WindowStdev(length);
      const s = { dev, stdevData: [], steps: [dev], vars: {}, lists: [], series: [] };
      s.series = [s.stdevData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.stdevData[i] = { time: b.time, value: s.dev.step(b.close) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.stdevData.slice()
        }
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
var StandardDeviation = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  StandardDeviation,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
