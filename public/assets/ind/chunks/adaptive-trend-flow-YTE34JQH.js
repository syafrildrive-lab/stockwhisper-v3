import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/adaptive-trend-flow.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  smoothLen: 14,
  sensitivity: 2
};
var inputConfig = [
  { id: "length", type: "int", title: "Main Length", defval: 10, min: 2 },
  { id: "smoothLen", type: "int", title: "Smoothing Length", defval: 14, min: 2 },
  { id: "sensitivity", type: "float", title: "Sensitivity", defval: 2, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Basis", color: "#787B86", lineWidth: 2 },
  { id: "plot1", title: "Level", color: "#787B86", lineWidth: 2 }
];
var metadata = {
  title: "Adaptive Trend Flow [QuantAlgo]",
  shortTitle: "ATF",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { length, smoothLen, sensitivity } = { ...defaultInputs, ...inputs };
  const len = bars.length;
  const typical = new Series(bars, (b) => (b.high + b.low + b.close) / 3);
  const fastEmaArr = ta.ema(typical, length).toArray();
  const slowEmaArr = ta.ema(typical, length * 2).toArray();
  const volArr = ta.stdev(typical, length).toArray();
  const volSeries = Series.fromArray(bars, volArr);
  const smoothVolArr = ta.ema(volSeries, smoothLen).toArray();
  const basisArr = new Array(len);
  const upperArr = new Array(len);
  const lowerArr = new Array(len);
  for (let i = 0; i < len; i++) {
    const fast = fastEmaArr[i];
    const slow = slowEmaArr[i];
    const sVol = smoothVolArr[i];
    if (isNaN(fast) || isNaN(slow) || isNaN(sVol)) {
      basisArr[i] = NaN;
      upperArr[i] = NaN;
      lowerArr[i] = NaN;
    } else {
      basisArr[i] = (fast + slow) / 2;
      upperArr[i] = basisArr[i] + sVol * sensitivity;
      lowerArr[i] = basisArr[i] - sVol * sensitivity;
    }
  }
  const trendArr = new Array(len);
  const levelArr = new Array(len);
  for (let i = 0; i < len; i++) {
    if (isNaN(basisArr[i])) {
      trendArr[i] = 0;
      levelArr[i] = NaN;
      continue;
    }
    const close = bars[i].close;
    if (i === 0 || trendArr[i - 1] === 0) {
      trendArr[i] = close > basisArr[i] ? 1 : -1;
      levelArr[i] = trendArr[i] === 1 ? lowerArr[i] : upperArr[i];
      continue;
    }
    const prevTrend2 = trendArr[i - 1];
    if (prevTrend2 === 1) {
      if (close < lowerArr[i]) {
        trendArr[i] = -1;
        levelArr[i] = upperArr[i];
      } else {
        trendArr[i] = 1;
        levelArr[i] = lowerArr[i];
      }
    } else {
      if (close > upperArr[i]) {
        trendArr[i] = 1;
        levelArr[i] = lowerArr[i];
      } else {
        trendArr[i] = -1;
        levelArr[i] = upperArr[i];
      }
    }
  }
  const warmup = length * 2 + smoothLen;
  const origTrend = new Array(len);
  {
    let prevLevel = NaN;
    let trend = 0;
    for (let i = 0; i < len; i++) {
      const close = bars[i].close;
      const basis = (fastEmaArr[i] + slowEmaArr[i]) / 2;
      const upper = basis + smoothVolArr[i] * sensitivity;
      const lower = basis - smoothVolArr[i] * sensitivity;
      if (isNaN(prevLevel)) {
        trend = close > basis ? 1 : -1;
        prevLevel = trend === 1 ? lower : upper;
      }
      if (trend === 1) {
        if (close < lower) {
          trend = -1;
          prevLevel = upper;
        } else
          prevLevel = lower;
      } else if (close > upper) {
        trend = 1;
        prevLevel = lower;
      } else
        prevLevel = upper;
      origTrend[i] = trend;
    }
  }
  const longSignal = origTrend.map((t, i) => t === 1 && i > 0 && origTrend[i - 1] === -1);
  const shortSignal = origTrend.map((t, i) => t === -1 && i > 0 && origTrend[i - 1] === 1);
  const plot0 = basisArr.map((v, i) => {
    if (i < warmup || isNaN(v))
      return { time: bars[i].time, value: NaN };
    const color = trendArr[i] === 1 ? "#00ffaa" : "#ff0000";
    return { time: bars[i].time, value: v, color };
  });
  const plot1 = levelArr.map((v, i) => {
    if (i < warmup || isNaN(v))
      return { time: bars[i].time, value: NaN };
    const color = bars[i].close > v ? "#00ffaa" : "#ff0000";
    return { time: bars[i].time, value: v, color };
  });
  const barColors = [];
  for (let i = warmup; i < len; i++) {
    if (trendArr[i] !== 0) {
      barColors.push({
        time: bars[i].time,
        color: trendArr[i] === 1 ? "rgba(0, 255, 170, 0.85)" : "rgba(255, 0, 0, 0.85)"
      });
    }
  }
  const bgColors = [];
  let intensity = 0;
  let prevTrend = 0;
  for (let i = warmup; i < len; i++) {
    if (trendArr[i] !== prevTrend) {
      intensity = 0;
      prevTrend = trendArr[i];
    }
    intensity = Math.min(intensity + 1, 20);
    const alpha = 0.05 + intensity / 20 * 0.15;
    if (trendArr[i] === 1) {
      bgColors.push({ time: bars[i].time, color: `rgba(0, 255, 170, ${alpha.toFixed(2)})` });
    } else if (trendArr[i] === -1) {
      bgColors.push({ time: bars[i].time, color: `rgba(255, 0, 0, ${alpha.toFixed(2)})` });
    }
  }
  const gradient = () => ({
    topValue: levelArr.slice(),
    bottomValue: basisArr.slice(),
    topColor: trendArr.map((t) => t === 1 ? "#00ffaa" : "#ff0000"),
    bottomColor: trendArr.map(() => null)
  });
  const labels = [];
  for (let i = warmup + 1; i < len; i++) {
    if (isNaN(levelArr[i]) || isNaN(levelArr[i - 1]))
      continue;
    const prevClose = bars[i - 1].close;
    const curClose = bars[i].close;
    const prevLevel = levelArr[i - 1];
    const curLevel = levelArr[i];
    if (prevClose >= prevLevel && curClose < curLevel) {
      labels.push({
        time: bars[i].time,
        price: curLevel,
        text: "\u{1D47A}",
        // "𝑺"
        color: "#ff0000",
        textColor: "#FFFFFF",
        style: "label_down"
      });
    }
    if (prevClose <= prevLevel && curClose > curLevel) {
      labels.push({
        time: bars[i].time,
        price: curLevel,
        text: "\u{1D471}",
        // "𝑳"
        color: "#00ffaa",
        textColor: "#000000",
        style: "label_up"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1 },
    // Pine p1 = level (plot1), p2 = basis (plot0)
    fills: [
      { plot1: "plot1", plot2: "plot0", gradient: gradient() },
      { plot1: "plot1", plot2: "plot0", gradient: gradient() }
    ],
    barColors,
    bgColors,
    labels,
    alerts: alertStates(alertConditions, bars, [longSignal, shortSignal])
  };
}
var alertConditions = [
  { id: "alert0", title: "Adaptive Trend Flow Long", message: "Adaptive Trend Flow Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Adaptive Trend Flow Short", message: "Adaptive Trend Flow Short {{exchange}}:{{ticker}}" }
];
var AdaptiveTrendFlow = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  AdaptiveTrendFlow,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
