import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/atr.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  smoothing: "RMA"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 14, min: 1 },
  { id: "smoothing", type: "string", title: "Smoothing", defval: "RMA", options: ["RMA", "SMA", "EMA", "WMA"] }
];
var plotConfig = [
  { id: "plot0", title: "ATR", color: "#B71C1C", lineWidth: 1 }
];
var metadata = {
  title: "Average True Range",
  shortTitle: "ATR",
  overlay: false
};
function study(inputs) {
  const { length, smoothing } = { ...defaultInputs, ...inputs };
  const smoother = () => {
    switch (smoothing) {
      case "SMA":
        return new WindowSma(length);
      case "EMA":
        return taStep.ema(length);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, length), commit: () => m.commit() };
      }
      case "RMA":
      default:
        return taStep.rma(length);
    }
  };
  return {
    init() {
      const tr = taStep.tr(true);
      const ma = smoother();
      const s = { tr, ma, plotData: [], steps: [tr, ma], vars: {}, lists: [], series: [] };
      s.series = [s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const value = s.ma.step(s.tr.step(b.high, b.low, b.close));
      s.plotData[i] = { time: b.time, value: value ?? NaN };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.plotData.slice()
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
var ATR = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ATR,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
