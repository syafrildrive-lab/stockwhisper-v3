// src/community/zlma-trend-levels.ts
import { ta, color, getSourceSeries, Series } from "oakscriptjs";
var defaultInputs = {
  length: 15,
  showLevels: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 15, min: 1 },
  { id: "showLevels", type: "bool", title: "Trend Levels", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "ZLMA", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "EMA", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Zero-Lag MA Trend Levels",
  shortTitle: "ZLMA-TL",
  overlay: true
};
function calculate(bars, inputs = {}) {
  const { length, showLevels } = { ...defaultInputs, ...inputs };
  const close = getSourceSeries(bars, "close");
  const n = bars.length;
  const ema1 = ta.ema(close, length);
  const emaArr = ema1.toArray();
  const closeArr = close.toArray();
  const correctionArr = new Array(n);
  for (let i = 0; i < n; i++) {
    const c = closeArr[i] ?? NaN;
    const e = emaArr[i] ?? NaN;
    correctionArr[i] = c + (c - e);
  }
  const zlArr = ta.ema(Series.fromArray(bars, correctionArr), length).toArray();
  const atrLen = Math.min(200, n);
  const atrSeries = ta.atr(bars, atrLen);
  const atrArr = atrSeries ? atrSeries.toArray() : new Array(n).fill(0);
  const plot0 = [];
  const plot1 = [];
  const markers = [];
  const fillTopValue = new Array(n).fill(NaN);
  const fillBottomValue = new Array(n).fill(NaN);
  const fillTopColor = new Array(n).fill(null);
  const fillBottomColor = new Array(n).fill(null);
  const boxes = [];
  const labels = [];
  let boxTop = NaN;
  let boxBot = NaN;
  let lastBoxIdx = -1;
  let checkSignalsPrev = false;
  for (let i = 0; i < n; i++) {
    const val = zlArr[i] ?? NaN;
    const prev3 = i >= 3 ? zlArr[i - 3] ?? NaN : NaN;
    const prev = i > 0 ? zlArr[i - 1] ?? NaN : NaN;
    const emaVal = emaArr[i] ?? NaN;
    const emaPrev = i > 0 ? emaArr[i - 1] ?? NaN : NaN;
    const atr = atrArr[i] ?? 0;
    const closeVal = closeArr[i] ?? NaN;
    let zlmaColor;
    if (!isNaN(val) && !isNaN(prev3)) {
      zlmaColor = val > prev3 ? "#30d453" : val < prev3 ? "#4043f1" : void 0;
    }
    const emaColor = emaVal < val ? "#30d453" : "#4043f1";
    let signalUp = false;
    let signalDn = false;
    if (!isNaN(val) && !isNaN(emaVal) && !isNaN(prev) && !isNaN(emaPrev)) {
      signalUp = prev <= emaPrev && val > emaVal;
      signalDn = prev >= emaPrev && val < emaVal;
    }
    if (signalUp) {
      markers.push({ id: "shape0", time: bars[i].time, position: "atPriceMiddle", price: val, shape: "diamond", color: "#30d453", text: "", size: "tiny" });
    }
    if (signalDn) {
      markers.push({ id: "shape1", time: bars[i].time, position: "atPriceMiddle", price: val, shape: "diamond", color: "#4043f1", text: "", size: "tiny" });
    }
    if (showLevels) {
      const checkSignals = signalUp || signalDn;
      if (signalUp && !isNaN(val) && !isNaN(atr)) {
        boxTop = val;
        boxBot = val - atr;
        const priceText = String(Math.round(closeVal * 100) / 100);
        boxes.push({
          time1: bars[i].time,
          price1: boxTop,
          time2: bars[i].time,
          price2: boxBot,
          borderColor: "#30d453",
          borderWidth: 1,
          bgColor: "rgba(48,212,83,0.1)",
          text: priceText,
          textSize: "tiny",
          textColor: "#787B86",
          textHAlign: "right"
        });
        lastBoxIdx = boxes.length - 1;
      } else if (signalDn && !isNaN(val) && !isNaN(atr)) {
        boxTop = val + atr;
        boxBot = val;
        const priceText = String(Math.round(closeVal * 100) / 100);
        boxes.push({
          time1: bars[i].time,
          price1: boxTop,
          time2: bars[i].time,
          price2: boxBot,
          borderColor: "#4043f1",
          borderWidth: 1,
          bgColor: "rgba(64,67,241,0.1)",
          text: priceText,
          textSize: "tiny",
          textColor: "#787B86",
          textHAlign: "right"
        });
        lastBoxIdx = boxes.length - 1;
      }
      if (lastBoxIdx >= 0 && !(signalUp && signalDn)) {
        const rightIdx = Math.min(i + 4, n - 1);
        boxes[lastBoxIdx].time2 = bars[rightIdx].time;
      }
      if (i > 0 && !isNaN(boxTop) && !isNaN(boxBot) && !checkSignals && !checkSignalsPrev) {
        const highPrev = bars[i - 1].high;
        const highCurr = bars[i].high;
        const lowPrev = bars[i - 1].low;
        const lowCurr = bars[i].low;
        if (highPrev >= boxBot && highCurr < boxBot && !isNaN(emaVal) && !isNaN(val) && emaVal > val) {
          labels.push({
            time: bars[i - 1].time,
            price: highPrev,
            text: "\u25BC",
            textColor: "#4043f1",
            color: "transparent",
            style: "label_down",
            size: "tiny"
          });
        }
        if (lowPrev <= boxTop && lowCurr > boxTop && !isNaN(emaVal) && !isNaN(val) && emaVal < val) {
          labels.push({
            time: bars[i - 1].time,
            price: lowPrev,
            text: "\u25B2",
            textColor: "#30d453",
            color: "transparent",
            style: "label_up",
            size: "tiny"
          });
        }
      }
      checkSignalsPrev = checkSignals;
    }
    fillTopValue[i] = val;
    fillBottomValue[i] = emaVal;
    fillTopColor[i] = zlmaColor === void 0 ? null : color.new_color(zlmaColor, 80);
    fillBottomColor[i] = color.new_color(emaVal < val ? "#30d453" : "#4043f1", 80);
    plot0.push({ time: bars[i].time, value: val, color: zlmaColor ?? "transparent" });
    plot1.push({ time: bars[i].time, value: emaVal, color: emaColor });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1 },
    fills: [{
      plot1: "plot0",
      plot2: "plot1",
      gradient: { topValue: fillTopValue, bottomValue: fillBottomValue, topColor: fillTopColor, bottomColor: fillBottomColor }
    }],
    markers,
    boxes,
    labels
  };
}
var ZlmaTrendLevels = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ZlmaTrendLevels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
