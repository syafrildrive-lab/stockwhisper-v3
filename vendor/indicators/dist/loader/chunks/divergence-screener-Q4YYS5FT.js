import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/divergence-screener.ts
import {
  ta,
  Series,
  math,
  str,
  compare,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  oscillatorType: "rsi",
  length: 14,
  useExternalOscillator: false,
  externalOscillator: "close",
  trendMethod: "Zigzag",
  maType: "SMA",
  maLength: 200,
  externalTrendSignal: "close",
  zigzagLength: 13,
  repaint: true,
  bullishDivergenceAlert: true,
  bullishHiddenDivergenceAlert: true,
  bearishDivergenceAlert: true,
  bearishHiddenDivergenceAlert: true
};
var SOURCES = ["open", "high", "low", "close", "hl2", "hlc3", "hlcc4", "ohlc4", "volume"];
var MA_TYPES = [
  "EMA",
  "SMA",
  "RMA",
  "HMA",
  "WMA",
  "VWMA",
  "SWMA",
  "LINREG",
  "MEDIAN",
  "MOM",
  "HIGH",
  "LOW",
  "MEDIAN_HIGH",
  "MEDIAN_LOW",
  "PERCENTRANK",
  "HIGHLOW"
];
var inputConfig = [
  { id: "oscillatorType", type: "string", title: "Oscillator", defval: "rsi", options: ["rsi", "cci", "cmo", "cog", "mfi", "roc", "stoch", "wpr"], inline: "osc", group: "Oscillator", display: "none" },
  { id: "length", type: "int", title: "", defval: 14, group: "Oscillator", inline: "osc", tooltip: "Built in Oscillator Type and Length", display: "none" },
  { id: "useExternalOscillator", type: "bool", title: "Use External Oscillator", defval: false, inline: "eosc", group: "Oscillator", display: "none" },
  { id: "externalOscillator", type: "source", title: "", defval: "close", options: SOURCES, tooltip: "Use external oscillator instead of the built ins", inline: "eosc", group: "Oscillator", display: "none" },
  {
    id: "trendMethod",
    type: "string",
    title: "Trend Detection Method",
    defval: "Zigzag",
    options: ["Zigzag", "MA Difference", "External"],
    group: "Trend",
    display: "none",
    tooltip: "Method to identify trend. \n	Zigzag - HH, HL on the starting pivot of divergence line is considered as uptrend and LL, LH on the starting pivot of divergence line is considered as downtrend\n	MA Difference - Difference between moving average of divergence line pivot will define the trend\n	External - Use External Oscillator Input"
  },
  { id: "maType", type: "string", title: "MA Filter", defval: "SMA", options: MA_TYPES, inline: "ma", group: "Trend", display: "none" },
  { id: "maLength", type: "int", title: "", defval: 200, min: 5, step: 50, inline: "ma", group: "Trend", display: "none", tooltip: "Moving Average to identify trend. Direction of moving average between the divergence pivots identify trend" },
  { id: "externalTrendSignal", type: "source", title: "External Trend Signal", defval: "close", options: SOURCES, tooltip: "Use External trend signal instead of the built in. The external indicator should return positive value for uptrend and negative value for downtrend", group: "Trend", display: "none" },
  { id: "zigzagLength", type: "int", title: "Length", defval: 13, group: "Zigzag", tooltip: "Zigzag Length", display: "none" },
  {
    id: "repaint",
    type: "bool",
    title: "Repaint",
    defval: true,
    group: "Miscellaneous",
    display: "none",
    tooltip: "If selected, divergence lines repaint as per the latest info. If repaint is disabled, then the divergence is calculated based on confirmed pivots only. Hence, the signals will be delayed till the pivot is confirmed."
  },
  { id: "bullishDivergenceAlert", type: "bool", title: "Bullish Divergence", defval: true, tooltip: "Alert on bullish divergence", group: "Alerts", display: "none" },
  { id: "bullishHiddenDivergenceAlert", type: "bool", title: "Bullish Hidden Divergence", defval: true, tooltip: "Alert on bullish hidden divergence", group: "Alerts", display: "none" },
  { id: "bearishDivergenceAlert", type: "bool", title: "Bearish Divergence", defval: true, tooltip: "Alert on bearish divergence", group: "Alerts", display: "none" },
  { id: "bearishHiddenDivergenceAlert", type: "bool", title: "Bearish Hidden Divergence", defval: true, tooltip: "Alert on bearish hidden divergence", group: "Alerts", display: "none" }
];
var GREEN = "#4CAF50";
var RED = "#F23645";
var LIME = "#00E676";
var ORANGE = "#FF9800";
var plotConfig = [
  { id: "plot0", title: "Oscillator", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Bullish Divergence (Current)", color: GREEN, lineWidth: 1, display: "data_window" },
  { id: "plot2", title: "Bearish Divergence (Current)", color: RED, lineWidth: 1, display: "data_window" },
  { id: "plot3", title: "Bullish Hidden Divergence (Current)", color: LIME, lineWidth: 1, display: "data_window" },
  { id: "plot4", title: "Bearish Hidden Divergence (Current)", color: RED, lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "Bullish Divergence (Last)", color: GREEN, lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "Bearish Divergence (Last)", color: RED, lineWidth: 1, display: "data_window" },
  { id: "plot7", title: "Bullish Hidden Divergence (Last)", color: LIME, lineWidth: 1, display: "data_window" },
  { id: "plot8", title: "Bearish Hidden Divergence (Last)", color: RED, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Divergence Screener [Trendoscope\xAE]",
  shortTitle: "DS1.1[Trendoscope\xAE]",
  overlay: false
};
var CALC_BARS = 500;
var MAX_LINES = 500;
var MAX_LABELS = 500;
var MAX_POLYLINES = 100;
var MAX_PIVOTS = 300;
var TYPE_COLOR = {
  ["Bullish Divergence" /* BullishDivergence */]: GREEN,
  ["Bearish Divergence" /* BearishDivergence */]: RED,
  ["Bullish Hidden Divergence" /* BullishHiddenDivergence */]: LIME,
  ["Bearish Hidden Divergence" /* BearishHiddenDivergence */]: ORANGE
};
function sourceValues(bars, src) {
  return bars.map((b) => {
    switch (src) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "hlcc4":
        return (b.high + b.low + 2 * b.close) / 4;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "volume":
        return b.volume ?? NaN;
      default:
        return b.close;
    }
  });
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { gt, ge, lt } = compare;
  const n = bars.length;
  const start = Math.max(0, n - CALC_BARS);
  const cb = bars.slice(start);
  const m = cb.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const timeMs = (j) => ms ? cb[j].time : cb[j].time * 1e3;
  const bgColor = backgroundColorOf(chart);
  const length = Math.trunc(cfg.length);
  const zigzagLength = Math.trunc(cfg.zigzagLength);
  const maLength = Math.trunc(cfg.maLength);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const S = (a) => Series.fromArray(cb, a);
  const close = cb.map((b) => b.close);
  const closeS = S(close);
  const volumeS = S(cb.map((b) => b.volume ?? NaN));
  let osc;
  if (cfg.useExternalOscillator) {
    osc = sourceValues(cb, cfg.externalOscillator);
  } else {
    switch (cfg.oscillatorType) {
      case "cci":
        osc = A(ta.cci(closeS, length));
        break;
      case "cmo":
        osc = A(ta.cmo(closeS, length));
        break;
      case "cog":
        osc = A(ta.cog(closeS, length));
        break;
      case "mfi":
        osc = A(ta.mfi(closeS, length, volumeS));
        break;
      case "roc":
        osc = A(ta.roc(closeS, length));
        break;
      case "stoch":
        osc = A(ta.stoch(closeS, S(cb.map((b) => b.high)), S(cb.map((b) => b.low)), length));
        break;
      case "wpr":
        osc = A(ta.wpr(cb, length));
        break;
      default:
        osc = A(ta.rsi(closeS, length));
    }
  }
  const maOf = () => {
    switch (cfg.maType) {
      case "EMA":
        return A(ta.ema(closeS, maLength));
      case "RMA":
        return A(ta.rma(closeS, maLength));
      case "HMA":
        return A(ta.hma(closeS, maLength));
      case "WMA":
        return A(ta.wma(closeS, maLength));
      case "VWMA":
        return A(ta.vwma(closeS, maLength, volumeS));
      case "SWMA":
        return A(ta.swma(closeS));
      case "LINREG":
        return A(ta.linreg(closeS, maLength, 0));
      case "MEDIAN":
        return A(ta.median(closeS, maLength));
      case "MOM":
        return A(ta.mom(closeS, maLength));
      case "HIGH":
        return A(ta.highest(closeS, maLength));
      case "LOW":
        return A(ta.lowest(closeS, maLength));
      case "MEDIAN_HIGH":
        return A(ta.median(ta.highest(closeS, maLength), maLength));
      case "MEDIAN_LOW":
        return A(ta.median(ta.lowest(closeS, maLength), maLength));
      case "PERCENTRANK":
        return A(ta.percentrank(closeS, maLength));
      case "HIGHLOW": {
        const h = A(ta.highest(S(cb.map((b) => b.high)), maLength));
        const l = A(ta.lowest(S(cb.map((b) => b.low)), maLength));
        return h.map((v, j) => (v + l[j]) / 2);
      }
      default:
        return A(ta.sma(closeS, maLength));
    }
  };
  const ma = maOf();
  const external = sourceValues(cb, cfg.externalTrendSignal);
  const indicatorsAt = (j) => [close[j], ma[j], external[j]];
  const oscS = S(osc);
  const pHighBar = A(ta.highestbars(oscS, zigzagLength));
  const pLowBar = A(ta.lowestbars(oscS, zigzagLength));
  const pHigh = A(ta.highest(oscS, zigzagLength));
  const pLow = A(ta.lowest(oscS, zigzagLength));
  const pivots = [];
  const flags = { newPivot: false, doublePivot: false, updateLastPivot: false };
  const ratio3 = (a, b) => math.round(Math.abs(a) / Math.abs(b), 3);
  const addNewPivot = (pivot, candleBar) => {
    const dir = Math.sign(pivot.dir);
    pivot.indicatorValues = indicatorsAt(candleBar);
    pivot.indicatorRatios = [];
    if (pivots.length >= 1) {
      const lastPivot = pivots[0];
      const lastValue = lastPivot.price;
      if (Math.sign(lastPivot.dir) === Math.sign(dir))
        throw new Error("Direction mismatch");
      if (pivots.length >= 2) {
        const llastPivot = pivots[1];
        const value = pivot.price;
        const llastValue = llastPivot.price;
        pivot.dir = gt(dir * value, dir * llastValue) ? dir * 2 : dir;
        pivot.ratio = ratio3(lastValue - value, llastValue - lastValue);
        pivot.barRatio = ratio3(lastPivot.index - pivot.index, llastPivot.index - lastPivot.index);
        if (pivots.length >= 3)
          pivot.sizeRatio = ratio3(lastValue - value, pivots[2].price - llastValue);
        const llastIndicators = llastPivot.indicatorValues;
        const lastIndicators = lastPivot.indicatorValues;
        pivot.indicatorValues.forEach((v, k) => {
          pivot.indicatorRatios.push(ratio3(lastIndicators[k] - v, llastIndicators[k] - lastIndicators[k]));
        });
      }
    }
    pivots.unshift(pivot);
    if (pivots.length > MAX_PIVOTS)
      pivots.pop();
  };
  const newPivotAt = (index, price, dir) => ({
    index,
    time: timeMs(index),
    price,
    dir,
    ratio: 1,
    sizeRatio: 1,
    barRatio: 1,
    indicatorValues: [],
    indicatorRatios: []
  });
  const zigzagCalculate = (j) => {
    let pDir = 1;
    let lastPivot = null;
    flags.updateLastPivot = false;
    flags.newPivot = false;
    flags.doublePivot = false;
    let distanceFromLastPivot = 0;
    let forceDoublePivot = false;
    const hBar = pHighBar[j];
    const lBar = pLowBar[j];
    if (pivots.length > 0) {
      lastPivot = pivots[0];
      pDir = Math.sign(lastPivot.dir);
      distanceFromLastPivot = j - lastPivot.index;
    }
    if (pivots.length > 1) {
      const llastPivot = pivots[1];
      forceDoublePivot = pDir === 1 && lBar === 0 ? lt(pLow[j], llastPivot.price) : pDir === -1 && hBar === 0 ? gt(pHigh[j], llastPivot.price) : false;
    }
    const overflow = distanceFromLastPivot >= zigzagLength;
    if ((pDir === 1 && hBar === 0 || pDir === -1 && lBar === 0) && pivots.length >= 1) {
      const value = pDir === 1 ? pHigh[j] : pLow[j];
      const last = lastPivot;
      const removeOld = ge(value * last.dir, last.price * last.dir);
      if (removeOld) {
        flags.updateLastPivot = true;
        flags.newPivot = true;
        pivots.shift();
        addNewPivot(newPivotAt(j, value, pDir), j);
      }
    }
    if (pDir === 1 && lBar === 0 || pDir === -1 && hBar === 0 && (!flags.newPivot || forceDoublePivot)) {
      const value = pDir === 1 ? pLow[j] : pHigh[j];
      addNewPivot(newPivotAt(j, value, -pDir), j);
      flags.doublePivot = flags.newPivot;
      flags.newPivot = true;
    }
    if (overflow && !flags.newPivot) {
      const ipivot = pDir === 1 ? pLow[j] : pHigh[j];
      const ipivotbar = j + (pDir === 1 ? lBar : hBar);
      addNewPivot(newPivotAt(ipivotbar, ipivot, -pDir), ipivotbar);
      flags.newPivot = true;
    }
  };
  const divergenceTypeOf = (direction, divergence2) => direction > 0 ? divergence2 > 0 ? "Bearish Divergence" /* BearishDivergence */ : "Bearish Hidden Divergence" /* BearishHiddenDivergence */ : divergence2 > 0 ? "Bullish Divergence" /* BullishDivergence */ : "Bullish Hidden Divergence" /* BullishHiddenDivergence */;
  const pivotDirection = (dir, ratio) => dir > 0 ? gt(ratio, 1) ? "Higher High" : "Lower High" : gt(ratio, 1) ? "Lower Low" : "Higher Low";
  const priceOnLine = (a, b, bar) => a.price + (bar - a.index) * ((b.price - a.price) / (b.index - a.index));
  const deleteObject = (o) => {
    for (const l of o.lines)
      line.delete(l);
    for (const l of o.labels)
      label.delete(l);
  };
  const trendMethodInt = cfg.trendMethod === "Zigzag" ? 1 : cfg.trendMethod === "External" ? 3 : 2;
  const startIndex = cfg.repaint ? 0 : 1;
  const divergenceObjects = [];
  const alertCalls = [];
  const allowedDivergenceTypes = {
    ["Bullish Divergence" /* BullishDivergence */]: cfg.bullishDivergenceAlert,
    ["Bullish Hidden Divergence" /* BullishHiddenDivergence */]: cfg.bullishHiddenDivergenceAlert,
    ["Bearish Divergence" /* BearishDivergence */]: cfg.bearishDivergenceAlert,
    ["Bearish Hidden Divergence" /* BearishHiddenDivergence */]: cfg.bearishHiddenDivergenceAlert
  };
  let alertTime = 0;
  const divergence = () => {
    let divergenceType = "None" /* None */;
    if (pivots.length > 2 + startIndex) {
      const lastPivot = pivots[startIndex];
      const llastPivot = pivots[startIndex + 2];
      let skip = false;
      if (flags.updateLastPivot && divergenceObjects.length > 0) {
        const lastDivergence = divergenceObjects[divergenceObjects.length - 1];
        const divergenceStartBar = lastDivergence.priceStart.index;
        const llastPivotBar = llastPivot.index;
        const divergenceEndBar = lastDivergence.priceEnd.index;
        const lastPivotBar = lastPivot.index;
        if (llastPivotBar === divergenceStartBar && lastPivotBar > divergenceEndBar) {
          deleteObject(divergenceObjects.pop());
        }
        skip = llastPivotBar === divergenceStartBar && lastPivotBar === divergenceEndBar;
      }
      if (flags.newPivot && !skip) {
        const dir = Math.sign(lastPivot.dir);
        if (lastPivot.indicatorRatios.length === 0)
          throw new Error("Index 0 is out of bounds, array size is 0");
        const lastPrice = lastPivot.indicatorValues[0];
        const oscRatio = lastPivot.ratio;
        const priceRatio = lastPivot.indicatorRatios[0];
        const priceDirection = pivotDirection(lastPivot.dir, priceRatio);
        const oscillatorDirection = pivotDirection(lastPivot.dir, oscRatio);
        const lastTrend = lastPivot.indicatorValues[2];
        const lastMa = lastPivot.indicatorValues[1];
        const pricePoint = { time: lastPivot.time, index: lastPivot.index, price: lastPrice };
        const oscillatorPoint = { time: lastPivot.time, index: lastPivot.index, price: lastPivot.price };
        if (priceDirection !== oscillatorDirection && llastPivot.indicatorRatios.length > 0) {
          const llastPrice = llastPivot.indicatorValues[0];
          const llastRatio = llastPivot.indicatorRatios[0];
          const llastMa = llastPivot.indicatorValues[1];
          const lastPricePoint = { time: llastPivot.time, index: llastPivot.index, price: llastPrice };
          const llastOscillatorPoint = { time: llastPivot.time, index: llastPivot.index, price: llastPivot.price };
          const sentiment = Math.sign(oscRatio - priceRatio);
          const trend = trendMethodInt === 3 ? Math.sign(lastTrend) : trendMethodInt === 1 ? Math.sign(dir * (llastRatio - 1)) : Math.sign(llastMa - lastMa);
          const div = !isNaN(trend) && trend === dir && sentiment < 0 ? 1 : !isNaN(trend) && trend !== dir && sentiment > 0 ? -1 : 0;
          if (div !== 0) {
            divergenceType = divergenceTypeOf(dir, div);
            let validDivergence = true;
            const from = lastPricePoint.index + 1;
            const to = pricePoint.index - 1;
            const step = from <= to ? 1 : -1;
            for (let bar = from; step > 0 ? bar <= to : bar >= to; bar += step) {
              const priceAtBar = bar >= 0 && bar < m ? close[bar] : NaN;
              const oscillatorAtBar = bar >= 0 && bar < m ? osc[bar] : NaN;
              if (gt(priceAtBar * dir, priceOnLine(lastPricePoint, pricePoint, bar) * dir) || gt(oscillatorAtBar * dir, priceOnLine(llastOscillatorPoint, oscillatorPoint, bar) * dir)) {
                validDivergence = false;
                break;
              }
            }
            if (validDivergence) {
              const regular = divergenceType === "Bullish Divergence" /* BullishDivergence */ || divergenceType === "Bearish Divergence" /* BearishDivergence */;
              const text = regular ? "D" : "H";
              const tooltip = `${divergenceType}
Price : ${str.tostring(lastPrice)} ( ${str.tostring(priceRatio)} ) - ${priceDirection}
Oscillator :${str.tostring(lastMa)} ( ${str.tostring(oscRatio)} ) - ${oscillatorDirection}`;
              if (allowedDivergenceTypes[divergenceType]) {
                alertCalls.push({ time: alertTime, message: "Alert : " + tooltip, freq: "once_per_bar_close" });
              }
              const css = TYPE_COLOR[divergenceType];
              const bullish = divergenceType === "Bullish Divergence" /* BullishDivergence */ || divergenceType === "Bullish Hidden Divergence" /* BullishHiddenDivergence */;
              const style = bullish ? "label_up" : "label_down";
              const lines = [
                line.new(lastPricePoint.time, lastPricePoint.price, pricePoint.time, pricePoint.price, "bar_time", "none", css, "solid", 1, true),
                line.new(llastOscillatorPoint.time, llastOscillatorPoint.price, oscillatorPoint.time, oscillatorPoint.price, "bar_time", "none", css, "solid", 1, false)
              ];
              const labels = [
                label.new(pricePoint.time, pricePoint.price, text, "bar_time", "price", css, style, bgColor, "small", "center", tooltip, "default", true),
                label.new(oscillatorPoint.time, oscillatorPoint.price, text, "bar_time", "price", css, style, bgColor, "small", "center", tooltip, "default", false)
              ];
              divergenceObjects.push({
                priceStart: lastPricePoint,
                priceEnd: pricePoint,
                lines,
                labels,
                pricePoint,
                divergenceType,
                broken: false
              });
            }
          }
        }
      }
    }
    return divergenceType;
  };
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS, polyline: MAX_POLYLINES });
  const plots = Array.from({ length: 9 }, () => new Array(n).fill(NaN));
  const current = [
    "Bullish Divergence" /* BullishDivergence */,
    "Bearish Divergence" /* BearishDivergence */,
    "Bullish Hidden Divergence" /* BullishHiddenDivergence */,
    "Bearish Hidden Divergence" /* BearishHiddenDivergence */
  ];
  for (let j = 0; j < m; j++) {
    setDrawingBar(j, j === m - 1);
    const i = start + j;
    alertTime = bars[i].time;
    plots[0][i] = osc[j];
    zigzagCalculate(j);
    const currentDivergence = divergence();
    for (const d of divergenceObjects) {
      const direction = d.divergenceType === "Bullish Divergence" /* BullishDivergence */ || d.divergenceType === "Bullish Hidden Divergence" /* BullishHiddenDivergence */ ? 1 : -1;
      if (!d.broken && gt(d.pricePoint.price * direction, close[j] * direction))
        d.broken = true;
    }
    const lastObject = divergenceObjects.length > 0 ? divergenceObjects[divergenceObjects.length - 1] : null;
    const lastDivergence = lastObject === null || lastObject.broken ? "None" /* None */ : lastObject.divergenceType;
    current.forEach((t, k) => {
      plots[1 + k][i] = currentDivergence === t ? 1 : 0;
      plots[5 + k][i] = lastDivergence === t ? 1 : 0;
    });
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars, ms ? "ms" : "s");
  const plotData = {};
  plots.forEach((values, k) => {
    plotData[`plot${k}`] = values.map((v, i) => ({ time: bars[i].time, value: v }));
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: plotData,
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    alertCalls
  };
}
var hasAlertFunction = true;
var DivergenceScreener = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  DivergenceScreener,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
