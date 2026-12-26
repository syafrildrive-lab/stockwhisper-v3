import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/three-moving-averages.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  len1: 9,
  len2: 21,
  len3: 55,
  maType: "ema",
  src: "close"
};
var inputConfig = [
  { id: "len1", type: "int", title: "Length 1", defval: 9, min: 1 },
  { id: "len2", type: "int", title: "Length 2", defval: 21, min: 1 },
  { id: "len3", type: "int", title: "Length 3", defval: 55, min: 1 },
  { id: "maType", type: "string", title: "MA Type", defval: "ema", options: ["ema", "sma", "wma"] },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MA 1", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "MA 2", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "MA 3", color: "#00E676", lineWidth: 1 }
];
var metadata = {
  title: "Three Moving Averages",
  shortTitle: "3MA",
  overlay: true
};
function maStep(length, maType) {
  switch (maType) {
    case "sma":
      return new WindowSma(length);
    case "wma": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    default:
      return taStep.ema(length);
  }
}
function study(inputs) {
  const { len1, len2, len3, maType, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const lengths = [len1, len2, len3];
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const mas = lengths.map((len) => maStep(len, maType));
      const plots = [[], [], []];
      return { mas, plots, steps: mas, vars: {}, lists: [], series: plots };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      for (let idx = 0; idx < 3; idx++) {
        const ma = s.mas[idx].step(v);
        s.plots[idx][i] = { time: b.time, value: i < lengths[idx] ? NaN : ma ?? NaN };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() }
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
var ThreeMovingAverages = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ThreeMovingAverages,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
