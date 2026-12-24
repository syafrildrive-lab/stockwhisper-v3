import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-shaded-fill.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLen: 9,
  slowLen: 21,
  src: "close"
};
var inputConfig = [
  { id: "fastLen", type: "int", title: "Fast Length", defval: 9, min: 1 },
  { id: "slowLen", type: "int", title: "Slow Length", defval: 21, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA", color: "#00E676", lineWidth: 1 },
  { id: "plot1", title: "Slow EMA", color: "#FF5252", lineWidth: 1 }
];
var metadata = {
  title: "MA Shaded Fill Crossover",
  shortTitle: "MASF",
  overlay: true
};
function study(inputs) {
  const { fastLen, slowLen, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(fastLen, slowLen);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(fastLen);
      const slow = taStep.ema(slowLen);
      const s = { fast, slow, plot0: [], plot1: [], fillColors: [], steps: [fast, slow], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const x = value(bars[i]);
      const f = s.fast.step(x);
      const v = s.slow.step(x);
      if (i < warmup) {
        s.plot0[i] = { time, value: NaN };
        s.plot1[i] = { time, value: NaN };
        s.fillColors[i] = "transparent";
        return;
      }
      const fv = f ?? 0;
      const sv = v ?? 0;
      s.plot0[i] = { time, value: fv, color: fv > sv ? "#00E676" : "#FF5252" };
      s.plot1[i] = { time, value: v ?? NaN };
      s.fillColors[i] = fv > sv ? "#00E67640" : "#FF525240";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }]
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
var MAShadedFill = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MAShadedFill,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
