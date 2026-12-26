import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/tema.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 9
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 9, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "TEMA", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Triple EMA",
  shortTitle: "TEMA",
  overlay: true
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema1 = taStep.ema(length);
      const ema2 = taStep.ema(length);
      const ema3 = taStep.ema(length);
      const s = { ema1, ema2, ema3, plotData: [], steps: [ema1, ema2, ema3], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const e1 = s.ema1.step(b.close);
      const e2 = s.ema2.step(e1);
      const e3 = s.ema3.step(e2);
      s.plotData[i] = { time: b.time, value: e1 * 3 - e2 * 3 + e3 };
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
var TEMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TEMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
