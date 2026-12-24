import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bollinger-adaptive-trend-navigator.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bollinger Adaptive Trend Bullish", message: "Bollinger Adaptive Trend Bullish Signal {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Bollinger Adaptive Trend Bearish", message: "Bollinger Adaptive Trend Bearish Signal {{exchange}}:{{ticker}}" }
];
var defaultInputs = {
  bbPeriod: 20,
  bbStdDev: 2,
  centerSmoothing: 5,
  adaptiveMultiplier: 1,
  volatilityPeriod: 14,
  volatilityMultiplier: 1.5,
  priceSource: "close",
  inputPreset: "Default",
  colorPreset: "Custom",
  bullColor: "#00ffaa",
  bearColor: "#ff0000",
  paintBars: false
};
var G_TREND = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Trend Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var G_VIS = "\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Visualization Settings \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
var inputConfig = [
  { id: "bbPeriod", type: "int", title: "Bollinger Band Period", defval: 20, min: 2, group: G_TREND },
  { id: "bbStdDev", type: "float", title: "BB Standard Deviation", defval: 2, min: 0.1, step: 0.1, group: G_TREND },
  { id: "centerSmoothing", type: "int", title: "Center Line Smoothing", defval: 5, min: 1, group: G_TREND },
  { id: "adaptiveMultiplier", type: "float", title: "Adaptive Multiplier", defval: 1, min: 0.1, step: 0.1, group: G_TREND },
  { id: "volatilityPeriod", type: "int", title: "Volatility Period", defval: 14, min: 1, group: G_TREND },
  { id: "volatilityMultiplier", type: "float", title: "Volatility Multiplier", defval: 1.5, min: 0.1, step: 0.1, group: G_TREND },
  { id: "priceSource", type: "source", title: "Price Source", defval: "close", group: G_TREND },
  { id: "inputPreset", type: "string", title: "Preconfigured Input Preset", defval: "Default", options: ["Default", "Scalping", "Swing Trading"], group: G_TREND },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Custom"], group: G_VIS },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00ffaa", group: G_VIS },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#ff0000", group: G_VIS },
  { id: "paintBars", type: "bool", title: "Color Candles", defval: false, group: G_VIS }
];
var plotConfig = [
  { id: "plot0", title: "Bollinger Adaptive Trend Line", color: "#ff0000", lineWidth: 4 },
  { id: "plot1", title: "Price", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Bollinger Adaptive Trend Navigator [QuantAlgo]",
  shortTitle: "Bollinger Adaptive Trend Navigator [QuantAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { bbPeriod, bbStdDev, centerSmoothing, adaptiveMultiplier, volatilityPeriod, volatilityMultiplier } = cfg;
  if (cfg.inputPreset === "Scalping") {
    [bbPeriod, bbStdDev, centerSmoothing, adaptiveMultiplier, volatilityPeriod, volatilityMultiplier] = [12, 1.8, 3, 1.5, 10, 1];
  } else if (cfg.inputPreset === "Swing Trading") {
    [bbPeriod, bbStdDev, centerSmoothing, adaptiveMultiplier, volatilityPeriod, volatilityMultiplier] = [30, 2.2, 8, 0.8, 20, 2.2];
  }
  const presets = {
    Classic: ["#00ff00", "#ff0000"],
    Aqua: ["#00bfff", "#ff8c00"],
    Cosmic: ["#ff1493", "#9932cc"],
    Custom: [cfg.bullColor, cfg.bearColor]
  };
  const [bullish, bearish] = presets[cfg.colorPreset] ?? presets.Custom;
  const value = barSource(cfg.priceSource);
  return {
    fullRunReason: () => isBarSource(cfg.priceSource) ? null : "source of another study",
    init() {
      const s = {
        mid: new WindowSma(bbPeriod),
        std: new WindowStdev(bbPeriod),
        center: taStep.ema(centerSmoothing),
        avgWidth: new WindowSma(bbPeriod),
        atr: taStep.atr(volatilityPeriod),
        trendLine: [],
        hl2: [],
        plot0: [],
        plot1: [],
        topColor: [],
        bottomColor: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { adaptiveTrend: NaN, tl: NaN, bull: false, bear: false },
        lists: [],
        series: []
      };
      s.steps = [s.mid, s.std, s.center, s.avgWidth, s.atr];
      s.lists = s.times;
      s.series = [s.trendLine, s.hl2, s.plot0, s.plot1, s.topColor, s.bottomColor, s.barColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = value(b);
      const bbMiddle = s.mid.step(src);
      const bbStd = s.std.step(src);
      const bbUpper = bbMiddle + bbStdDev * bbStd;
      const bbLower = bbMiddle - bbStdDev * bbStd;
      const smoothedCenter = s.center.step(bbMiddle);
      const bandWidth = bbUpper - bbLower;
      const avgBandWidth = s.avgWidth.step(bandWidth);
      const bbPosition = ne(bbUpper, bbLower) ? (src - bbLower) / (bbUpper - bbLower) : 0.5;
      const bandWidthRatio = ne(avgBandWidth, 0) ? bandWidth / avgBandWidth : 1;
      const adaptiveFactor = (bbPosition - 0.5) * 2 * adaptiveMultiplier * bandWidthRatio;
      const alpha = Math.max(0.01, Math.min(0.5, 2 / (bbPeriod + 1) * (1 + Math.abs(adaptiveFactor))));
      const prevAt = i === 0 ? src : v.adaptiveTrend;
      v.adaptiveTrend = alpha * src + (1 - alpha) * (isNaN(prevAt) ? src : prevAt);
      const trendValue = 0.7 * v.adaptiveTrend + 0.3 * smoothedCenter;
      const atr = s.atr.step(b.high, b.low, b.close);
      const deviation = atr * volatilityMultiplier;
      const upperBound = trendValue + deviation;
      const lowerBound = trendValue - deviation;
      const prev = i === 0 ? trendValue : v.tl;
      let tl = isNaN(prev) ? trendValue : prev;
      if (lt(upperBound, tl))
        tl = upperBound;
      if (gt(lowerBound, tl))
        tl = lowerBound;
      v.tl = tl;
      s.trendLine[i] = tl;
      const prevTl = i > 0 ? s.trendLine[i - 1] : NaN;
      const wasBull = v.bull;
      const wasBear = v.bear;
      if (gt(tl, prevTl)) {
        v.bull = true;
        v.bear = false;
      } else if (lt(tl, prevTl)) {
        v.bull = false;
        v.bear = true;
      }
      const bullFlag = v.bull && !wasBull;
      const bearFlag = v.bear && !wasBear;
      s.flags[0][i] = bullFlag;
      s.flags[1][i] = bearFlag;
      if (bullFlag)
        s.times[0].push(time);
      if (bearFlag)
        s.times[1].push(time);
      const current = v.bull ? bullish : bearish;
      const hl2 = (b.high + b.low) / 2;
      s.hl2[i] = hl2;
      if (cfg.paintBars)
        s.barColors[i] = { time, color: current };
      s.plot0[i] = { time, value: tl, color: current };
      s.plot1[i] = { time, value: hl2 };
      s.topColor[i] = null;
      s.bottomColor[i] = String(color.new(current, 20));
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(p_trend, p_price, hl2, trendLine, na, color.new(currentTrend, 20))
        fills: [{
          plot1: "plot0",
          plot2: "plot1",
          gradient: {
            topValue: s.hl2.slice(),
            bottomValue: s.trendLine.slice(),
            topColor: s.topColor.slice(),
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
var BollingerAdaptiveTrendNavigator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BollingerAdaptiveTrendNavigator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
