import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-state.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Candle State (The Strat)",
  shortTitle: "Candle State (The Strat)",
  overlay: true,
  precision: 0
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  return {
    init() {
      const s = { markers: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const markers = s.markers;
      const b = bars[i];
      const up = (time, id) => markers.push({ id, time, position: "aboveBar", shape: "triangleUp", color: color.green, size: "auto" });
      const down = (time, id) => markers.push({ id, time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "auto" });
      const barResult1 = i > 0 && gt(b.high, bars[i - 1].high);
      const barResult2 = i > 0 && lt(b.low, bars[i - 1].low);
      const isGreenCandle = gt(b.close, b.open);
      const isRedCandle = lt(b.close, b.open);
      const isType3 = barResult1 && barResult2;
      if (barResult1 && !isType3)
        up(b.time, "shape0");
      if (barResult2 && !isType3)
        down(b.time, "shape1");
      if (isType3 && isRedCandle) {
        up(b.time, "shape2");
        down(b.time, "shape3");
      }
      if (isType3 && isGreenCandle) {
        down(b.time, "shape4");
        up(b.time, "shape5");
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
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
var CandleState = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CandleState,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
