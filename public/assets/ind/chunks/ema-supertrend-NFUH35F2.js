import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";

// src/community/ema-supertrend.ts
import { ta, color, getSourceSeries } from "oakscriptjs";
var defaultInputs = {
  ema1Len: 9,
  ema2Len: 21,
  ema3Len: 50,
  ema4Len: 100,
  ema5Len: 200,
  emaSrc: "close",
  atrLen: 10,
  factor: 4,
  nwFastLen: 9,
  nwSlowLen: 21,
  nwSignalLen: 10,
  dmaSrc: "close",
  dmaDisp20: 0,
  dmaDisp50: 0,
  dmaDisp200: 0
};
var inputConfig = [
  { id: "ema1Len", type: "int", title: "EMA 9", defval: 9, min: 1 },
  { id: "ema2Len", type: "int", title: "EMA 21", defval: 21, min: 1 },
  { id: "ema3Len", type: "int", title: "EMA 50", defval: 50, min: 1 },
  { id: "ema4Len", type: "int", title: "EMA 100", defval: 100, min: 1 },
  { id: "ema5Len", type: "int", title: "EMA 200", defval: 200, min: 1 },
  { id: "emaSrc", type: "source", title: "EMA Source", defval: "close" },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 10, min: 1 },
  { id: "factor", type: "float", title: "SuperTrend Factor", defval: 4, min: 0.01, step: 0.01 },
  { id: "nwFastLen", type: "int", title: "NovaWave Fast EMA", defval: 9, min: 1 },
  { id: "nwSlowLen", type: "int", title: "NovaWave Slow EMA", defval: 21, min: 1 },
  { id: "nwSignalLen", type: "int", title: "NovaWave Signal MA", defval: 10, min: 1 },
  { id: "dmaSrc", type: "source", title: "DMA Source", defval: "close" },
  { id: "dmaDisp20", type: "int", title: "DMA 20 Displacement", defval: 0 },
  { id: "dmaDisp50", type: "int", title: "DMA 50 Displacement", defval: 0 },
  { id: "dmaDisp200", type: "int", title: "DMA 200 Displacement", defval: 0 }
];
var GREEN = "#4CAF50";
var RED = "#F23645";
var TRANSPARENT = "rgba(0,0,0,0)";
var ST_UP_FILL = String(color.new(GREEN, 90));
var ST_DOWN_FILL = String(color.new(RED, 90));
var NW_BULL_FILL = String(color.new(GREEN, 80));
var NW_BEAR_FILL = String(color.new(RED, 80));
var plotConfig = [
  { id: "plot0", title: "ema_01", color: "#E0FFFF", lineWidth: 1 },
  { id: "plot1", title: "ema_02", color: "#ff0040", lineWidth: 1 },
  { id: "plot2", title: "ema_03", color: "#1900ff", lineWidth: 2 },
  { id: "plot3", title: "ema_04", color: "#87CEFA", lineWidth: 1 },
  { id: "plot4", title: "ema_05", color: "#FAFAD2", lineWidth: 1 },
  { id: "plot7", title: "Plot", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Up Trend", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Down Trend", color: RED, lineWidth: 1, style: "linebr" },
  { id: "plot8", title: "NovaWave Fast EMA", color: "#D8EDFC", lineWidth: 1 },
  { id: "plot9", title: "NovaWave Slow EMA", color: "#7AE671", lineWidth: 1 },
  { id: "plot10", title: "NovaWave Signal MA", color: "#9C27B0", lineWidth: 1 },
  { id: "plot11", title: "DMA 20", color: "#E040FB", lineWidth: 2 },
  { id: "plot12", title: "DMA 50", color: "#FDD835", lineWidth: 2 },
  { id: "plot13", title: "DMA 200", color: "#089981", lineWidth: 2 }
];
var metadata = {
  title: "EMA + SuperTrend",
  shortTitle: "EMA+ST",
  overlay: true
};
var MAX_LABELS = 50;
function calculate(bars, inputs = {}) {
  const {
    ema1Len,
    ema2Len,
    ema3Len,
    ema4Len,
    ema5Len,
    emaSrc,
    atrLen,
    factor,
    nwFastLen,
    nwSlowLen,
    nwSignalLen,
    dmaSrc,
    dmaDisp20,
    dmaDisp50,
    dmaDisp200
  } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const emaSrcSeries = getSourceSeries(bars, emaSrc);
  const ema1Arr = ta.ema(emaSrcSeries, ema1Len).toArray();
  const ema2Arr = ta.ema(emaSrcSeries, ema2Len).toArray();
  const ema3Arr = ta.ema(emaSrcSeries, ema3Len).toArray();
  const ema4Arr = ta.ema(emaSrcSeries, ema4Len).toArray();
  const ema5Arr = ta.ema(emaSrcSeries, ema5Len).toArray();
  const atrArr = ta.atr(bars, atrLen).toArray().map((v) => v ?? NaN);
  const dirArr = new Array(n).fill(NaN);
  const stArr = new Array(n).fill(NaN);
  let prevLower = NaN;
  let prevUpper = NaN;
  for (let i = 0; i < n; i++) {
    const atr = atrArr[i];
    if (Number.isNaN(atr))
      continue;
    const hl2 = (bars[i].high + bars[i].low) / 2;
    const pl = Number.isNaN(prevLower) ? 0 : prevLower;
    const pu = Number.isNaN(prevUpper) ? 0 : prevUpper;
    const c1 = i > 0 ? bars[i - 1].close : NaN;
    let lower = hl2 - factor * atr;
    let upper = hl2 + factor * atr;
    lower = lower > pl || c1 < pl ? lower : pl;
    upper = upper < pu || c1 > pu ? upper : pu;
    let dir;
    if (i === 0 || Number.isNaN(atrArr[i - 1]))
      dir = 1;
    else if (stArr[i - 1] === pu)
      dir = bars[i].close > upper ? -1 : 1;
    else
      dir = bars[i].close < lower ? 1 : -1;
    dirArr[i] = dir;
    stArr[i] = dir === -1 ? lower : upper;
    prevLower = lower;
    prevUpper = upper;
  }
  const closeSeries = getSourceSeries(bars, "close");
  const nwFastArr = ta.ema(closeSeries, nwFastLen).toArray();
  const nwSlowArr = ta.ema(closeSeries, nwSlowLen).toArray();
  const nwSignalArr = ta.sma(closeSeries, nwSignalLen).toArray();
  const dmaSrcSeries = getSourceSeries(bars, dmaSrc);
  const dma20Arr = ta.sma(dmaSrcSeries, 20).toArray();
  const dma50Arr = ta.sma(dmaSrcSeries, 50).toArray();
  const dma200Arr = ta.sma(dmaSrcSeries, 200).toArray();
  const makePlot = (arr) => arr.map((v, i) => ({
    time: bars[i].time,
    value: v == null || isNaN(v) ? NaN : v
  }));
  const displace = (arr, disp) => {
    if (disp === 0)
      return arr;
    const result = new Array(n).fill(null);
    for (let i = 0; i < n; i++) {
      const srcIdx = i - disp;
      if (srcIdx >= 0 && srcIdx < n)
        result[i] = arr[srcIdx];
    }
    return result;
  };
  const plot0 = makePlot(ema1Arr);
  const plot1 = makePlot(ema2Arr);
  const plot2 = makePlot(ema3Arr);
  const plot3 = makePlot(ema4Arr);
  const plot4 = makePlot(ema5Arr);
  const plot5 = stArr.map((v, i) => ({ time: bars[i].time, value: dirArr[i] < 0 ? v : NaN }));
  const plot6 = stArr.map((v, i) => ({ time: bars[i].time, value: dirArr[i] < 0 ? NaN : v }));
  const plot7 = bars.map((b) => ({ time: b.time, value: (b.open + b.close) / 2 }));
  const plot8 = makePlot(nwFastArr);
  const plot9 = makePlot(nwSlowArr);
  const plot10 = makePlot(nwSignalArr);
  const plot11 = makePlot(displace(dma20Arr, dmaDisp20));
  const plot12 = makePlot(displace(dma50Arr, dmaDisp50));
  const plot13 = makePlot(displace(dma200Arr, dmaDisp200));
  const stFillUpColors = plot5.map((p) => Number.isNaN(p.value) ? TRANSPARENT : ST_UP_FILL);
  const stFillDownColors = plot6.map((p) => Number.isNaN(p.value) ? TRANSPARENT : ST_DOWN_FILL);
  const nwFillColors = new Array(n);
  for (let i = 0; i < n; i++) {
    if (nwFastArr[i] == null || nwSlowArr[i] == null || isNaN(nwFastArr[i]) || isNaN(nwSlowArr[i])) {
      nwFillColors[i] = TRANSPARENT;
    } else {
      nwFillColors[i] = nwFastArr[i] > nwSlowArr[i] ? NW_BULL_FILL : NW_BEAR_FILL;
    }
  }
  const buySignal = crossedOver(nwFastArr, nwSlowArr);
  const sellSignal = crossedUnder(nwFastArr, nwSlowArr);
  const allMarkers = [];
  for (let i = 0; i < n; i++) {
    if (buySignal[i]) {
      allMarkers.push({
        time: bars[i].time,
        position: "atPriceBottom",
        price: bars[i].low,
        shape: "labelUp",
        color: color.green,
        text: "BUY",
        textColor: color.white,
        size: "small"
      });
    }
    if (sellSignal[i]) {
      allMarkers.push({
        time: bars[i].time,
        position: "atPriceTop",
        price: bars[i].high,
        shape: "labelDown",
        color: color.red,
        text: "SELL",
        textColor: color.white,
        size: "small"
      });
    }
  }
  const markers = allMarkers.slice(-MAX_LABELS);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      "plot0": plot0,
      "plot1": plot1,
      "plot2": plot2,
      "plot3": plot3,
      "plot4": plot4,
      "plot5": plot5,
      "plot6": plot6,
      "plot7": plot7,
      "plot8": plot8,
      "plot9": plot9,
      "plot10": plot10,
      "plot11": plot11,
      "plot12": plot12,
      "plot13": plot13
    },
    fills: [
      { plot1: "plot7", plot2: "plot5", options: { color: ST_UP_FILL }, colors: stFillUpColors },
      { plot1: "plot7", plot2: "plot6", options: { color: ST_DOWN_FILL }, colors: stFillDownColors },
      { plot1: "plot8", plot2: "plot9", options: { color: NW_BULL_FILL }, colors: nwFillColors }
    ],
    markers,
    // alertcondition(buy_signal = ta.crossover(nw_fast, nw_slow)) / alertcondition(sell_signal = ta.crossunder(...))
    alerts: alertStates(alertConditions, bars, [buySignal, sellSignal])
  };
}
var alertConditions = [
  { id: "alert0", title: "Buy Signal", message: "BUY signal: Fast EMA crossed above Slow EMA" },
  { id: "alert1", title: "Sell Signal", message: "SELL signal: Fast EMA crossed below Slow EMA" }
];
var EMASupertrend = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  EMASupertrend,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
