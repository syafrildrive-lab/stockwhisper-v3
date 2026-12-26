import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sharp-modified-moving-average.ts
import { taStep, getSourceSeries, color } from "oakscriptjs";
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
  { id: "plot0", title: "SHMMA", color: BULLISH, lineWidth: 2 }
];
var metadata = {
  title: "Sharp Modified Moving Average",
  shortTitle: "SHMMA",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const barValue = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(bars) {
      const wma = taStep.wma();
      const sma = new WindowSma(cfg.length);
      const s = {
        wma,
        sma,
        ext: isBarSource(cfg.src) ? null : getSourceSeries(bars, cfg.src).toArray().map((v) => v ?? NaN),
        plot0: [],
        barColors: [],
        bgColors: [],
        candles: [],
        flags: [[], [], []],
        steps: [wma, sma],
        vars: { prevMa: NaN, prevColor: "" },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.bgColors];
      s.series = [s.plot0, s.candles, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const v = s.vars;
      const bar = bars[b];
      const t = bar.time;
      const src = s.ext ? s.ext[b] : barValue(bar);
      const ma = 3 * s.wma.step(src, cfg.length) - 2 * s.sma.step(src);
      const bull = b > 0 && gt(ma, v.prevMa);
      const maColor = cfg.highlightDirection ? bull ? BULLISH : BEARISH : NEUTRAL;
      s.plot0[b] = { time: t, value: Number.isFinite(ma) ? ma : NaN, color: maColor };
      const prevColor = v.prevColor;
      s.flags[0][b] = b > 0 && prevColor !== BULLISH && maColor === BULLISH;
      s.flags[1][b] = b > 0 && prevColor !== BEARISH && maColor === BEARISH;
      s.flags[2][b] = b > 0 && maColor !== prevColor;
      v.prevColor = maColor;
      v.prevMa = ma;
      if (cfg.applyBarColors)
        s.barColors.push({ time: t, color: bull ? BULLISH_BAR : BEARISH_BAR });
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
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        plotCandles: { wickCandles: s.candles.slice() },
        alerts: alertStates(alertConditions, bars, s.flags)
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
  { id: "alert0", title: "Bullish Color Change", message: "SHMMA - Bullish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Bearish Color Change", message: "SHMMA - Bearish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert2", title: "Any Color Change", message: "SHMMA - Any Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var SharpModifiedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SharpModifiedMovingAverage,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
