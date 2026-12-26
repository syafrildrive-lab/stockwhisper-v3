import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/momentum.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 10, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Mom", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Momentum",
  shortTitle: "Mom",
  overlay: false
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const m = taStep.mom(length);
      const s = { m, plotData: [], steps: [m], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.plotData[i] = { time: b.time, value: s.m.step(value(b)) ?? NaN };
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
var Momentum = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  Momentum,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
