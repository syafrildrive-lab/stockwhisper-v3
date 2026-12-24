// src/community/volume-footprint.ts
import { ta } from "oakscriptjs";
var defaultInputs = {
  method: "Atr",
  length: 14,
  percent: false,
  displayType: "Candle"
};
var inputConfig = [
  { id: "method", type: "string", title: "Interval Size Method", defval: "Atr", options: ["Atr", "Manual"] },
  { id: "length", type: "float", title: "Length / Manual Size", defval: 14, min: 1 },
  { id: "percent", type: "bool", title: "As Percentage", defval: false },
  { id: "displayType", type: "string", title: "Display Type", defval: "Candle", options: ["Candle", "Regular", "Gradient"] }
];
var plotConfig = [
  { id: "plot0", title: "Anchor", color: "transparent", lineWidth: 0 }
];
var metadata = {
  title: "Volume Footprint",
  shortTitle: "VFP",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { method, length, percent, displayType } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atrLen = Math.min(Math.round(length), n);
  const atrArr = ta.atr(bars, atrLen).toArray();
  const boxes = [];
  const barColors = [];
  const lines = [];
  const plot0 = [];
  const bull = "#089981";
  const bear = "#f23645";
  const colA = "#bbd9fb";
  const colB = "#0c3299";
  const regCol = "#bbd9fb";
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const t = bar.time;
    const r = bar.high - bar.low;
    plot0.push({ time: t, value: NaN });
    const isBullBar = bar.close > bar.open;
    barColors.push({ time: t, color: isBullBar ? bull : bear });
    if (displayType !== "Candle" && r > 0 && i >= atrLen) {
      lines.push({
        time1: t,
        price1: bar.high,
        time2: t,
        price2: bar.low,
        color: isBullBar ? bull : bear,
        width: 3
      });
    }
    if (r <= 0 || i < atrLen)
      continue;
    const size = method === "Atr" ? atrArr[i] ?? r : length;
    if (size <= 0)
      continue;
    const k = Math.round(r / size) + 1;
    if (k < 1 || k > 100)
      continue;
    const vol = bar.volume ?? 0;
    const intervalVols = new Array(k).fill(0);
    if (vol > 0) {
      let totalWeight = 0;
      for (let j = 0; j < k; j++) {
        const btm = bar.low + j / k * r;
        const top = bar.low + (j + 1) / k * r;
        const mid = (btm + top) / 2;
        const dist = Math.abs(mid - bar.close) / (r || 1);
        const w = Math.exp(-dist * dist * 2) + 0.1;
        intervalVols[j] = w;
        totalWeight += w;
      }
      for (let j = 0; j < k; j++) {
        intervalVols[j] = intervalVols[j] / totalWeight * vol;
      }
    }
    const nextTime = i + 1 < n ? bars[i + 1].time : t + (i > 0 ? t - bars[i - 1].time : 60);
    for (let j = 0; j < k; j++) {
      const btm = bar.low + j / k * r;
      const top = bar.low + (j + 1) / k * r;
      const sum = intervalVols[j];
      let bgColor;
      let borderColor;
      const textColor = "#808080";
      if (displayType === "Candle") {
        bgColor = isBullBar ? `${bull}80` : `${bear}80`;
        borderColor = isBullBar ? bull : bear;
      } else if (displayType === "Gradient") {
        const ratio = vol > 0 ? Math.min(1, sum / vol) : 0;
        const rA = parseInt(colA.slice(1, 3), 16);
        const gA = parseInt(colA.slice(3, 5), 16);
        const bA = parseInt(colA.slice(5, 7), 16);
        const rB = parseInt(colB.slice(1, 3), 16);
        const gB = parseInt(colB.slice(3, 5), 16);
        const bB = parseInt(colB.slice(5, 7), 16);
        const rr = Math.round(rA + (rB - rA) * ratio);
        const gg = Math.round(gA + (gB - gA) * ratio);
        const bb = Math.round(bA + (bB - bA) * ratio);
        bgColor = `rgb(${rr},${gg},${bb})`;
        borderColor = bgColor;
      } else {
        bgColor = regCol;
        borderColor = "#808080";
      }
      const txt = percent ? vol > 0 ? `${(sum / vol * 100).toFixed(1)}%` : "0%" : sum.toFixed(sum >= 1 ? 0 : 5);
      boxes.push({
        time1: t,
        price1: top,
        time2: nextTime,
        price2: btm,
        bgColor,
        borderColor,
        borderWidth: 1,
        text: txt,
        textColor,
        textSize: "tiny"
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0 },
    boxes,
    barColors,
    lines
  };
}
var VolumeFootprint = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeFootprint,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
