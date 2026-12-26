import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/coppock-curve.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  wmaLength: 10,
  longRocLength: 14,
  shortRocLength: 11
};
var inputConfig = [
  { id: "wmaLength", type: "int", title: "WMA Length", defval: 10 },
  { id: "longRocLength", type: "int", title: "Long RoC Length", defval: 14 },
  { id: "shortRocLength", type: "int", title: "Short RoC Length", defval: 11 }
];
var plotConfig = [
  { id: "plot0", title: "Coppock Curve", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Coppock Curve",
  shortTitle: "Coppock",
  overlay: false
};
function study(inputs) {
  const { wmaLength, longRocLength, shortRocLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const longRoc = taStep.roc(longRocLength);
      const shortRoc = taStep.roc(shortRocLength);
      const wma = taStep.wma();
      const s = { longRoc, shortRoc, wma, plotData: [], steps: [longRoc, shortRoc, wma], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const l = s.longRoc.step(b.close);
      const sh = s.shortRoc.step(b.close);
      const rocSum = l == null || sh == null ? NaN : l + sh;
      const value = s.wma.step(rocSum, wmaLength);
      s.plotData[i] = { time: b.time, value: value ?? NaN };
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
var CoppockCurve = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CoppockCurve,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
