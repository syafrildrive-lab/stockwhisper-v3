import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cvd-divergence-background-by-hk.ts
var defaultInputs = {
  bearColor: "rgba(242, 54, 69, 0.15)",
  bullColor: "rgba(0, 230, 118, 0.15)"
};
var inputConfig = [
  {
    id: "bearColor",
    type: "color",
    title: "Bearish Div Background (Green Candle / Red CVD)",
    defval: "rgba(242, 54, 69, 0.15)",
    group: "Divergence Settings"
  },
  {
    id: "bullColor",
    type: "color",
    title: "Bullish Div Background (Red Candle / Green CVD)",
    defval: "rgba(0, 230, 118, 0.15)",
    group: "Divergence Settings"
  }
];
var plotConfig = [];
var metadata = {
  title: "CVD Divergence Background",
  shortTitle: "IOM CVD Div BG",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = { bgColors: [], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const rangeSize = b.high - b.low;
      const rawBuyVol = eq(rangeSize, 0) ? 0 : (b.close - b.low) / rangeSize * volume;
      const rawSellVol = eq(rangeSize, 0) ? 0 : (b.high - b.close) / rangeSize * volume;
      const delta = rawBuyVol - rawSellVol;
      const isGreenCandle = gt(b.close, b.open);
      const isRedCandle = lt(b.close, b.open);
      const isBearDiv = isGreenCandle && lt(delta, 0);
      const isBullDiv = isRedCandle && gt(delta, 0);
      if (isBullDiv)
        s.bgColors.push({ time: b.time, color: cfg.bullColor });
      else if (isBearDiv)
        s.bgColors.push({ time: b.time, color: cfg.bearColor });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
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
var CvdDivergenceBackground = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CvdDivergenceBackground,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
