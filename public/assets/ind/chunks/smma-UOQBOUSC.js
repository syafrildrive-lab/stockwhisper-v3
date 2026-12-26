import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/smma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 7,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 7, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "SMMA", color: "#673AB7", lineWidth: 1 }
];
var metadata = {
  title: "Smoothed Moving Average",
  shortTitle: "SMMA",
  overlay: true
};
function study(inputs) {
  const { length, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const rma = taStep.rma(length);
      const s = { rma, smmaData: [], steps: [rma], vars: {}, lists: [], series: [] };
      s.series = [s.smmaData];
      return s;
    },
    bar(s, i, bars) {
      s.smmaData[i] = { time: bars[i].time, value: s.rma.step(value(bars[i])) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.smmaData.slice()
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
var SMMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SMMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
