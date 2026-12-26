import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candlesticks-patterns-identified.ts
import {
  color
} from "oakscriptjs";
var defaultInputs = {
  trend: 5,
  dojiSize: 0.05
};
var inputConfig = [
  { id: "trend", type: "int", title: "Trend in Bars", defval: 5, min: 1 },
  { id: "dojiSize", type: "float", title: "Doji size", defval: 0.05, min: 0.01 }
];
var plotConfig = [];
var WHITE = String(color.new("#FFFFFF", 35));
var RED = String(color.new("#FF0000", 35));
var LIME = String(color.new("#00FF00", 35));
var TEXT = "#2962FF";
var STAR = "\u2605";
var shapeConfig = [
  { id: "char0", kind: "char", title: "Doji", char: STAR, location: "abovebar", color: WHITE, text: "Doji" },
  { id: "shape0", kind: "shape", title: "Bearish Harami", style: "arrowdown", location: "abovebar", color: RED, text: "Bearish\nHarami" },
  { id: "shape1", kind: "shape", title: "Bullish Harami", style: "arrowup", location: "belowbar", color: LIME, text: "Bullish\nHarami" },
  { id: "shape2", kind: "shape", title: "Bearish Engulfing", style: "arrowdown", location: "abovebar", color: RED, text: "Bearish\nEngulfing" },
  { id: "shape3", kind: "shape", title: "Bullish Engulfing", style: "arrowup", location: "belowbar", color: LIME, text: "Bullish\nEngulfling" },
  { id: "shape4", kind: "shape", title: "Piercing Line", style: "arrowup", location: "belowbar", color: LIME, text: "Piercing\nLine" },
  { id: "shape5", kind: "shape", title: "Bullish Belt", style: "arrowup", location: "belowbar", color: LIME, text: "Bullish\nBelt" },
  { id: "shape6", kind: "shape", title: "Bullish Kicker", style: "arrowup", location: "belowbar", color: LIME, text: "Bullish\nKicker" },
  { id: "shape7", kind: "shape", title: "Bearish Kicker", style: "arrowdown", location: "abovebar", color: RED, text: "Bearish\nKicker" }
];
var metadata = {
  title: "Candles",
  shortTitle: "Candles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const { trend, dojiSize } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const low10 = new WindowExtreme(true, 10);
      const s = { low10, lowest10: [], markers: [], steps: [low10], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.lowest10];
      return s;
    },
    bar(s, i, bars) {
      const { open, high, low, close, time } = bars[i];
      const markers = s.markers;
      s.lowest10[i] = s.low10.step(low);
      const p1 = i >= 1 ? bars[i - 1] : null;
      const open1 = p1 ? p1.open : NaN;
      const close1 = p1 ? p1.close : NaN;
      const high1 = p1 ? p1.high : NaN;
      const low1 = p1 ? p1.low : NaN;
      const openT = i >= trend ? bars[i - trend].open : NaN;
      const shape = (k, bull, text, on) => {
        if (!on)
          return;
        markers.push(bull ? { id: `shape${k}`, time, position: "belowBar", shape: "arrowUp", color: LIME, text, textColor: TEXT, size: "auto" } : { id: `shape${k}`, time, position: "aboveBar", shape: "arrowDown", color: RED, text, textColor: TEXT, size: "auto" });
      };
      if (le(Math.abs(open - close), (high - low) * dojiSize)) {
        markers.push({ id: "char0", time, position: "aboveBar", shape: "circle", char: STAR, color: WHITE, text: "Doji", textColor: TEXT, size: "auto" });
      }
      shape(0, false, "Bearish\nHarami", gt(close1, open1) && gt(open, close) && le(open, close1) && le(open1, close) && lt(open - close, close1 - open1) && lt(openT, open));
      shape(1, true, "Bullish\nHarami", gt(open1, close1) && gt(close, open) && le(close, open1) && le(close1, open) && lt(close - open, open1 - close1) && gt(openT, open));
      shape(2, false, "Bearish\nEngulfing", gt(close1, open1) && gt(open, close) && ge(open, close1) && ge(open1, close) && gt(open - close, close1 - open1) && lt(openT, open));
      shape(3, true, "Bullish\nEngulfling", gt(open1, close1) && gt(close, open) && ge(close, open1) && ge(close1, open) && gt(close - open, open1 - close1) && gt(openT, open));
      shape(4, true, "Piercing\nLine", lt(close1, open1) && lt(open, low1) && gt(close, close1 + (open1 - close1) / 2) && lt(close, open1) && gt(openT, open));
      const lower = i >= 1 ? s.lowest10[i - 1] : NaN;
      shape(5, true, "Bullish\nBelt", eq(low, open) && lt(open, lower) && lt(open, close) && gt(close, (high1 - low1) / 2 + low1) && gt(openT, open));
      shape(6, true, "Bullish\nKicker", gt(open1, close1) && ge(open, open1) && gt(close, open) && gt(openT, open));
      shape(7, false, "Bearish\nKicker", lt(open1, close1) && le(open, open1) && le(close, open) && lt(openT, open));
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
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var CandlesticksPatternsIdentified = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, shapeConfig };
export {
  CandlesticksPatternsIdentified,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
