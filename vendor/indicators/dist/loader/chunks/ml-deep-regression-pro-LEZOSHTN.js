import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ml-deep-regression-pro.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  polyDegree: 1,
  stdDevMultiplier: 2,
  emaLength: 14,
  showBands: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback Period", defval: 20 },
  { id: "polyDegree", type: "int", title: "Polynomial Degree", defval: 1, min: 1, max: 5 },
  { id: "stdDevMultiplier", type: "float", title: "Standard Deviation Multiplier", defval: 2 },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 14 },
  { id: "showBands", type: "bool", title: "Display Upper and Lower Bands", defval: false }
];
var POLY_COLOR = String(color.rgb(213, 255, 27));
var LINREG_COLOR = String(color.rgb(40, 255, 126));
var BAND_COLOR = String(color.rgb(231, 3, 201));
var EMA_COLOR = String(color.rgb(23, 255, 243));
var plotConfig = [
  { id: "plot0", title: "Polynomial Regression Line", color: POLY_COLOR, lineWidth: 2 },
  { id: "plot1", title: "Linear Regression Line", color: LINREG_COLOR, lineWidth: 2 },
  { id: "plot2", title: "Upper Band", color: BAND_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Lower Band", color: BAND_COLOR, lineWidth: 1 },
  { id: "plot4", title: "EMA", color: EMA_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "ML Deep Regression Pro (TechnoBlooms)",
  shortTitle: "ML Deep Regression Pro (TechnoBlooms)",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length: len, stdDevMultiplier, emaLength, showBands } = cfg;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const sd = new WindowStdev(len);
      const linreg = taStep.linreg(len, 0);
      const ema = taStep.ema(emaLength);
      const s = {
        sd,
        linreg,
        ema,
        close: [],
        plots: [[], [], [], [], []],
        steps: [sd, linreg, ema],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.close, ...s.plots];
      return s;
    },
    bar(s, b, bars) {
      const { time, close: c } = bars[b];
      const close = s.close;
      close[b] = c;
      const at = (i) => i >= 0 ? close[i] : NaN;
      let sumX = 0;
      let sumY = 0;
      let sumXY = 0;
      let sumX2 = 0;
      const step = len - 1 >= 0 ? 1 : -1;
      for (let i = 0; step > 0 ? i <= len - 1 : i >= len - 1; i += step) {
        sumX = sumX + i;
        sumY = sumY + at(b - i);
        sumXY = sumXY + i * at(b - i);
        sumX2 = sumX2 + i * i;
      }
      const denom = len * sumX2 - sumX * sumX;
      const slope = (len * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / len;
      const poly = slope * (len - 1) + intercept;
      const sd = s.sd.step(poly) ?? NaN;
      const linreg = s.linreg.step(c) ?? NaN;
      const ema = s.ema.step(c) ?? NaN;
      const p = s.plots;
      p[0][b] = { time, value: fin(poly), color: POLY_COLOR };
      p[1][b] = { time, value: fin(linreg), color: LINREG_COLOR };
      p[2][b] = { time, value: showBands ? fin(poly + sd * stdDevMultiplier) : NaN, color: BAND_COLOR };
      p[3][b] = { time, value: showBands ? fin(poly - sd * stdDevMultiplier) : NaN, color: BAND_COLOR };
      p[4][b] = { time, value: fin(ema), color: EMA_COLOR };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        }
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
var MlDeepRegressionPro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MlDeepRegressionPro,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
