import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gho-t-ema-cloud.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var C9 = String(color.new("#9c9c9c", 0));
var C14 = String(color.new("#ffffff", 0));
var C12 = String(color.new("#d1d417", 0));
var C5 = String(color.new("#e4a42d", 0));
var plotConfig = [
  { id: "plot0", title: "9 EMA", color: C9, lineWidth: 1 },
  { id: "plot1", title: "14 EMA", color: C14, lineWidth: 1 },
  { id: "plot2", title: "12 EMA", color: C12, lineWidth: 1, display: "none" },
  { id: "plot3", title: "5 EMA", color: C5, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Ghost EMA Cloud",
  shortTitle: "Ghost EMA Cloud",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var bullish = String(color.new("#66bb6a", 55));
var bearish = String(color.new("#f23645", 55));
function study(_inputs) {
  return {
    init() {
      const emas = [taStep.ema(9), taStep.ema(14), taStep.ema(12), taStep.ema(5)];
      const s = { emas, plots: [[], [], [], []], fillColors: [], steps: emas, vars: {}, lists: [], series: [] };
      s.series = [...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const e9 = s.emas[0].step(b.close) ?? NaN;
      const e14 = s.emas[1].step(b.close) ?? NaN;
      const e12 = s.emas[2].step(b.close) ?? NaN;
      const e5 = s.emas[3].step(b.close) ?? NaN;
      s.plots[0][i] = { time: b.time, value: e9, color: C9 };
      s.plots[1][i] = { time: b.time, value: e14, color: C14 };
      s.plots[2][i] = { time: b.time, value: e12, color: C12 };
      s.plots[3][i] = { time: b.time, value: e5, color: C5 };
      s.fillColors[i] = gt(e9, e14) ? bullish : bearish;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice()
        },
        fills: [
          // fill(plot9, plot14, color = e9 > e14 ? bullishColor : bearishColor)
          { plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillColors.slice() }
        ]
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
var GhostEmaCloud = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GhostEmaCloud,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
