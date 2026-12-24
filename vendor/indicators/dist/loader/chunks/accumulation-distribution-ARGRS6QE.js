import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/accumulation-distribution.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "Accumulation/Distribution", color: "#999915", lineWidth: 1 }
];
var metadata = {
  title: "Accumulation/Distribution",
  shortTitle: "Accum/Dist",
  overlay: false
};
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function study() {
  return {
    init() {
      const cum = taStep.cum();
      const s = { cum, plot0: [], steps: [cum], vars: { cumVol: 0 }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const { high, low, close } = bars[i];
      const volume = bars[i].volume ?? NaN;
      s.vars.cumVol += Number.isFinite(volume) ? volume : 0;
      const mfv = eq(close, high) && eq(close, low) || eq(high, low) ? 0 : (2 * close - low - high) / (high - low) * volume;
      const v = s.cum.step(mfv);
      s.plot0[i] = { time: bars[i].time, value: Number.isFinite(v) ? v : NaN };
    },
    result(s, bars) {
      if (bars.length > 0 && eq(s.vars.cumVol, 0)) {
        throw new Error("This symbol has no volume data.");
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice()
        }
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var AccumulationDistribution = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AccumulationDistribution,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
