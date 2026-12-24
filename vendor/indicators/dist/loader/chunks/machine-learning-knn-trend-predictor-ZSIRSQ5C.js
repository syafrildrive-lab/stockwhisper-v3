import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/machine-learning-knn-trend-predictor.ts
import { getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  N: 50,
  K: 100,
  ADJ: true,
  SIG: false
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "N", type: "int", title: "Nearest Neighbors (N)", defval: 50, min: 2 },
  { id: "K", type: "int", title: "Distance Ranking (K)", defval: 100, min: 1, max: 500 },
  { id: "ADJ", type: "bool", title: "Prevent Look-Ahead Bias", defval: true },
  { id: "SIG", type: "bool", title: "Show Trading Signals", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "kNN Curve", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Price Line", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Machine Learning: kNN Trend Predictor",
  shortTitle: "ML Trend",
  overlay: true,
  format: "price",
  precision: 4
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const data = getSourceSeries(bars, cfg.source).toArray().map((v) => v ?? NaN);
  const neighbors = new Array(cfg.N).fill(NaN);
  const distances = new Array(cfg.K).fill(NaN);
  const adj = cfg.ADJ ? 0 : 1;
  const trend = new Array(n);
  const direction = new Array(n);
  for (let i = 0; i < n; i++) {
    const cur = data[i];
    const prev = i > 0 ? data[i - 1] : NaN;
    neighbors.shift();
    distances.shift();
    const d = Math.sqrt(Math.pow(cur - prev, 2));
    distances.push(d);
    let mn = NaN;
    for (const x of distances)
      if (!isNaN(x) && (isNaN(mn) || x < mn))
        mn = x;
    neighbors.push(lt(d, mn) ? prev : cur);
    let sum = 0;
    let cnt = 0;
    for (const x of neighbors) {
      if (!isNaN(x)) {
        sum += x;
        cnt++;
      }
    }
    const prediction = cnt > 0 ? sum / cnt : NaN;
    const ref = i - adj >= 0 ? data[i - adj] : NaN;
    trend[i] = prediction;
    direction[i] = lt(prediction, ref) ? 1 : gt(prediction, ref) ? -1 : 0;
  }
  const getColor = (dir, transparency) => dir === 1 ? String(color.new(color.green, transparency)) : dir === -1 ? String(color.new(color.red, transparency)) : "transparent";
  const markers = [];
  const longFlags = [], shortFlags = [];
  for (let i = 0; i < n; i++) {
    const prevDir = i > 0 ? direction[i - 1] : NaN;
    const startLong = barIsConfirmed(i) && direction[i] === 1 && !isNaN(prevDir) && prevDir !== 1;
    const startShort = barIsConfirmed(i) && direction[i] === -1 && !isNaN(prevDir) && prevDir !== -1;
    longFlags.push(startLong);
    shortFlags.push(startShort);
    if (cfg.SIG && startLong) {
      markers.push({
        time: bars[i].time,
        position: "belowBar",
        shape: "circle",
        color: "transparent",
        text: "\u25B2",
        textColor: color.green,
        size: "tiny"
      });
    }
    if (cfg.SIG && startShort) {
      markers.push({
        time: bars[i].time,
        position: "aboveBar",
        shape: "circle",
        color: "transparent",
        text: "\u25BC",
        textColor: color.red,
        size: "tiny"
      });
    }
  }
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay,
      format: metadata.format,
      precision: metadata.precision
    },
    plots: {
      // plot(trend, 'kNN Curve', getColor(direction, 5), 2)
      plot0: bars.map((b, i) => ({ time: b.time, value: trend[i], color: getColor(direction[i], 5) })),
      // plot(direction == 1 ? min(close, open) : direction == -1 ? max(close, open) : na, display = display.none)
      plot1: bars.map((b, i) => ({
        time: b.time,
        value: direction[i] === 1 ? Math.min(b.close, b.open) : direction[i] === -1 ? Math.max(b.close, b.open) : NaN
      }))
    },
    // fill(trendPlot, priceLine, getColor(direction, 90), fillgaps = false)
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: direction.map((d) => getColor(d, 90)) }],
    markers,
    // alertcondition(startLongTrade, 'Open Long ▲') / alertcondition(startShortTrade, 'Open Short ▼')
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Open Long \u25B2", message: "Open Long \u25B2 | {{ticker}}@{{close}} | ({{interval}})" },
  { id: "alert1", title: "Open Short \u25BC", message: "Open Short \u25BC | {{ticker}}@{{close}} | ({{interval}})" }
];
var MachineLearningKnnTrendPredictor = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MachineLearningKnnTrendPredictor,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
