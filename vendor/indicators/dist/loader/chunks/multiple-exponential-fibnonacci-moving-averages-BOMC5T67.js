import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/multiple-exponential-fibnonacci-moving-averages.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  ema1: 21,
  ema2: 55,
  ema3: 144,
  ema4: 233,
  ema5: 377,
  ema6: 610
};
var inputConfig = [
  { id: "src", type: "source", title: "src", defval: "close" },
  { id: "ema1", type: "int", title: "EMA1", defval: 21 },
  { id: "ema2", type: "int", title: "EMA2", defval: 55 },
  { id: "ema3", type: "int", title: "EMA3", defval: 144 },
  { id: "ema4", type: "int", title: "EMA4", defval: 233 },
  { id: "ema5", type: "int", title: "EMA5", defval: 377 },
  { id: "ema6", type: "int", title: "EMA6", defval: 610 }
];
var COLORS = [
  String(color.rgb(0, 230, 250)),
  String(color.rgb(10, 210, 230)),
  String(color.rgb(20, 190, 210)),
  String(color.rgb(30, 170, 190)),
  String(color.rgb(40, 150, 170)),
  String(color.rgb(50, 130, 150))
];
var plotConfig = COLORS.map((c, k) => ({
  id: `plot${k}`,
  title: `EMA${k + 1}`,
  color: c,
  lineWidth: 1
}));
var metadata = {
  title: "Multiple Exponential Fibnonacci Moving Averages",
  shortTitle: "MEFMA",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const mas = [
        taStep.ema(cfg.ema1),
        taStep.ema(cfg.ema2),
        taStep.ema(cfg.ema3),
        taStep.ema(cfg.ema4),
        new WindowSma(cfg.ema5),
        taStep.ema(cfg.ema6)
      ];
      const s = { mas, lines: mas.map(() => []), steps: mas, vars: {}, lists: [], series: [] };
      s.series = s.lines;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      for (let k = 0; k < 6; k++)
        s.lines[k][i] = { time: b.time, value: s.mas[k].step(v) ?? NaN, color: COLORS[k] };
    },
    result(s) {
      const plots = {};
      s.lines.forEach((line, k) => {
        plots[`plot${k}`] = line.slice();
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
var MultipleExponentialFibnonacciMovingAverages = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MultipleExponentialFibnonacciMovingAverages,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
