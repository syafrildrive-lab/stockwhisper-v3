import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-snabbel.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  rsiLen1: 7,
  rsiLen2: 14,
  src: "close"
};
var inputConfig = [
  { id: "rsiLen1", type: "int", title: "Fast RSI Length", defval: 7, min: 1 },
  { id: "rsiLen2", type: "int", title: "Slow RSI Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "RSI Fast", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "RSI Slow", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "RSI Snabbel",
  shortTitle: "RSISnab",
  overlay: false
};
function study(inputs) {
  const { rsiLen1, rsiLen2, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(rsiLen1, rsiLen2);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.rsi(rsiLen1);
      const slow = taStep.rsi(rsiLen2);
      const s = { fast, slow, plot0: [], plot1: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const f = s.fast.step(v);
      const sl = s.slow.step(v);
      s.plot0[i] = { time: b.time, value: f == null || i < warmup ? NaN : f };
      s.plot1[i] = { time: b.time, value: sl == null || i < warmup ? NaN : sl };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 80, options: { color: "#EF5350", linestyle: "dashed", title: "Overbought" } },
          { value: 55, options: { color: "#787B86", linestyle: "dashed", title: "Upper Mid" } },
          { value: 50, options: { color: "#000000", linestyle: "dashed", title: "Midline" } },
          { value: 45, options: { color: "#787B86", linestyle: "dashed", title: "Lower Mid" } },
          { value: 20, options: { color: "#4CAF50", linestyle: "dashed", title: "Oversold" } }
        ]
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
var RSISnabbel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RSISnabbel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
