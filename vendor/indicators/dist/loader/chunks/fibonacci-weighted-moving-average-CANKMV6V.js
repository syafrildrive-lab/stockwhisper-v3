import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-weighted-moving-average.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  src: "close",
  highlightDirection: true,
  applyBarColors: true,
  applyBgColors: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "highlightDirection", type: "bool", title: "Highlight Direction", defval: true },
  { id: "applyBarColors", type: "bool", title: "Apply Bar Colors", defval: true },
  { id: "applyBgColors", type: "bool", title: "Apply Background Colors", defval: false }
];
var BULLISH = "#09b71e";
var BEARISH = "#e91e63";
var NEUTRAL = "#512da8";
var BULLISH_BAR = String(color.new(BULLISH, 50));
var BEARISH_BAR = String(color.new(BEARISH, 50));
var BULLISH_BG = String(color.new(BULLISH, 88));
var BEARISH_BG = String(color.new(BEARISH, 88));
var plotConfig = [
  { id: "plot0", title: "FWMA", color: BULLISH, lineWidth: 2 }
];
var metadata = {
  title: "Fibonacci Weighted Moving Average",
  shortTitle: "FWMA",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const weights = [];
  let weightSum = 0;
  let prev = 0;
  let curr = 1;
  for (let i = 1; i <= cfg.length; i++) {
    weights.push(curr);
    weightSum += curr;
    const nextFib = prev + curr;
    prev = curr;
    curr = nextFib;
  }
  weights.reverse();
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        ma: [],
        maColor: [],
        plot0: [],
        barColors: [],
        bgColors: [],
        candles: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.src, s.ma, s.maColor, s.plot0, s.candles, ...s.flags];
      if (cfg.applyBarColors)
        s.series.push(s.barColors);
      if (cfg.applyBgColors)
        s.series.push(s.bgColors);
      return s;
    },
    bar(s, b, bars) {
      const src = s.src;
      src[b] = value(bars[b]);
      let sum = 0;
      for (let i = 0; i < cfg.length; i++) {
        const v = b - i >= 0 ? src[b - i] : NaN;
        sum += (isNaN(v) ? src[b] : v) * weights[i];
      }
      const ma = sum / weightSum;
      s.ma[b] = ma;
      const t = bars[b].time;
      const bull = b > 0 && gt(ma, s.ma[b - 1]);
      const maColor = cfg.highlightDirection ? bull ? BULLISH : BEARISH : NEUTRAL;
      s.maColor[b] = maColor;
      s.plot0[b] = { time: t, value: Number.isFinite(ma) ? ma : NaN, color: maColor };
      const prevColor = b > 0 ? s.maColor[b - 1] : "";
      const flag = (k, f) => {
        s.flags[k][b] = f;
        if (f)
          s.times[k].push(t);
      };
      flag(0, b > 0 && prevColor !== BULLISH && maColor === BULLISH);
      flag(1, b > 0 && prevColor !== BEARISH && maColor === BEARISH);
      flag(2, b > 0 && maColor !== prevColor);
      if (cfg.applyBarColors)
        s.barColors[b] = { time: t, color: bull ? BULLISH_BAR : BEARISH_BAR };
      const bar = bars[b];
      s.candles[b] = {
        time: t,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        close: bar.close,
        color: "transparent",
        borderColor: "transparent",
        wickColor: cfg.applyBarColors ? bull ? BULLISH : BEARISH : "transparent"
      };
      if (cfg.applyBgColors)
        s.bgColors[b] = { time: t, color: bull ? BULLISH_BG : BEARISH_BG };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        plotCandles: { wickCandles: s.candles.slice() },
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
  { id: "alert0", title: "Bullish Color Change", message: "FWMA - Bullish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Bearish Color Change", message: "FWMA - Bearish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert2", title: "Any Color Change", message: "FWMA - Any Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var FibonacciWeightedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FibonacciWeightedMovingAverage,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
