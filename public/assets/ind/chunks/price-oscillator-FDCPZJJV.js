import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/price-oscillator.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  shortLength: 12,
  longLength: 26,
  signalLength: 9,
  oscMaType: "EMA",
  signalMaType: "EMA"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "shortLength", type: "int", title: "Fast length", defval: 12, min: 1 },
  { id: "longLength", type: "int", title: "Slow length", defval: 26, min: 1 },
  { id: "signalLength", type: "int", title: "Signal length", defval: 9, min: 1 },
  { id: "oscMaType", type: "string", title: "Oscillator MA type", defval: "EMA", options: ["EMA", "SMA"], display: "none" },
  { id: "signalMaType", type: "string", title: "Signal MA type", defval: "EMA", options: ["EMA", "SMA"], display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "PPO", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Signal line", color: "#FF6D00", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B8680", linestyle: "dashed", title: "Zero" }
];
var metadata = {
  title: "Percentage Price Oscillator",
  shortTitle: "PPO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var maStep = (length, maType) => maType === "SMA" ? new WindowSma(length) : taStep.ema(length);
function study(inputs) {
  const { src, shortLength, longLength, signalLength, oscMaType, signalMaType } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const val = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const fast = maStep(shortLength, oscMaType);
      const slow = maStep(longLength, oscMaType);
      const sig = maStep(signalLength, signalMaType);
      const s = {
        fast,
        slow,
        sig,
        hist: [],
        histData: [],
        ppoData: [],
        signalData: [],
        steps: [fast, slow, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.hist, s.histData, s.ppoData, s.signalData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const f = s.fast.step(v);
      const sl = s.slow.step(v);
      const ppo = 100 * (f - sl) / sl;
      const signal = s.sig.step(ppo);
      const h = ppo - signal;
      s.hist[i] = h;
      const prev = i > 0 ? s.hist[i - 1] : NaN;
      const color = ge(h, 0) ? gt(h, prev) ? "#26A69A" : "#B2DFDB" : gt(h, prev) ? "#FFCDD2" : "#FF5252";
      s.histData[i] = { time: b.time, value: val(h), color };
      s.ppoData[i] = { time: b.time, value: val(ppo) };
      s.signalData[i] = { time: b.time, value: val(signal) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.histData.slice(),
          "plot1": s.ppoData.slice(),
          "plot2": s.signalData.slice()
        }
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
var PriceOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  PriceOscillator,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
