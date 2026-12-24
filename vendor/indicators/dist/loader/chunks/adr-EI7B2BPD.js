import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/adr.ts
var defaultInputs = {
  lengthInput: 14
};
var inputConfig = [
  { id: "lengthInput", type: "int", title: "Length", defval: 14 }
];
var plotConfig = [
  { id: "plot0", title: "ADR", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Average Day Range",
  shortTitle: "ADR",
  overlay: false
};
function study(inputs) {
  const { lengthInput } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const adr = new WindowSma(lengthInput);
      const s = { adr, plotData: [], steps: [adr], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.plotData[i] = { time: b.time, value: s.adr.step(b.high - b.low) };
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
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var ADR = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ADR,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
