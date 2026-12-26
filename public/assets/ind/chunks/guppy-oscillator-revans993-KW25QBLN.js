import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/guppy-oscillator-revans993.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  signalLength: 5
};
var inputConfig = [
  { id: "signalLength", type: "int", title: "Signal Length", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: color.green, lineWidth: 3, style: "histogram" },
  { id: "plot1", title: "Signal", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "Guppy Oscillator",
  shortTitle: "GMMA Osc",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const green = String(color.new(color.green, 0));
  const greenHalf = String(color.new(color.green, 50));
  const red = String(color.new(color.red, 0));
  const redHalf = String(color.new(color.red, 50));
  return {
    init() {
      const s = {
        shortE: [3, 5, 8, 10, 12].map((l) => taStep.ema(l)),
        longE: [30, 35, 40, 45, 50].map((l) => taStep.ema(l)),
        sig: taStep.ema(cfg.signalLength),
        hist: [],
        signal: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.shortE, ...s.longE, s.sig];
      s.series = [s.hist, s.signal];
      return s;
    },
    bar(s, i, bars) {
      const { time, close } = bars[i];
      let shortSum = 0;
      for (const e of s.shortE)
        shortSum += e.step(close);
      let longSum = 0;
      for (const e of s.longE)
        longSum += e.step(close);
      const diff = shortSum / s.shortE.length - longSum / s.longE.length;
      const signal = s.sig.step(diff);
      const histColor = gt(diff, 0) ? gt(diff, signal) ? green : greenHalf : lt(diff, signal) ? red : redHalf;
      s.hist[i] = { time, value: diff, color: histColor };
      s.signal[i] = { time, value: signal, color: color.orange };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.hist.slice(), plot1: s.signal.slice() },
        hlines: [
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }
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
var GuppyOscillatorREvans993 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GuppyOscillatorREvans993,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
