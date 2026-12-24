import {
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/weighted-regression-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  len: 50,
  mult: 1,
  MA: "Linear Regression",
  weightingMethod: "Simple",
  filterStrength: 0.08,
  upperCol: "#00e676",
  lowerCol: "#e91e63",
  noband: true
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 50, min: 1 },
  { id: "mult", type: "float", title: "Deviation Multiplier", defval: 1, min: 0.01, step: 0.1 },
  { id: "MA", type: "string", title: "Method", defval: "Linear Regression", options: ["Linear Regression", "ALMA"] },
  { id: "weightingMethod", type: "string", title: "Weighted HL Method", defval: "Simple", options: ["Simple", "Advanced", "Smooth"] },
  { id: "filterStrength", type: "float", title: "Smoothing [1 = None Smoothing]", defval: 0.08, min: 0.01, max: 1, step: 0.01, group: "Trend Factor" },
  { id: "upperCol", type: "color", title: "", defval: "#00e676", inline: "c" },
  { id: "lowerCol", type: "color", title: "", defval: "#e91e63", inline: "c" },
  { id: "noband", type: "bool", title: "Bands", defval: true, inline: "c" }
];
var plotConfig = [
  { id: "plot0", title: "Weighted Regression Line", color: "#00e676", lineWidth: 2 },
  { id: "plot1", title: "Upper Band 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot2", title: "Upper Band 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot3", title: "Upper Band 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot4", title: "Lower Band 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Lower Band 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Lower Band 3", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Weighted Regression Bands (Zeiierman)",
  shortTitle: "Weighted Regression Bands (Zeiierman)",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > 1e-10);
var div = (x, y) => y === 0 ? NaN : x / y;
function pineFor(from, to, f) {
  if (from <= to)
    for (let i = from; i <= to; i++)
      f(i);
  else
    for (let i = from; i >= to; i--)
      f(i);
}
var kf = (state, x, sLen) => isNaN(state) ? x : state + sLen * (x - state);
var med = (bars, t, i) => t - i >= 0 ? (bars[t - i].high + bars[t - i].low) / 2 : NaN;
var rng = (bars, t, i) => t - i >= 0 ? bars[t - i].high - bars[t - i].low : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.len;
  const mult = cfg.noband ? cfg.mult : 0;
  const lenW = Math.max(1, len);
  const alma = cfg.MA === "ALMA";
  const weights = [];
  if (alma) {
    const length = len;
    const m = 0.85 * (length - 1);
    const sg = length / 6;
    let weightSum = 0;
    for (let i = 0; i < length; i++) {
      const weight = Math.exp(-1 * Math.pow(i - m, 2) / (2 * Math.pow(sg, 2)));
      weights.push(weight);
      weightSum += weight;
    }
    for (let i = 0; i < length; i++)
      weights[i] /= weightSum;
  }
  const fillColors = /* @__PURE__ */ new Map();
  const fillsOf = (c) => {
    let f = fillColors.get(c);
    if (!f) {
      f = [85, 92, 96].map((t) => String(color.new(c ?? "#000000", t)));
      fillColors.set(c, f);
    }
    return f;
  };
  return {
    init() {
      const s = {
        sd: new WindowStdev(len),
        whlMid: [],
        fair: [],
        slopes: [],
        plots: [[], [], [], [], [], [], []],
        fillCols: [[], [], []],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { kfAdvHi: NaN, kfAdvLo: NaN, kfMid: NaN, bandColor: null },
        lists: [],
        series: []
      };
      s.steps = [s.sd];
      s.lists = [...s.times];
      s.series = [s.whlMid, s.fair, s.slopes, ...s.plots, ...s.fillCols, ...s.flags];
      return s;
    },
    bar(s, t, bars) {
      const v = s.vars;
      let hi = NaN;
      let lo = NaN;
      if (cfg.weightingMethod === "Simple") {
        hi = med(bars, t, 0);
        lo = med(bars, t, 0);
        pineFor(1, Math.min(lenW - 1, t), (i) => {
          const m = med(bars, t, i);
          if (gt(m, hi))
            hi = m;
          if (lt(m, lo))
            lo = m;
        });
      } else if (cfg.weightingMethod === "Advanced") {
        let wHi = NaN;
        let maxScore = NaN;
        let wLo = NaN;
        let minScore = NaN;
        pineFor(0, Math.min(lenW - 1, t), (i) => {
          const m = med(bars, t, i);
          const score = m * rng(bars, t, i) * (1 - i / lenW);
          if (isNaN(maxScore) || gt(score, maxScore)) {
            maxScore = score;
            wHi = m;
          }
          if (isNaN(minScore) || lt(score, minScore)) {
            minScore = score;
            wLo = m;
          }
        });
        v.kfAdvHi = kf(v.kfAdvHi, wHi, 0.1);
        v.kfAdvLo = kf(v.kfAdvLo, wLo, 0.1);
        hi = v.kfAdvHi;
        lo = v.kfAdvLo;
      } else if (cfg.weightingMethod === "Smooth") {
        let num = 0;
        let denom = 0;
        pineFor(0, len - 1, (i) => {
          const w = rng(bars, t, i) * Math.pow(1 - i / len, 2);
          num += med(bars, t, i) * w;
          denom += w;
        });
        hi = div(num, denom);
        lo = hi;
      }
      v.kfMid = kf(v.kfMid, (hi + lo) / 2, cfg.filterStrength);
      const y = v.kfMid;
      s.whlMid[t] = y;
      let fair;
      if (alma) {
        if (t < len - 1) {
          fair = NaN;
        } else {
          let almaValue = 0;
          for (let j = 0; j < len; j++)
            almaValue += s.whlMid[t - len + 1 + j] * weights[j];
          fair = almaValue;
        }
      } else {
        let sumX = 0;
        let sumY = 0;
        let sumXY = 0;
        let sumXX = 0;
        pineFor(0, len - 1, (x) => {
          sumX += x;
          sumY += y;
          sumXY += x * y;
          sumXX += x * x;
        });
        const slope2 = div(len * sumXY - sumX * sumY, len * sumXX - sumX * sumX);
        const intercept = (sumY - slope2 * sumX) / len;
        fair = slope2 * (len - 1) + intercept;
      }
      s.fair[t] = fair;
      const dev = mult * s.sd.step(bars[t].close);
      const slope = t > 0 ? fair - s.fair[t - 1] : NaN;
      s.slopes[t] = slope;
      const bandColor = gt(slope, 0) ? cfg.upperCol : lt(slope, 0) ? cfg.lowerCol : t > 0 ? v.bandColor : null;
      v.bandColor = bandColor;
      const prevSlope = t > 0 ? s.slopes[t - 1] : NaN;
      const bull = gt(slope, 0) && le(prevSlope, 0);
      const bear = lt(slope, 0) && ge(prevSlope, 0);
      const time = bars[t].time;
      s.flags[0][t] = bull;
      s.flags[1][t] = bear;
      if (bull)
        s.times[0].push(time);
      if (bear)
        s.times[1].push(time);
      const p = s.plots;
      p[0][t] = { time, value: fair, color: bandColor ?? "transparent" };
      p[1][t] = { time, value: fair + dev * 1 };
      p[2][t] = { time, value: fair + dev * 2 };
      p[3][t] = { time, value: fair + dev * 3 };
      p[4][t] = { time, value: fair + dev * -1 };
      p[5][t] = { time, value: fair + dev * -2 };
      p[6][t] = { time, value: fair + dev * -3 };
      const f = fillsOf(bandColor);
      s.fillCols[0][t] = f[0];
      s.fillCols[1][t] = f[1];
      s.fillCols[2][t] = f[2];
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
          { plot1: "plot1", plot2: "plot4", colors: s.fillCols[0].slice() },
          { plot1: "plot2", plot2: "plot5", colors: s.fillCols[1].slice() },
          { plot1: "plot3", plot2: "plot6", colors: s.fillCols[2].slice() }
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
  { id: "alert0", title: "Trend - Long", message: "Trend turned bullish for {{ticker}}" },
  { id: "alert1", title: "Trend - Short", message: "Trend turned bearish for {{ticker}}" }
];
var WeightedRegressionBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  WeightedRegressionBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
