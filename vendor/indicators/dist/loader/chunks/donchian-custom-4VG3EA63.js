import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/donchian-custom.ts
var defaultInputs = {
  upperLen: 4,
  lowerLen: 60
};
var inputConfig = [
  { id: "upperLen", type: "int", title: "Upper Channel", defval: 4, min: 1 },
  { id: "lowerLen", type: "int", title: "Lower Channel", defval: 60, min: 1 }
];
var RED = "#FF0000";
var LIME = "#00FF00";
var YELLOW = "#FFFF00";
var FILL = "rgba(255, 255, 255, 0.25)";
var plotConfig = [
  { id: "plot0", title: "Plot", color: RED, lineWidth: 4 },
  { id: "plot1", title: "Plot", color: LIME, lineWidth: 4 },
  { id: "plot2", title: "Mid-Line Average", color: YELLOW, lineWidth: 1 }
];
var metadata = {
  title: "CM_Donchian Channels Modified",
  shortTitle: "CM_DC Modified",
  overlay: true
};
function study(inputs) {
  const { upperLen, lowerLen } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const upper = new WindowExtreme(false, upperLen);
      const lower = new WindowExtreme(true, lowerLen);
      const plots = [[], [], []];
      return { upper, lower, plots, steps: [upper, lower], vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const u = s.upper.step(b.high);
      const l = s.lower.step(b.low);
      const basis = (u + l) / 2;
      s.plots[0][i] = { time: b.time, value: l };
      s.plots[1][i] = { time: b.time, value: u };
      s.plots[2][i] = { time: b.time, value: basis };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        fills: [{ plot1: "plot1", plot2: "plot0", options: { title: "Fill", color: FILL } }]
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
var DonchianCustom = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DonchianCustom,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
