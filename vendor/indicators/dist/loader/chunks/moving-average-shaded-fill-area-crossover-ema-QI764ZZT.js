import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-average-shaded-fill-area-crossover-ema.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  src: "close",
  ema1: 21,
  ema2: 55
};
var inputConfig = [
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "ema1", type: "int", title: "EMA-1", defval: 21 },
  { id: "ema2", type: "int", title: "EMA-2", defval: 55 }
];
var EMA1_COLOR = String(color.new("#2ECC71", 35));
var EMA2_COLOR = String(color.new("#F00B0B", 35));
var FILL_UP = String(color.new("#008000", 85));
var FILL_DN = String(color.new("#FF0000", 85));
var plotConfig = [
  { id: "plot0", title: "EMA-1", color: EMA1_COLOR, lineWidth: 1 },
  { id: "plot1", title: "EMA 2", color: EMA2_COLOR, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot0", plot2: "plot1", title: "Plots Background", color: FILL_UP }
];
var metadata = {
  title: "Moving Average Shaded Fill Area Crossover EMA",
  shortTitle: "EMA Fill",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const e1 = taStep.ema(cfg.ema1);
      const e2 = taStep.ema(cfg.ema2);
      const s = { e1, e2, plot0: [], plot1: [], colors: [], steps: [e1, e2], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1, s.colors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const pema1 = s.e1.step(v);
      const pema2 = s.e2.step(v);
      s.plot0[i] = { time: b.time, value: pema1 };
      s.plot1[i] = { time: b.time, value: pema2 };
      s.colors[i] = pema1 - pema2 > 1e-10 ? FILL_UP : FILL_DN;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ id: "fill0", plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.colors.slice() }]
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
var MovingAverageShadedFillAreaCrossoverEma = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig
};
export {
  MovingAverageShadedFillAreaCrossoverEma,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
