import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bullish-engulfing-finder.ts
var hasAlertFunction = true;
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Bullish Engulfing",
  shortTitle: "Bullish Engulfing",
  overlay: true
};
function study() {
  return {
    init() {
      const s = { barColors: [], alertCalls: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors, s.alertCalls];
      return s;
    },
    bar(s, i, bars) {
      if (i < 1)
        return;
      const p = bars[i - 1];
      const b = bars[i];
      const signal = p.open > p.close && b.close > b.open && b.close >= p.open && p.close >= b.open && b.close - b.open > p.open - p.close;
      if (!signal)
        return;
      s.alertCalls.push({ time: b.time, message: "Bullish Engulfing Formed", freq: "once_per_bar_close" });
      s.barColors.push({ id: "barcolor0", time: b.time, color: "#FFEB3B" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice(),
        alertCalls: s.alertCalls.slice()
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
var BullishEngulfingFinder = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  BullishEngulfingFinder,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
