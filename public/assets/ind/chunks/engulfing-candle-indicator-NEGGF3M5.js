import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/engulfing-candle-indicator.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Engulfing Candle Indicator",
  shortTitle: "Engulfing Candle Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study() {
  return {
    init() {
      const s = {
        markers: [],
        steps: [],
        vars: { lastBullishOpen: NaN, lastBearishOpen: NaN, lastBullishIndex: NaN, lastBearishIndex: NaN, lastSignal: "" },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const low1 = i > 0 ? bars[i - 1].low : NaN;
      const high1 = i > 0 ? bars[i - 1].high : NaN;
      const isBullish = gt(b.close, b.open);
      const isBearish = lt(b.close, b.open);
      if (isBullish) {
        v.lastBullishOpen = b.open;
        v.lastBullishIndex = i;
      } else if (isBearish) {
        v.lastBearishOpen = b.open;
        v.lastBearishIndex = i;
      }
      const bullishEngulfing = !isNaN(v.lastBearishOpen) && gt(b.close, v.lastBearishOpen) && gt(b.close, low1) && i > v.lastBearishIndex;
      const bearishEngulfing = !isNaN(v.lastBullishOpen) && lt(b.close, v.lastBullishOpen) && lt(b.close, high1) && i > v.lastBullishIndex;
      const bullishEngulfingSignal = bullishEngulfing && v.lastSignal !== "bullish";
      const bearishEngulfingSignal = bearishEngulfing && v.lastSignal !== "bearish";
      if (bullishEngulfingSignal)
        v.lastSignal = "bullish";
      if (bearishEngulfingSignal)
        v.lastSignal = "bearish";
      if (bullishEngulfingSignal) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green, size: "tiny" });
      }
      if (bearishEngulfingSignal) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var EngulfingCandleIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EngulfingCandleIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
