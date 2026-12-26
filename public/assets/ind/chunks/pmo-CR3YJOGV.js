import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/pmo.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  length1: 35,
  length2: 20,
  signalLength: 10
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "length1", type: "int", title: "Length 1", defval: 35, min: 1 },
  { id: "length2", type: "int", title: "Length 2", defval: 20, min: 1 },
  { id: "signalLength", type: "int", title: "Signal length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "PMO", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Signal", color: "#FF6D00", lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Zero" }
];
var metadata = {
  title: "Price Momentum Oscillator",
  shortTitle: "PMO",
  overlay: false
};
function ewma(s, a, prev) {
  if (a < 0)
    throw new Error("Invalid smoothing factor. The value must not be negative.");
  return a * s + (1 - a) * (Number.isFinite(prev) ? prev : s);
}
function checkEma2(length) {
  if (length < 1)
    throw new Error(`Invalid length (${length}). The value must be greater than or equal to 1.`);
}
function study(inputs) {
  const { src, length1, length2, signalLength } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const alpha1 = 2 / length1;
  const alpha2 = 2 / length2;
  const alpha3 = 2 / (Math.max(1, signalLength) + 1);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init(bars) {
      if (bars.length === 0)
        checkEma2(signalLength);
      const roc = taStep.roc(1);
      const s = { roc, pmoData: [], signalData: [], steps: [roc], vars: { e1: NaN, e2: NaN, e3: NaN }, lists: [], series: [] };
      s.series = [s.pmoData, s.signalData];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const t = bars[i].time;
      const roc = s.roc.step(value(bars[i]));
      v.e1 = ewma(roc, alpha1, v.e1);
      const smooth1 = 10 * v.e1;
      v.e2 = ewma(smooth1, alpha2, v.e2);
      const pmo = v.e2;
      checkEma2(signalLength);
      v.e3 = ewma(pmo, alpha3, v.e3);
      const signal = v.e3;
      s.pmoData[i] = { time: t, value: Number.isFinite(pmo) ? pmo : NaN };
      s.signalData[i] = { time: t, value: Number.isFinite(signal) ? signal : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.pmoData.slice(),
          plot1: s.signalData.slice()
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
var PriceMomentumOscillatorStandard = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  PriceMomentumOscillatorStandard,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
