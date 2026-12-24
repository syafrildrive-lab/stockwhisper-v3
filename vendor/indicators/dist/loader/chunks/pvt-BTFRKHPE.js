import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/pvt.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [
  { id: "plot0", title: "PVT", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Price Volume Trend",
  shortTitle: "PVT",
  overlay: false
};
function study() {
  return {
    init() {
      const cum = taStep.cum();
      const s = { cum, pvtData: [], steps: [cum], vars: {}, lists: [], series: [] };
      s.series = [s.pvtData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const term = i > 0 ? (b.close - bars[i - 1].close) / bars[i - 1].close * (b.volume ?? NaN) : NaN;
      s.pvtData[i] = { time: b.time, value: s.cum.step(term) };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.pvtData.slice()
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
var PVT = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PVT,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
