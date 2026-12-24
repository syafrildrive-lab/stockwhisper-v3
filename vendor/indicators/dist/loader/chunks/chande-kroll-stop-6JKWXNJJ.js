import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/chande-kroll-stop.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  atrLength: 10,
  atrCoeff: 1,
  stopLength: 9
};
var inputConfig = [
  { id: "atrLength", type: "int", title: "ATR Length (p)", defval: 10, min: 1 },
  { id: "atrCoeff", type: "int", title: "ATR Coefficient (x)", defval: 1, min: 1 },
  { id: "stopLength", type: "int", title: "Stop Length (q)", defval: 9, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Stop Long", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Stop Short", color: "#FF6D00", lineWidth: 1 }
];
var metadata = {
  title: "Chande Kroll Stop",
  shortTitle: "CKS",
  overlay: true
};
function study(inputs) {
  const { atrLength, atrCoeff, stopLength } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highestHigh = new WindowExtreme(false, atrLength);
      const lowestLow = new WindowExtreme(true, atrLength);
      const atr = taStep.atr(atrLength);
      const stopShort = new WindowExtreme(false, stopLength);
      const stopLong = new WindowExtreme(true, stopLength);
      const s = {
        highestHigh,
        lowestLow,
        atr,
        stopShort,
        stopLong,
        plotData0: [],
        plotData1: [],
        steps: [highestHigh, lowestLow, atr, stopShort, stopLong],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plotData0, s.plotData1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hh = s.highestHigh.step(b.high);
      const ll = s.lowestLow.step(b.low);
      const atrVal = s.atr.step(b.high, b.low, b.close);
      const firstHighStop = hh - atrCoeff * atrVal;
      const firstLowStop = ll + atrCoeff * atrVal;
      s.plotData0[i] = { time: b.time, value: s.stopLong.step(firstLowStop) };
      s.plotData1[i] = { time: b.time, value: s.stopShort.step(firstHighStop) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData0.slice(),
          "plot1": s.plotData1.slice()
        }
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
var ChandeKrollStop = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ChandeKrollStop,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
