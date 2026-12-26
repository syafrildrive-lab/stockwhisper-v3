import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/linear-regression-volume-lyro-rs.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 35,
  mult: 1,
  typeMA: "SMA"
};
var inputConfig = [
  { id: "len", type: "int", title: "Regression Length", defval: 35 },
  { id: "mult", type: "float", title: "Deviation Multiplier", defval: 1 },
  {
    id: "typeMA",
    type: "string",
    title: "Type",
    defval: "SMA",
    options: ["SMA", "RMA", "HMA", "ALMA"],
    tooltip: "Change to what suits your style"
  }
];
var UPPER_COL = "#ff026f";
var LOWER_COL = "#40ed49";
var UPPER_T = String(color.new(UPPER_COL, 100));
var LOWER_T = String(color.new(LOWER_COL, 100));
var plotConfig = [
  { id: "plot0", title: "Fair Value", color: LOWER_COL, lineWidth: 2 },
  { id: "plot1", title: "Upper Band 1", color: UPPER_T, lineWidth: 1 },
  { id: "plot2", title: "Lower Band 1", color: UPPER_T, lineWidth: 1 },
  { id: "plot3", title: "Upper Band 2", color: UPPER_T, lineWidth: 1 },
  { id: "plot4", title: "Lower Band 2", color: LOWER_T, lineWidth: 1 },
  { id: "plot5", title: "Upper Band 3", color: UPPER_T, lineWidth: 1 },
  { id: "plot6", title: "Lower Band 3", color: LOWER_T, lineWidth: 1 }
];
var metadata = {
  title: "Linear Regression Volume | Lyro RS",
  shortTitle: "LR Volume | \u{1D4DB}\u{1D502}\u{1D4FB}\u{1D4F8} \u{1D4E1}\u{1D4E2}",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { len, mult } = cfg;
  let almaWeights = [];
  if (cfg.typeMA === "ALMA") {
    const m = 0 * (len - 1);
    const sd = len / 0;
    let weightSum = 0;
    for (let i = 0; i < len; i++) {
      const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(sd, 2)));
      almaWeights.push(weight);
      weightSum += weight;
    }
    almaWeights = almaWeights.map((w) => w / weightSum);
  }
  const L = Math.floor(len);
  const linreg = (src, i) => {
    if (i < L - 1)
      return NaN;
    for (let j = 0; j < L; j++)
      if (isNaN(src[i - j]))
        return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < L; j++) {
      const x = j + 1;
      const y = src[i - (L - 1 - j)];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (L * sumXY - sumX * sumY) / (L * sumX2 - sumX * sumX);
    const intercept = sumY / L - slope * sumX / L + slope;
    return intercept + slope * (L - 1 - 0);
  };
  const maStep = () => {
    switch (cfg.typeMA) {
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "HMA": {
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "ALMA":
        return {
          step: (_v, i, values) => {
            if (i < len - 1)
              return NaN;
            let almaValue = 0;
            for (let j = 0; j < len; j++)
              almaValue += values[i - len + 1 + j] * almaWeights[j];
            return almaValue;
          },
          commit: () => {
          }
        };
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  return {
    init() {
      const s = {
        numMa: maStep(),
        denMa: maStep(),
        dev: new WindowStdev(len),
        pv: [],
        vol: [],
        vwPrice: [],
        baseline: [],
        plots: Array.from({ length: 7 }, () => []),
        fills: [[], [], []],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.numMa, s.denMa, s.dev];
      s.lists = [...s.times];
      s.series = [s.pv, s.vol, s.vwPrice, s.baseline, ...s.plots, ...s.fills, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      s.pv[i] = b.close * volume;
      s.vol[i] = volume;
      const num = s.numMa.step(s.pv[i], i, s.pv);
      const den = s.denMa.step(volume, i, s.vol);
      const vw = num / den;
      const vwPrice = Number.isFinite(vw) ? vw : NaN;
      s.vwPrice[i] = vwPrice;
      const baseline = linreg(s.vwPrice, i);
      s.baseline[i] = baseline;
      const dev = mult * s.dev.step(b.close);
      const slope = i > 0 ? baseline - s.baseline[i - 1] : NaN;
      const bandColor = gt(slope, 0) ? LOWER_COL : lt(slope, 0) ? UPPER_COL : color.gray;
      const p = s.plots;
      p[0][i] = { time: t, value: baseline, color: bandColor };
      p[1][i] = { time: t, value: baseline + 1 * dev, color: UPPER_T };
      p[2][i] = { time: t, value: baseline + -1 * dev, color: UPPER_T };
      p[3][i] = { time: t, value: baseline + 2 * dev, color: UPPER_T };
      p[4][i] = { time: t, value: baseline + -2 * dev, color: LOWER_T };
      p[5][i] = { time: t, value: baseline + 3 * dev, color: UPPER_T };
      p[6][i] = { time: t, value: baseline + -3 * dev, color: LOWER_T };
      s.fills[0][i] = String(color.new(bandColor, 85));
      s.fills[1][i] = String(color.new(bandColor, 92));
      s.fills[2][i] = String(color.new(bandColor, 96));
      const up = gt(slope, 0);
      const down = lt(slope, 0);
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(t);
      if (down)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        fills: [
          { plot1: "plot1", plot2: "plot2", colors: s.fills[0].slice() },
          { plot1: "plot3", plot2: "plot4", colors: s.fills[1].slice() },
          { plot1: "plot5", plot2: "plot6", colors: s.fills[2].slice() }
        ],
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
var alertConditions = [
  { id: "alert0", title: "Linear Regression Volume - Long", message: "Linear Regression Volume is Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Linear Regression Volume - Short", message: "Linear Regression Volume is Short {{exchange}}:{{ticker}}" }
];
var LinearRegressionVolumeLyroRs = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LinearRegressionVolumeLyroRs,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
