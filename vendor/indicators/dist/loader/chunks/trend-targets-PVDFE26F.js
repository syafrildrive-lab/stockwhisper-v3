import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/trend-targets.ts
import { ta, str, color, Series } from "oakscriptjs";
var defaultInputs = {
  stFactor: 12,
  stAtrPeriod: 90,
  wmaLength: 40,
  emaLength: 14,
  contFactor: 3,
  showTp: true,
  atrPeriod: 14,
  slMultiplier: 5,
  tp1Multiplier: 0.5,
  tp2Multiplier: 1,
  tp3Multiplier: 1.5,
  green: "#00FFBB",
  red: "#FF1100"
};
var inputConfig = [
  { id: "stFactor", type: "float", title: "Supertrend Factor", defval: 12, min: 1, step: 0.5, group: "Trend Settings" },
  { id: "stAtrPeriod", type: "int", title: "Supertrend ATR Period", defval: 90, min: 1, group: "Trend Settings" },
  { id: "wmaLength", type: "int", title: "WMA Length", defval: 40, min: 1, group: "Trend Settings" },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 14, min: 1, group: "Trend Settings" },
  { id: "contFactor", type: "int", title: "Confirmation count", defval: 3, min: 1, group: "Rejection Settings" },
  { id: "showTp", type: "bool", title: "Show Take Profit Levels", defval: true, group: "Targets" },
  { id: "atrPeriod", type: "int", title: "Volatility (ATR) period", defval: 14, min: 1, group: "Targets" },
  { id: "slMultiplier", type: "float", title: "Stop Loss ATR Multiplier", defval: 5, min: 0.1, step: 0.1, group: "Targets" },
  { id: "tp1Multiplier", type: "float", title: "TP1 Multiplier", defval: 0.5, min: 0.1, step: 0.1, group: "Targets" },
  { id: "tp2Multiplier", type: "float", title: "TP2 Multiplier", defval: 1, min: 0.1, step: 0.1, group: "Targets" },
  { id: "tp3Multiplier", type: "float", title: "TP3 Multiplier", defval: 1.5, min: 0.1, step: 0.1, group: "Targets" },
  { id: "green", type: "color", title: "Bullish Color", defval: "#00FFBB", group: "Appearance" },
  { id: "red", type: "color", title: "Bearish Color", defval: "#FF1100", group: "Appearance" }
];
var plotConfig = [
  { id: "plot0", title: "Baseline", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Trend Targets [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Trend Targets",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { green, red } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const nz = (v) => Number.isNaN(v) ? 0 : v;
  const volatility = A(ta.atr(bars, cfg.atrPeriod));
  const atr = A(ta.atr(bars, cfg.stAtrPeriod));
  const mid = new Array(n);
  let lowerPrev = NaN;
  let upperPrev = NaN;
  for (let i = 0; i < n; i++) {
    const src = (bars[i].high + bars[i].low) / 2;
    let upperBand = src + cfg.stFactor * atr[i];
    let lowerBand = src - cfg.stFactor * atr[i];
    const prevLowerBand = nz(lowerPrev);
    const prevUpperBand = nz(upperPrev);
    const close1 = i > 0 ? bars[i - 1].close : NaN;
    lowerBand = gt(lowerBand, prevLowerBand) || lt(close1, prevLowerBand) ? lowerBand : prevLowerBand;
    upperBand = lt(upperBand, prevUpperBand) || gt(close1, prevUpperBand) ? upperBand : prevUpperBand;
    lowerPrev = lowerBand;
    upperPrev = upperBand;
    mid[i] = (lowerBand + upperBand) / 2;
  }
  const tLSeries = ta.ema(ta.wma(Series.fromArray(bars, mid), cfg.wmaLength), cfg.emaLength);
  const tL = A(tLSeries);
  const turnUp = ta.crossover(tLSeries, tLSeries.offset(1)).toArray();
  const turnDown = ta.crossunder(tLSeries, tLSeries.offset(1)).toArray();
  const trend = new Array(n);
  {
    let t = 0;
    for (let i = 0; i < n; i++) {
      if (turnUp[i])
        t = 1;
      if (turnDown[i])
        t = -1;
      trend[i] = t;
    }
  }
  const trendSeries = Series.fromArray(bars, trend);
  const zero = Series.fromArray(bars, new Array(n).fill(0));
  const trendCross = ta.cross(trendSeries, zero).toArray();
  const longSignal = ta.crossover(trendSeries, zero).toArray();
  const shortSignal = ta.crossunder(trendSeries, zero).toArray();
  const up50 = String(color.new(green, 50));
  const down50 = String(color.new(red, 50));
  const green80 = String(color.new(green, 80));
  const red80 = String(color.new(red, 80));
  const markers = [];
  const barColors = [];
  const plot0 = [];
  const mintick = mintickOf(chart);
  const priceText = (v) => str.tostring(v, "mintick", mintick);
  let rejcount = 0;
  let levels = [];
  let slLvl = 0;
  let tpLvl = [0, 0, 0];
  const slArr = new Array(n);
  const tpArr = [new Array(n), new Array(n), new Array(n)];
  for (let i = 0; i < n; i++) {
    const { high, low, close, time } = bars[i];
    const tr = trend[i];
    const straddle = gt(high, tL[i]) && lt(low, tL[i]);
    const bullishrej = tr === 1 && straddle;
    const bearishrej = tr === -1 && straddle;
    if (bullishrej || bearishrej)
      rejcount += 1;
    if (trendCross[i] || !(bullishrej || bearishrej) && rejcount > 0)
      rejcount = 0;
    const shown = !Number.isNaN(tL[i]) && tL[i] !== 0;
    if (rejcount > cfg.contFactor && tr === 1 && shown) {
      markers.push({ time, position: "belowBar", shape: "circle", color: "transparent", text: "\u25B2", textColor: green, size: "tiny" });
    }
    if (rejcount > cfg.contFactor && tr === -1 && shown) {
      markers.push({ time, position: "aboveBar", shape: "circle", color: "transparent", text: "\u25BC", textColor: red, size: "tiny" });
    }
    plot0.push({ time, value: tL[i], color: tr === 1 ? up50 : down50 });
    barColors.push({ time, color: tr === 1 ? up50 : down50 });
    if (turnUp[i] && !Number.isNaN(tL[i])) {
      markers.push({ time, position: "atPriceBottom", price: tL[i], shape: "labelUp", color: green, size: "small" });
    }
    if (turnDown[i] && !Number.isNaN(tL[i])) {
      markers.push({ time, position: "atPriceTop", price: tL[i], shape: "labelDown", color: red, size: "small" });
    }
    const setLevels = (long) => {
      const sl = long ? low - volatility[i] * cfg.slMultiplier : high + volatility[i] * cfg.slMultiplier;
      const dist = Math.abs(close - sl);
      const sign = long ? 1 : -1;
      const tp = [cfg.tp1Multiplier, cfg.tp2Multiplier, cfg.tp3Multiplier].map((m) => close + sign * dist * m);
      slLvl = sl;
      tpLvl = tp;
      const level = (y, c, text) => ({ x1: i, x2: i, labelX: i, y, color: c, text });
      levels = [
        level(close, long ? green : red, "Entry \u25B8 " + priceText(close)),
        level(sl, red80, "\u2718 SL \u25B8 " + priceText(sl)),
        level(tp[0], green80, " \u2714 TP1 \u25B8 " + priceText(tp[0])),
        level(tp[1], green80, " \u2714 TP2 \u25B8 " + priceText(tp[1])),
        level(tp[2], green80, " \u2714 TP3 \u25B8 " + priceText(tp[2]))
      ];
    };
    const extend = (x) => {
      for (const l of levels) {
        l.x2 = x;
        l.labelX = x;
      }
    };
    if (longSignal[i] && cfg.showTp)
      setLevels(true);
    else
      extend(i);
    if (shortSignal[i] && cfg.showTp)
      setLevels(false);
    else
      extend(i + 40);
    slArr[i] = slLvl;
    for (let k = 0; k < 3; k++)
      tpArr[k][i] = tpLvl[k];
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lines = levels.map((l) => ({ time1: T(l.x1), price1: l.y, time2: T(l.x2), price2: l.y, color: l.color, width: 3 }));
  const labels = levels.map((l) => ({
    time: T(l.labelX),
    price: l.y,
    text: l.text,
    style: "label_left",
    color: l.color,
    textColor: "#FFFFFF"
  }));
  const linefills = levels.length ? [
    { line1: lines[0], line2: lines[1], color: String(color.new(color.red, 95)) },
    { line1: lines[0], line2: lines[4], color: String(color.new(color.green, 95)) }
  ] : [];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers,
    barColors,
    lines,
    labels,
    linefills,
    alerts: alertStates(alertConditions, bars, (() => {
      const closeA = bars.map((b) => b.close);
      const highOver = crossedOver(bars.map((b) => b.high), slArr);
      const lowUnder = crossedUnder(bars.map((b) => b.low), slArr);
      return [
        // ta.crossover(close, SL) / ta.crossunder(close, SL)
        crossedOver(closeA, slArr),
        crossedUnder(closeA, slArr),
        // ta.crossover(high, SL) and close < SL / ta.crossunder(low, SL) and close > SL
        highOver.map((x, i) => x && closeA[i] < slArr[i]),
        lowUnder.map((x, i) => x && closeA[i] > slArr[i]),
        // ta.crossover(close, TP1_lvl) / TP2_lvl / TP3_lvl
        crossedOver(closeA, tpArr[0]),
        crossedOver(closeA, tpArr[1]),
        crossedOver(closeA, tpArr[2])
      ];
    })())
  };
}
var alertConditions = [
  { id: "alert0", title: "Trend Change: Bullish", message: "Price crossed above SL - Potential Bullish Trend" },
  { id: "alert1", title: "Trend Change: Bearish", message: "Price crossed below SL - Potential Bearish Trend" },
  { id: "alert2", title: "Rejection: Bearish", message: "Price rejected at SL - Bearish Rejection" },
  { id: "alert3", title: "Rejection: Bullish", message: "Price rejected at SL - Bullish Rejection" },
  { id: "alert4", title: "TP1 Hit", message: "Price reached TP1 level" },
  { id: "alert5", title: "TP2 Hit", message: "Price reached TP2 level" },
  { id: "alert6", title: "TP3 Hit", message: "Price reached TP3 level" }
];
var TrendTargets = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendTargets,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
