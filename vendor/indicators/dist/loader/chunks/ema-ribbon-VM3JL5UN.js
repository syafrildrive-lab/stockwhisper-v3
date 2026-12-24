import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-ribbon.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA 5", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "EMA 8", color: "#FF9100", lineWidth: 1 },
  { id: "plot2", title: "EMA 13", color: "#FFC107", lineWidth: 1 },
  { id: "plot3", title: "EMA 21", color: "#CDDC39", lineWidth: 1 },
  { id: "plot4", title: "EMA 34", color: "#66BB6A", lineWidth: 1 },
  { id: "plot5", title: "EMA 55", color: "#26A69A", lineWidth: 1 },
  { id: "plot6", title: "EMA 89", color: "#42A5F5", lineWidth: 1 },
  { id: "plot7", title: "EMA 144", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "EMA Ribbon",
  shortTitle: "EMAR",
  overlay: true
};
var LENGTHS = [5, 8, 13, 21, 34, 55, 89, 144];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emas = LENGTHS.map((len) => taStep.ema(len));
      const s = { emas, plots: LENGTHS.map(() => []), steps: emas, vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const v = source(bars[i]);
      for (let idx = 0; idx < LENGTHS.length; idx++) {
        const e = s.emas[idx].step(v);
        s.plots[idx][i] = { time, value: i < LENGTHS[idx] ? NaN : e ?? NaN };
      }
    },
    result(s) {
      const plots = {};
      for (let idx = 0; idx < LENGTHS.length; idx++)
        plots[`plot${idx}`] = s.plots[idx].slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var EMARibbon = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EMARibbon,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
