import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/eagles-compass.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Eagles Compass",
  shortTitle: "Eagles Compass",
  overlay: true
};
var LOOKBACK_PERIOD = 20;
var WICK_TO_BODY_RATIO_BULLISH = -8.25;
var MAX_UPPER_WICK_BULLISH = 20;
var WICK_TO_BODY_RATIO_BEARISH = -4;
var MAX_LOWER_WICK_BEARISH = 0.5;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study() {
  const bullColor = String(color.new("#4dff00", 0));
  const bearColor = String(color.new("#ff0000", 0));
  return {
    init() {
      const lowest = new WindowExtreme(true, LOOKBACK_PERIOD);
      const highest = new WindowExtreme(false, LOOKBACK_PERIOD);
      const s = {
        lowest,
        highest,
        lowestLow: [],
        highestHigh: [],
        markers: [],
        steps: [lowest, highest],
        vars: { prevBull: false, prevBear: false },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.lowestLow, s.highestHigh];
      return s;
    },
    bar(s, i, bars) {
      const { open, high, low, close, time } = bars[i];
      s.lowestLow[i] = s.lowest.step(low);
      s.highestHigh[i] = s.highest.step(high);
      let bodySize = Math.abs(close - open);
      bodySize = eq(bodySize, 0) ? 1e-5 : bodySize;
      const upperWick = high - Math.max(open, close);
      const lowerWick = Math.min(open, close) - low;
      const supportZone = i > 0 ? s.lowestLow[i - 1] : NaN;
      const resistanceZone = i > 0 ? s.highestHigh[i - 1] : NaN;
      const isGreenCandle = gt(close, open);
      const isRedCandle = gt(open, close);
      const isDecentBounce = ge(lowerWick, bodySize * WICK_TO_BODY_RATIO_BULLISH);
      const hasControlledUpperWick = le(upperWick, bodySize * MAX_UPPER_WICK_BULLISH);
      const inSupportZone = le(low, supportZone);
      const bullishSignal = isGreenCandle && isDecentBounce && hasControlledUpperWick && inSupportZone;
      const isPressureCooker = ge(upperWick, bodySize * WICK_TO_BODY_RATIO_BEARISH) && le(lowerWick, bodySize * MAX_LOWER_WICK_BEARISH);
      const inResistanceZone = ge(high, resistanceZone);
      const bearishSignal = isPressureCooker && inResistanceZone && isRedCandle;
      const v = s.vars;
      if (bullishSignal && !v.prevBull) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u25B2",
          textColor: bullColor,
          size: "small"
        });
      }
      if (bearishSignal && !v.prevBear) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u25BC",
          textColor: bearColor,
          size: "small"
        });
      }
      v.prevBull = bullishSignal;
      v.prevBear = bearishSignal;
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
var EaglesCompass = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EaglesCompass,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
