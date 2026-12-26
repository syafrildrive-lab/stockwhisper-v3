import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sharpe-ratio-v4.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookbackLength: 20,
  stdevMultiplier: 2
};
var inputConfig = [
  { id: "lookbackLength", type: "int", title: "Lookback Length", defval: 20, min: 1 },
  { id: "stdevMultiplier", type: "float", title: "Standard Deviation Multipliert", defval: 2, min: 1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Average Return", color: color.red, lineWidth: 1, display: "none" },
  { id: "plot1", title: "Risk", color: color.orange, lineWidth: 1, display: "none" },
  { id: "plot2", title: "Sharpe Ratio", color: color.blue, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Level", color: "#787B86", linestyle: "dashed", linewidth: 1 }
];
var metadata = {
  title: "Sharpe Ratio v4 INDI",
  shortTitle: "Sharpe Ratio v4 INDI",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const roc = taStep.roc(cfg.lookbackLength);
      const dev = new WindowStdev(cfg.lookbackLength);
      const s = { roc, dev, plot0: [], plot1: [], plot2: [], steps: [roc, dev], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const averageReturn = s.roc.step(b.close);
      const stdev = s.dev.step(averageReturn);
      const sharpe = averageReturn / stdev;
      s.plot0[i] = { time: b.time, value: fin(averageReturn), color: color.red };
      s.plot1[i] = { time: b.time, value: fin(stdev), color: color.orange };
      s.plot2[i] = { time: b.time, value: fin(sharpe), color: color.blue };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: 0, options: { title: "Level", color: "#787B86", linestyle: "dashed", linewidth: 1 } }]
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
var SharpeRatioV4 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  SharpeRatioV4,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
