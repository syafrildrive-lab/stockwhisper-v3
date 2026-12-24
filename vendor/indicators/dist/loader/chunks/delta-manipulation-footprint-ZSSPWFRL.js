import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/delta-manipulation-footprint.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  thresholdMultiplier: 1.9
};
var inputConfig = [
  { id: "length", type: "int", title: "Moving Average Length", defval: 20 },
  { id: "thresholdMultiplier", type: "float", title: "Threshold Multiplier", defval: 1.9 }
];
var plotConfig = [];
var metadata = {
  title: "Delta Manipulation Footprint",
  shortTitle: "Delta Manipulation Footprint",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const vol = (b) => b.volume ?? NaN;
  return {
    init() {
      const sma = new WindowSma(cfg.length);
      const s = { sma, aggDelta: [], barColors: [], steps: [sma], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.aggDelta];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const d = vol(b) * (ge(b.close, b.open) ? 1 : 0) - vol(b) * (lt(b.close, b.open) ? 1 : 0);
      s.aggDelta[i] = d;
      const prev = i > 0 ? s.aggDelta[i - 1] : NaN;
      const deltaDiff = d - (Number.isFinite(prev) ? prev : 0);
      const absDeltaDiff = Math.abs(deltaDiff);
      const avgAbs = s.sma.step(absDeltaDiff);
      const threshold = avgAbs * cfg.thresholdMultiplier;
      if (!gt(absDeltaDiff, threshold))
        return;
      const candleIsPositive = ge(b.close, b.open);
      const deltaIsPositive = gt(deltaDiff, 0);
      let c;
      if (candleIsPositive && deltaIsPositive)
        c = color.green;
      else if (!candleIsPositive && !deltaIsPositive)
        c = color.red;
      else
        c = color.yellow;
      s.barColors.push({ time: b.time, color: c });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice()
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
var DeltaManipulationFootprint = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DeltaManipulationFootprint,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
