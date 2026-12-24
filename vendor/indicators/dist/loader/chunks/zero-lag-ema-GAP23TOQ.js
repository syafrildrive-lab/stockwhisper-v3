import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zero-lag-ema.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10 }
];
var LINE = String(color.new("#0000FF", 35));
var plotConfig = [
  { id: "plot0", title: "Plot", color: LINE, lineWidth: 1 }
];
var metadata = {
  title: "Almost Zero Lag EMA [LazyBear]",
  shortTitle: "ZeroLagEMA_LB",
  overlay: true
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const ema1 = taStep.ema(length);
      const ema2 = taStep.ema(length);
      const s = { ema1, ema2, plot0: [], steps: [ema1, ema2], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const e1 = s.ema1.step(b.close);
      const e2 = s.ema2.step(e1);
      const zlema = e1 + (e1 - e2);
      s.plot0[i] = { time: b.time, value: Number.isFinite(zlema) ? zlema : NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var ZeroLagEMA = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ZeroLagEMA,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
