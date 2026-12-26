import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gamma-fibonacci-ema-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  gamma1: 0.2,
  gamma2: 0.5,
  gamma3: 0.8
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "gamma1", type: "float", title: "Gamma 1", defval: 0.2, step: 0.01 },
  { id: "gamma2", type: "float", title: "Gamma 2", defval: 0.5, step: 0.01 },
  { id: "gamma3", type: "float", title: "Gamma 3", defval: 0.8, step: 0.01 }
];
var COLORS = [
  String(color.new("#a8457a", 0)),
  String(color.new("#af7ab8", 0)),
  String(color.new("#edd6f5", 0)),
  String(color.new(color.orange, 0)),
  String(color.new("#7e4b00", 0)),
  String(color.new(color.red, 0)),
  String(color.new("#c53333", 0)),
  String(color.new("#7e1010", 0)),
  String(color.new("#350101", 0))
];
var TITLES = ["GAMMA EMA 1", "GAMMA EMA 2", "GAMMA EMA 3", "EMA 34", "EMA 55", "EMA 89", "EMA 144", "EMA 233", "EMA 377"];
var FIB_LENGTHS = [34, 55, 89, 144, 233, 377];
var plotConfig = TITLES.map((title, k) => ({ id: `plot${k}`, title, color: COLORS[k], lineWidth: 1 }));
var metadata = {
  title: "Gamma + Fibonacci EMA Bands",
  shortTitle: "Gamma + Fibonacci EMA Bands",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const gammas = [cfg.gamma1, cfg.gamma2, cfg.gamma3];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const emas = FIB_LENGTHS.map((len) => taStep.ema(len));
      const s = {
        emas,
        gemas: [[], [], []],
        plots: TITLES.map(() => []),
        steps: emas,
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.gemas, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b) ?? NaN;
      for (let k = 0; k < 3; k++) {
        const out = s.gemas[k];
        const g = gammas[k];
        const prev = i > 0 && !isNaN(out[i - 1]) ? out[i - 1] : 0;
        out[i] = g * v + (1 - g) * prev;
        s.plots[k][i] = { time: b.time, value: out[i], color: COLORS[k] };
      }
      for (let k = 0; k < FIB_LENGTHS.length; k++) {
        s.plots[k + 3][i] = { time: b.time, value: s.emas[k].step(v) ?? NaN, color: COLORS[k + 3] };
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
var GammaFibonacciEmaBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GammaFibonacciEmaBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
