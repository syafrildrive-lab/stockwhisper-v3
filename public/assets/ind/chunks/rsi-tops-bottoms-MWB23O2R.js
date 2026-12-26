import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/rsi-tops-bottoms.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  src: "close",
  upperBand: 70,
  lowerBand: 30,
  maxBarsInZone: 10,
  minDist: 5,
  maxDist: 100,
  topColor: "#FF5252",
  bottomColor: "#00E676",
  lineWidth: 2,
  changeBarColor: true
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "src", type: "source", title: "RSI Source", defval: "close" },
  { id: "upperBand", type: "int", title: "Upper Band", defval: 70 },
  { id: "lowerBand", type: "int", title: "Lower Band", defval: 30 },
  { id: "maxBarsInZone", type: "int", title: "Max Bars in OB/OS", defval: 10, min: 1 },
  { id: "minDist", type: "int", title: "Min Bars Between Tops/Bottoms", defval: 5, min: 1 },
  { id: "maxDist", type: "int", title: "Max Bars Between Tops/Bottoms", defval: 100, min: 1 },
  { id: "topColor", type: "color", title: "Line Colors", defval: "#FF5252", inline: "cols" },
  { id: "bottomColor", type: "color", title: "", defval: "#00E676", inline: "cols" },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 4 },
  { id: "changeBarColor", type: "bool", title: "Change Bar Color", defval: true }
];
var plotConfig = [
  { id: "rsi", title: "RSI", color: "#8E1599", lineWidth: 1 },
  { id: "upper", title: "Upper Band", color: "#C0C0C0", lineWidth: 1 },
  { id: "lower", title: "Lower Band", color: "#C0C0C0", lineWidth: 1 }
];
var BAR_BLUE = "#2196F3";
var BAR_BLACK = "#363A45";
var metadata = {
  title: "RSI Tops and Bottoms",
  shortTitle: "RSI T&B",
  overlay: false
};
function getSource(bar, src) {
  switch (src) {
    case "open":
      return bar.open;
    case "high":
      return bar.high;
    case "low":
      return bar.low;
    case "hl2":
      return (bar.high + bar.low) / 2;
    case "hlc3":
      return (bar.high + bar.low + bar.close) / 3;
    case "ohlc4":
      return (bar.open + bar.high + bar.low + bar.close) / 4;
    default:
      return bar.close;
  }
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const srcSeries = new Series(bars, (b) => getSource(b, cfg.src));
  const rsiArr = ta.rsi(srcSeries, cfg.rsiLength).toArray();
  const lowArr = new Series(bars, (b) => b.low).toArray();
  const highArr = new Series(bars, (b) => b.high).toArray();
  const ob = cfg.upperBand;
  const os = cfg.lowerBand;
  const prd = cfg.maxBarsInZone;
  let belowOs = false;
  let osCount = 0;
  let lastLowestRsi = NaN;
  let lastLowestPrice = NaN;
  let lastLowestBi = NaN;
  let itsFineOs = false;
  let prevLastLowestRsi = NaN;
  let prevLastLowestPrice = NaN;
  let prevLastLowestBi = NaN;
  let prevItsFineOs = false;
  let aboveOb = false;
  let obCount = 0;
  let lastHighestRsi = NaN;
  let lastHighestPrice = NaN;
  let lastHighestBi = NaN;
  let itsFineOb = false;
  let prevLastHighestRsi = NaN;
  let prevLastHighestPrice = NaN;
  let prevLastHighestBi = NaN;
  let prevItsFineOb = false;
  const mayGoUp = new Array(n).fill(false);
  const mayGoDown = new Array(n).fill(false);
  const lines = [];
  for (let i = 1; i < n; i++) {
    const rsi = rsiArr[i] ?? 50;
    const rsiPrev = rsiArr[i - 1] ?? 50;
    const prevBelowOs = belowOs;
    const prevOsCount = osCount;
    if (rsiPrev >= os && rsi < os)
      belowOs = true;
    else if (rsi > os)
      belowOs = false;
    osCount = belowOs ? osCount + 1 : !belowOs ? 0 : osCount;
    const exitOs = prevBelowOs && !belowOs && prevOsCount > 0;
    if (exitOs) {
      prevLastLowestRsi = lastLowestRsi;
      prevLastLowestPrice = lastLowestPrice;
      prevLastLowestBi = lastLowestBi;
      prevItsFineOs = itsFineOs;
      lastLowestRsi = 101;
      lastLowestBi = i;
      itsFineOs = true;
      for (let x = 1; x <= prevOsCount; x++) {
        if (x > prd)
          itsFineOs = false;
        const idx = i - x;
        if (idx >= 0 && (rsiArr[idx] ?? 50) < lastLowestRsi) {
          lastLowestRsi = rsiArr[idx] ?? 50;
          lastLowestBi = idx;
          lastLowestPrice = lowArr[idx];
        }
      }
    }
    if (exitOs && !isNaN(lastLowestRsi) && !isNaN(prevLastLowestRsi) && lastLowestRsi !== 0 && prevLastLowestRsi !== 0 && lastLowestRsi !== prevLastLowestRsi && lastLowestRsi > prevLastLowestRsi && lastLowestPrice < prevLastLowestPrice && i - prevLastLowestBi < cfg.maxDist && itsFineOs && prevItsFineOs && i - prevLastLowestBi > cfg.minDist) {
      mayGoUp[i] = true;
      lines.push({
        time1: bars[i].time,
        price1: lastLowestRsi,
        time2: bars[prevLastLowestBi].time,
        price2: prevLastLowestRsi,
        color: cfg.bottomColor,
        width: cfg.lineWidth,
        style: "arrow_left"
      });
    }
    const prevAboveOb = aboveOb;
    const prevObCount = obCount;
    if (rsiPrev <= ob && rsi > ob)
      aboveOb = true;
    else if (rsi < ob)
      aboveOb = false;
    obCount = aboveOb ? obCount + 1 : !aboveOb ? 0 : obCount;
    const exitOb = prevAboveOb && !aboveOb && prevObCount > 0;
    if (exitOb) {
      prevLastHighestRsi = lastHighestRsi;
      prevLastHighestPrice = lastHighestPrice;
      prevLastHighestBi = lastHighestBi;
      prevItsFineOb = itsFineOb;
      lastHighestRsi = -1;
      lastHighestBi = i;
      itsFineOb = true;
      for (let x = 1; x <= prevObCount; x++) {
        if (x > prd)
          itsFineOb = false;
        const idx = i - x;
        if (idx >= 0 && (rsiArr[idx] ?? 50) > lastHighestRsi) {
          lastHighestRsi = rsiArr[idx] ?? 50;
          lastHighestBi = idx;
          lastHighestPrice = highArr[idx];
        }
      }
    }
    if (exitOb && !isNaN(lastHighestRsi) && !isNaN(prevLastHighestRsi) && lastHighestRsi !== 0 && prevLastHighestRsi !== 0 && lastHighestRsi !== prevLastHighestRsi && lastHighestRsi < prevLastHighestRsi && lastHighestPrice > prevLastHighestPrice && i - prevLastHighestBi < cfg.maxDist && itsFineOb && prevItsFineOb && i - prevLastHighestBi > cfg.minDist) {
      mayGoDown[i] = true;
      lines.push({
        time1: bars[i].time,
        price1: lastHighestRsi,
        time2: bars[prevLastHighestBi].time,
        price2: prevLastHighestRsi,
        color: cfg.topColor,
        width: cfg.lineWidth,
        style: "arrow_left"
      });
    }
  }
  const warmup = cfg.rsiLength;
  const rsiPlot = rsiArr.map((v, i) => ({ time: bars[i].time, value: i < warmup ? NaN : v ?? NaN }));
  const upperPlot = bars.map((b) => ({ time: b.time, value: ob }));
  const lowerPlot = bars.map((b) => ({ time: b.time, value: os }));
  const barColors = [];
  if (cfg.changeBarColor) {
    for (let i = 0; i < n; i++) {
      if (mayGoUp[i]) {
        barColors.push({ id: "barcolor0", time: bars[i].time, color: BAR_BLUE });
      } else if (mayGoDown[i]) {
        barColors.push({ id: "barcolor0", time: bars[i].time, color: BAR_BLACK });
      }
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "rsi": rsiPlot, "upper": upperPlot, "lower": lowerPlot },
    fills: [{ plot1: "lower", plot2: "upper", options: { color: "rgba(153,21,255,0.10)" } }],
    barColors,
    lines,
    // alertcondition(maygoup, ...) / alertcondition(maygodown, ...)
    alerts: alertStates(alertConditions, bars, [mayGoUp, mayGoDown])
  };
}
var alertConditions = [
  { id: "alert0", title: "Divergence at Bottoms", message: "Divergence at Bottom, Price may go UP" },
  { id: "alert1", title: "Divergence at Tops", message: "Divergence at Bottom, Price may go DOWN" }
];
var RsiTopsBottoms = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RsiTopsBottoms,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
