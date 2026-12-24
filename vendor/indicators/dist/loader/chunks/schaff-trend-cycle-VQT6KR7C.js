import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/schaff-trend-cycle.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  fastLength: 23,
  slowLength: 50,
  factor: 0.5,
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 10, min: 1 },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 23, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 50, min: 1 },
  { id: "factor", type: "float", title: "Factor", defval: 0.5, min: 0.01, max: 1, step: 0.01 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var STC_RED = "#FF0000";
var plotConfig = [
  { id: "plot0", title: "Schaff_TC", color: STC_RED, lineWidth: 1 }
];
var metadata = {
  title: "Schaff Trend Cycle",
  shortTitle: "STC",
  /** study(..., overlay=true): the original draws on the price chart */
  overlay: true
};
function windowExtreme(a, i, len, max) {
  if (i - len + 1 < 0)
    return NaN;
  let out = NaN;
  for (let k = i - len + 1; k <= i; k++) {
    const v = a[k];
    if (Number.isNaN(v))
      continue;
    if (Number.isNaN(out) || (max ? v > out : v < out))
      out = v;
  }
  return out;
}
function study(inputs) {
  const { length, fastLength, slowLength, factor, src } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(fastLength);
      const slow = taStep.ema(slowLength);
      const s = {
        fast,
        slow,
        m: [],
        pf: [],
        stc: [],
        plot0: [],
        steps: [fast, slow],
        vars: { f1: 0, f2: 0 },
        lists: [],
        series: []
      };
      s.series = [s.m, s.pf, s.stc, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const { m, pf, stc } = s;
      const v = source(bars[i]);
      m[i] = (s.fast.step(v) ?? NaN) - (s.slow.step(v) ?? NaN);
      const vars = s.vars;
      const v1 = windowExtreme(m, i, length, false);
      const v2 = windowExtreme(m, i, length, true) - v1;
      vars.f1 = v2 > 0 ? (m[i] - v1) / v2 * 100 : vars.f1;
      pf[i] = i === 0 || Number.isNaN(pf[i - 1]) ? vars.f1 : pf[i - 1] + factor * (vars.f1 - pf[i - 1]);
      const v3 = windowExtreme(pf, i, length, false);
      const v4 = windowExtreme(pf, i, length, true) - v3;
      vars.f2 = v4 > 0 ? (pf[i] - v3) / v4 * 100 : vars.f2;
      stc[i] = i === 0 || Number.isNaN(stc[i - 1]) ? vars.f2 : stc[i - 1] + factor * (vars.f2 - stc[i - 1]);
      s.plot0[i] = { time: bars[i].time, value: stc[i] };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var SchaffTrendCycle = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SchaffTrendCycle,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
