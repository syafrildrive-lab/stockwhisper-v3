import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-trend-navigator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiPeriod: 14,
  rsiSmoothing: 5,
  trendPeriod: 21,
  rsiSensitivity: 0.5,
  atrPeriod: 14,
  atrMultiplier: 1.5,
  priceSource: "close",
  colorPreset: "Custom",
  bullColor: "#00ffaa",
  bearColor: "#ff0000",
  paintBars: false
};
var TREND = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Trend Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var VISUAL = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Visualization Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var inputConfig = [
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 14, min: 2, group: TREND },
  { id: "rsiSmoothing", type: "int", title: "RSI Smoothing", defval: 5, min: 1, group: TREND },
  { id: "trendPeriod", type: "int", title: "Base Trend Period", defval: 21, min: 2, group: TREND },
  { id: "rsiSensitivity", type: "float", title: "RSI Sensitivity", defval: 0.5, min: 0.1, max: 2, step: 0.1, group: TREND },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 14, min: 1, group: TREND },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 1.5, min: 0.1, step: 0.1, group: TREND },
  { id: "priceSource", type: "source", title: "Price Source", defval: "close", group: TREND },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Custom"], group: VISUAL },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00ffaa", group: VISUAL },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#ff0000", group: VISUAL },
  { id: "paintBars", type: "bool", title: "Color Candles", defval: false, group: VISUAL }
];
var plotConfig = [
  { id: "plot0", title: "RSI Trend Line", color: "#00ffaa", lineWidth: 4 },
  { id: "plot1", title: "Price", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "RSI Trend Navigator [QuantAlgo]",
  shortTitle: "RSI Trend Navigator [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.priceSource);
  const [bullCol, bearCol] = cfg.colorPreset === "Classic" ? ["#00ff00", "#ff0000"] : cfg.colorPreset === "Aqua" ? ["#00bfff", "#ff8c00"] : cfg.colorPreset === "Cosmic" ? ["#ff1493", "#9932cc"] : [cfg.bullColor, cfg.bearColor];
  const fastAlpha = 2 / (cfg.trendPeriod * 0.5 + 1);
  const slowAlpha = 2 / (cfg.trendPeriod * 1.5 + 1);
  return {
    fullRunReason: () => isBarSource(cfg.priceSource) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiPeriod);
      const ema = taStep.ema(cfg.rsiSmoothing);
      const atr14 = taStep.atr(14);
      const atr = taStep.atr(cfg.atrPeriod);
      const s = {
        rsi,
        ema,
        atr14,
        atr,
        trendLine: [],
        hl2: [],
        bottomColor: [],
        lineData: [],
        priceData: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [rsi, ema, atr14, atr],
        vars: { adaptiveTrend: NaN, line: NaN, isBullish: false, isBearish: false },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.trendLine, s.hl2, s.bottomColor, s.lineData, s.priceData, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const src = value(b);
      const smoothedRSI = s.ema.step(s.rsi.step(src));
      const atr14 = s.atr14.step(b.high, b.low, b.close);
      const atr = s.atr.step(b.high, b.low, b.close);
      const normalizedRSI = (smoothedRSI - 50) / 50;
      const rsiAdjustment = normalizedRSI * atr14 * cfg.rsiSensitivity;
      const adaptiveAlpha = gt(smoothedRSI, 50) ? fastAlpha : slowAlpha;
      const prev = i === 0 || isNaN(v.adaptiveTrend) ? src : v.adaptiveTrend;
      v.adaptiveTrend = adaptiveAlpha * src + (1 - adaptiveAlpha) * prev;
      const rsiTrendValue = v.adaptiveTrend + rsiAdjustment;
      const deviation = atr * cfg.atrMultiplier;
      const upperBound = rsiTrendValue + deviation;
      const lowerBound = rsiTrendValue - deviation;
      let line = v.line;
      if (isNaN(line))
        line = rsiTrendValue;
      if (lt(upperBound, line))
        line = upperBound;
      if (gt(lowerBound, line))
        line = lowerBound;
      v.line = line;
      s.trendLine[i] = line;
      const prevLine = i > 0 ? s.trendLine[i - 1] : NaN;
      const wasBullish = v.isBullish;
      const wasBearish = v.isBearish;
      if (gt(line, prevLine)) {
        v.isBullish = true;
        v.isBearish = false;
      } else if (lt(line, prevLine)) {
        v.isBullish = false;
        v.isBearish = true;
      }
      const bullTurn = v.isBullish && !wasBullish;
      const bearTurn = v.isBearish && !wasBearish;
      const currentTrend = v.isBullish ? bullCol : bearCol;
      const hl2 = (b.high + b.low) / 2;
      s.hl2[i] = hl2;
      s.bottomColor[i] = String(color.new(currentTrend, 20));
      s.lineData[i] = { time: b.time, value: line, color: currentTrend };
      s.priceData[i] = { time: b.time, value: hl2 };
      s.barColors[i] = { time: b.time, color: currentTrend };
      s.flags[0][i] = bullTurn;
      s.flags[1][i] = bearTurn;
      if (bullTurn)
        s.times[0].push(b.time);
      if (bearTurn)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lineData.slice(),
          plot1: s.priceData.slice()
        },
        fills: [{
          // fill(p_trend, p_price, hl2, trendLine, na, color.new(currentTrend, 20))
          plot1: "plot0",
          plot2: "plot1",
          gradient: {
            topValue: s.hl2.slice(),
            bottomValue: s.trendLine.slice(),
            topColor: new Array(n).fill(null),
            bottomColor: s.bottomColor.slice()
          }
        }],
        barColors: cfg.paintBars ? s.barColors.slice() : [],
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
  { id: "alert0", title: "RSI Trend Bullish", message: "RSI Trend Bullish Signal {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "RSI Trend Bearish", message: "RSI Trend Bearish Signal {{exchange}}:{{ticker}}" }
];
var RSITrendNavigator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RSITrendNavigator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
