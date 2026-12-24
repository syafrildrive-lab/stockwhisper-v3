import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/actually-engulfing-candlesticks.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  reversalLookback: 5,
  engulfingLookback: 2,
  rsiLookback: 14,
  useBullishEngulfing: true,
  useBearishEngulfing: true
};
var inputConfig = [
  { id: "reversalLookback", type: "int", title: "Reversal Lookback", defval: 5 },
  { id: "engulfingLookback", type: "int", title: "Engulfing Lookback", defval: 2 },
  { id: "rsiLookback", type: "int", title: "RSI Lookback", defval: 14 },
  { id: "useBullishEngulfing", type: "bool", title: "Bullish Engulfing", defval: true },
  { id: "useBearishEngulfing", type: "bool", title: "Bearish Engulfing", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Actually Engulfing Candlesticks",
  shortTitle: "Actually Engulfing Candlesticks",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const volumeAverage = new WindowSma(cfg.reversalLookback);
      const rsi = taStep.rsi(cfg.rsiLookback);
      const rsiAverage = new WindowSma(cfg.rsiLookback);
      const reversalLow = new WindowExtreme(true, cfg.reversalLookback);
      const engulfingHigh = new WindowExtreme(false, cfg.engulfingLookback);
      const reversalHigh = new WindowExtreme(false, cfg.reversalLookback);
      const engulfingLow = new WindowExtreme(true, cfg.engulfingLookback);
      const s = {
        volumeAverage,
        rsi,
        rsiAverage,
        reversalLow,
        engulfingHigh,
        reversalHigh,
        engulfingLow,
        markers: [],
        alertCalls: [],
        steps: [volumeAverage, rsi, rsiAverage, reversalLow, engulfingHigh, reversalHigh, engulfingLow],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.alertCalls];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const volumeAverage = s.volumeAverage.step(volume);
      const rsi = s.rsi.step(b.close);
      const rsiAverage = s.rsiAverage.step(rsi);
      const reversalLow = s.reversalLow.step(low1);
      const engulfingHigh = s.engulfingHigh.step(high1);
      const reversalHigh = s.reversalHigh.step(high1);
      const engulfingLow = s.engulfingLow.step(low1);
      const close = b.close;
      const bullishEngulfing = gt(volume, volumeAverage) && eq(reversalLow, low1) && gt(close, engulfingHigh) && lt(rsi, 50) && gt(rsi, rsiAverage);
      const bearishEngulfing = gt(volume, volumeAverage) && eq(reversalHigh, high1) && lt(close, engulfingLow) && gt(rsi, 50) && lt(rsi, rsiAverage);
      const bullish = cfg.useBullishEngulfing && bullishEngulfing;
      const bearish = cfg.useBearishEngulfing && bearishEngulfing;
      if (bullish)
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: color.lime, size: "tiny" });
      if (bearish)
        s.markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: color.fuchsia, size: "tiny" });
      if (bullish)
        s.alertCalls.push({ time: b.time, message: "Bullish Engulfing", freq: "once_per_bar_close" });
      if (bearish)
        s.alertCalls.push({ time: b.time, message: "Bearish Engulfing", freq: "once_per_bar_close" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        alertCalls: s.alertCalls.slice()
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
var hasAlertFunction = true;
var ActuallyEngulfingCandlesticks = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  ActuallyEngulfingCandlesticks,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
