import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mushir-s-inside-candle-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Inside Candle Indicator (Chart Timeframe)",
  shortTitle: "Inside Candle",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  const black = color.black;
  return {
    init() {
      const s = { markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      if (i < 1)
        return;
      const b = bars[i];
      const isInside = lt(b.high, bars[i - 1].high) && gt(b.low, bars[i - 1].low);
      if (isInside)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: black, size: "tiny" });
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var MushirInsideCandle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MushirInsideCandle,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
