import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/heikin-ashi-colored-regular-ohlc-candles.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "HA Colored Candles" }
];
var metadata = {
  title: "Heikin Ashi Colored Regular OHLC Candles",
  shortTitle: "Heikin Ashi Colored Regular OHLC Candles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  return {
    init() {
      const s = { candles: [], steps: [], vars: { prevHaOpen: NaN, prevHaClose: NaN }, lists: [], series: [] };
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const haOpen = isNaN(v.prevHaOpen) ? (b.open + b.close) / 2 : (v.prevHaOpen + v.prevHaClose) / 2;
      const isBull = gt(haClose, haOpen);
      const isBear = lt(haClose, haOpen);
      const candleColor = isBull ? color.lime : isBear ? color.red : color.gray;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: candleColor,
        wickColor: candleColor,
        borderColor: candleColor
      };
      v.prevHaOpen = haOpen;
      v.prevHaClose = haClose;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candles: s.candles.slice() }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun().update(bars));
}
var HeikinAshiColoredRegularOhlcCandles = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig
};
export {
  HeikinAshiColoredRegularOhlcCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
