import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/chandelier.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 22,
  atrLength: 22,
  atrMult: 3
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 22, min: 1 },
  { id: "atrLength", type: "int", title: "ATR length", defval: 22, min: 1 },
  { id: "atrMult", type: "float", title: "ATR multiplier", defval: 3, min: 0, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "Long exit", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Short exit", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Chandelier Exit",
  shortTitle: "Chandelier",
  overlay: true
};
function study(inputs) {
  const { length, atrLength, atrMult } = { ...defaultInputs, ...inputs };
  const point = (v, time) => ({ time, value: Number.isFinite(v) ? v : NaN });
  return {
    init() {
      const atr = taStep.atr(atrLength);
      const highest = new WindowExtreme(false, length);
      const lowest = new WindowExtreme(true, length);
      const s = {
        atr,
        highest,
        lowest,
        plot0: [],
        plot1: [],
        steps: [atr, highest, lowest],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atr = s.atr.step(b.high, b.low, b.close) * atrMult;
      const h = s.highest.step(b.high);
      const l = s.lowest.step(b.low);
      s.plot0[i] = point(h - atr, b.time);
      s.plot1[i] = point(l + atr, b.time);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var ChandelierExitStandard = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ChandelierExitStandard,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
