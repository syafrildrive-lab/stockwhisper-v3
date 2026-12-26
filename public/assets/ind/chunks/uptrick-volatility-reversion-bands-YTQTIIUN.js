import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/uptrick-volatility-reversion-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  mult: 2,
  atrMult: 1.5,
  weakSignals: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Length", defval: 20, min: 1 },
  { id: "mult", type: "float", title: "Standard Deviation Multiplier", defval: 2, min: 0.1, step: 0.1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 1.5, min: 0.1, step: 0.1 },
  { id: "weakSignals", type: "bool", title: "Include Weak Signals (Near Bands)?", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Reversal Upper", color: "#e40df3", lineWidth: 1 },
  { id: "plot1", title: "Reversal Lower", color: "#04ddd2", lineWidth: 1 }
];
var metadata = {
  title: "Uptrick: Volatility Reversion Bands",
  shortTitle: "Uptrick: Volatility Reversion Bands",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const colCyan = color.rgb(0, 255, 255);
  const colPurple = color.rgb(128, 0, 128);
  const lerp = (a, b, r) => a + Math.trunc((b - a) * r);
  const gradient = (r) => String(color.rgb(
    lerp(color.r(colCyan), color.r(colPurple), r),
    lerp(color.g(colCyan), color.g(colPurple), r),
    lerp(color.b(colCyan), color.b(colPurple), r),
    0
  ));
  const longCol = String(color.new(color.green, 0));
  const shortCol = String(color.new(color.red, 0));
  const weakSellCol = String(color.new(color.red, 70));
  const weakBuyCol = String(color.new(color.green, 70));
  return {
    init() {
      const s = {
        basis: new WindowSma(cfg.length),
        sd: new WindowStdev(cfg.length),
        atr: taStep.atr(cfg.length),
        upper: [],
        lower: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.basis, s.sd, s.atr];
      s.lists = [s.markers];
      s.series = [s.upper, s.lower, s.plot0, s.plot1, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const basis = s.basis.step(close);
      const sd = s.sd.step(close);
      const atr = s.atr.step(b.high, b.low, b.close);
      const upper = basis + sd * cfg.mult + atr * cfg.atrMult;
      const lower = basis - sd * cfg.mult - atr * cfg.atrMult;
      s.upper[i] = upper;
      s.lower[i] = lower;
      s.plot0[i] = { time, value: upper, color: "#e40df3" };
      s.plot1[i] = { time, value: lower, color: "#04ddd2" };
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const longSignal = i > 0 && close < lower && prevClose >= s.lower[i - 1];
      const shortSignal = i > 0 && close > upper && prevClose <= s.upper[i - 1];
      if (longSignal) {
        s.markers.push({ time, position: "belowBar", shape: "labelUp", color: longCol, text: "\u25B2+", textColor: color.white, size: "small", id: "shape0" });
      }
      if (shortSignal) {
        s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: shortCol, text: "\u25BC+", textColor: color.white, size: "small", id: "shape1" });
      }
      const denom = max(upper - lower, 1e-7);
      const ratio = (close - lower) / denom;
      const ratioClamped = max(0, min(ratio, 1));
      s.barColors[i] = { time, color: gradient(ratioClamped) };
      if (cfg.weakSignals && ge(ratioClamped, 0.9)) {
        s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: weakSellCol, text: "\u25BC", textColor: color.white, size: "tiny", id: "shape2" });
      }
      if (cfg.weakSignals && le(ratioClamped, 0.1)) {
        s.markers.push({ time, position: "belowBar", shape: "labelUp", color: weakBuyCol, text: "\u25B2", textColor: color.white, size: "tiny", id: "shape3" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice()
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
var UptrickVolatilityReversionBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  UptrickVolatilityReversionBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
