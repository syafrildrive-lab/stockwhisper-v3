import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/price-volume-profile.ts
var defaultInputs = {
  rows: 20,
  display: "Counter",
  lookback: 200,
  poc: true
};
var inputConfig = [
  { id: "rows", type: "int", title: "Row Size", defval: 20, min: 5 },
  { id: "display", type: "string", title: "Display", defval: "Counter", options: ["Counter", "Volume"] },
  { id: "lookback", type: "int", title: "Lookback Bars", defval: 200, min: 10 },
  { id: "poc", type: "bool", title: "Point of Control", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Price & Volume Profile (Expo)",
  shortTitle: "PVP",
  overlay: true
};
function gradientColor(values, index) {
  const sorted = [...values].sort((a, b) => a - b);
  const val = values[index];
  const rank = sorted.indexOf(val);
  const maxRank = values.length - 1;
  const t = maxRank > 0 ? rank / maxRank : 0.5;
  const r = Math.round(255 * (1 - t));
  const g = Math.round(200 * t);
  return `rgb(${r},${g},0)`;
}
function profile(bars, inputs) {
  const { rows, display, lookback, poc } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  if (n === 0) {
    return {
      metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
      plots: {},
      boxes: []
    };
  }
  const startIdx = Math.max(0, n - lookback);
  let top = bars[startIdx].high;
  let bot = bars[startIdx].low;
  for (let i = startIdx; i < n; i++) {
    if (bars[i].high > top)
      top = bars[i].high;
    if (bars[i].low < bot)
      bot = bars[i].low;
  }
  if (top <= bot) {
    return {
      metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
      plots: {},
      boxes: []
    };
  }
  const step = (top - bot) / rows;
  const levels = [];
  for (let i = 0; i <= rows; i++) {
    levels.push(bot + step * i);
  }
  const sum = new Array(rows).fill(0);
  const vol = new Array(rows).fill(0);
  for (let i = startIdx; i < n; i++) {
    const price = bars[i].close;
    for (let x = 0; x < rows; x++) {
      if (price > levels[x] && price <= levels[x + 1]) {
        sum[x]++;
        vol[x] += bars[i].volume ?? 0;
        break;
      }
    }
    if (price <= levels[0] + step && price >= levels[0]) {
      if (price === levels[0]) {
        sum[0]++;
        vol[0] += bars[i].volume ?? 0;
      }
    }
  }
  const boxes = [];
  const lastBarTime = bars[n - 1].time;
  const displayValues = display === "Volume" ? vol : sum;
  const maxVal = Math.max(...displayValues, 1);
  const profileStartTime = bars[startIdx].time;
  for (let i = 0; i < rows; i++) {
    const val = displayValues[i];
    if (val <= 0)
      continue;
    const widthFraction = val / maxVal;
    const totalBars = n - startIdx;
    const boxWidthBars = Math.max(1, Math.round(widthFraction * totalBars * 0.3));
    const boxStartIdx = Math.max(0, n - 1 - boxWidthBars);
    const col = gradientColor(displayValues, i);
    const textVal = display === "Volume" ? formatVolume(vol[i]) : String(sum[i]);
    boxes.push({
      time1: bars[boxStartIdx].time,
      price1: levels[i + 1],
      time2: lastBarTime,
      price2: levels[i],
      bgColor: col.replace("rgb", "rgba").replace(")", ",0.5)"),
      borderColor: col,
      borderWidth: 1,
      borderStyle: "dotted",
      text: textVal,
      textColor: "#FFFFFF"
    });
  }
  if (poc) {
    const maxIdx = display === "Volume" ? vol.indexOf(Math.max(...vol)) : sum.indexOf(Math.max(...sum));
    if (maxIdx >= 0) {
      const pocVal = displayValues[maxIdx];
      const widthFraction = pocVal / maxVal;
      const totalBars = n - startIdx;
      const boxWidthBars = Math.max(1, Math.round(widthFraction * totalBars * 0.3));
      const boxStartIdx = Math.max(0, n - 1 - boxWidthBars);
      boxes.push({
        time1: profileStartTime,
        price1: levels[maxIdx + 1],
        time2: bars[boxStartIdx].time,
        price2: levels[maxIdx],
        bgColor: "rgba(91,123,122,0.25)",
        borderColor: "#E0F2E9",
        borderWidth: 1,
        borderStyle: "dashed",
        text: "POC",
        textColor: "#FFFFFF"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes
  };
}
function study(inputs) {
  return {
    init: () => ({ steps: [], vars: {}, lists: [], series: [] }),
    // no per-bar output: the boxes are built from the last bars in result
    bar() {
    },
    result: (_s, bars) => profile(bars, inputs)
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
function formatVolume(v) {
  if (v >= 1e9)
    return (v / 1e9).toFixed(1) + "B";
  if (v >= 1e6)
    return (v / 1e6).toFixed(1) + "M";
  if (v >= 1e3)
    return (v / 1e3).toFixed(1) + "K";
  return v.toFixed(0);
}
var PriceVolumeProfile = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PriceVolumeProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
