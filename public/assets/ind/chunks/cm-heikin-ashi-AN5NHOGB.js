import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-heikin-ashi.ts
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candle0", title: "HA Candle" }
];
var metadata = {
  title: "CM Heikin-Ashi",
  shortTitle: "CMHA",
  overlay: true
};
function study() {
  return {
    init() {
      const s = { candles: [], barColors: [], steps: [], vars: { haOpen: NaN, haClose: NaN }, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const { open, high, low, close } = bars[i];
      const v = s.vars;
      const haClose = (open + high + low + close) / 4;
      const haOpen = i === 0 ? (open + close) / 2 : (v.haOpen + v.haClose) / 2;
      const haHigh = Math.max(high, haOpen, haClose);
      const haLow = Math.min(low, haOpen, haClose);
      v.haOpen = haOpen;
      v.haClose = haClose;
      const col = haClose >= haOpen ? "#26A69A" : "#EF5350";
      s.candles[i] = {
        time: bars[i].time,
        open: haOpen,
        high: haHigh,
        low: haLow,
        close: haClose,
        color: col,
        borderColor: col,
        wickColor: col
      };
      if (haClose > haOpen) {
        s.barColors.push({ time: bars[i].time, color: "#00FFFF" });
      } else {
        s.barColors.push({ time: bars[i].time, color: "#FF0000" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candle0: s.candles.slice() },
        barColors: s.barColors.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var CMHeikinAshi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  CMHeikinAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
