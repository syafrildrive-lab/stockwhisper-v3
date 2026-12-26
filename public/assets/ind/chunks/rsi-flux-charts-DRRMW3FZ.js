import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/rsi-flux-charts.ts
import {
  ta,
  array,
  str,
  color,
  getSourceSeries,
  Series
} from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  rsiSource: "close",
  highPivotLen: 21,
  lowPivotLen: 21,
  activationThreshold: "Medium",
  kdeKernel: "Gaussian",
  kdeBandwidth: 2.71828,
  kdeStep: 100,
  tableEnabled: true,
  tableLocation: "Top Right",
  screenerColor: "#1B1F2B",
  frameColor: "#FFFFFF",
  borderColor: "#FFFFFF",
  textColorDB: "#FFFFFF",
  fillBackgrounds: true,
  bearishColor: "#f23646",
  neutralColor: "#787B86",
  bullishColor: "#089981",
  textColor: "#FFFFFF",
  rsiLabelsEnabled: true,
  kdeLabelsEnabled: true
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1, group: "RSI Settings" },
  { id: "rsiSource", type: "source", title: "Source", defval: "close", group: "RSI Settings" },
  { id: "highPivotLen", type: "int", title: "High Pivot Length", defval: 21, min: 1, group: "Pivots" },
  { id: "lowPivotLen", type: "int", title: "Low Pivot Length", defval: 21, min: 1, group: "Pivots" },
  {
    id: "activationThreshold",
    type: "string",
    title: "Activation Threshold",
    defval: "Medium",
    options: ["High", "Medium", "Low"],
    group: "KDE",
    tooltip: "Determines the amount of arrows shown. Higher options will result in more arrows being rendered."
  },
  {
    id: "kdeKernel",
    type: "string",
    title: "Kernel",
    defval: "Gaussian",
    options: ["Uniform", "Gaussian", "Sigmoid"],
    group: "KDE",
    tooltip: "The kernel function for KDE calculation. Gaussian is a commonly used kernel and is based on normal distribution."
  },
  {
    id: "kdeBandwidth",
    type: "float",
    title: "Bandwidth",
    defval: 2.71828,
    group: "KDE",
    tooltip: "This setting sets the smoothness of the KDE function output."
  },
  {
    id: "kdeStep",
    type: "int",
    title: "N\xBA Bins",
    defval: 100,
    min: 1,
    group: "KDE",
    tooltip: "The number of elements the KDE Probability array will have. Higher settings will result in greater precision."
  },
  { id: "tableEnabled", type: "bool", title: "Dashboard", defval: true, group: "Dashboard" },
  {
    id: "tableLocation",
    type: "string",
    title: "Position",
    defval: "Top Right",
    group: "Dashboard",
    options: ["Top Right", "Top Center", "Right Center", "Middle Center", "Left Center", "Bottom Center"]
  },
  { id: "screenerColor", type: "color", title: "Background", defval: "#1B1F2B", group: "Dashboard" },
  { id: "frameColor", type: "color", title: "Frame", defval: "#FFFFFF", group: "Dashboard" },
  { id: "borderColor", type: "color", title: "Border", defval: "#FFFFFF", group: "Dashboard" },
  { id: "textColorDB", type: "color", title: "Text", defval: "#FFFFFF", group: "Dashboard" },
  { id: "fillBackgrounds", type: "bool", title: "Fill Backgrounds", defval: true, group: "Dashboard" },
  { id: "bearishColor", type: "color", title: "High Pivots", defval: "#f23646", group: "Style", inline: "col" },
  { id: "neutralColor", type: "color", title: "Neutral", defval: "#787B86", group: "Style", inline: "col" },
  { id: "bullishColor", type: "color", title: "Low Pivots", defval: "#089981", group: "Style", inline: "col" },
  { id: "textColor", type: "color", title: "Text", defval: "#FFFFFF", group: "Style", inline: "col" },
  { id: "rsiLabelsEnabled", type: "bool", title: "RSI Labels", defval: true, group: "Style" },
  { id: "kdeLabelsEnabled", type: "bool", title: "KDE Labels", defval: true, group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "RSI (Kernel Optimized) | Flux Charts",
  shortTitle: "RSI (Kernel Optimized) | Flux Charts",
  overlay: true
};
var MAX_LABELS = 500;
var MAX_DISTANCE_TO_LAST_BAR = 5e3;
var LABEL_COOLDOWN = 8;
var KDE_LIMIT = 300;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var gaussian = (distance, bandwidth) => 1 / Math.sqrt(2 * Math.PI) * Math.pow(Math.E, -0.5 * Math.pow(distance / bandwidth, 2));
var uniform = (distance, bandwidth) => gt(Math.abs(distance), bandwidth) ? 0 : 0.5;
var sigmoid = (distance, bandwidth) => 2 / Math.PI * (1 / (Math.pow(Math.E, distance / bandwidth) + Math.pow(Math.E, -(distance / bandwidth))));
var POSITIONS = {
  "Top Right": "top_right",
  "Top Center": "top_center",
  "Right Center": "middle_right",
  "Left Center": "middle_left",
  "Bottom Center": "bottom_center",
  "Middle Center": "middle_center"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const highLen = Math.trunc(cfg.highPivotLen);
  const lowLen = Math.trunc(cfg.lowPivotLen);
  const steps = Math.trunc(cfg.kdeStep);
  const threshold = cfg.activationThreshold === "High" ? 0.4 : cfg.activationThreshold === "Medium" ? 0.25 : 0.15;
  const kernel = cfg.kdeKernel === "Uniform" ? uniform : cfg.kdeKernel === "Sigmoid" ? sigmoid : gaussian;
  const kernelWidth = 1 / cfg.kdeBandwidth;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const rsi = A(ta.rsi(getSourceSeries(bars, cfg.rsiSource), cfg.rsiLength));
  const highPivot = A(ta.pivothigh(new Series(bars, (b) => b.high), highLen, highLen));
  const lowPivot = A(ta.pivotlow(new Series(bars, (b) => b.low), lowLen, lowLen));
  const kde = (arr) => {
    const arrSize = arr.length;
    const arrRange = array.range(arr);
    const arrMin = array.min(arr);
    const stepCount = arrRange / steps;
    const xArr = [];
    const yArr = [];
    for (let i = 0; i < steps * 2; i++) {
      const point = arrMin + i * stepCount;
      let temp = 0;
      for (let j = 0; j < arr.length; j++)
        temp += kernel(point - arr[j], kernelWidth);
      xArr.push(point);
      yArr.push(1 / arrSize * temp);
    }
    return [xArr, yArr];
  };
  const addPivot = (side, value) => {
    if (side.rsis.length > KDE_LIMIT)
      side.rsis.shift();
    side.rsis.push(value);
    const [x, y] = kde(side.rsis);
    side.x = x;
    side.y = y;
    side.ySum = [];
    let temp = 0;
    for (let i = 0; i < y.length; i++) {
      temp += y[i];
      side.ySum.push(temp);
    }
  };
  const nearestIndex = (x, value) => {
    const l = array.binary_search_leftmost(x, value);
    const r = Math.min(array.binary_search_rightmost(x, value), x.length - 1);
    return lt(Math.abs(value - array.get(x, l)), Math.abs(value - array.get(x, r))) ? l : r;
  };
  const high = { rsis: [], x: null, y: null, ySum: [] };
  const low = { rsis: [], x: null, y: null, ySum: [] };
  const bullishColor = cfg.bullishColor;
  const bearishColor = cfg.bearishColor;
  const sameColor = String(color.new(bullishColor, 0)) === String(color.new(bearishColor, 0));
  const bullFaint = String(color.new(bullishColor, 70));
  const bearFaint = String(color.new(bearishColor, 70));
  const arrows = [];
  const possibleBullFlags = new Array(n).fill(false);
  const possibleBearFlags = new Array(n).fill(false);
  const labels = [];
  const newLabel = (l) => {
    labels.push(l);
    if (labels.length > MAX_LABELS + 5)
      labels.splice(0, labels.length - MAX_LABELS);
  };
  let prevColor = 0;
  let lastBullishLabel = 0;
  let lastBearishLabel = 0;
  let lowProb = NaN;
  let highProb = NaN;
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const confirmed = i < n - 1 || lastConfirmed;
    if (!isNaN(highPivot[i]))
      addPivot(high, i >= highLen ? rsi[i - highLen] : NaN);
    if (!isNaN(lowPivot[i]))
      addPivot(low, i >= lowLen ? rsi[i - lowLen] : NaN);
    lowProb = NaN;
    highProb = NaN;
    if (n - 1 - MAX_DISTANCE_TO_LAST_BAR < i) {
      if (high.rsis.length > 0)
        highProb = array.get(high.ySum, nearestIndex(high.x, rsi[i]));
      if (low.rsis.length > 0) {
        const k = nearestIndex(low.x, rsi[i]);
        lowProb = array.get(low.ySum, low.ySum.length - 1) - (k === 0 ? 0 : array.get(low.ySum, k - 1));
      }
    }
    let cur = 0;
    if (low.y !== null && high.y !== null) {
      if (gt(lowProb, array.sum(low.y) * (1 - threshold)))
        cur = 1;
      else if (gt(highProb, array.sum(high.y) * (1 - threshold)))
        cur = -1;
    }
    const isBull = cur === 1 || sameColor && cur === -1;
    const isBear = cur === -1 || sameColor && cur === 1;
    const wasBull = prevColor === 1 || sameColor && prevColor === -1;
    const wasBear = prevColor === -1 || sameColor && prevColor === 1;
    prevColor = cur;
    if (isBull && confirmed)
      arrows.push({ time: b.time, id: "arrow0", value: 1, color: bullFaint });
    if (isBear && confirmed)
      arrows.push({ time: b.time, id: "arrow1", value: -1, color: bearFaint });
    const possibleBull = cur === 0 && wasBull && confirmed;
    const possibleBear = cur === 0 && wasBear && confirmed;
    possibleBullFlags[i] = possibleBull;
    possibleBearFlags[i] = possibleBear;
    if (possibleBull)
      arrows.push({ time: b.time, id: "arrow2", value: 1, color: bullishColor });
    if (possibleBear)
      arrows.push({ time: b.time, id: "arrow3", value: -1, color: bearishColor });
    if (cfg.kdeLabelsEnabled || cfg.rsiLabelsEnabled) {
      const text = (prob) => cfg.rsiLabelsEnabled && cfg.kdeLabelsEnabled ? "RSI | " + str.tostring(rsi[i], "#") + " | " + str.tostring(prob * 100, "#.##") + "%" : cfg.rsiLabelsEnabled ? "RSI | " + str.tostring(rsi[i], "#") : str.tostring(rsi[i], "#") + "%";
      if (possibleBull && i - lastBullishLabel > LABEL_COOLDOWN) {
        lastBullishLabel = i;
        newLabel({
          time: b.time,
          price: b.low,
          text: text(lowProb),
          yloc: "belowbar",
          color: "transparent",
          style: "label_up",
          textColor: cfg.textColor,
          forceOverlay: true
        });
      }
      if (possibleBear && i - lastBearishLabel > LABEL_COOLDOWN) {
        lastBearishLabel = i;
        newLabel({
          time: b.time,
          price: b.low,
          text: text(highProb),
          yloc: "abovebar",
          color: "transparent",
          style: "label_down",
          textColor: cfg.textColor,
          forceOverlay: true
        });
      }
    }
  }
  const tables = [];
  if (cfg.tableEnabled && n > 0) {
    const bullishKde = gt(lowProb, highProb);
    const best = Math.max(highProb, lowProb);
    const cell = (column, row, text, textColor) => ({ column, row, text, textColor, bgColor: cfg.screenerColor, textSize: "auto" });
    tables.push({
      position: POSITIONS[cfg.tableLocation],
      columns: 2,
      rows: 10,
      bgColor: cfg.screenerColor,
      frameWidth: 2,
      frameColor: cfg.frameColor,
      borderWidth: 1,
      borderColor: cfg.borderColor,
      merges: [{ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 }],
      cells: [
        cell(0, 0, "KDE Optimized RSI", cfg.textColorDB),
        cell(0, 1, "RSI", cfg.textColorDB),
        cell(1, 1, str.tostring(rsi[n - 1], "#"), cfg.textColorDB),
        cell(0, 2, bullishKde ? "Bullish KDE" : "Bearish KDE", bullishKde ? bullishColor : bearishColor),
        cell(1, 2, str.tostring((isNaN(best) ? 0 : best) * 100, "#.##") + "%", cfg.textColorDB)
      ]
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    arrows,
    labels,
    tables,
    // alertcondition(na(curColor) and curColor[1] == bullishColor / bearishColor and barstate.isconfirmed, ...)
    alerts: alertStates(alertConditions, bars, [possibleBullFlags, possibleBearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Possible Bullish Pivot", message: "Alert Fired!" },
  { id: "alert1", title: "Possible Bearish Pivot", message: "Alert Fired!" }
];
var RsiFluxCharts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RsiFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
