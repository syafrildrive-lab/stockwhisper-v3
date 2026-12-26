import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sine-weighted-moving-average.ts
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
  { id: "plot0", title: "SWMA", color: BULLISH, lineWidth: 2 }
];
var metadata = {
  title: "Sine Weighted Moving Average",
  shortTitle: "SWMA",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const value = barSource(cfg.src);
  const weights = [];
  let weightSum = 0;
  for (let i = 0; i < length; i++) {
    const weight = Math.sin((i + 1) * Math.PI / (length + 1));
    weights.push(weight);
    weightSum += weight;
  }
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        ma: [],
        maColors: [],
        plot0: [],
        candles: [],
        barColors: [],
        bgColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors, ...s.times];
      s.series = [s.src, s.ma, s.maColors, s.plot0, s.candles, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const src = s.src;
      src[b] = value(bars[b]);
      let sum = 0;
      for (let i = 0; i < length; i++) {
        const v = b - i >= 0 ? src[b - i] : NaN;
        sum += (isNaN(v) ? src[b] : v) * weights[i];
      }
      const ma = sum / weightSum;
      s.ma[b] = ma;
      const t = bars[b].time;
      const bull = b > 0 && gt(ma, s.ma[b - 1]);
      const maColor = cfg.highlightDirection ? bull ? BULLISH : BEARISH : NEUTRAL;
      s.maColors[b] = maColor;
      s.plot0[b] = { time: t, value: Number.isFinite(ma) ? ma : NaN, color: maColor };
      const prevColor = b > 0 ? s.maColors[b - 1] : "";
      const flags = [
        b > 0 && prevColor !== BULLISH && maColor === BULLISH,
        b > 0 && prevColor !== BEARISH && maColor === BEARISH,
        b > 0 && maColor !== prevColor
      ];
      for (let k = 0; k < 3; k++) {
        s.flags[k][b] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      if (cfg.applyBarColors)
        s.barColors.push({ time: t, color: bull ? BULLISH_BAR : BEARISH_BAR });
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
        s.bgColors.push({ time: t, color: bull ? BULLISH_BG : BEARISH_BG });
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
  { id: "alert0", title: "Bullish Color Change", message: "SWMA - Bullish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Bearish Color Change", message: "SWMA - Bearish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert2", title: "Any Color Change", message: "SWMA - Any Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var SineWeightedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SineWeightedMovingAverage,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
