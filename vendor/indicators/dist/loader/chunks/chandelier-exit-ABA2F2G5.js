import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/chandelier-exit.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 22,
  atrMult: 3,
  useClose: true,
  showLabels: true,
  highlightState: true,
  awaitBarConfirmation: true
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 22, min: 1 },
  { id: "atrMult", type: "float", title: "ATR Multiplier", defval: 3, min: 0.01, step: 0.1 },
  { id: "useClose", type: "bool", title: "Use Close for Extremums", defval: true },
  { id: "showLabels", type: "bool", title: "Show Buy/Sell Labels", defval: true },
  { id: "highlightState", type: "bool", title: "Highlight State", defval: true },
  { id: "awaitBarConfirmation", type: "bool", title: "Await Bar Confirmation", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Long Stop", color: "#4CAF50", lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Short Stop", color: "#F23645", lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Mid Price", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "Chandelier Exit",
  shortTitle: "CE",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const { atrPeriod, atrMult, useClose, showLabels, highlightState, awaitBarConfirmation } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atrArr = ta.atr(bars, atrPeriod).toArray();
  const closeSeries = new Series(bars, (bar) => bar.close);
  const highSeries = new Series(bars, (bar) => bar.high);
  const lowSeries = new Series(bars, (bar) => bar.low);
  const highestArr = (useClose ? ta.highest(closeSeries, atrPeriod) : ta.highest(highSeries, atrPeriod)).toArray();
  const lowestArr = (useClose ? ta.lowest(closeSeries, atrPeriod) : ta.lowest(lowSeries, atrPeriod)).toArray();
  const longColor = color.green;
  const shortColor = color.red;
  const textColor = color.white;
  const longFill = String(color.new(color.green, 85));
  const shortFill = String(color.new(color.red, 85));
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const flags = [[], [], []];
  const longData = [];
  const shortData = [];
  const midData = [];
  const longFillColors = [];
  const shortFillColors = [];
  const markers = [];
  let longStopLast = NaN;
  let shortStopLast = NaN;
  let dir = 1;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const time = b.time;
    const atr = atrMult * (atrArr[i] ?? NaN);
    const close1 = i > 0 ? bars[i - 1].close : NaN;
    let longStop = (highestArr[i] ?? NaN) - atr;
    const longStopPrev = isNaN(longStopLast) ? longStop : longStopLast;
    if (gt(close1, longStopPrev))
      longStop = Math.max(longStop, longStopPrev);
    let shortStop = (lowestArr[i] ?? NaN) + atr;
    const shortStopPrev = isNaN(shortStopLast) ? shortStop : shortStopLast;
    if (lt(close1, shortStopPrev))
      shortStop = Math.min(shortStop, shortStopPrev);
    const prevDir = i > 0 ? dir : NaN;
    dir = gt(b.close, shortStopPrev) ? 1 : lt(b.close, longStopPrev) ? -1 : dir;
    longStopLast = longStop;
    shortStopLast = shortStop;
    const buySignal = dir === 1 && prevDir === -1;
    const sellSignal = dir === -1 && prevDir === 1;
    longData.push({ time, value: dir === 1 ? longStop : NaN });
    shortData.push({ time, value: dir === 1 ? NaN : shortStop });
    midData.push({ time, value: (b.open + b.high + b.low + b.close) / 4 });
    longFillColors.push(highlightState && dir === 1 ? longFill : "transparent");
    shortFillColors.push(highlightState && dir === -1 ? shortFill : "transparent");
    if (buySignal && !isNaN(longStop)) {
      markers.push({
        id: "shape0",
        time,
        position: "atPriceMiddle",
        price: longStop,
        shape: "circle",
        color: longColor,
        size: "tiny"
      });
      if (showLabels) {
        markers.push({
          id: "shape1",
          time,
          position: "atPriceBottom",
          price: longStop,
          shape: "labelUp",
          color: longColor,
          text: "Buy",
          textColor,
          size: "tiny"
        });
      }
    }
    if (sellSignal && !isNaN(shortStop)) {
      markers.push({
        id: "shape2",
        time,
        position: "atPriceMiddle",
        price: shortStop,
        shape: "circle",
        color: shortColor,
        size: "tiny"
      });
      if (showLabels) {
        markers.push({
          id: "shape3",
          time,
          position: "atPriceTop",
          price: shortStop,
          shape: "labelDown",
          color: shortColor,
          text: "Sell",
          textColor,
          size: "tiny"
        });
      }
    }
    const awaitOk = !awaitBarConfirmation || !(lastBarOpen && i === n - 1);
    flags[0].push(i > 0 && dir !== prevDir && awaitOk);
    flags[1].push(buySignal && awaitOk);
    flags[2].push(sellSignal && awaitOk);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": longData, "plot1": shortData, "plot2": midData },
    fills: [
      { plot1: "plot2", plot2: "plot0", options: { color: longFill }, colors: longFillColors },
      { plot1: "plot2", plot2: "plot1", options: { color: shortFill }, colors: shortFillColors }
    ],
    markers,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "CE Direction Change", message: "Chandelier Exit has changed direction, {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "CE Buy", message: "Chandelier Exit Buy, {{exchange}}:{{ticker}}" },
  { id: "alert2", title: "CE Sell", message: "Chandelier Exit Sell, {{exchange}}:{{ticker}}" }
];
var ChandelierExit = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ChandelierExit,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
