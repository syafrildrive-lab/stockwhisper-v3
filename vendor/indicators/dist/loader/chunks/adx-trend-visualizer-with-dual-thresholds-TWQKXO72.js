import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-trend-visualizer-with-dual-thresholds.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  adxLength: 14,
  lowerThreshold: 15,
  upperThreshold: 25
};
var inputConfig = [
  { id: "adxLength", type: "int", title: "ADX Length", defval: 14 },
  { id: "lowerThreshold", type: "int", title: "Weak Trend Threshold", defval: 15 },
  { id: "upperThreshold", type: "int", title: "Strong Trend Threshold", defval: 25 }
];
var plotConfig = [
  { id: "plot0", title: "ADX", color: color.yellow, lineWidth: 2 },
  { id: "plot1", title: "+DI", color: color.teal, lineWidth: 1, display: "none" },
  { id: "plot2", title: "-DI", color: color.orange, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "ADX Trend Visualizer with Dual Thresholds",
  shortTitle: "ADX Trend Visualizer with Dual Thresholds",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.adxLength;
  return {
    init() {
      const s = {
        tr: taStep.tr(true),
        trur: taStep.rma(len),
        plusRma: taStep.rma(len),
        minusRma: taStep.rma(len),
        adx: taStep.rma(len),
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.tr, s.trur, s.plusRma, s.minusRma, s.adx];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const prev = i > 0 ? bars[i - 1] : null;
      const up = prev ? Math.max(b.high - prev.high, 0) : NaN;
      const down = prev ? Math.max(-(b.low - prev.low), 0) : NaN;
      const plusDM = gt(up, down) && gt(up, 0) ? up : 0;
      const minusDM = gt(down, up) && gt(down, 0) ? down : 0;
      const trur = s.trur.step(s.tr.step(b.high, b.low, b.close));
      const plusRma = s.plusRma.step(plusDM);
      const minusRma = s.minusRma.step(minusDM);
      const plusDI = 100 * plusRma / trur;
      const minusDI = 100 * minusRma / trur;
      const dx = 100 * Math.abs(plusDI - minusDI) / (plusDI + minusDI);
      const adx = s.adx.step(dx);
      const c = gt(adx, cfg.upperThreshold) ? color.green : lt(adx, cfg.lowerThreshold) ? color.red : color.yellow;
      s.plot0[i] = { time, value: fin(adx), color: c };
      s.plot1[i] = { time, value: fin(plusDI), color: color.teal };
      s.plot2[i] = { time, value: fin(minusDI), color: color.orange };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: cfg.lowerThreshold, options: { title: "Lower Threshold", color: color.red, linestyle: "dotted" } },
          { value: cfg.upperThreshold, options: { title: "Upper Threshold", color: color.green, linestyle: "dotted" } }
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
var AdxTrendVisualizerWithDualThresholds = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdxTrendVisualizerWithDualThresholds,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
