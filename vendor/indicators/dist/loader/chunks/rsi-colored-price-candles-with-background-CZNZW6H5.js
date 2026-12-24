import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-colored-price-candles-with-background.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  src: "close",
  showBackground: false
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "showBackground", type: "bool", title: "Show Overbought/Oversold Background", defval: false }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candles", title: "RSI-Colored Price Candles" }
];
var metadata = {
  title: "Stryder's DikFat RSI Candle Bull/Bear Detector",
  shortTitle: "DFAT RSI Candles",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const bull = String(color.new(color.lime, 0));
  const bear = String(color.new(color.red, 0));
  const obCol = String(color.new(color.green, 90));
  const osCol = String(color.new(color.red, 90));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const change = taStep.change();
      const up = taStep.rma(cfg.rsiLength);
      const down = taStep.rma(cfg.rsiLength);
      const s = { change, up, down, candles: [], bgColors: [], steps: [change, up, down], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = [s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = s.change.step(value(b));
      const up = s.up.step(isNaN(c) ? NaN : Math.max(c, 0));
      const down = s.down.step(isNaN(c) ? NaN : -Math.min(c, 0));
      const rsi = eq(down, 0) ? 100 : eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      const col = ge(rsi, 50) ? bull : bear;
      s.candles[i] = { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, color: col, wickColor: col, borderColor: col };
      if (cfg.showBackground) {
        if (gt(rsi, 70))
          s.bgColors.push({ time: b.time, color: obCol });
        else if (lt(rsi, 30))
          s.bgColors.push({ time: b.time, color: osCol });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candles: s.candles.slice() },
        bgColors: s.bgColors.slice()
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
var RSIColoredPriceCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  RSIColoredPriceCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};
