import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/high-low-of-x-bar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  barsAgo: 1e3,
  showDiff: true,
  diffColor: color.green,
  notEnoughBarsColor: color.red
};
var inputConfig = [
  {
    id: "barsAgo",
    type: "int",
    title: "Number of Bars Ago",
    defval: 1e3,
    min: 1,
    max: 2e3,
    tooltip: "Enter a value between 1 and 2000 for normal users. Premium users can enter values beyond 2000."
  },
  { id: "showDiff", type: "bool", title: "Show Difference Line", defval: true },
  { id: "diffColor", type: "color", title: "Difference Line Color", defval: color.green },
  { id: "notEnoughBarsColor", type: "color", title: "Not Enough Bars Line Color", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "Difference Value", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Not Enough Bars Line", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "Difference of High-Low from 1000th Bar Ago",
  shortTitle: "Difference of High-Low from 1000th Bar Ago",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const k = cfg.barsAgo;
  return {
    init() {
      const s = { plot0: [], plot1: [], steps: [], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const diff = i < k ? NaN : bars[i - k].high - bars[i - k].low;
      s.plot0[i] = { time: b.time, value: cfg.showDiff ? diff : NaN, color: cfg.diffColor };
      s.plot1[i] = { time: b.time, value: i < k ? 1 : NaN, color: cfg.notEnoughBarsColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var HighLowOfXBar = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HighLowOfXBar,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
