import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/entry-points.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  period: 100
};
var inputConfig = [
  { id: "period", type: "int", title: "Period", defval: 100, min: 1 }
];
var plotConfig = [];
var metadata = {
  title: "Entry Points",
  shortTitle: "EntryPts",
  overlay: true
};
function study(inputs) {
  const { period } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema = taStep.ema(period);
      const s = { ema, markers: [], steps: [ema], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const ema = s.ema.step(bars[i].close);
      if (i < period)
        return;
      if (ema == null || isNaN(ema))
        return;
      const { close, low, high, open } = bars[i];
      const buy = close > ema && low <= ema && open > ema || open < ema && close > ema;
      const sell = close < ema && high >= ema && open < ema || open > ema && close < ema;
      if (buy) {
        s.markers.push({ time: bars[i].time, position: "belowBar", shape: "arrowUp", color: "rgba(0,128,0,0.9)", text: "Buy" });
      }
      if (sell) {
        s.markers.push({ time: bars[i].time, position: "aboveBar", shape: "arrowDown", color: "rgba(255,0,0,0.9)", text: "Sell" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice()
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
var EntryPoints = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EntryPoints,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
