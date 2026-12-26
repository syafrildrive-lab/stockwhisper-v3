import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/slow-stochastic.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  smoothK: 14,
  smoothD: 3
};
var inputConfig = [
  { id: "smoothK", type: "int", title: "smoothK", defval: 14, min: 1 },
  { id: "smoothD", type: "int", title: "smoothD", defval: 3, min: 1 }
];
var V1 = (hex) => String(color.new(hex, 35));
var BLACK = V1("#000000");
var RED = V1("#FF0000");
var LEVEL = "#787B86";
var BACKGROUND = String(color.new("#800080", 95));
var plotConfig = [
  { id: "plot0", title: "%K", color: BLACK, lineWidth: 1 },
  { id: "plot1", title: "%D", color: RED, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_0", price: 80, title: "Level", color: LEVEL, linestyle: "dashed" },
  { id: "hline_1", price: 20, title: "Level", color: LEVEL, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_0", plot1: "hline_0", plot2: "hline_1", color: BACKGROUND, title: "Hlines Background" }
];
var metadata = {
  title: "Slow Stochastic",
  shortTitle: "SlowStoch",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const smoothK = Math.trunc(cfg.smoothK);
  const smoothD = Math.trunc(cfg.smoothD);
  return {
    init() {
      const stoch = taStep.stoch(smoothK);
      const kSma = new WindowSma(3);
      const dSma = new WindowSma(smoothD);
      const s = { stoch, kSma, dSma, plot0: [], plot1: [], steps: [stoch, kSma, dSma], vars: {}, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const k = s.kSma.step(s.stoch.step(b.close, b.high, b.low));
      const d = s.dSma.step(k);
      s.plot0[i] = { time: b.time, value: k, color: BLACK };
      s.plot1[i] = { time: b.time, value: d, color: RED };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice()
        },
        hlines: [
          { value: 80, options: { title: "Level", color: LEVEL, linestyle: "dashed" } },
          { value: 20, options: { title: "Level", color: LEVEL, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_0", plot2: "hline_1", options: { title: "Hlines Background", color: BACKGROUND } }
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
var SlowStochastic = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  SlowStochastic,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
