import {
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/apex-volatility-squeeze-breakout.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  bbMult: 2,
  kcMult: 1.5,
  smoothLen: 5,
  bullColor: "#089981",
  bearColor: "#f23645",
  sqzColor: "#ffb74d",
  colorBars: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Length", defval: 20, min: 2 },
  { id: "bbMult", type: "float", title: "Band Multiplier (StDev)", defval: 2, step: 0.1 },
  { id: "kcMult", type: "float", title: "Squeeze Multiplier (ATR)", defval: 1.5, step: 0.1 },
  { id: "smoothLen", type: "int", title: "Band Smoothing", defval: 5, min: 1 },
  { id: "bullColor", type: "color", title: "Bullish Trend", defval: "#089981" },
  { id: "bearColor", type: "color", title: "Bearish Trend", defval: "#f23645" },
  { id: "sqzColor", type: "color", title: "Squeeze (Consolidation)", defval: "#ffb74d" },
  { id: "colorBars", type: "bool", title: "Color Candles Based on Volatility Trend", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Upper Volatility Band", color: "#ffb74d", lineWidth: 2 },
  { id: "plot1", title: "Lower Volatility Band", color: "#ffb74d", lineWidth: 2 },
  { id: "plot2", title: "Center Basis", color: "#ffb74d", lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Apex Volatility Squeeze & Breakout [Pineify]",
  shortTitle: "Apex Volatility Squeeze & Breakout [Pineify]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = Math.floor(cfg.length);
  return {
    init() {
      const s = {
        sum: new WindowSum(cfg.length),
        squares: new WindowSum(cfg.length),
        atr: taStep.atr(cfg.length),
        upper: taStep.ema(cfg.smoothLen),
        lower: taStep.ema(cfg.smoothLen),
        basis: taStep.ema(cfg.smoothLen),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        barColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.sum, s.squares, s.atr, s.upper, s.lower, s.basis, s.crossUp, s.crossDown];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const c = b.close;
      const sum = s.sum.step(c);
      const sq = s.squares.step(Number.isFinite(c) ? c * c : NaN);
      const basis = sum / len;
      const variance = sq / len - basis * basis;
      const sd = Number.isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0;
      const atrRaw = s.atr.step(b.high, b.low, c);
      const dev = cfg.bbMult * sd;
      const atr = cfg.kcMult * atrRaw;
      const isSqueeze = lt(dev, atr);
      const smoothUpper = s.upper.step(basis + dev);
      const smoothLower = s.lower.step(basis - dev);
      const smoothBasis = s.basis.step(basis);
      const v = s.vars;
      if (gt(c, smoothUpper) && !isSqueeze)
        v.trend = 1;
      else if (lt(c, smoothLower) && !isSqueeze)
        v.trend = -1;
      else if (isSqueeze)
        v.trend = 0;
      const trend = v.trend;
      const currentColor = trend === 1 ? cfg.bullColor : trend === -1 ? cfg.bearColor : cfg.sqzColor;
      const time = b.time;
      s.plot0[i] = { time, value: smoothUpper, color: currentColor };
      s.plot1[i] = { time, value: smoothLower, color: currentColor };
      s.plot2[i] = { time, value: smoothBasis, color: String(color.new(currentColor, 50)) };
      s.fillColors[i] = String(color.new(currentColor, 90));
      if (cfg.colorBars) {
        s.barColors[i] = { time, color: gt(b.close, b.open) ? currentColor : String(color.new(currentColor, 40)) };
      }
      const crossUp = s.crossUp.step(c, smoothUpper);
      const crossDown = s.crossDown.step(c, smoothLower);
      const isTrend = (k) => trend === k;
      const longBreakout = !!crossUp && isTrend(1) && isTrend(0);
      const shortBreakout = !!crossDown && isTrend(-1) && isTrend(0);
      s.flags[0][i] = longBreakout;
      s.flags[1][i] = shortBreakout;
      if (longBreakout)
        s.times[0].push(time);
      if (shortBreakout)
        s.times[1].push(time);
      if (longBreakout) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: cfg.bullColor,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (shortBreakout) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: cfg.bearColor,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Volatility Cloud" }, colors: s.fillColors.slice() }],
        barColors: cfg.colorBars ? s.barColors.slice() : [],
        markers: s.markers.slice(),
        // alertcondition(long_breakout, ...) / alertcondition(short_breakout, ...)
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
var alertConditions = [
  { id: "alert0", title: "Bullish Volatility Breakout", message: "Price broke out of the squeeze upwards. Buy Signal." },
  { id: "alert1", title: "Bearish Volatility Breakout", message: "Price broke out of the squeeze downwards. Sell Signal." }
];
var ApexVolatilitySqueezeBreakout = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ApexVolatilitySqueezeBreakout,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
