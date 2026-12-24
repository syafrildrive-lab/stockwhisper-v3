import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/marubozu-detector.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Marubozu", message: "Bullish Marubozu on {{ticker}}" },
  { id: "alert1", title: "Bearish Marubozu", message: "Bearish Marubozu on {{ticker}}" }
];
var defaultInputs = {
  shadowTolerance: 10,
  minBodyPercent: 80,
  useMinSize: false,
  minSizeMult: 1
};
var inputConfig = [
  { id: "shadowTolerance", type: "float", title: "Max Shadow % of Range", defval: 10, min: 0, max: 20 },
  { id: "minBodyPercent", type: "float", title: "Min Body % of Range", defval: 80, min: 50, max: 100 },
  { id: "useMinSize", type: "bool", title: "Require Min Candle Size (ATR-based)", defval: false },
  { id: "minSizeMult", type: "float", title: "Min Range Multiple of ATR(14)", defval: 1, min: 0.5, max: 2, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Flexible Marubozu Detector",
  shortTitle: "Marubozu",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const shadowTolerance = cfg.shadowTolerance / 100;
  const minBodyPercent = cfg.minBodyPercent / 100;
  const bullBar = String(color.new(color.green, 60));
  const bearBar = String(color.new(color.red, 60));
  return {
    init() {
      const atr = taStep.atr(14);
      const s = {
        atr,
        markers: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [atr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const atr14 = s.atr.step(b.high, b.low, b.close);
      const candleRange = b.high - b.low;
      const body = Math.abs(b.close - b.open);
      const upperShadow = b.high - Math.max(b.open, b.close);
      const lowerShadow = Math.min(b.open, b.close) - b.low;
      const isLongBody = ge(body, minBodyPercent * candleRange);
      const smallShadows = le(upperShadow, shadowTolerance * candleRange) && le(lowerShadow, shadowTolerance * candleRange);
      const isLargeEnough = cfg.useMinSize ? ge(candleRange, cfg.minSizeMult * atr14) : true;
      const bullishMarubozu = isLongBody && smallShadows && isLargeEnough && gt(b.close, b.open);
      const bearishMarubozu = isLongBody && smallShadows && isLargeEnough && lt(b.close, b.open);
      s.flags[0][i] = bullishMarubozu;
      s.flags[1][i] = bearishMarubozu;
      if (bullishMarubozu)
        s.times[0].push(b.time);
      if (bearishMarubozu)
        s.times[1].push(b.time);
      if (bullishMarubozu)
        s.barColors.push({ time: b.time, color: bullBar });
      else if (bearishMarubozu)
        s.barColors.push({ time: b.time, color: bearBar });
      if (bullishMarubozu) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BULL\nMARU",
          textColor: color.white,
          size: "small"
        });
      }
      if (bearishMarubozu) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "BEAR\nMARU",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(bullishMarubozu, "Bullish Marubozu") and alertcondition(bearishMarubozu, "Bearish Marubozu")
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var MarubozuDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MarubozuDetector,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
