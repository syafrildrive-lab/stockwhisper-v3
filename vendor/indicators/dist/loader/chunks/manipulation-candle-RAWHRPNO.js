import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/manipulation-candle.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Manipulation Candle",
  shortTitle: "Manipulation Candle",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var BUY_COLOR = String(color.rgb(165, 214, 167, 18));
var SELL_COLOR = String(color.rgb(161, 79, 58, 40));
function study() {
  return {
    init() {
      const s = { barColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      if (i < 1)
        return;
      const prev = bars[i - 1];
      const cur = bars[i];
      const bodyHighPrev = Math.max(prev.open, prev.close);
      const bodyLowPrev = Math.min(prev.open, prev.close);
      const isSell = gt(cur.high, prev.high) && lt(cur.close, bodyLowPrev);
      const isBuy = lt(cur.low, prev.low) && gt(cur.close, bodyHighPrev);
      if (isBuy)
        s.barColors.push({ time: cur.time, color: BUY_COLOR });
      else if (isSell)
        s.barColors.push({ time: cur.time, color: SELL_COLOR });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice()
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
var ManipulationCandle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ManipulationCandle,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
