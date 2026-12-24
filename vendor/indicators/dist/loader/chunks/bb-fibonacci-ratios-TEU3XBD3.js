import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bb-fibonacci-ratios.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  fibRatio1: 1.618,
  fibRatio2: 2.618,
  fibRatio3: 4.236
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "fibRatio1", type: "float", title: "Fib Ratio 1", defval: 1.618, min: 0.01, step: 1e-3 },
  { id: "fibRatio2", type: "float", title: "Fib Ratio 2", defval: 2.618, min: 0.01, step: 1e-3 },
  { id: "fibRatio3", type: "float", title: "Fib Ratio 3", defval: 4.236, min: 0.01, step: 1e-3 }
];
var plotConfig = [
  // Pine uses style=cross for SMA; cross not supported, kept as line
  { id: "plot0", title: "Basis", color: "#FF6D00", lineWidth: 2 },
  { id: "plot1", title: "Upper 1", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Lower 1", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "Upper 2", color: "#2962FF", lineWidth: 1 },
  { id: "plot4", title: "Lower 2", color: "#2962FF", lineWidth: 1 },
  { id: "plot5", title: "Upper 3", color: "#2962FF", lineWidth: 1 },
  { id: "plot6", title: "Lower 3", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "BB Fibonacci Ratios",
  shortTitle: "BB Fib",
  overlay: true
};
function study(inputs) {
  const { length, fibRatio1, fibRatio2, fibRatio3 } = { ...defaultInputs, ...inputs };
  const warmup = length;
  return {
    init() {
      const sma = new WindowSma(length);
      const atr = taStep.atr(length);
      const out = [[], [], [], [], [], [], []];
      return { sma, atr, out, steps: [sma, atr], vars: {}, lists: [], series: out };
    },
    bar(s, i, bars) {
      const b = bars[i];
      const sm = s.sma.step(b.close);
      const a = s.atr.step(b.high, b.low, b.close);
      const na = i < warmup || sm == null || a == null;
      const o = s.out;
      o[0][i] = { time: b.time, value: na ? NaN : sm };
      o[1][i] = { time: b.time, value: na ? NaN : sm + a * fibRatio1 };
      o[2][i] = { time: b.time, value: na ? NaN : sm - a * fibRatio1 };
      o[3][i] = { time: b.time, value: na ? NaN : sm + a * fibRatio2 };
      o[4][i] = { time: b.time, value: na ? NaN : sm - a * fibRatio2 };
      o[5][i] = { time: b.time, value: na ? NaN : sm + a * fibRatio3 };
      o[6][i] = { time: b.time, value: na ? NaN : sm - a * fibRatio3 };
    },
    result(s) {
      const o = s.out;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": o[0].slice(),
          "plot1": o[1].slice(),
          "plot2": o[2].slice(),
          "plot3": o[3].slice(),
          "plot4": o[4].slice(),
          "plot5": o[5].slice(),
          "plot6": o[6].slice()
        },
        fills: [
          { plot1: "plot5", plot2: "plot6", options: { color: "rgba(41,98,255,0.05)" } }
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
var BBFibonacciRatios = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BBFibonacciRatios,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
