import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/mass-index.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Mass Index", color: "#E91E63", lineWidth: 1 }
];
var metadata = {
  title: "Mass Index",
  shortTitle: "MI",
  overlay: false
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema1 = taStep.ema(9);
      const ema2 = taStep.ema(9);
      const s = { ema1, ema2, ratioArr: [], plotData: [], steps: [ema1, ema2], vars: {}, lists: [], series: [] };
      s.series = [s.ratioArr, s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const e1 = s.ema1.step(b.high - b.low);
      const e2 = s.ema2.step(e1);
      const ratioArr = s.ratioArr;
      ratioArr[i] = e1 / e2;
      let value;
      if (i < length - 1) {
        value = void 0;
      } else {
        let sum = 0;
        let validCount = 0;
        for (let j = 0; j < length; j++) {
          const val = ratioArr[i - j];
          if (val !== void 0 && !isNaN(val)) {
            sum += val;
            validCount++;
          }
        }
        value = validCount === length ? sum : void 0;
      }
      s.plotData[i] = { time: b.time, value: value ?? NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plotData.slice() }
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
var MassIndex = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MassIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
