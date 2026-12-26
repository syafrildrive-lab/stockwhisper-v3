import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/nova-statistical-filtering-oscillator.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "Bullish momentum is returning from an oversold statistical extreme." },
  { id: "alert1", title: "Sell Signal", message: "Bearish momentum is returning from an overbought statistical extreme." }
];
var defaultInputs = {
  lengthInput: 20,
  smoothInput: 10,
  multInput: 2,
  bullColor: "#089981",
  bearColor: "#F23645"
};
var inputConfig = [
  { id: "lengthInput", type: "int", title: "Statistical Window", defval: 20, min: 2 },
  { id: "smoothInput", type: "int", title: "Smoothing Length", defval: 10, min: 1 },
  { id: "multInput", type: "float", title: "Bands Multiplier", defval: 2, min: 0.5, step: 0.5 },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#089981" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#F23645" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: String(color.new("#F23645", 50)), lineWidth: 1 },
  { id: "plot1", title: "Lower Band", color: String(color.new("#089981", 50)), lineWidth: 1 },
  { id: "plot2", title: "Baseline", color: String(color.new(color.gray, 50)), lineWidth: 1 },
  { id: "plot3", title: "Nova Oscillator", color: "#089981", lineWidth: 2 },
  { id: "plot4", title: "Histogram", color: String(color.new("#089981", 70)), lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Nova Statistical Filtering Oscillator [Pineify]",
  shortTitle: "Pineify - NSFO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const upCol = String(color.new(cfg.bearColor, 50));
  const loCol = String(color.new(cfg.bullColor, 50));
  const baseCol = String(color.new(color.gray, 50));
  const bull50 = String(color.new(cfg.bullColor, 50));
  const bull100 = String(color.new(cfg.bullColor, 100));
  const bear50 = String(color.new(cfg.bearColor, 50));
  const bear100 = String(color.new(cfg.bearColor, 100));
  return {
    init() {
      const s = {
        sum: taStep.sum(),
        squares: taStep.sum(),
        ema1: taStep.ema(cfg.smoothInput),
        ema2: taStep.ema(cfg.smoothInput),
        ema3: taStep.ema(cfg.smoothInput),
        bandSd: taStep.stdev(),
        bull: taStep.crossover(),
        bear: taStep.crossunder(),
        plots: [[], [], [], [], []],
        topValue: [],
        bottomValue: [],
        topColor: [],
        bottomColor: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sum, s.squares, s.ema1, s.ema2, s.ema3, s.bandSd, s.bull, s.bear];
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, s.topValue, s.bottomValue, s.topColor, s.bottomColor, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const { time, close: c } = bars[i];
      const len = Math.floor(cfg.lengthInput);
      const mean = s.sum.step(c, len) / len;
      const variance = s.squares.step(isNaN(c) ? NaN : c * c, len) / len - mean * mean;
      const sd = Number.isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0;
      const z = eq(sd, 0) ? 0 : (c - mean) / sd;
      const ema1 = s.ema1.step(z);
      const ema2 = s.ema2.step(ema1);
      const ema3 = s.ema3.step(ema2);
      const sm = 3 * (ema1 - ema2) + ema3;
      const bandSd = s.bandSd.step(sm, cfg.lengthInput);
      const upper = bandSd * cfg.multInput;
      const lower = -bandSd * cfg.multInput;
      const oscColor = String(color.from_gradient(sm, lower, upper, cfg.bearColor, cfg.bullColor));
      s.plots[0][i] = { time, value: upper, color: upCol };
      s.plots[1][i] = { time, value: lower, color: loCol };
      s.plots[2][i] = { time, value: 0, color: baseCol };
      s.plots[3][i] = { time, value: sm, color: oscColor };
      s.plots[4][i] = { time, value: sm, color: String(color.new(oscColor, 70)) };
      s.topValue[i] = isNaN(sm) ? NaN : Math.max(sm, 0);
      s.bottomValue[i] = isNaN(sm) ? NaN : Math.min(sm, 0);
      s.topColor[i] = gt(sm, 0) ? bull50 : bear100;
      s.bottomColor[i] = gt(sm, 0) ? bull100 : bear50;
      const bull = s.bull.step(sm, lower);
      const bear = s.bear.step(sm, upper);
      if (bull && !isNaN(sm)) {
        s.markers.push({ time, position: "atPriceMiddle", price: sm, shape: "circle", color: cfg.bullColor, size: "tiny", id: "shape0" });
      }
      if (bear && !isNaN(sm)) {
        s.markers.push({ time, position: "atPriceMiddle", price: sm, shape: "circle", color: cfg.bearColor, size: "tiny", id: "shape1" });
      }
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(time);
      if (bear)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        fills: [{
          plot1: "plot3",
          plot2: "plot2",
          gradient: {
            topValue: s.topValue.slice(),
            bottomValue: s.bottomValue.slice(),
            topColor: s.topColor.slice(),
            bottomColor: s.bottomColor.slice()
          }
        }],
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var NovaStatisticalFilteringOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  NovaStatisticalFilteringOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
