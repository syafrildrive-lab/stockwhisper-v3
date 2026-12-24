import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/envelope.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  percent: 10,
  src: "close",
  exponential: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "percent", type: "float", title: "Percent", defval: 10 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "exponential", type: "bool", title: "Exponential", defval: false, display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Basis", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "Upper", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Lower", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Envelope",
  shortTitle: "Env",
  overlay: true
};
function study(inputs) {
  const { length, percent, src, exponential } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const k = percent / 100;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const basis = exponential ? taStep.ema(length) : new WindowSma(length);
      const s = { basis, basisData: [], upperData: [], lowerData: [], steps: [basis], vars: {}, lists: [], series: [] };
      s.series = [s.basisData, s.upperData, s.lowerData];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const basis = s.basis.step(value(bars[i]));
      s.basisData[i] = { time, value: basis };
      s.upperData[i] = { time, value: basis * (1 + k) };
      s.lowerData[i] = { time, value: basis * (1 - k) };
    },
    result(s) {
      const fills = [
        { plot1: "plot1", plot2: "plot2", options: { color: "#2196F3", transp: 95, title: "Background" } }
      ];
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.basisData.slice(),
          "plot1": s.upperData.slice(),
          "plot2": s.lowerData.slice()
        },
        fills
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
var Envelope = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  Envelope,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
