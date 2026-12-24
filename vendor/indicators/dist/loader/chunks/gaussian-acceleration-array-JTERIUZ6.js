import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gaussian-acceleration-array.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  period: 26,
  smoothing: 9,
  aVar: 3,
  displayExpArray: false,
  invertIndicator: false,
  colorBear: "rgb(238, 30, 7)",
  colorBull: "rgb(98, 255, 41)",
  colorBearBG: "rgba(238, 30, 7, 0.2)",
  colorBullBG: "rgba(98, 255, 41, 0.2)"
};
var inputConfig = [
  { id: "period", type: "int", title: "Sample Period", defval: 26 },
  { id: "smoothing", type: "int", title: "Smoothing Function", defval: 9 },
  { id: "aVar", type: "int", title: "Array Variance", defval: 3 },
  { id: "displayExpArray", type: "bool", title: "Display Exponential Array", defval: false },
  { id: "invertIndicator", type: "bool", title: "Invert Indicator", defval: false },
  { id: "colorBear", type: "color", title: "Negative Velocity", defval: "rgb(238, 30, 7)" },
  { id: "colorBull", type: "color", title: "Positive Velocity", defval: "rgb(98, 255, 41)" },
  { id: "colorBearBG", type: "color", title: "Decreasing Acceleration", defval: "rgba(238, 30, 7, 0.2)" },
  { id: "colorBullBG", type: "color", title: "Increasing Acceleration", defval: "rgba(98, 255, 41, 0.2)" }
];
var GROUPS = ["Primary", "Squeezed", "Stretched", "Double Squeezed", "Double Stretched"];
var LINE_TITLES = [
  "Prime Acceleration",
  "Squeezed Acceleration",
  "Stretched Acceleration",
  "Double Squeezed Acceleration",
  "Double Stretched Acceleration"
];
var plotConfig = GROUPS.flatMap((g, k) => [
  {
    id: `plot${3 * k}`,
    title: LINE_TITLES[k],
    color: "rgb(98, 255, 41)",
    lineWidth: 1,
    ...k >= 3 ? { visible: "displayExpArray" } : {}
  },
  { id: `plot${3 * k + 1}`, title: `${g} High Acceleration`, color: "rgb(98, 255, 41)", lineWidth: 1, display: "none" },
  { id: `plot${3 * k + 2}`, title: `${g} Low Acceleration`, color: "rgb(98, 255, 41)", lineWidth: 1, display: "none" }
]);
var metadata = {
  title: "Gaussian Acceleration Array",
  shortTitle: "ACC-L ",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var AlmaStep = class {
  weights = [];
  len;
  values = [];
  pending = NaN;
  stepped = false;
  constructor(length, offset, sigma) {
    taCore.alma([], length, offset, sigma);
    this.len = length;
    const m = offset * (length - 1);
    const s = length / sigma;
    let weightSum = 0;
    for (let i = 0; i < length; i++) {
      const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(s, 2)));
      this.weights.push(weight);
      weightSum += weight;
    }
    for (let i = 0; i < length; i++)
      this.weights[i] /= weightSum;
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const n = this.values.length;
    if (n + 1 < len)
      return NaN;
    let almaValue = 0;
    for (let j = 0; j < len; j++) {
      almaValue += (j === len - 1 ? value : this.values[n - len + 1 + j]) * this.weights[j];
    }
    return almaValue;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 64)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const logarithmic = (x) => isNaN(x) ? NaN : Math.sign(x) * Math.log(Math.abs(x) + 1);
  const sign = cfg.invertIndicator ? -1 : 1;
  const bullBg = cfg.colorBullBG;
  const bearBg = cfg.colorBearBG;
  const periods = [
    cfg.period,
    cfg.period - cfg.aVar,
    cfg.period + cfg.aVar,
    cfg.period - 2 * cfg.aVar,
    cfg.period + 2 * cfg.aVar
  ];
  const accel = (a, src, len, i) => {
    const velSource = a.ema.step(a.wma.step(src, len));
    a.velSource[i] = velSource;
    const vel = i > 0 ? logarithmic(velSource) - logarithmic(a.velSource[i - 1]) : NaN;
    const accSource = a.alma.step(vel);
    a.accSource[i] = accSource;
    const acc = i > 0 ? logarithmic(accSource) - logarithmic(a.accSource[i - 1]) : NaN;
    return { acc, vel };
  };
  return {
    init() {
      const s = {
        accels: periods.map((len) => [0, 1, 2].map(() => ({
          wma: taStep.wma(),
          ema: taStep.ema(cfg.smoothing),
          alma: new AlmaStep(len, 0.85, 6),
          velSource: [],
          accSource: []
        }))),
        mAcc: periods.map(() => []),
        plots: periods.flatMap(() => [[], [], []]),
        bg: periods.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      const all = s.accels.flat();
      s.steps = all.flatMap((a) => [a.wma, a.ema, a.alma]);
      s.series = [...all.flatMap((a) => [a.velSource, a.accSource]), ...s.mAcc, ...s.plots, ...s.bg];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hl2 = (b.high + b.low) / 2;
      periods.forEach((len, k) => {
        const [ha, la, ma] = s.accels[k];
        const h = accel(ha, b.high, len, i);
        const l = accel(la, b.low, len, i);
        const m = accel(ma, hl2, len, i);
        const hAcc = sign * h.acc;
        const lAcc = sign * l.acc;
        const mAcc = sign * m.acc;
        s.mAcc[k][i] = mAcc;
        const lineColor = gt(m.vel, 0) ? cfg.colorBull : cfg.colorBear;
        const shown = k < 3 || cfg.displayExpArray;
        s.bg[k][i] = !shown ? "transparent" : i > 0 && gt(mAcc, s.mAcc[k][i - 1]) ? bullBg : bearBg;
        const point = (v) => ({ time: b.time, value: Number.isFinite(v) ? v : NaN, color: lineColor });
        s.plots[3 * k][i] = point(mAcc);
        s.plots[3 * k + 1][i] = point(hAcc);
        s.plots[3 * k + 2][i] = point(lAcc);
      });
    },
    result(s) {
      const plots = {};
      const fills = [];
      periods.forEach((_len, k) => {
        plots[`plot${3 * k}`] = s.plots[3 * k].slice();
        plots[`plot${3 * k + 1}`] = s.plots[3 * k + 1].slice();
        plots[`plot${3 * k + 2}`] = s.plots[3 * k + 2].slice();
        fills.push({ plot1: `plot${3 * k + 1}`, plot2: `plot${3 * k + 2}`, colors: s.bg[k].slice() });
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills,
        hlines: [
          { value: 0, options: { title: "Centroid", color: String(color.new(color.white, 80)), linestyle: "dashed" } }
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
var GaussianAccelerationArray = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GaussianAccelerationArray,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
