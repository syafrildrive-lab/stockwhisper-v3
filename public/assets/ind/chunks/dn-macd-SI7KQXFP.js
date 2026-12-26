import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dn-macd.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  src: "close",
  signalLength: 9,
  smaSource: "EMA",
  smaSignal: "EMA"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 50 },
  { id: "smaSource", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "smaSignal", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"] }
];
var MACD_COL = "#FFFFFF";
var SIGNAL_COL = "#fbff0d";
var plotConfig = [
  { id: "plot0", title: "MACD", color: MACD_COL, lineWidth: 1 },
  { id: "plot1", title: "Signal", color: SIGNAL_COL, lineWidth: 1 }
];
var metadata = {
  title: "DN MACD",
  shortTitle: "DN MACD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var CANDLE_WICK = "#737375";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const maStep = (sma, length) => sma ? new WindowSma(length) : taStep.ema(length);
  const green = String(color.new("#089981", 0));
  const greenHollow = String(color.new("#089981", 100));
  const red = String(color.new("#FF5252", 0));
  const redHollow = String(color.new("#FF5252", 100));
  const bgRed = String(color.new(color.red, 80));
  const bgGreen = String(color.new(color.green, 80));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = maStep(cfg.smaSource === "SMA", cfg.fastLength);
      const slow = maStep(cfg.smaSource === "SMA", cfg.slowLength);
      const sig = maStep(cfg.smaSignal === "SMA", cfg.signalLength);
      const s = {
        fast,
        slow,
        sig,
        hist: [],
        candles: [],
        bgColors: [],
        plot0: [],
        plot1: [],
        steps: [fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hist, s.candles, s.bgColors, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = value(bars[i]);
      const macd = s.fast.step(v) - s.slow.step(v);
      const signal = s.sig.step(macd);
      const h = (macd - signal) * 2;
      s.hist[i] = h;
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const borderColor = ge(h, 0) ? green : red;
      const histColor = ge(h, 0) ? lt(prev, h) ? greenHollow : green : lt(prev, h) ? redHollow : red;
      s.candles[i] = { time, open: h, high: 0, low: 0, close: 0, color: histColor, wickColor: CANDLE_WICK, borderColor };
      s.bgColors[i] = { time, color: gt(signal, 0) ? bgGreen : bgRed };
      s.plot0[i] = { time, value: macd, color: MACD_COL };
      s.plot1[i] = { time, value: signal, color: SIGNAL_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: String(color.new("#787B86", 50)), linestyle: "dashed" } }],
        plotCandles: { histCandles: s.candles.slice() },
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
var DnMacd = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DnMacd,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
