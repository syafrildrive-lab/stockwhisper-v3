import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-candle-highlighter.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "FVG Candle Highlighter",
  shortTitle: "FVG Candle Highlighter",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  const bullColor = String(color.new(color.lime, 70));
  const bearColor = String(color.new(color.red, 70));
  return {
    init() {
      const s = { barColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      return s;
    },
    bar(s, i, bars) {
      if (i < 2)
        return;
      const isBullFVG = gt(bars[i].low, bars[i - 2].high);
      const isBearFVG = lt(bars[i].high, bars[i - 2].low);
      if (isBullFVG)
        s.barColors.push({ time: bars[i - 1].time, color: bullColor });
      else if (isBearFVG)
        s.barColors.push({ time: bars[i - 1].time, color: bearColor });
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
var FvgCandleHighlighter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FvgCandleHighlighter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
