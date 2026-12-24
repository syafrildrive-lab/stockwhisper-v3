import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/henderson-weighted-moving-average.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 7,
  src: "close",
  highlightDirection: true,
  applyBarColors: true,
  applyBgColors: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 7, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  {
    id: "highlightDirection",
    type: "bool",
    title: "Highlight Direction",
    defval: true,
    tooltip: "Colors the HWMA according to its direction:\n\u2022 Green = rising\n\u2022 Pink = falling"
  },
  {
    id: "applyBarColors",
    type: "bool",
    title: "Apply Bar Colors",
    defval: true,
    tooltip: "Colors price bars according to the HWMA direction:\n\u2022 Bullish color = rising HWMA\n\u2022 Bearish color = falling HWMA"
  },
  {
    id: "applyBgColors",
    type: "bool",
    title: "Apply Background Colors",
    defval: false,
    tooltip: "Colors the chart background according to the HWMA direction:\n\u2022 Bullish color = rising HWMA\n\u2022 Bearish color = falling HWMA"
  }
];
var BULLISH = "#09b71e";
var BEARISH = "#e91e63";
var NEUTRAL = "#512da8";
var BULLISH_BAR = String(color.new(BULLISH, 50));
var BEARISH_BAR = String(color.new(BEARISH, 50));
var BULLISH_BG = String(color.new(BULLISH, 88));
var BEARISH_BG = String(color.new(BEARISH, 88));
var plotConfig = [
  { id: "plot0", title: "HWMA", color: BULLISH, lineWidth: 2 }
];
var metadata = {
  title: "Henderson Weighted Moving Average",
  shortTitle: "HWMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function hwmaWeight(m, j) {
  const m1 = m + 1;
  const m2 = m + 2;
  const m3 = m + 3;
  const powj2 = j * j;
  const powm22 = m2 * m2;
  const numerator = 315 * (m1 * m1 - powj2) * (powm22 - powj2) * (m3 * m3 - powj2) * (3 * powm22 - 11 * powj2 - 16);
  const denominator = 8 * m2 * (powm22 - 1) * (4 * powm22 - 1) * (4 * powm22 - 9) * (4 * powm22 - 25);
  return ne(denominator, 0) ? numerator / denominator : 0;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const weights = [];
  let weightSum = 0;
  const termMult = (cfg.length - 1) / 2;
  for (let i = 0; i <= cfg.length - 1; i++) {
    const weight = hwmaWeight(termMult, i - termMult);
    weights.push(weight);
    weightSum += weight;
  }
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        src: [],
        ma: [],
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
      s.series = [s.src, s.ma, s.plot0, s.candles, ...s.flags];
      s.lists = [s.barColors, s.bgColors, ...s.times];
      return s;
    },
    bar(s, b, bars) {
      const src = s.src;
      src[b] = value(bars[b]);
      let sum = 0;
      for (let i = 0; i <= cfg.length - 1; i++) {
        const v = b - i >= 0 ? src[b - i] : NaN;
        sum += (isNaN(v) ? src[b] : v) * weights[i];
      }
      const ma = ne(weightSum, 0) ? sum / weightSum : src[b];
      s.ma[b] = ma;
      const t = bars[b].time;
      const bull = b > 0 && gt(ma, s.ma[b - 1]);
      const maColor = cfg.highlightDirection ? bull ? BULLISH : BEARISH : NEUTRAL;
      s.plot0[b] = { time: t, value: Number.isFinite(ma) ? ma : NaN, color: maColor };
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
      const prev = b > 0 ? s.plot0[b - 1].color : "";
      const flags = [
        b > 0 && prev !== BULLISH && maColor === BULLISH,
        b > 0 && prev !== BEARISH && maColor === BEARISH,
        b > 0 && maColor !== prev
      ];
      for (let k = 0; k < 3; k++) {
        s.flags[k][b] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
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
  { id: "alert0", title: "Bullish Color Change", message: "HWMA - Bullish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Bearish Color Change", message: "HWMA - Bearish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert2", title: "Any Color Change", message: "HWMA - Any Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var HendersonWeightedMovingAverage = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  HendersonWeightedMovingAverage,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
