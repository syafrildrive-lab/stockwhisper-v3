import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/loacally-weighted-ma-direction-histogram.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 60,
  dir: 1,
  source: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "LWMA Length", defval: 60, min: 1 },
  { id: "dir", type: "int", title: "LWMA Direction Lookback", defval: 1, min: 1 },
  { id: "source", type: "source", title: "Source", defval: "close" }
];
var ABOVE = String(color.new(color.blue, 0));
var BELOW = String(color.new(color.yellow, 0));
var LINE = String(color.new(color.aqua, 0));
var plotConfig = [
  { id: "plot0", title: "MA Direction Histogram", color: ABOVE, lineWidth: 2, style: "columns" },
  { id: "plot1", title: "Plot LWMA", color: LINE, lineWidth: 1, display: "none", forceOverlay: true }
];
var metadata = {
  title: "Loacally Weighted MA (LWMA) Direction Histogram",
  shortTitle: "Loacally Weighted MA (LWMA) Direction Histogram",
  overlay: false
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.length;
  const value = barSource(cfg.source);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = { src: [], lwma: [], plot0: [], plot1: [], candles: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.src, s.lwma, s.plot0, s.plot1, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = s.src;
      src[i] = value(b);
      let totalWeight = 0;
      let weightedSum = 0;
      for (let k = 0; k <= len - 1; k++) {
        const w = len - k;
        totalWeight += w;
        weightedSum += (i - k >= 0 ? src[i - k] : NaN) * w;
      }
      const lwma = weightedSum / totalWeight;
      s.lwma[i] = lwma;
      const hist = i - cfg.dir >= 0 ? lwma - s.lwma[i - cfg.dir] : NaN;
      const col = ge(hist, 0) ? ABOVE : BELOW;
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: col,
        wickColor: col,
        borderColor: col,
        forceOverlay: true
      };
      s.plot0[i] = { time: b.time, value: fin(hist), color: col };
      s.plot1[i] = { time: b.time, value: fin(lwma), color: LINE };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        plotCandles: { histogramColoredCandles: s.candles.slice() }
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
var LoacallyWeightedMaDirectionHistogram = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LoacallyWeightedMaDirectionHistogram,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
