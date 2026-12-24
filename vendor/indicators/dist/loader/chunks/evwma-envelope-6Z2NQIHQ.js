import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/evwma-envelope.ts
import { taStep, math } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  useCV: false,
  renderBands: false
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20 },
  { id: "useCV", type: "bool", title: "Use Cumulative Volume", defval: false },
  { id: "renderBands", type: "bool", title: "Draw Envelope", defval: false }
];
var MAROON = "#800000";
var RED = "#FF0000";
var GREEN = "#008000";
var plotConfig = [
  { id: "plot0", title: "evwma", color: MAROON, lineWidth: 2 },
  { id: "plot1", title: "evwma+", color: RED, lineWidth: 2 },
  { id: "plot2", title: "evwma-", color: GREEN, lineWidth: 2 }
];
var metadata = {
  title: "Elastic Volume Weighted Moving Average [LazyBear]",
  shortTitle: "EVWMA_LB",
  overlay: true
};
var nz = (v) => Number.isFinite(v) ? v : 0;
var evwma = (prev, price, nbfs, v) => nz(prev) * (nbfs - v) / nbfs + v * price / nbfs;
function study(inputs) {
  const { length, useCV, renderBands } = { ...defaultInputs, ...inputs };
  return {
    init() {
      if (!useCV)
        math.sum([], length);
      const shares = useCV ? taStep.cum() : new WindowSum(length);
      const s = {
        shares,
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [shares],
        lists: [],
        series: [],
        vars: { prevM: NaN, prevU: NaN, prevL: NaN }
      };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = b.volume ?? NaN;
      const nbfs = s.shares.step(v) ?? NaN;
      const vs = s.vars;
      const m = evwma(vs.prevM, b.close, nbfs, v);
      vs.prevM = m;
      s.plot0[i] = { time: b.time, value: Number.isFinite(m) ? m : NaN };
      if (renderBands) {
        const upper = evwma(vs.prevU, b.high, nbfs, v);
        const lower = evwma(vs.prevL, b.low, nbfs, v);
        vs.prevU = upper;
        vs.prevL = lower;
        s.plot1[i] = { time: b.time, value: Number.isFinite(upper) ? upper : NaN };
        s.plot2[i] = { time: b.time, value: Number.isFinite(lower) ? lower : NaN };
      } else {
        s.plot1[i] = { time: b.time, value: NaN };
        s.plot2[i] = { time: b.time, value: NaN };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() }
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
var EVWMAEnvelope = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EVWMAEnvelope,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
