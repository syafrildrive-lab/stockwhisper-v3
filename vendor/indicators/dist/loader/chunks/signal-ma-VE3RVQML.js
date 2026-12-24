import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/signal-ma.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  signalLength: 9,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "signalLength", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Signal Moving Average",
  shortTitle: "SigMA",
  overlay: true
};
function study(inputs) {
  const { length, signalLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = length + signalLength;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const sma = new WindowSma(length);
      const ema = taStep.ema(signalLength);
      const s = { sma, ema, plot0: [], plot1: [], fillColors: [], steps: [sma, ema], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = s.sma.step(value(bars[i]));
      const sig = s.ema.step(v ?? 0);
      if (i < warmup) {
        s.plot0[i] = { time, value: NaN };
        s.plot1[i] = { time, value: NaN };
        s.fillColors[i] = "rgba(0,0,0,0)";
        return;
      }
      const smaVal = v ?? 0;
      const sigVal = sig ?? 0;
      s.plot0[i] = { time, value: smaVal, color: smaVal > sigVal ? "#26A69A" : "#EF5350" };
      s.plot1[i] = { time, value: sig ?? NaN };
      s.fillColors[i] = smaVal > sigVal ? "rgba(12,181,26,0.15)" : "rgba(255,17,0,0.15)";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }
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
var SignalMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SignalMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
