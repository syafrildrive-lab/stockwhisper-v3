import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-breakout-bands.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  processNoisePos: 0.02,
  processNoiseVel: 1e-3,
  measurementNoise: 200,
  klen: 10,
  slopeWindow: 20,
  bandLookback: 100,
  bandMultiplier: 2.1,
  colPos: "#00bcd4",
  colNeg: "#2962ff"
};
var inputConfig = [
  { id: "processNoisePos", type: "float", title: "Process Noise (Position)", defval: 0.02, min: 1e-4, step: 0.1 },
  { id: "processNoiseVel", type: "float", title: "Process Noise (Velocity)", defval: 1e-3, min: 1e-5, step: 0.01 },
  { id: "measurementNoise", type: "float", title: "Measurement Noise (R)", defval: 200, min: 1 },
  { id: "klen", type: "int", title: "K-Neighbor Length", defval: 10, min: 1 },
  { id: "slopeWindow", type: "int", title: "Slope Calculation Window", defval: 20, min: 1 },
  { id: "bandLookback", type: "int", title: "Band Lookback (MAE)", defval: 100, min: 1 },
  { id: "bandMultiplier", type: "float", title: "Band Multiplier", defval: 2.1, step: 0.1 },
  { id: "colPos", type: "color", title: "Positive Color", defval: "#00bcd4" },
  { id: "colNeg", type: "color", title: "Negative Color", defval: "#2962ff" }
];
var plotConfig = [
  { id: "plot0", title: "Smoothed Kalman Base", color: "#2962ff00", lineWidth: 1 },
  { id: "plot1", title: "Smoothed Kalman Trend", color: "#00bcd4", lineWidth: 2 },
  { id: "plot2", title: "Upper Band", color: "#00bcd4", lineWidth: 1 },
  { id: "plot3", title: "Lower Band", color: "#2962ff", lineWidth: 1 }
];
var metadata = {
  title: "AI Breakout Bands",
  shortTitle: "AI Breakout Bands",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var LinregSlope = class {
  values = [];
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    taStep.linreg(length, 0);
    taStep.linreg(length, 1);
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const h = this.values;
    const n = h.length;
    if (n < len - 1)
      return NaN;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const y = j === len - 1 ? value : h[n - (len - 1 - j)];
      if (isNaN(y))
        return NaN;
      const x = j + 1;
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    return intercept + slope * (len - 1 - 0) - (intercept + slope * (len - 1 - 1));
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { processNoisePos, processNoiseVel, measurementNoise, klen, slopeWindow, bandLookback, bandMultiplier, colPos, colNeg } = cfg;
  const upCol = String(color.new(colPos, 75));
  const dnCol = String(color.new(colNeg, 75));
  const upFill = String(color.new(colPos, 90));
  const dnFill = String(color.new(colNeg, 90));
  const baseCol = String(color.new(color.blue, 100));
  return {
    init() {
      const slope = new LinregSlope(slopeWindow);
      const mae = new WindowSma(bandLookback);
      const s = {
        slope,
        mae,
        xp: [],
        plots: Array.from({ length: 4 }, () => []),
        steps: [slope, mae],
        vars: { x_p: NaN, x_v: NaN, p00: NaN, p01: NaN, p10: NaN, p11: NaN },
        lists: [],
        series: []
      };
      s.series = [s.xp, ...s.plots];
      return s;
    },
    bar(st, i, bars) {
      const v = st.vars;
      const close = bars[i].close;
      const time = bars[i].time;
      if (i === 0) {
        v.x_p = close;
        v.x_v = 0;
        v.p00 = 1;
        v.p01 = 0;
        v.p10 = 0;
        v.p11 = 1;
      }
      const z = close;
      const predP = v.x_p + v.x_v;
      const predV = v.x_v;
      const a00 = v.p00 + v.p10;
      const a01 = v.p01 + v.p11;
      const a10 = v.p10;
      const a11 = v.p11;
      const q00 = a00 + a01 + processNoisePos;
      const q01 = a01;
      const q10 = a10 + a11;
      const q11 = a11 + processNoiseVel;
      const y = z - predP;
      const s = q00 + measurementNoise;
      const k0 = q00 / s;
      const k1 = q10 / s;
      v.x_p = predP + k0 * y;
      v.x_v = predV + k1 * y;
      v.p00 = (1 - k0) * q00;
      v.p01 = (1 - k0) * q01;
      v.p10 = -k1 * q00 + q10;
      v.p11 = -k1 * q01 + q11;
      const xp = st.xp;
      xp[i] = v.x_p;
      const curr = xp[i];
      let sumW = 0;
      let sumX = 0;
      for (let k = 1; k <= klen; k++) {
        const xi = i - k >= 0 ? xp[i - k] : NaN;
        const dist = Math.abs(curr - xi) + 1e-6;
        const w = 1 / dist;
        sumW += w;
        sumX += xi * w;
      }
      const smooth = gt(sumW, 0) ? sumX / sumW : curr;
      const slope = st.slope.step(smooth);
      const mae = st.mae.step(Math.abs(close - smooth));
      const upper = smooth + bandMultiplier * mae;
      const lower = smooth - bandMultiplier * mae;
      const mainCol = gt(close, upper) ? colPos : gt(lower, close) ? colNeg : gt(slope, 0) ? colPos : colNeg;
      const p = st.plots;
      p[0][i] = { time, value: smooth, color: baseCol };
      p[1][i] = { time, value: smooth, color: mainCol };
      p[2][i] = { time, value: upper, color: upCol };
      p[3][i] = { time, value: lower, color: dnCol };
    },
    result(st, bars) {
      const n = bars.length;
      const p = st.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        // fill(p_base, p_up, color.new(colPos, 90)); fill(p_base, p_down, color.new(colNeg, 90))
        fills: [
          { plot1: "plot0", plot2: "plot2", colors: new Array(n).fill(upFill) },
          { plot1: "plot0", plot2: "plot3", colors: new Array(n).fill(dnFill) }
        ],
        markers: []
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
var AIBreakoutBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AIBreakoutBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
