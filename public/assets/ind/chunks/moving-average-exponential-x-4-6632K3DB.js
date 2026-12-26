import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/moving-average-exponential-x-4.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  len50: 50,
  src50: "close",
  len100: 100,
  src100: "close",
  len200: 200,
  src200: "close",
  len400: 400,
  src400: "close"
};
var inputConfig = [
  { id: "len50", type: "int", title: "First", defval: 50, min: 1 },
  { id: "src50", type: "source", title: "Source", defval: "close" },
  { id: "len100", type: "int", title: "Second", defval: 100, min: 1 },
  { id: "src100", type: "source", title: "Source", defval: "close" },
  { id: "len200", type: "int", title: "Third", defval: 200, min: 1 },
  { id: "src200", type: "source", title: "Source", defval: "close" },
  { id: "len400", type: "int", title: "Fourth", defval: 400, min: 1 },
  { id: "src400", type: "source", title: "Source", defval: "close" }
];
var COLORS = ["#fc4c2a", "#35b4b8", "#2e3440", "#9b9e9e"];
var plotConfig = COLORS.map((c, k) => ({
  id: `plot${k}`,
  title: `EMA - ${k + 1}`,
  color: c,
  lineWidth: 4
}));
var metadata = {
  title: "Moving Average Exponential x 4",
  shortTitle: "EMA",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const pairs = [
    [cfg.len50, cfg.src50],
    [cfg.len100, cfg.src100],
    [cfg.len200, cfg.src200],
    [cfg.len400, cfg.src400]
  ];
  const values = pairs.map(([, src]) => barSource(src));
  return {
    fullRunReason: () => pairs.every(([, src]) => isBarSource(src)) ? null : "source of another study",
    init() {
      const emas = pairs.map(([len]) => taStep.ema(len));
      const s = { emas, plots: [[], [], [], []], steps: [...emas], vars: {}, lists: [], series: [] };
      s.series = [...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      for (let k = 0; k < 4; k++) {
        const v = s.emas[k].step(values[k](b));
        s.plots[k][i] = { time: b.time, value: v == null || !Number.isFinite(v) ? NaN : v, color: COLORS[k] };
      }
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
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
var MovingAverageExponentialX4 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MovingAverageExponentialX4,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
