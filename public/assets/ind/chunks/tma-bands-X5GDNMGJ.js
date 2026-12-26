import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tma-bands.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  atrMultiplier: 2,
  atrLength: 14
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20, min: 1 },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "TMA", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Upper", color: "#26A69A", lineWidth: 1 },
  { id: "plot2", title: "Lower", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "TMA Bands",
  shortTitle: "TMA",
  overlay: true
};
function study(inputs) {
  const { length, atrMultiplier, atrLength } = { ...defaultInputs, ...inputs };
  const halfLen = Math.ceil(length / 2);
  const secondLen = Math.floor(length / 2) + 1;
  const warmup = length + atrLength;
  return {
    init() {
      const sma1 = new WindowSma(halfLen);
      const sma2 = new WindowSma(secondLen);
      const atr = taStep.atr(atrLength);
      const s = {
        sma1,
        sma2,
        atr,
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        steps: [sma1, sma2, atr],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const t = s.sma2.step(s.sma1.step(b.close));
      const a = s.atr.step(b.high, b.low, b.close);
      s.plot0[i] = i < warmup || t == null || isNaN(t) ? { time, value: NaN } : { time, value: t };
      const off = i < warmup || t == null || isNaN(t) || a == null || isNaN(a);
      s.plot1[i] = off ? { time, value: NaN } : { time, value: t + atrMultiplier * a };
      s.plot2[i] = off ? { time, value: NaN } : { time, value: t - atrMultiplier * a };
      s.fillColors[i] = i < warmup ? "transparent" : "#2962FF20";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [{ plot1: "plot1", plot2: "plot2", colors: s.fillColors.slice() }]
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
var TMABands = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TMABands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
