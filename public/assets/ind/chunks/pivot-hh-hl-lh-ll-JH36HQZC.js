import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/pivot-hh-hl-lh-ll.ts
import { ta, str, math, getSourceSeries } from "oakscriptjs";
var TEAL_50 = "rgba(8,153,129,0.5)";
var RED_50 = "rgba(242,54,69,0.5)";
var TRANSPARENT = "rgba(0,0,0,0)";
var MAX_LABELS = 500;
var defaultInputs = {
  srcH: "high",
  leftBars: 4,
  rightBars: 2,
  colorH: TEAL_50,
  srcL: "low",
  leftLenL: 4,
  rightLenL: 2,
  colorL: RED_50,
  showLevelHH: true,
  showLevelLH: true,
  showLevelHL: true,
  showLevelLL: true,
  showHH: true,
  showLH: true,
  showHL: true,
  showLL: true,
  showPriceHH: true,
  showPriceLH: true,
  showPriceHL: true,
  showPriceLL: true,
  maxBarsBack: 0,
  maxLvlLen: 0,
  showChannel: false,
  showCL: false,
  showFB: true
};
var inputConfig = [
  { id: "srcH", type: "source", title: "High", defval: "high" },
  { id: "leftBars", type: "int", title: "Pivot High Left Length", defval: 4, min: 0 },
  { id: "rightBars", type: "int", title: "Pivot High Right Length", defval: 2, min: 0 },
  { id: "colorH", type: "color", title: "Pivot High Color", defval: TEAL_50 },
  { id: "srcL", type: "source", title: "Low", defval: "low" },
  { id: "leftLenL", type: "int", title: "Pivot Low Left Length", defval: 4, min: 0 },
  { id: "rightLenL", type: "int", title: "Pivot Low Right Length", defval: 2, min: 0 },
  { id: "colorL", type: "color", title: "Pivot Low Color", defval: RED_50 },
  { id: "showLevelHH", type: "bool", title: "Levels: Higher High", defval: true },
  { id: "showLevelLH", type: "bool", title: "Levels: Lower High", defval: true },
  { id: "showLevelHL", type: "bool", title: "Levels: Higher Low", defval: true },
  { id: "showLevelLL", type: "bool", title: "Levels: Lower Low", defval: true },
  { id: "showHH", type: "bool", title: "Markers: Higher High", defval: true },
  { id: "showLH", type: "bool", title: "Markers: Lower High", defval: true },
  { id: "showHL", type: "bool", title: "Markers: Higher Low", defval: true },
  { id: "showLL", type: "bool", title: "Markers: Lower Low", defval: true },
  { id: "showPriceHH", type: "bool", title: "Values: Higher High", defval: true },
  { id: "showPriceLH", type: "bool", title: "Values: Lower High", defval: true },
  { id: "showPriceHL", type: "bool", title: "Values: Higher Low", defval: true },
  { id: "showPriceLL", type: "bool", title: "Values: Lower Low", defval: true },
  { id: "maxBarsBack", type: "int", title: "Maximum Bars to Display (0 = All)", defval: 0, min: 0 },
  { id: "maxLvlLen", type: "int", title: "Maximum S/R Level Extension Length (0 = Max)", defval: 0, min: 0 },
  { id: "showChannel", type: "bool", title: "Show Levels as a Fractal Chaos Channel", defval: false },
  { id: "showCL", type: "bool", title: "Show Avg Pivot High Low ", defval: false },
  { id: "showFB", type: "bool", title: "Show fractal Break out/down symbols", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "H+L /2", color: TEAL_50, lineWidth: 1, style: "stepline" },
  { id: "plot1", title: "Top Levels HH,LH", color: TEAL_50, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Bottom Levels LL,HL", color: RED_50, lineWidth: 1, style: "circles" },
  { id: "plot3", title: "Top Chaos Channel", color: TEAL_50, lineWidth: 1, style: "stepline" },
  { id: "plot4", title: "Bottom Chaos Channel", color: RED_50, lineWidth: 1, style: "stepline" }
];
var metadata = {
  title: "Pivot Points HH/HL/LH/LL",
  shortTitle: "PivotHHLL",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var differs = (a, b) => Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { leftBars: leftLenH, rightBars: rightLenH, leftLenL, rightLenL, colorH, colorL } = cfg;
  const n = bars.length;
  const lastBarIndex = n - 1;
  const srcHSeries = getSourceSeries(bars, cfg.srcH);
  const srcLSeries = getSourceSeries(bars, cfg.srcL);
  const srcH = srcHSeries.toArray().map((v) => v == null ? NaN : v);
  const srcL = srcLSeries.toArray().map((v) => v == null ? NaN : v);
  const phArr = ta.pivothigh(srcHSeries, leftLenH, rightLenH).toArray();
  const plArr = ta.pivotlow(srcLSeries, leftLenL, rightLenL).toArray();
  const inRange = (i) => cfg.maxBarsBack === 0 || i > lastBarIndex - cfg.maxBarsBack;
  const hasTick = chart?.mintick !== void 0 || chart?.minmove !== void 0 && chart.pricescale !== void 0;
  const mintick = mintickOf(chart);
  const fmt = (v) => "[" + (hasTick ? str.tostring(v, "mintick", mintick) : str.tostring(math.round_to_mintick(v, mintick), "0.00")) + "]";
  const markers = [];
  const labels = [];
  const plot0 = [];
  const top = [];
  const bot = [];
  const topCh = [];
  const botCh = [];
  let lastPhValue = NaN;
  let prevPhValue = NaN;
  let lastPlValue = NaN;
  let prevPlValue = NaN;
  let fixPh = NaN;
  let fixPl = NaN;
  let countH = 0;
  let countL = 0;
  let pvtH = NaN;
  let pvtL = NaN;
  let pvtHighToShow = NaN;
  let pvtLowToShow = NaN;
  const buyFlags = [], sellFlags = [];
  const shape = (bar, text, high, color) => {
    if (bar < 0)
      return;
    markers.push({
      time: bars[bar].time,
      position: high ? "aboveBar" : "belowBar",
      shape: high ? "triangleDown" : "triangleUp",
      color,
      text
    });
  };
  const drawLabel = (i, pivot, above, color) => {
    if (Number.isNaN(pivot) || !inRange(i))
      return;
    const bar = i - rightLenH;
    if (bar < 0)
      return;
    labels.push({
      time: bars[bar].time,
      price: pivot,
      text: fmt(pivot),
      color,
      textColor: color,
      style: "none",
      yloc: above ? "abovebar" : "belowbar",
      size: "normal"
    });
  };
  for (let i = 0; i < n; i++) {
    const ph = phArr[i] ?? NaN;
    const pl = plArr[i] ?? NaN;
    const hasPh = !Number.isNaN(ph);
    const hasPl = !Number.isNaN(pl);
    const phValue = i >= rightLenH ? srcH[i - rightLenH] : NaN;
    const plValue = i >= rightLenL ? srcL[i - rightLenL] : NaN;
    if (hasPh) {
      prevPhValue = lastPhValue;
      lastPhValue = phValue;
    }
    if (hasPl) {
      prevPlValue = lastPlValue;
      lastPlValue = plValue;
    }
    const higherhigh = hasPh && lt(prevPhValue, lastPhValue) ? ph : NaN;
    const lowerhigh = hasPh && lt(lastPhValue, prevPhValue) ? ph : NaN;
    const higherlow = hasPl && lt(prevPlValue, lastPlValue) ? pl : NaN;
    const lowerlow = hasPl && lt(lastPlValue, prevPlValue) ? pl : NaN;
    drawLabel(i, cfg.showPriceHH ? higherhigh : NaN, true, colorH);
    drawLabel(i, cfg.showPriceHL ? higherlow : NaN, false, colorL);
    drawLabel(i, cfg.showPriceLH ? lowerhigh : NaN, true, colorH);
    drawLabel(i, cfg.showPriceLL ? lowerlow : NaN, false, colorL);
    if (cfg.showHH && inRange(i) && !Number.isNaN(higherhigh))
      shape(i - rightLenH, "HH", true, colorH);
    if (cfg.showHL && inRange(i) && !Number.isNaN(higherlow))
      shape(i - rightLenH, "HL", false, colorL);
    if (cfg.showLH && inRange(i) && !Number.isNaN(lowerhigh))
      shape(i - rightLenL, "LH", true, colorH);
    if (cfg.showLL && inRange(i) && !Number.isNaN(lowerlow))
      shape(i - rightLenL, "LL", false, colorL);
    if (hasPh)
      fixPh = ph;
    if (hasPl)
      fixPl = pl;
    const pivotAvg = (fixPh + fixPl) / 2;
    plot0.push({
      time: bars[i].time,
      value: cfg.showCL && inRange(i) ? pivotAvg : NaN,
      color: bars[i].close > pivotAvg ? colorH : colorL
    });
    countH = hasPh ? 0 : countH + 1;
    countL = hasPl ? 0 : countL + 1;
    pvtH = hasPh ? phValue : pvtH;
    pvtL = hasPl ? plValue : pvtL;
    const prevHighToShow = pvtHighToShow;
    const prevLowToShow = pvtLowToShow;
    if (cfg.showLevelHH && cfg.showLevelLH)
      pvtHighToShow = pvtH;
    else if (cfg.showLevelHH)
      pvtHighToShow = Number.isNaN(higherhigh) ? pvtHighToShow : phValue;
    else if (cfg.showLevelLH)
      pvtHighToShow = Number.isNaN(lowerhigh) ? pvtHighToShow : phValue;
    else
      pvtHighToShow = NaN;
    if (cfg.showLevelHL && cfg.showLevelLL)
      pvtLowToShow = pvtL;
    else if (cfg.showLevelHL)
      pvtLowToShow = Number.isNaN(higherlow) ? pvtLowToShow : plValue;
    else if (cfg.showLevelLL)
      pvtLowToShow = Number.isNaN(lowerlow) ? pvtLowToShow : plValue;
    else
      pvtLowToShow = NaN;
    const hpc = differs(pvtHighToShow, prevHighToShow) ? TRANSPARENT : colorH;
    const lpc = differs(pvtLowToShow, prevLowToShow) ? TRANSPARENT : colorL;
    const showTop = !cfg.showChannel && (cfg.maxLvlLen === 0 || countH < cfg.maxLvlLen) && (cfg.showLevelHH || cfg.showLevelLH) && inRange(i);
    const showBot = !cfg.showChannel && (cfg.maxLvlLen === 0 || countL < cfg.maxLvlLen) && (cfg.showLevelHL || cfg.showLevelLL) && inRange(i);
    top.push({ time: bars[i].time, value: showTop ? pvtHighToShow : NaN, color: hpc });
    bot.push({ time: bars[i].time, value: showBot ? pvtLowToShow : NaN, color: lpc });
    topCh.push({ time: bars[i].time, value: cfg.showChannel && (cfg.showLevelHH || cfg.showLevelLH) && inRange(i) ? pvtHighToShow : NaN });
    botCh.push({ time: bars[i].time, value: cfg.showChannel && (cfg.showLevelHL || cfg.showLevelLL) && inRange(i) ? pvtLowToShow : NaN });
    const buy = lt(pvtH, bars[i].close) && !Number.isNaN(pvtH) && !lt(pvtH, bars[i].open);
    const sell = lt(bars[i].close, pvtL) && !Number.isNaN(pvtL) && !lt(bars[i].open, pvtL);
    buyFlags.push(buy);
    sellFlags.push(sell);
    if (cfg.showFB && buy && inRange(i)) {
      markers.push({ time: bars[i].time, position: "belowBar", shape: "triangleUp", color: colorH, text: "\u2191\u2191" });
    }
    if (cfg.showFB && sell && inRange(i)) {
      markers.push({ time: bars[i].time, position: "aboveBar", shape: "triangleDown", color: colorL, text: "\u2193\u2193" });
    }
  }
  const shiftBack = (arr, k) => arr.map((p, i) => {
    const src = arr[i + k];
    return src === void 0 ? { time: p.time, value: NaN } : { time: p.time, value: src.value, ...src.color ? { color: src.color } : {} };
  });
  markers.sort((a, b) => a.time - b.time);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "plot0": plot0,
      "plot1": shiftBack(top, rightLenH),
      "plot2": shiftBack(bot, rightLenL),
      "plot3": shiftBack(topCh, rightLenH),
      "plot4": shiftBack(botCh, rightLenL)
    },
    markers,
    labels: labels.slice(-MAX_LABELS),
    // alertcondition(buy or sell) / alertcondition(buy) / alertcondition(sell)
    alerts: alertStates(alertConditions, bars, [buyFlags.map((b, i) => b || sellFlags[i]), buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Fractal Break Arrow", message: "Alert" },
  { id: "alert1", title: "Fractal Break Long", message: "Long" },
  { id: "alert2", title: "Fractal Break Short", message: "Short" }
];
var PivotHhHlLhLl = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PivotHhHlLhLl,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
