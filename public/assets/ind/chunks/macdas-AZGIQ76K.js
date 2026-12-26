import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/macdas.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastperiod: 12,
  slowperiod: 26,
  signalperiod: 9,
  src: "close"
};
var inputConfig = [
  { id: "fastperiod", type: "int", title: "Fast Period", defval: 12, min: 1, max: 500 },
  { id: "slowperiod", type: "int", title: "Slow Period", defval: 26, min: 1, max: 500 },
  { id: "signalperiod", type: "int", title: "Signal Period", defval: 9, min: 1, max: 500 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "MACD-AS", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Signal-AS", color: "#EF5350", lineWidth: 2 }
];
var metadata = {
  title: "MACDAS",
  shortTitle: "MACDAS",
  overlay: false
};
function study(inputs) {
  const { fastperiod, slowperiod, signalperiod, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = slowperiod + signalperiod;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(fastperiod);
      const slow = taStep.ema(slowperiod);
      const sig = taStep.ema(signalperiod);
      const sigAS = taStep.ema(signalperiod);
      const s = {
        fast,
        slow,
        sig,
        sigAS,
        plot0: [],
        plot1: [],
        steps: [fast, slow, sig, sigAS],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const v = value(bars[i]);
      const macd = s.fast.step(v) - s.slow.step(v);
      const signal = s.sig.step(macd);
      const macdAS = macd - signal;
      const signalAS = s.sigAS.step(macdAS);
      const time = bars[i].time;
      s.plot0[i] = { time, value: i < warmup || macdAS == null ? NaN : macdAS };
      s.plot1[i] = { time, value: i < warmup || signalAS == null ? NaN : signalAS };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [{ value: 0, options: { color: "#000000", linestyle: "solid", title: "Zero" } }]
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
var MACDAS = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MACDAS,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
