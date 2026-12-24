import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/sequential-pattern-strength.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  maxSequence: 9,
  resetThreshold: 0.3,
  smooth: 3,
  useConfirmedBars: false,
  bullishColor: "#00ffaa",
  bearishColor: "#ff0000",
  columnTransparency: 65,
  colorCandles: false
};
var PATTERN = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Pattern Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var COLORS = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Color Options \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var inputConfig = [
  { id: "maxSequence", type: "int", title: "Max Sequence Length", defval: 9, group: PATTERN },
  { id: "resetThreshold", type: "float", title: "Reset Threshold %", defval: 0.3, step: 0.1, group: PATTERN },
  { id: "smooth", type: "int", title: "Pattern Smoothing", defval: 3, group: PATTERN },
  { id: "useConfirmedBars", type: "bool", title: "Use Confirmed Bars Only", defval: false, group: PATTERN },
  { id: "bullishColor", type: "color", title: "Bullish Color", defval: "#00ffaa", group: COLORS },
  { id: "bearishColor", type: "color", title: "Bearish Color", defval: "#ff0000", group: COLORS },
  { id: "columnTransparency", type: "int", title: "Background Column Transparency", defval: 65, min: 0, max: 100, group: COLORS },
  { id: "colorCandles", type: "bool", title: "Color Price Candles", defval: false, group: COLORS }
];
var plotConfig = [
  { id: "plot0", title: "Signal Histogram", color: String(color.new("#00ffaa", 65)), lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "SPS Signal", color: "#00ffaa", lineWidth: 3 },
  { id: "plot2", title: "Signal Glow", color: String(color.new("#00ffaa", 85)), lineWidth: 10, display: "pane" },
  { id: "plot3", title: "Signal Outer Glow", color: String(color.new("#00ffaa", 98)), lineWidth: 25, display: "pane" },
  { id: "plot4", title: "Upper Threshold", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Upper Level", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Lower Threshold", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Lower Level", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Sequential Pattern Strength [QuantAlgo]",
  shortTitle: "Sequential Pattern Strength [QuantAlgo]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const close = bars.map((b) => b.close);
  let upSequence = 0;
  let downSequence = 0;
  let sequenceStartPrice = n > 0 ? close[0] : NaN;
  let lastStart = NaN;
  const patternStrength = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = i > 0 ? close[i - 1] : NaN;
    if (gt(close[i], prev)) {
      if (upSequence === 0)
        sequenceStartPrice = prev;
      upSequence += 1;
      downSequence = 0;
    } else if (lt(close[i], prev)) {
      if (downSequence === 0)
        sequenceStartPrice = prev;
      downSequence += 1;
      upSequence = 0;
    } else {
      if (upSequence > 0)
        upSequence = Math.max(0, upSequence - 1);
      if (downSequence > 0)
        downSequence = Math.max(0, downSequence - 1);
    }
    const currentSequence = upSequence > 0 ? upSequence : -downSequence;
    const perfectMoves = Math.max(upSequence, downSequence);
    if (upSequence === 1 || downSequence === 1)
      lastStart = i;
    const totalMoves = Math.abs(i - lastStart);
    const sequenceQuality = gt(totalMoves, 0) ? perfectMoves / totalMoves : 1;
    const priceExtension = (close[i] - sequenceStartPrice) / sequenceStartPrice * 100;
    const isExhausted = ge(Math.abs(currentSequence), cfg.maxSequence) || gt(Math.abs(priceExtension), cfg.resetThreshold * Math.abs(currentSequence));
    if (isExhausted) {
      upSequence = 0;
      downSequence = 0;
    }
    patternStrength[i] = currentSequence * sequenceQuality * (1 + Math.abs(priceExtension) / 10);
  }
  const sma5 = A(ta.sma(S(close.map((c, i) => i > 0 ? c - close[i - 1] : NaN)), 5));
  const enhancedSignal = patternStrength.map((p, i) => {
    const v = p + sma5[i] / close[i] * 100 * 10;
    return Number.isFinite(v) ? v : NaN;
  });
  const signal = A(ta.ema(S(enhancedSignal), cfg.smooth));
  const bull = cfg.bullishColor;
  const bear = cfg.bearishColor;
  const histBull = String(color.new(bull, cfg.columnTransparency));
  const histBear = String(color.new(bear, cfg.columnTransparency));
  const glowBull = String(color.new(bull, 85));
  const glowBear = String(color.new(bear, 85));
  const outerBull = String(color.new(bull, 98));
  const outerBear = String(color.new(bear, 98));
  const maxThreshold = cfg.maxSequence * 2;
  const shown = (i) => cfg.useConfirmedBars && !barIsConfirmed(i) ? NaN : signal[i];
  const plots = {
    plot0: bars.map((b, i) => ({ time: b.time, value: shown(i), color: gt(signal[i], 0) ? histBull : histBear })),
    plot1: bars.map((b, i) => ({ time: b.time, value: shown(i), color: gt(signal[i], 0) ? bull : bear })),
    plot2: bars.map((b, i) => ({ time: b.time, value: shown(i), color: gt(signal[i], 0) ? glowBull : glowBear })),
    plot3: bars.map((b, i) => ({ time: b.time, value: shown(i), color: gt(signal[i], 0) ? outerBull : outerBear })),
    plot4: bars.map((b) => ({ time: b.time, value: maxThreshold })),
    plot5: bars.map((b) => ({ time: b.time, value: 50 })),
    plot6: bars.map((b) => ({ time: b.time, value: -maxThreshold })),
    plot7: bars.map((b) => ({ time: b.time, value: -50 }))
  };
  const sig = (i) => i >= 0 ? signal[i] : NaN;
  const lagK = cfg.useConfirmedBars ? 1 : 0;
  const longF = [], shortF = [], obF = [], osF = [];
  for (let i = 0; i < n; i++) {
    const cs = sig(i - lagK);
    const cp = sig(i - lagK - 1);
    longF.push(gt(cs, 0) && le(cp, 0));
    shortF.push(le(cs, 0) && gt(cp, 0));
    obF.push(gt(cs, maxThreshold) && le(cp, maxThreshold));
    osF.push(lt(cs, -maxThreshold) && ge(cp, -maxThreshold));
  }
  const constant = (v) => new Array(n).fill(v);
  const barColors = cfg.colorCandles ? bars.map((b, i) => ({ time: b.time, color: gt(signal[i], 0) ? bull : bear })) : [];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    hlines: [{ value: 0, options: { title: "Neutral", color: color.gray, linestyle: "dotted", linewidth: 1 } }],
    fills: [
      // fill(p1, p2, maxThreshold, 50, color.new(bullish_color, 60), na)
      { plot1: "plot4", plot2: "plot5", options: { title: "Upper Zone" }, gradient: {
        topValue: constant(maxThreshold),
        bottomValue: constant(50),
        topColor: constant(String(color.new(bull, 60))),
        bottomColor: constant(null)
      } },
      // fill(p3, p4, -maxThreshold, -50, color.new(bearish_color, 60), na)
      { plot1: "plot6", plot2: "plot7", options: { title: "Lower Zone" }, gradient: {
        topValue: constant(-maxThreshold),
        bottomValue: constant(-50),
        topColor: constant(String(color.new(bear, 60))),
        bottomColor: constant(null)
      } }
    ],
    barColors,
    alerts: alertStates(alertConditions, bars, [longF, shortF, obF, osF])
  };
}
var alertConditions = [
  { id: "alert0", title: "SPS Long", message: "Sequential pattern strength turned positive" },
  { id: "alert1", title: "SPS Short", message: "Sequential pattern strength turned negative" },
  { id: "alert2", title: "SPS Overbought", message: "Sequential pattern strength crossed above overbought level" },
  { id: "alert3", title: "SPS Oversold", message: "Sequential pattern strength crossed below oversold level" }
];
var SequentialPatternStrength = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SequentialPatternStrength,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
