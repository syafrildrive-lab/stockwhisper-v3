import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2026-09-adaptive-supersmoother.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  period: 20,
  rmsLength: 81
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "period", type: "int", title: "Base period", defval: 20, min: 2 },
  { id: "rmsLength", type: "int", title: "RMS length", defval: 81, min: 2 }
];
var plotConfig = [
  // Pine force_overlay = true: the two filters are drawn on the price pane
  { id: "plot0", title: "SuperSmoother", color: color.red, lineWidth: 1, forceOverlay: true },
  { id: "plot1", title: "Adaptive SuperSmoother", color: color.blue, lineWidth: 1, forceOverlay: true },
  { id: "plot2", title: "SS Base", color: color.red, lineWidth: 1 },
  { id: "plot3", title: "Adaptive SS Oscillator", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "TASC 2026.09 Adaptive SuperSmoother",
  shortTitle: "SS - Adaptive",
  overlay: false
};
var gt = (a, b) => a - b > 1e-10;
function superSmoother(src, res, i, p) {
  const w = 1.414 * Math.PI / p;
  const q = Math.exp(-w);
  const c1 = 2 * q * Math.cos(w);
  const c2 = q * q;
  const a0 = (1 - c1 + c2) / 2;
  let r = src[i];
  if (i >= 4)
    r = a0 * (src[i] + src[i - 1]) + c1 * res[i - 1] - c2 * res[i - 2];
  res[i] = r;
  return r;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const meanSq = new WindowSma(cfg.rmsLength);
      const s = {
        meanSq,
        src: [],
        ssBase: [],
        ss: [],
        ssAdaptive: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [meanSq],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.src, s.ssBase, s.ss, s.ssAdaptive, s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      s.src[i] = value(bars[i]) ?? NaN;
      const base = superSmoother(s.src, s.ssBase, i, cfg.period);
      const ss = superSmoother(s.src, s.ss, i, cfg.period);
      const d = i > 0 ? ss - s.ss[i - 1] : NaN;
      const roc1 = isNaN(d) ? 0 : d;
      const rocRMS = Math.sqrt(s.meanSq.step(roc1 * roc1) ?? NaN);
      let roc = 0;
      if (gt(rocRMS, 0))
        roc = Math.min(Math.abs(roc1 / rocRMS), 2);
      const factor = Math.pow(1 - 0.5 * roc, 2);
      const aPeriod = Math.max(Math.trunc(cfg.period * factor), 2);
      const adaptive = superSmoother(s.src, s.ssAdaptive, i, aPeriod);
      const time = bars[i].time;
      s.plot0[i] = { time, value: base, color: color.red };
      s.plot1[i] = { time, value: adaptive, color: color.blue };
      s.plot2[i] = { time, value: 0, color: color.red };
      s.plot3[i] = { time, value: adaptive - base, color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() }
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
var TascAdaptiveSuperSmoother = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TascAdaptiveSuperSmoother,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
