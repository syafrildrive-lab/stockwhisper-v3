import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macd-4c.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalLength: 9,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast MA", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow MA", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MACD 4C", color: "#26A69A", lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "MACD 4C",
  shortTitle: "MACD4C",
  overlay: false
};
function study(inputs) {
  const { fastLength, slowLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      const s = { fast, slow, macdArr: [], data: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.series = [s.macdArr, s.data];
      return s;
    },
    bar(s, i, bars) {
      const x = value(bars[i]);
      const v = s.fast.step(x) - s.slow.step(x);
      s.macdArr[i] = v;
      const prev = i > 0 ? s.macdArr[i - 1] ?? NaN : NaN;
      let color;
      if (v > 0) {
        color = v > prev ? "#00FF00" : "#008000";
      } else {
        color = v < prev ? "#800000" : "#FF0000";
      }
      s.data[i] = { time: bars[i].time, value: v, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.data.slice() },
        hlines: [{ value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } }]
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
var MACD4C = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MACD4C,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
