import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/atr-plus.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  riskRatio: 1,
  atrLength: 14,
  lookback: 3,
  stopSize: 1,
  useATR: true
};
var inputConfig = [
  { id: "riskRatio", type: "float", title: "R/R", defval: 1, min: 0.1, step: 0.1 },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "lookback", type: "int", title: "Lookback", defval: 3, min: 1 },
  { id: "stopSize", type: "float", title: "Stop Distance (pips or ATR)", defval: 1, min: 0, step: 0.1 },
  { id: "useATR", type: "bool", title: "Use ATR Multiplier", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "ATR", color: "#009688", lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Long Entry Size", color: "#4CAF50", lineWidth: 2, style: "circles" },
  { id: "plot2", title: "Long Target Size", color: "#4CAF50", lineWidth: 2, style: "circles" },
  { id: "plot3", title: "Short Entry Size", color: "#F44336", lineWidth: 2, style: "circles" },
  { id: "plot4", title: "Short Target Size", color: "#F44336", lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "ATR+ (Stop Loss Indicator)",
  shortTitle: "ATR+",
  overlay: false
};
function toWhole(value) {
  if (value === 0 || isNaN(value))
    return 0;
  if (Math.abs(value) >= 1)
    return Math.round(value * 10) / 10;
  let v = value;
  while (Math.abs(v) < 1) {
    v *= 10;
  }
  return Math.round(v * 10) / 10;
}
function toPips(value) {
  return toWhole(value);
}
function study(inputs) {
  const { riskRatio, atrLength, lookback, stopSize, useATR } = { ...defaultInputs, ...inputs };
  const warmup = atrLength;
  return {
    init() {
      const atr = taStep.atr(atrLength);
      const s = { atr, plot0: [], plot1: [], plot2: [], plot3: [], plot4: [], steps: [atr], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const atrValue = s.atr.step(b.high, b.low, b.close);
      let lo = b.low;
      let hi = b.high;
      for (let j = 1; j < lookback && i - j >= 0; j++) {
        lo = Math.min(lo, bars[i - j].low);
        hi = Math.max(hi, bars[i - j].high);
      }
      if (i < warmup || atrValue == null) {
        s.plot0[i] = { time: t, value: NaN };
        s.plot1[i] = { time: t, value: NaN };
        s.plot2[i] = { time: t, value: NaN };
        s.plot3[i] = { time: t, value: NaN };
        s.plot4[i] = { time: t, value: NaN };
        return;
      }
      const atrWhole = toWhole(atrValue);
      let stop;
      if (useATR) {
        stop = atrValue * stopSize;
      } else {
        stop = toPips(stopSize);
      }
      const close = b.close;
      const longEntrySize = toWhole(close - lo + stop);
      const shortEntrySize = toWhole(hi - close + stop);
      s.plot0[i] = { time: t, value: atrWhole };
      s.plot1[i] = { time: t, value: longEntrySize };
      s.plot2[i] = { time: t, value: longEntrySize * riskRatio };
      s.plot3[i] = { time: t, value: shortEntrySize };
      s.plot4[i] = { time: t, value: shortEntrySize * riskRatio };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "plot3": s.plot3.slice(), "plot4": s.plot4.slice() }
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
var ATRPlus = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ATRPlus,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
