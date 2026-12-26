import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/kaufman-trend-strength-signal.ts
import { ta, Series, color, matrix } from "oakscriptjs";
var defaultInputs = {
  trendStrengthEntry: 60
};
var inputConfig = [
  { id: "trendStrengthEntry", type: "int", title: "Entry Threshold", defval: 60 }
];
var plotConfig = [
  { id: "plot0", title: "Kalman Filter MA", color: color.lime, lineWidth: 2 }
];
var metadata = {
  title: "Kaufman Trend Strength Signal",
  shortTitle: "Kaufman Trend Strength Signal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const processNoise1 = 0.01;
  const processNoise2 = 0.01;
  const measurementNoise = 500;
  const R2 = 10;
  const N2 = 10;
  const mat = (rows, cols, values) => {
    const m = matrix.new_matrix(rows, cols, 0);
    values.forEach((row, i) => row.forEach((v, j) => matrix.set(m, i, j, v)));
    return m;
  };
  const mult = (a, b) => matrix.mult(a, b);
  let P = mat(2, 2, [[0, 0], [0, 0]]);
  const Q = mat(2, 2, [[processNoise1, 0], [0, processNoise2]]);
  const R = mat(1, 1, [[measurementNoise]]);
  const H = mat(1, 2, [[1, 0]]);
  const I = mat(2, 2, [[1, 0], [0, 1]]);
  const F = mat(2, 2, [[1, 1], [0, 1]]);
  const filtered = new Array(n).fill(NaN);
  const trendRaw = new Array(n).fill(NaN);
  let X = [NaN, NaN];
  let oscillator = NaN;
  let filteredSrc = NaN;
  const oscBuffer = [];
  for (let i = 0; i < n; i++) {
    const src = bars[i].close;
    matrix.set(P, 0, 0, 1);
    matrix.set(P, 1, 1, 1);
    if (i === 0)
      X = [src, 0];
    if (barIsConfirmed(i)) {
      const x1 = matrix.get(F, 0, 0) * X[0] + matrix.get(F, 0, 1) * X[1];
      const x2 = matrix.get(F, 1, 1) * X[1];
      X = [x1, x2];
      P = matrix.sum(mult(F, mult(P, matrix.transpose(F))), Q);
      const S = matrix.sum(mult(H, mult(P, matrix.transpose(H))), R);
      const Sinv = matrix.inv(S);
      if (Sinv === null)
        throw new Error("In the 'matrix.inv()' function. Cannot inverse a singular matrix (matrix  determinant is zero).");
      const K = mult(P, mult(matrix.transpose(H), Sinv));
      const hx = matrix.mult(H, X);
      const innovation = src - hx[0];
      const diff = mult(K, innovation);
      X = [X[0] + matrix.get(diff, 0, 0), X[1] + matrix.get(diff, 1, 0)];
      P = mult(matrix.sum(I, mult(mult(K, H), -1)), P);
      oscillator = X[1];
      filteredSrc = X[0];
    }
    filtered[i] = filteredSrc;
    oscBuffer.push(oscillator);
    if (oscBuffer.length > N2)
      oscBuffer.shift();
    let maxAbs = 0;
    for (const v of oscBuffer) {
      const absVal = Math.abs(v);
      if (gt(absVal, maxAbs))
        maxAbs = absVal;
    }
    trendRaw[i] = gt(maxAbs, 0) ? oscillator / maxAbs * 100 : NaN;
  }
  const ts = Series.fromArray(bars, trendRaw);
  const trendStrengthS = ta.wma(ts, R2);
  const trendStrength = trendStrengthS.toArray().map((v) => v ?? NaN);
  const crossUp = ta.crossover(trendStrengthS, cfg.trendStrengthEntry).toArray();
  const crossDown = ta.crossunder(trendStrengthS, -cfg.trendStrengthEntry).toArray();
  const markers = [];
  const plot0 = bars.map((b, i) => {
    const s = trendStrength[i];
    const c = lt(Math.abs(s), 10) ? color.blue : gt(s, 0) ? color.lime : color.red;
    if (crossUp[i])
      markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.lime, size: "small" });
    if (crossDown[i])
      markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "small" });
    return { time: b.time, value: Number.isFinite(filtered[i]) ? filtered[i] : NaN, color: c };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers
  };
}
var KaufmanTrendStrengthSignal = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KaufmanTrendStrengthSignal,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
