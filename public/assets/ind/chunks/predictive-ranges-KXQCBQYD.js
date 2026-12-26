import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/predictive-ranges.ts
import {
  ta,
  color,
  timeframe,
  getSourceSeries
} from "oakscriptjs";
var defaultInputs = {
  length: 200,
  mult: 6,
  tf: "",
  src: "close"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 200, min: 2 },
  { id: "mult", type: "float", title: "Factor", defval: 6, min: 0, step: 0.5 },
  { id: "tf", type: "timeframe", title: "Timeframe", defval: "" },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var RED = "#f23645";
var BLUE = "#5b9cf6";
var GREEN = "#089981";
var RED_FILL = String(color.new(RED, 95));
var GREEN_FILL = String(color.new(GREEN, 95));
var plotConfig = [
  { id: "plot0", title: "PR Upper 2", color: RED, lineWidth: 1 },
  { id: "plot1", title: "PR Upper 1", color: RED, lineWidth: 1 },
  { id: "plot2", title: "PR Average", color: BLUE, lineWidth: 1 },
  { id: "plot3", title: "PR Lower 1", color: GREEN, lineWidth: 1 },
  { id: "plot4", title: "PR Lower 2", color: GREEN, lineWidth: 1 }
];
var fillConfig = [
  { id: "fill_upper", plot1: "plot0", plot2: "plot1", color: RED_FILL },
  { id: "fill_lower", plot1: "plot3", plot2: "plot4", color: GREEN_FILL }
];
var metadata = {
  title: "Predictive Ranges [LuxAlgo]",
  shortTitle: "LuxAlgo - Predictive Ranges",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function predRanges(bars, src, length, mult) {
  const source = getSourceSeries(bars, src).toArray().map((v) => v ?? NaN);
  const atrArr = ta.atr(bars, length).toArray();
  const avgOut = [];
  const holdOut = [];
  let avg = NaN;
  let holdAtr = 0;
  for (let i = 0; i < bars.length; i++) {
    if (i === 0)
      avg = source[0];
    const prev = i > 0 ? avgOut[i - 1] : NaN;
    const a = atrArr[i];
    const atr = (a === null || a === void 0 || !Number.isFinite(a) ? 0 : a) * mult;
    avg = gt(source[i] - avg, atr) ? avg + atr : gt(avg - source[i], atr) ? avg - atr : avg;
    if (ne(avg, prev))
      holdAtr = atr / 2;
    avgOut.push(avg);
    holdOut.push(holdAtr);
  }
  return { avg: avgOut, hold: holdOut };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { htf, latest } = timeframeBars(bars, cfg.tf, chart);
  const ranges = predRanges(htf, cfg.src, cfg.length, cfg.mult);
  const avg = latest.map((k) => k >= 0 ? ranges.avg[k] : NaN);
  const hold = latest.map((k) => k >= 0 ? ranges.hold[k] : NaN);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const upperFill = [];
  const lowerFill = [];
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const moved = i > 0 && ne(avg[i], avg[i - 1]);
    const c = (css) => moved ? "transparent" : css;
    plot0.push({ time, value: avg[i] + hold[i] * 2, color: c(RED) });
    plot1.push({ time, value: avg[i] + hold[i], color: c(RED) });
    plot2.push({ time, value: avg[i], color: c(BLUE) });
    plot3.push({ time, value: avg[i] - hold[i], color: c(GREEN) });
    plot4.push({ time, value: avg[i] - hold[i] * 2, color: c(GREEN) });
    upperFill.push(c(RED_FILL));
    lowerFill.push(c(GREEN_FILL));
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4 },
    fills: [
      { plot1: "plot0", plot2: "plot1", colors: upperFill },
      { plot1: "plot3", plot2: "plot4", colors: lowerFill }
    ]
  };
}
var PredictiveRanges = { calculate, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  PredictiveRanges,
  calculate,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};
