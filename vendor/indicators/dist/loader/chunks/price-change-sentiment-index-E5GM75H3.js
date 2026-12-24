import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-change-sentiment-index.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  smoothingPeriod: 3,
  showBgColor: true,
  overSold: 25,
  overBought: 75
};
var inputConfig = [
  { id: "smoothingPeriod", type: "int", title: "Smoothing Period", defval: 3, min: 1 },
  { id: "showBgColor", type: "bool", title: "Show Background Colors", defval: true },
  { id: "overSold", type: "float", title: "Oversold Level", defval: 25, min: 0, max: 100 },
  { id: "overBought", type: "float", title: "Overbought Level", defval: 75, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Price Change Sentiment", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Price Change Sentiment Index [tradeviZion]",
  shortTitle: "P-SentIdx",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const overBg = String(color.new(color.red, 90));
  const underBg = String(color.new(color.green, 90));
  return {
    init() {
      const sma = new WindowSma(cfg.smoothingPeriod);
      const s = { sma, plot0: [], bgColors: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const changePct = i > 0 ? (b.close - bars[i - 1].close) / (b.high - b.low) : NaN;
      const normalized = 50 + changePct * 50;
      const clamped = Math.min(Math.max(normalized, 0), 100);
      const smoothed = s.sma.step(clamped);
      s.plot0[i] = { time: b.time, value: smoothed };
      if (cfg.showBgColor) {
        if (ge(smoothed, cfg.overBought))
          s.bgColors.push({ time: b.time, color: overBg });
        else if (le(smoothed, cfg.overSold))
          s.bgColors.push({ time: b.time, color: underBg });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: cfg.overBought, options: { title: "Overbought", color: color.red, linestyle: "dashed" } },
          { value: cfg.overSold, options: { title: "Oversold", color: color.green, linestyle: "dashed" } },
          { value: 50, options: { title: "Midline", color: color.gray, linestyle: "dotted" } }
        ],
        bgColors: s.bgColors.slice()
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
var PriceChangeSentimentIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PriceChangeSentimentIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
