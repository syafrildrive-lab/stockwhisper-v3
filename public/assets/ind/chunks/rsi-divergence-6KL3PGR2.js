import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-divergence.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lenFast: 5,
  lenSlow: 14,
  src: "close"
};
var inputConfig = [
  { id: "lenFast", type: "int", title: "Length Fast RSI", defval: 5, min: 1 },
  { id: "lenSlow", type: "int", title: "Length Slow RSI", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Divergence", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "RSI Divergence",
  shortTitle: "RSIDiv",
  overlay: false
};
function study(inputs) {
  const { lenFast, lenSlow, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(lenFast, lenSlow);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.rsi(lenFast);
      const slow = taStep.rsi(lenSlow);
      const s = { fast, slow, plot0: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const f = s.fast.step(v);
      const sl = s.slow.step(v);
      if (i < warmup || f == null || sl == null) {
        s.plot0[i] = { time: b.time, value: NaN };
        return;
      }
      const div = f - sl;
      s.plot0[i] = { time: b.time, value: div, color: div > 0 ? "#00FF00" : "#FF0000" };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() },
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
var RSIDivergence = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RSIDivergence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
