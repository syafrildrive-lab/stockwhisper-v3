import {
  WindowExtreme,
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwma-sma-delta-volatility.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  length: 14,
  sampleSize: 100,
  zScore: 2,
  showChannel: true
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "length", type: "int", title: "MAs Length", defval: 14, min: 3 },
  { id: "sampleSize", type: "int", title: "Statistical sample size", defval: 100, min: 20, max: 2e3, step: 1 },
  { id: "zScore", type: "float", title: "Z-score", defval: 2, min: 1, max: 3, step: 0.1 },
  { id: "showChannel", type: "bool", title: "Z-score channel", defval: true }
];
var CHANNEL_COLOR = String(color.new(color.gray, 70));
var plotConfig = [
  { id: "plot0", title: "Delta", color: "#2962FF", lineWidth: 1, style: "histogram" },
  { id: "plot1", title: "Lower Filter", color: CHANNEL_COLOR, lineWidth: 1, display: "pane" },
  { id: "plot2", title: "Upper Filter", color: CHANNEL_COLOR, lineWidth: 1, display: "pane" }
];
var metadata = {
  title: "VWMA/SMA Delta Volatility (Statistical Anomaly Detector)",
  shortTitle: "SAD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, sampleSize, zScore, showChannel } = cfg;
  const value = barSource(cfg.source);
  const silver = String(color.new(color.silver, 80));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        vwma: taStep.vwma(length),
        sma: new WindowSma(length),
        lo: new WindowExtreme(true, sampleSize),
        hi: new WindowExtreme(false, sampleSize),
        delta: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.vwma, s.sma, s.lo, s.hi];
      s.series = [s.delta, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const d = s.vwma.step(src, b.volume ?? NaN) - s.sma.step(src);
      s.delta[i] = d;
      const delta = s.delta;
      const first = i - sampleSize + 1;
      let count = 0;
      let sum = 0;
      for (let k = first; k <= i; k++) {
        const v = k >= 0 ? delta[k] : NaN;
        if (!Number.isNaN(v)) {
          count++;
          sum += v;
        }
      }
      const mean = count ? sum / count : NaN;
      let sq = 0;
      for (let k = first; k <= i; k++) {
        const v = k >= 0 ? delta[k] : NaN;
        if (!Number.isNaN(v))
          sq += (v - mean) * (v - mean);
      }
      const stdev = count ? Math.sqrt(sq / count) : NaN;
      const lowerFilter = mean - zScore * stdev;
      const upperFilter = mean + zScore * stdev;
      const lo = s.lo.step(d);
      const hi = s.hi.step(d);
      const scale = (x) => -100 + 200 * (x - lo) / Math.max(hi - lo, 1e-9);
      const c = lt(d, 0) && lt(d, lowerFilter) ? color.red : gt(d, 0) && gt(d, upperFilter) ? color.green : silver;
      const v0 = scale(d);
      s.plot0[i] = { time: b.time, value: Number.isFinite(v0) ? v0 : NaN, color: c };
      const v1 = scale(lowerFilter);
      s.plot1[i] = { time: b.time, value: showChannel && Number.isFinite(v1) ? v1 : NaN, color: CHANNEL_COLOR };
      const v2 = scale(upperFilter);
      s.plot2[i] = { time: b.time, value: showChannel && Number.isFinite(v2) ? v2 : NaN, color: CHANNEL_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 0, options: { title: "Base Line", color: String(color.new(color.orange, 50)), linestyle: "dotted" } }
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
var VwmaSmaDeltaVolatility = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VwmaSmaDeltaVolatility,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
