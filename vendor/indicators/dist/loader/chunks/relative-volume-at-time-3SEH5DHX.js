import {
  periodStarts
} from "./chunk-CWB3MYXU.js";

// src/standard/relative-volume-at-time.ts
import { barInterval } from "oakscriptjs";
var defaultInputs = {
  anchorTimeframe: "1D",
  length: 10,
  calculationMode: "Cumulative",
  adjustRealtime: true
};
var inputConfig = [
  { id: "anchorTimeframe", type: "timeframe", title: "Anchor Timeframe", defval: "1D", tooltip: "When Chart Timeframe >= `Anchor Timeframe`, the indicator will use last `Length` bars in its calculations." },
  { id: "length", type: "int", title: "Length", defval: 10, min: 1 },
  { id: "calculationMode", type: "string", title: "Calculation Mode", defval: "Cumulative", options: ["Cumulative", "Regular"] },
  { id: "adjustRealtime", type: "bool", title: "Adjust Unconfirmed", defval: true, tooltip: "If checked, the volume on bars that have not yet closed will be adjusted based on the previous volume data for the current session, extrapolating the volume at the end of the period.", display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "Relative Volume Ratio", color: "#4CAF504D", lineWidth: 1, style: "columns", histbase: 1 }
];
var hlineConfig = [
  { id: "hline_one", price: 1, color: "#787B8680", linestyle: "dashed", title: "Baseline" }
];
var metadata = {
  title: "Relative Volume at Time",
  shortTitle: "RelVol",
  overlay: false
};
function binarySearchLeftmost(times, target) {
  let left = 0;
  let right = times.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (times[mid] < target) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }
  return left < times.length && times[left] === target ? left : Math.max(left - 1, 0);
}
function calcAverageByTime(historicalData, timeOffset) {
  if (historicalData.length === 0) {
    return NaN;
  }
  let sum = 0;
  for (const period of historicalData) {
    const targetTime = period.startTime + timeOffset;
    const index = binarySearchLeftmost(period.times, targetTime);
    const value = index < period.data.length ? period.data[index] : period.data[period.data.length - 1];
    sum += value;
  }
  return sum / historicalData.length;
}
function calculate(bars, inputs = {}, chart) {
  const { anchorTimeframe, length, calculationMode, adjustRealtime } = { ...defaultInputs, ...inputs };
  const isCumulative = calculationMode === "Cumulative";
  const starts = periodStarts(bars, anchorTimeframe, chart);
  const historicalData = [];
  let currentPeriod = {
    data: [],
    times: [],
    startTime: starts[0]
  };
  let cumulativeSum = 0;
  let lastAnchorTime = NaN;
  const ratioValues = [];
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    const barTime = bar.time;
    const volume = bar.volume ?? 0;
    const isAnchor = i > 0 && starts[i] !== starts[i - 1];
    if (isAnchor) {
      historicalData.push(currentPeriod);
      if (historicalData.length > length) {
        historicalData.shift();
      }
      currentPeriod = {
        data: [],
        times: [],
        startTime: starts[i]
      };
      cumulativeSum = 0;
      lastAnchorTime = barTime;
    }
    let currentValue;
    let historyValue;
    if (isCumulative) {
      cumulativeSum += volume;
      currentValue = cumulativeSum;
      historyValue = cumulativeSum;
      if (adjustRealtime && i === bars.length - 1) {
        const timeClose = barTime + barInterval(bars);
        const now = barTime < 1e12 ? Date.now() / 1e3 : Date.now();
        const timePassed = Math.min(now, timeClose) - lastAnchorTime;
        const timeTotal = timeClose - lastAnchorTime;
        currentValue = cumulativeSum / timePassed * timeTotal;
      }
    } else {
      currentValue = volume;
      historyValue = volume;
    }
    currentPeriod.times.push(barTime);
    currentPeriod.data.push(historyValue);
    const timeOffset = barTime - currentPeriod.startTime;
    const pastVolume = calcAverageByTime(historicalData, timeOffset);
    ratioValues.push(currentValue / pastVolume);
  }
  const plotData = ratioValues.map((value, i) => ({
    time: bars[i].time,
    value: Number.isFinite(value) ? value : NaN,
    color: value - 1 > 1e-10 ? "#4CAF504D" : "#F236454D"
  }));
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay
    },
    plots: {
      "plot0": plotData
    }
  };
}
var RelativeVolumeAtTime = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  RelativeVolumeAtTime,
  calculate,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
