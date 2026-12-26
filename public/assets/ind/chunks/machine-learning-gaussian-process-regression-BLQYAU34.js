import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/machine-learning-gaussian-process-regression.ts
import {
  ta,
  math,
  matrix,
  polyline,
  chartPoint,
  Series,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  window: 100,
  fitCss: "#2962ff",
  forecast: 20,
  fcastCss: "#f23645",
  length: 20,
  sigma: 0.01,
  update: "Lock Forecast"
};
var inputConfig = [
  { id: "window", type: "int", title: "Training Window    ", defval: 100, min: 0, inline: "window" },
  { id: "fitCss", type: "color", title: "", defval: "#2962ff", inline: "window" },
  { id: "forecast", type: "int", title: "Forecasting Length", defval: 20, min: 0, max: 500, inline: "forecast" },
  { id: "fcastCss", type: "color", title: "", defval: "#f23645", inline: "forecast" },
  { id: "length", type: "float", title: "Smooth", defval: 20, min: 1 },
  { id: "sigma", type: "float", title: "sigma", defval: 0.01, min: 0, step: 0.1 },
  { id: "update", type: "string", title: "Update Mechanism", defval: "Lock Forecast", options: ["Lock Forecast", "Update Once Reached", "Continuously Update"] }
];
var plotConfig = [];
var drawingKinds = ["polyline"];
var metadata = {
  title: "Machine Learning: Gaussian Process Regression [LuxAlgo]",
  shortTitle: "LuxAlgo - Machine Learning: Gaussian Process Regression",
  overlay: true
};
var rbf = (x1, x2, l) => math.exp(-math.pow(x1 - x2, 2) / (2 * math.pow(l, 2)));
function kernelMatrix(x1s, x2s, l) {
  const km = matrix.new_matrix(x1s.length, x2s.length, NaN);
  x1s.forEach((x1, i) => x2s.forEach((x2, j) => matrix.set(km, i, j, rbf(x1, x2, l))));
  return km;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const window = Math.trunc(cfg.window);
  const forecast = Math.trunc(cfg.forecast);
  resetDrawings({ polyline: 50 });
  if (n === 0) {
    return { metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay }, plots: {} };
  }
  const xtrain = Array.from({ length: window }, (_, i) => i);
  const xtest = Array.from({ length: window + forecast }, (_, i) => i);
  const identity = matrix.new_matrix(window, window, 0);
  for (let i = 0; i < window; i++) {
    for (let j = 0; j < window; j++)
      matrix.set(identity, i, j, i === j ? 1 : 0);
  }
  const s = matrix.mult(identity, cfg.sigma * cfg.sigma);
  const kTrain = matrix.sum(kernelMatrix(xtrain, xtrain, cfg.length), s);
  const kInv = matrix.pinv(kTrain);
  const kStar = kernelMatrix(xtrain, xtest, cfg.length);
  const kSource = matrix.mult(matrix.transpose(kStar), kInv);
  const mean = ta.sma(new Series(bars, (b) => b.close), window).toArray();
  const setBar = cfg.update === "Lock Forecast" ? lastBarConfirmedOf(chart) ? n - 1 : n - 2 : n - 1;
  if (setBar >= 0) {
    setDrawingBar(setBar, setBar === n - 1);
    const i = setBar;
    const m = mean[i];
    const ytrain = [];
    for (let k2 = 0; k2 < window; k2++)
      ytrain.unshift((i - k2 >= 0 ? bars[i - k2].close : NaN) - m);
    const mu = matrix.mult(kSource, ytrain);
    let k = -window + 2;
    const points = [];
    const fcast = [];
    for (const element of mu) {
      const p = chartPoint.from_index(i + k, element + m);
      if (k === 1) {
        fcast.push(p);
        points.push(chartPoint.from_index(i + k, element + m));
      } else if (k > 1) {
        fcast.push(p);
      } else {
        points.push(p);
      }
      k += 1;
    }
    polyline.new(points, false, false, "bar_index", cfg.fitCss, null, "solid", 2);
    polyline.new(fcast, false, false, "bar_index", cfg.fcastCss, null, "solid", 2);
    setDrawingBar(null);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var MachineLearningGaussianProcessRegression = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  MachineLearningGaussianProcessRegression,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};
