import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/support-and-resistance-logistic-regression.ts
import { ta, str, color, Series } from "oakscriptjs";
var defaultInputs = {
  pivotLength: 14,
  targetRespects: 3,
  probabilityThreshold: 0.7,
  hideFarLines: true,
  showPredictionLabels: true,
  showRetests: false,
  showBreaks: false,
  lineStyle: "____",
  lineWidth: 3,
  supportColor: "#089981",
  resistanceColor: "#f23645",
  textColorSupport: "#FFFFFF",
  textColorResistance: "#FFFFFF"
};
var inputConfig = [
  {
    id: "pivotLength",
    type: "int",
    title: "Pivot Length",
    defval: 14,
    min: 0,
    group: "General Configuration",
    tooltip: "This setting defines the number of bars used to determine a significant high or low for pivot detection."
  },
  {
    id: "targetRespects",
    type: "int",
    title: "Target Respects",
    defval: 3,
    group: "General Configuration",
    tooltip: "This input specifies how many times a level must be retested by price action for it to be considered a strong support or resistance level by the underlying model.\nHigher settings will result in less zones detected."
  },
  {
    id: "probabilityThreshold",
    type: "float",
    title: "Probability Threshold",
    defval: 0.7,
    min: 1e-3,
    max: 1,
    step: 0.05,
    group: "General Configuration",
    tooltip: "This is the minimum probability output from the logistic regression model for a detected pivot to be considered a valid support or resistance level and be plotted on the chart.\nHigher settings will result in less zones rendered."
  },
  { id: "hideFarLines", type: "bool", title: "Hide Far Lines", defval: true, group: "General Configuration" },
  { id: "showPredictionLabels", type: "bool", title: "Show Prediction Labels", defval: true, group: "Style" },
  { id: "showRetests", type: "bool", title: "Show Retests", defval: false, group: "Style" },
  { id: "showBreaks", type: "bool", title: "Show Breaks", defval: false, group: "Style" },
  { id: "lineStyle", type: "string", title: "    ", defval: "____", options: ["____", "----", "...."], group: "Style", inline: "s1" },
  { id: "lineWidth", type: "int", title: "Width", defval: 3, min: 1, max: 3, group: "Style", inline: "s1" },
  { id: "supportColor", type: "color", title: "Lines & Labels", defval: "#089981", group: "Style", inline: "s2" },
  { id: "resistanceColor", type: "color", title: "", defval: "#f23645", group: "Style", inline: "s2" },
  { id: "textColorSupport", type: "color", title: "Text", defval: "#FFFFFF", group: "Style", inline: "s3" },
  { id: "textColorResistance", type: "color", title: "", defval: "#FFFFFF", group: "Style", inline: "s3" }
];
var plotConfig = [];
var metadata = {
  title: "Support and Resistance Logistic Regression | Flux Charts",
  shortTitle: "S&R (Logistic Regression) | Flux Charts",
  overlay: true
};
var MAX_OBJECTS = 500;
var RETEST_COOLDOWN = 3;
var LR = 8e-3;
var FAR_ATR = 7;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => gt(a, b) || Math.abs(a - b) <= EPS;
var logistic = (x1, x2, y0, y1, y2) => {
  const exponent = Math.exp(-(y0 + y1 * x1 + y2 * x2));
  return 1 / (1 + exponent);
};
var loss = (y, p) => -y * Math.log(p) - (1 - y) * Math.log(1 - p);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = Math.trunc(cfg.pivotLength);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const pivotHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), len, len));
  const pivotLow = A(ta.pivotlow(new Series(bars, (b) => b.low), len, len));
  const rsi = A(ta.rsi(new Series(bars, (b) => b.close), len)).map((v) => isNaN(v) ? 0 : v);
  const atr = A(ta.atr(bars, len));
  const allPivots = [];
  const regressionPivots = [];
  const lines = [];
  const labels = [];
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      list.splice(0, list.length - MAX_OBJECTS);
  };
  const newLabel = (l) => {
    labels.push(l);
    limit(labels);
    return l;
  };
  const predict = (isSupport, pRsi, pBodySize) => {
    const baseBias = 1;
    let rsiBias = 1;
    let bodySizeBias = 1;
    let logRes = 0;
    for (const cur of allPivots) {
      if (cur.isSupport !== isSupport)
        continue;
      const isRespected = cur.timesRespected >= cfg.targetRespects ? 1 : -1;
      const p = logistic(cur.detectedRSI, cur.detectedBodySize, baseBias, rsiBias, bodySizeBias);
      const l = loss(isRespected, p);
      rsiBias -= LR * (p + l) * cur.detectedRSI;
      bodySizeBias -= LR * (p + l) * cur.detectedBodySize;
      logRes = logistic(pRsi, pBodySize, baseBias, rsiBias, bodySizeBias);
    }
    return logRes;
  };
  const addPivot = (i, isSupport, level) => {
    const at = i - len;
    const pivotRsi = at >= 0 ? rsi[at] : NaN;
    const pivotBody = at >= 0 ? Math.abs(bars[at].close - bars[at].open) : NaN;
    const rsiBinary = gt(pivotRsi, 50) ? 1 : -1;
    const bodyBinary = gt(pivotBody, atr[i]) ? 1 : -1;
    const pivot = {
      isSupport,
      level,
      startTime: at >= 0 ? bars[at].time : NaN,
      startIndex: at,
      endTime: NaN,
      endIndex: NaN,
      timesRespected: 0,
      detectedRSI: rsiBinary,
      detectedBodySize: bodyBinary,
      detectedByRegression: false,
      latestRetestIndex: 0,
      detectedPrediction: NaN
    };
    allPivots.push(pivot);
    const predVal = predict(isSupport, rsiBinary, bodyBinary);
    if (ge(predVal, cfg.probabilityThreshold)) {
      pivot.detectedByRegression = true;
      pivot.detectedPrediction = predVal;
      regressionPivots.push(pivot);
    }
  };
  const update = (sr, i) => {
    if (!isNaN(sr.endIndex))
      return [false, false];
    const b = bars[i];
    const through = sr.isSupport ? lt(b.low, sr.level) : gt(b.high, sr.level);
    if (!through)
      return [false, false];
    const closedBack = sr.isSupport ? gt(b.close, sr.level) : lt(b.close, sr.level);
    let retest = false;
    let broke = false;
    if (closedBack) {
      if (sr.detectedByRegression && i > sr.latestRetestIndex + RETEST_COOLDOWN) {
        retest = true;
        sr.latestRetestIndex = i;
        if (cfg.showRetests) {
          newLabel(sr.isSupport ? { time: b.time, price: sr.level, text: "R", yloc: "belowbar", textColor: cfg.textColorSupport, color: cfg.supportColor, style: "label_up", size: "tiny" } : { time: b.time, price: sr.level, text: "R", yloc: "abovebar", textColor: cfg.textColorResistance, color: cfg.resistanceColor, style: "label_down", size: "tiny" });
        }
      }
      sr.timesRespected += 1;
    } else {
      broke = sr.detectedByRegression;
      if (sr.detectedByRegression && cfg.showBreaks) {
        newLabel(sr.isSupport ? { time: b.time, price: sr.level, text: "B", yloc: "abovebar", textColor: color.white, color: color.blue, style: "label_down", size: "tiny" } : { time: b.time, price: sr.level, text: "B", yloc: "belowbar", textColor: color.white, color: color.blue, style: "label_up", size: "tiny" });
      }
      sr.endIndex = i;
      sr.endTime = b.time;
    }
    return [retest, broke];
  };
  const flags = [0, 1, 2, 3].map(() => new Array(n).fill(false));
  for (let i = 0; i < n; i++) {
    const confirmed = i < n - 1 || lastConfirmed;
    if (!isNaN(pivotHigh[i]))
      addPivot(i, false, pivotHigh[i]);
    if (!isNaN(pivotLow[i]))
      addPivot(i, true, pivotLow[i]);
    if (confirmed) {
      for (const sr of allPivots) {
        const [retest, broke] = update(sr, i);
        if (retest)
          flags[sr.isSupport ? 0 : 1][i] = true;
        if (broke)
          flags[sr.isSupport ? 2 : 3][i] = true;
      }
    }
  }
  if (n > 0) {
    const last = n - 1;
    const b = bars[last];
    const closedBars = lastConfirmed ? n : n - 1;
    const timeByBar = (index) => closedBars <= index ? b.time : bars[Math.trunc(index)].time;
    const style = cfg.lineStyle === "----" ? "dashed" : cfg.lineStyle === "____" ? "solid" : "dotted";
    const labelBackground = String(color.new(color.white, 100));
    for (const sr of regressionPivots) {
      const active = isNaN(sr.endTime);
      if (cfg.hideFarLines && active && gt(Math.abs(b.close - sr.level), atr[last] * FAR_ATR))
        continue;
      const endTime = active ? b.time : sr.endTime;
      const endIndex = active ? last : sr.endIndex;
      const renderColor = sr.isSupport ? cfg.supportColor : cfg.resistanceColor;
      lines.push({ time1: sr.startTime, price1: sr.level, time2: endTime, price2: sr.level, color: renderColor, width: cfg.lineWidth, style });
      limit(lines);
      if (cfg.showPredictionLabels) {
        const label = newLabel({
          time: sr.startTime,
          price: sr.level,
          text: str.tostring(sr.detectedPrediction * 100, "percent"),
          textColor: renderColor,
          color: labelBackground,
          style: sr.isSupport ? "label_up" : "label_down"
        });
        label.time = active ? timeByBar(endIndex) : timeByBar((sr.startIndex + endIndex) / 2);
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Support Retest", message: "Alert Fired!" },
  { id: "alert1", title: "Resistance Retest", message: "Alert Fired!" },
  { id: "alert2", title: "Support Break", message: "Alert Fired!" },
  { id: "alert3", title: "Resistance Break", message: "Alert Fired!" }
];
var SupportAndResistanceLogisticRegression = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SupportAndResistanceLogisticRegression,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
