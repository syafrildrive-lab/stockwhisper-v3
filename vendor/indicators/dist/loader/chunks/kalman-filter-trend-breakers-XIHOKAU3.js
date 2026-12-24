import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/kalman-filter-trend-breakers.ts
import { ta, taCore, callsite, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  sharpnessKalman: 4,
  KKalman: 6,
  sigmoidThr: 0.6,
  fillMultiplier: 10,
  lenSMA: 4,
  lookbackReverse: 8,
  showGradients: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Kalman filter source", defval: "close", group: "Source" },
  { id: "sharpnessKalman", type: "float", title: "Kalman Sharpness", defval: 4, min: 0.01, step: 0.1, group: "Kalman calculation" },
  { id: "KKalman", type: "float", title: "Kalman K", defval: 6, min: 0.1, step: 0.1, group: "Kalman calculation" },
  { id: "sigmoidThr", type: "float", title: "Sigmoid threshold", defval: 0.6, min: 0, max: 1, step: 1e-3, group: "Kalman calculation" },
  {
    id: "fillMultiplier",
    type: "int",
    title: "Fill multiplier",
    defval: 10,
    min: 1,
    step: 1,
    group: "Visual settings",
    tooltip: "Defines the difference between Kalman signal and velocity signal line (higher values will result in higher amplitude)"
  },
  { id: "lenSMA", type: "int", title: "Smoothing SMA length", defval: 4, min: 1, step: 1, group: "Visual settings" },
  {
    id: "lookbackReverse",
    type: "int",
    title: "Reverse lookback, bars",
    defval: 8,
    min: 1,
    step: 1,
    group: "Visual settings",
    tooltip: "Lookback number of bars for rising and falling signal detection (lower values will result in more signals, higher values will detect only significant trends)"
  },
  { id: "showGradients", type: "bool", title: "Show breaker gradients", defval: true, group: "Visual settings" }
];
var UP_LINE = String(color.new("#00FF00", 70));
var DOWN_LINE = String(color.new("#FF0000", 70));
var UP_FILL = String(color.new("#00FF00", 85));
var DOWN_FILL = String(color.new("#FF0000", 85));
var plotConfig = [
  { id: "plot0", title: "Kalman filter signal", color: UP_LINE, lineWidth: 3 },
  { id: "plot1", title: "Kalman filter velocity ribbon", color: UP_LINE, lineWidth: 1 }
];
var metadata = {
  title: "Kalman Filter Trend Breakers v1.1",
  shortTitle: "Kalman Filter Trend Breakers v1.1",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = A(getSourceSeries(bars, cfg.src));
  const kfilt = new Array(n).fill(NaN);
  const velocity = new Array(n).fill(NaN);
  const sigmoid = new Array(n).fill(NaN);
  const kfilt1 = new Array(n).fill(NaN);
  const gain = Math.sqrt(cfg.sharpnessKalman * cfg.KKalman / 100);
  for (let i = 0; i < n; i++) {
    const prevK = i > 0 && !isNaN(kfilt[i - 1]) ? kfilt[i - 1] : src[i];
    const prevV = i > 0 && !isNaN(velocity[i - 1]) ? velocity[i - 1] : 0;
    const distance = src[i] - prevK;
    const error = prevK + distance * gain;
    velocity[i] = prevV + distance * cfg.KKalman / 100;
    kfilt[i] = error + velocity[i];
    sigmoid[i] = 1 / (1 + Math.exp(-velocity[i]));
    kfilt1[i] = kfilt[i] + cfg.fillMultiplier * velocity[i] * sigmoid[i];
  }
  const sma = A(ta.sma(Series.fromArray(bars, kfilt1), cfg.lenSMA));
  const smaPrev = sma.map((_v, i) => i > 0 ? sma[i - 1] : NaN);
  const L = cfg.lookbackReverse;
  const thrUp = 1 - cfg.sigmoidThr;
  const downA = sigmoid.map((s) => ge(s, cfg.sigmoidThr));
  const downRising = callsite.whenCalled(downA, (x) => taCore.rising(x, L), smaPrev);
  const downB = downA.map((a, i) => a && downRising[i] === true);
  const downFalling = callsite.whenCalled(downB, (x) => taCore.falling(x, 1), sma);
  const reverseDown = downB.map((b, i) => b && downFalling[i] === true && gt(kfilt1[i], kfilt[i]) && barIsConfirmed(i));
  const upA = sigmoid.map((s) => lt(s, thrUp));
  const upFalling = callsite.whenCalled(upA, (x) => taCore.falling(x, L), smaPrev);
  const upB = upA.map((a, i) => a && upFalling[i] === true);
  const upRising = callsite.whenCalled(upB, (x) => taCore.rising(x, 1), sma);
  const reverseUp = upB.map((b, i) => b && upRising[i] === true && lt(kfilt1[i], kfilt[i]) && barIsConfirmed(i));
  const markers = [];
  const bgColors = [];
  const shades = [70, 75, 80, 85, 90];
  const redShades = shades.map((tr) => String(color.new(color.red, tr)));
  const greenShades = shades.map((tr) => String(color.new(color.green, tr)));
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    if (reverseDown[i])
      markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#ff0000", size: "small" });
    if (lt(sigmoid[i], thrUp) && reverseUp[i]) {
      markers.push({ time, position: "belowBar", shape: "labelUp", color: "#00ff00", size: "small" });
    }
    if (!cfg.showGradients)
      continue;
    for (let k = 0; k < 5; k++)
      if (i - k >= 0 && reverseDown[i - k])
        bgColors.push({ time, color: redShades[k] });
    for (let k = 0; k < 5; k++)
      if (i - k >= 0 && reverseUp[i - k])
        bgColors.push({ time, color: greenShades[k] });
  }
  const lineColor = (i) => gt(velocity[i], 0) ? UP_LINE : DOWN_LINE;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: kfilt[i], color: lineColor(i) })),
      plot1: bars.map((b, i) => ({ time: b.time, value: sma[i], color: lineColor(i) }))
    },
    fills: [
      // fill(kfPlot, kfPlot1, color = kfiltFillColor, title = 'Kalman filter ribbon fill', fillgaps = true)
      {
        plot1: "plot0",
        plot2: "plot1",
        options: { title: "Kalman filter ribbon fill", fillgaps: true },
        colors: velocity.map((v) => gt(v, 0) ? UP_FILL : DOWN_FILL)
      }
    ],
    markers,
    bgColors
  };
}
var KalmanFilterTrendBreakers = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KalmanFilterTrendBreakers,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
