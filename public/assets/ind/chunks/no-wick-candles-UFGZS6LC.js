import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/no-wick-candles.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "No wick candles",
  shortTitle: "No wick candles",
  overlay: true
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var UP_COLOR = String(color.rgb(55, 136, 58));
var DOWN_COLOR = String(color.rgb(172, 48, 48));
var NO_LOWER_WICK_BAR = "#F0B65EEF";
var NO_UPPER_WICK_BAR = "#F0B65E";
function study() {
  return {
    init() {
      const s = { markers: [], barColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const noLowerWick = eq(b.open, b.low);
      const noUpperWick = eq(b.open, b.high);
      if (gt(b.close, b.open) && noLowerWick) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: UP_COLOR, size: "small" });
      }
      if (lt(b.close, b.open) && noUpperWick) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: DOWN_COLOR, size: "small" });
      }
      if (noUpperWick)
        s.barColors.push({ time: b.time, color: NO_UPPER_WICK_BAR });
      else if (noLowerWick)
        s.barColors.push({ time: b.time, color: NO_LOWER_WICK_BAR });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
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
var NoWickCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  NoWickCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
