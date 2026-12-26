import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/premier-stochastic.ts
import { taStep, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  stochLength: 8,
  smoothLength: 25,
  src: "close"
};
var inputConfig = [
  { id: "stochLength", type: "int", title: "Stoch Length", defval: 8, min: 1 },
  { id: "smoothLength", type: "int", title: "Smooth Length", defval: 25, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "PSO", color: "#000000", lineWidth: 2 },
  { id: "plot1", title: "PSO Histogram", color: "#2196F3", lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Premier Stochastic Oscillator",
  shortTitle: "PSO",
  overlay: false
};
function study(inputs) {
  const { stochLength, smoothLength, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = stochLength + smoothLength * 2;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init(bars) {
      const stoch = taStep.stoch(stochLength);
      const ema1 = taStep.ema(smoothLength);
      const ema2 = taStep.ema(smoothLength);
      const s = {
        stoch,
        ema1,
        ema2,
        ext: isBarSource(src) ? null : getSourceSeries(bars, src).toArray(),
        plot0: [],
        plot1: [],
        steps: [stoch, ema1, ema2],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rawStoch = s.stoch.step(s.ext ? s.ext[i] : value(b), b.high, b.low);
      const nStoch = isNaN(rawStoch) ? 0 : 0.1 * (rawStoch - 50);
      const ss1 = s.ema1.step(nStoch);
      const ss = s.ema2.step(isNaN(ss1) ? 0 : ss1);
      const v = isNaN(ss) ? 0 : ss;
      const e = Math.exp(2 * v);
      const pso = (e - 1) / (e + 1);
      const time = b.time;
      if (i < warmup) {
        s.plot0[i] = { time, value: NaN };
        s.plot1[i] = { time, value: NaN };
      } else {
        s.plot0[i] = { time, value: pso };
        s.plot1[i] = { time, value: pso, color: pso < 0 ? "#EF5350" : "#2196F3" };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } },
          { value: 0.2, options: { color: "#2196F3", linestyle: "dashed", title: "Upper Trigger" } },
          { value: 0.9, options: { color: "#2196F3", linestyle: "solid", title: "Upper" } },
          { value: -0.2, options: { color: "#EF5350", linestyle: "dashed", title: "Lower Trigger" } },
          { value: -0.9, options: { color: "#EF5350", linestyle: "solid", title: "Lower" } }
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
var PremierStochastic = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PremierStochastic,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
