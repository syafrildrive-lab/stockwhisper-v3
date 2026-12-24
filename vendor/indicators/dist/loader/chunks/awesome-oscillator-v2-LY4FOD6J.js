import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/awesome-oscillator-v2.ts
var defaultInputs = {
  fastPeriod: 5,
  slowPeriod: 34,
  signalPeriod: 7
};
var inputConfig = [
  { id: "fastPeriod", type: "int", title: "Fast Period", defval: 5, min: 1 },
  { id: "slowPeriod", type: "int", title: "Slow Period", defval: 34, min: 1 },
  { id: "signalPeriod", type: "int", title: "Signal Period", defval: 7, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "AO", color: "#EF5350", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#2962FF", lineWidth: 2 }
];
var hlineConfig = [
  { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
];
var metadata = {
  title: "Awesome Oscillator V2",
  shortTitle: "AOv2",
  overlay: false
};
function study(inputs) {
  const { fastPeriod, slowPeriod, signalPeriod } = { ...defaultInputs, ...inputs };
  const warmup = slowPeriod;
  return {
    init() {
      const fast = new WindowSma(fastPeriod);
      const slow = new WindowSma(slowPeriod);
      const sig = new WindowSma(signalPeriod);
      const s = { fast, slow, sig, aoPlot: [], signalPlot: [], steps: [fast, slow, sig], vars: {}, lists: [], series: [] };
      s.series = [s.aoPlot, s.signalPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      const ao = s.fast.step(hl2) - s.slow.step(hl2);
      const signal = s.sig.step(ao);
      s.aoPlot[i] = { time: b.time, value: i < warmup || ao == null ? NaN : ao };
      s.signalPlot[i] = { time: b.time, value: i < warmup + signalPeriod - 1 || signal == null ? NaN : signal };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.aoPlot.slice(), "plot1": s.signalPlot.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.value, options: h.options }))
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
var AwesomeOscillatorV2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AwesomeOscillatorV2,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
