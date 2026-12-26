import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-participation-ratio-mpr.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  smoothLength: 7
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "smoothLength", type: "int", title: "Smoothing Length", defval: 7, min: 1 }
];
var ABOVE = String(color.rgb(230, 56, 221));
var BELOW = String(color.rgb(85, 85, 80));
var plotConfig = [
  { id: "plot0", title: "Smoothed MPR", color: ABOVE, lineWidth: 3 }
];
var metadata = {
  title: "Market Participation Ratio-MPR(TechnoBlooms)",
  shortTitle: "MPR",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const priceMA = new WindowSma(cfg.length);
      const volumeMA = new WindowSma(cfg.length);
      const smooth = taStep.ema(cfg.smoothLength);
      const s = { priceMA, volumeMA, smooth, plot0: [], steps: [priceMA, volumeMA, smooth], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const volume = b.volume ?? NaN;
      const priceMA = s.priceMA.step(close);
      const volumeMA = s.volumeMA.step(volume);
      const mpr = close / priceMA * (volume / volumeMA) * 100;
      const v = s.smooth.step(mpr);
      const c = gt(v, 100) ? ABOVE : lt(v, 100) ? BELOW : color.gray;
      s.plot0[i] = { time: b.time, value: Number.isFinite(v) ? v : NaN, color: c };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: "#eceff5fb", linestyle: "dashed", linewidth: 1 } },
          { value: 100, options: { title: "Level 100", color: String(color.rgb(12, 250, 159)), linestyle: "dotted", linewidth: 2 } },
          { value: 50, options: { title: "Level 50", color: color.red, linestyle: "dotted", linewidth: 1 } }
        ]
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
var MarketParticipationRatioMpr = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketParticipationRatioMpr,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
