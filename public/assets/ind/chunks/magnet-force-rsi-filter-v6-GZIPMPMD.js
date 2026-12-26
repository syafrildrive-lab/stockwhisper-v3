import {
  WindowStdev,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/magnet-force-rsi-filter-v6.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  length: 20,
  mult: 2,
  rsiLength: 14,
  rsiOverbought: 70,
  rsiOversold: 30
};
var inputConfig = [
  { id: "length", type: "int", title: "Magnet Core Period", defval: 20, min: 1 },
  { id: "mult", type: "float", title: "Attraction Strength (Sigma)", defval: 2, min: 0.1, step: 0.1 },
  { id: "rsiLength", type: "int", title: "RSI Period", defval: 14, min: 1 },
  { id: "rsiOverbought", type: "int", title: "RSI Overbought Level", defval: 70 },
  { id: "rsiOversold", type: "int", title: "RSI Oversold Level", defval: 30 }
];
var plotConfig = [
  { id: "plot0", title: "Magnet Core", color: String(color.new(color.gray, 0)), lineWidth: 2 },
  { id: "plot1", title: "Upper Bound", color: String(color.new(color.red, 60)), lineWidth: 1 },
  { id: "plot2", title: "Lower Bound", color: String(color.new(color.green, 60)), lineWidth: 1 }
];
var metadata = {
  title: "Magnet Force + RSI Filter V6",
  shortTitle: "Magnet Force + RSI Filter V6",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bgRed = String(color.new(color.red, 90));
  const bgGreen = String(color.new(color.green, 90));
  return {
    init() {
      const vwma = new WindowVwma(cfg.length);
      const dev = new WindowStdev(cfg.length);
      const rsi = taStep.rsi(cfg.rsiLength);
      const crossUnder = taStep.crossunder();
      const crossOver = taStep.crossover();
      const s = {
        vwma,
        dev,
        rsi,
        crossUnder,
        crossOver,
        rsiArr: [],
        core: [],
        upper: [],
        lower: [],
        bgColors: [],
        markers: [],
        alertCalls: [],
        steps: [vwma, dev, rsi, crossUnder, crossOver],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, s.alertCalls];
      s.series = [s.rsiArr, s.core, s.upper, s.lower];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const time = b.time;
      const core = s.vwma.step(c, b.volume ?? NaN);
      const sd = s.dev.step(c);
      const upper = core + cfg.mult * sd;
      const lower = core - cfg.mult * sd;
      const rsi = s.rsi.step(c);
      s.rsiArr[i] = rsi;
      const crossUnder = s.crossUnder.step(c, upper);
      const crossOver = s.crossOver.step(c, lower);
      s.core[i] = { time, value: core };
      s.upper[i] = { time, value: upper };
      s.lower[i] = { time, value: lower };
      const isOverbought = gt(c, upper) && ge(rsi, cfg.rsiOverbought);
      const isOversold = lt(c, lower) && le(rsi, cfg.rsiOversold);
      const rsiPrev = i > 0 ? s.rsiArr[i - 1] : NaN;
      const sellSignal = crossUnder && ge(rsiPrev, cfg.rsiOverbought);
      const buySignal = crossOver && le(rsiPrev, cfg.rsiOversold);
      if (isOversold)
        s.bgColors.push({ time, color: bgGreen });
      else if (isOverbought)
        s.bgColors.push({ time, color: bgRed });
      if (sellSignal) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      if (buySignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (sellSignal) {
        s.alertCalls.push({ time, message: "Magnet Pull Down: Price returning to core from Overbought", freq: "once_per_bar_close" });
      }
      if (buySignal) {
        s.alertCalls.push({ time, message: "Magnet Pull Up: Price returning to core from Oversold", freq: "once_per_bar_close" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.core.slice(), plot1: s.upper.slice(), plot2: s.lower.slice() },
        // fill(u_plot, l_plot, color = color.new(color.purple, 92), title = "Magnetic Field")
        fills: [{ plot1: "plot1", plot2: "plot2", options: { title: "Magnetic Field", color: String(color.new(color.purple, 92)) } }],
        bgColors: s.bgColors.slice(),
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
var MagnetForceRsiFilterV6 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  MagnetForceRsiFilterV6,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
