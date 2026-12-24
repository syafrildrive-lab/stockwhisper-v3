import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/smi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  lengthK: 10,
  lengthD: 3,
  lengthEMA: 3
};
var inputConfig = [
  { id: "lengthK", type: "int", title: "%K Length", defval: 10, min: 1, max: 15e3 },
  { id: "lengthD", type: "int", title: "%D Length", defval: 3, min: 1, max: 4999 },
  { id: "lengthEMA", type: "int", title: "EMA Length", defval: 3, min: 1, max: 4999 }
];
var plotConfig = [
  { id: "plot0", title: "SMI", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "SMI-based EMA", color: "#FF9800", lineWidth: 1 },
  // midLinePlot = plot(0, color = na, editable = false, display = display.none): base of the gradient fills
  { id: "plot2", title: "Plot", color: "transparent", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_overbought", price: 40, color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Overbought Line" },
  { id: "hline_oversold", price: -40, color: "#787B86", linestyle: "dashed", linewidth: 1, title: "Oversold Line" },
  { id: "hline_middle", price: 0, color: "#787B8680", linestyle: "dashed", linewidth: 1, title: "Middle Line" }
];
var fillConfig = [
  { id: "fill_hlines", plot1: "hline_overbought", plot2: "hline_oversold", color: "#2962FF1A", title: "Hlines Background" }
];
var metadata = {
  title: "Stochastic Momentum Index",
  shortTitle: "SMI",
  overlay: false
};
function study(inputs) {
  const { lengthK, lengthD, lengthEMA } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highest = new WindowExtreme(false, lengthK);
      const lowest = new WindowExtreme(true, lengthK);
      const num1 = taStep.ema(lengthD);
      const num2 = taStep.ema(lengthD);
      const den1 = taStep.ema(lengthD);
      const den2 = taStep.ema(lengthD);
      const sig = taStep.ema(lengthEMA);
      const s = {
        highest,
        lowest,
        num1,
        num2,
        den1,
        den2,
        sig,
        smiData: [],
        emaData: [],
        midData: [],
        steps: [highest, lowest, num1, num2, den1, den2, sig],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.smiData, s.emaData, s.midData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const hh = s.highest.step(b.high);
      const ll = s.lowest.step(b.low);
      const highestLowestRange = hh - ll;
      const relativeRange = b.close - (hh + ll) / 2;
      const num = s.num2.step(s.num1.step(relativeRange));
      const den = s.den2.step(s.den1.step(highestLowestRange));
      const smi = 200 * (num / den);
      const smiEma = s.sig.step(smi);
      s.smiData[i] = { time, value: Number.isFinite(smi) ? smi : NaN };
      s.emaData[i] = { time, value: Number.isFinite(smiEma) ? smiEma : NaN };
      s.midData[i] = { time, value: 0 };
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      const fills = [
        {
          plot1: "plot0",
          plot2: "plot2",
          options: { title: "Overbought Gradient Fill" },
          gradient: { topValue: constant(120), bottomValue: constant(40), topColor: constant("#4CAF4F80"), bottomColor: constant("#4CAF5000") }
        },
        {
          plot1: "plot0",
          plot2: "plot2",
          options: { title: "Oversold Gradient Fill" },
          gradient: { topValue: constant(-40), bottomValue: constant(-120), topColor: constant("#F2364500"), bottomColor: constant("#F2364580") }
        }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.smiData.slice(),
          plot1: s.emaData.slice(),
          plot2: s.midData.slice()
        },
        fills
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
var StochasticMomentumIndexStandard = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig };
export {
  StochasticMomentumIndexStandard,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
