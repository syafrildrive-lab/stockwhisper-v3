import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/rsi-momentum-divergence.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  enableDivCheck: true,
  showDivLevels: true,
  qtyDivLevels: 10,
  divBearColor: "#ae4ce6",
  divBullColor: "#33c570",
  divLookbackL: 5,
  divLookbackR: 5,
  minBarsInRange: 5,
  maxBarsInRange: 50
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "enableDivCheck", type: "bool", title: "Enable Divergence Detection", defval: true },
  { id: "showDivLevels", type: "bool", title: "Show Divergence Zones", defval: true },
  { id: "qtyDivLevels", type: "int", title: "Qty Divergence Zones", defval: 10 },
  { id: "divBearColor", type: "color", title: "Bearish Color", defval: "#ae4ce6" },
  { id: "divBullColor", type: "color", title: "Bullish Color", defval: "#33c570" }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#ae4ce6", lineWidth: 1 },
  { id: "plot1", title: "Plot", color: "#808080", lineWidth: 1 }
];
var metadata = {
  title: "RSI Momentum Divergence",
  shortTitle: "RSIM Div",
  overlay: false
};
var MAX_LINES = 500;
var TEXT_COL = "#FFFFFF";
var NONE_COL = "rgba(255,255,255,0)";
function calculate(bars, inputs = {}) {
  const {
    rsiLength,
    enableDivCheck,
    showDivLevels,
    qtyDivLevels,
    divBearColor,
    divBullColor,
    divLookbackL,
    divLookbackR,
    minBarsInRange,
    maxBarsInRange
  } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const bearColor = divBearColor;
  const bullColor = divBullColor;
  const momLen = 10;
  const momArr = new Array(n);
  for (let i = 0; i < n; i++) {
    momArr[i] = i >= momLen ? bars[i].close - bars[i - momLen].close : NaN;
  }
  const rsiArr = new Array(n).fill(NaN);
  if (n > momLen) {
    const tail = ta.rsi(Series.fromArray(bars.slice(momLen), momArr.slice(momLen)), rsiLength).toArray();
    for (let i = momLen; i < n; i++)
      rsiArr[i] = tail[i - momLen] ?? NaN;
  }
  const rsiSeries = Series.fromArray(bars, rsiArr);
  const pivotHighArr = ta.pivothigh(rsiSeries, divLookbackL, divLookbackR).toArray();
  const pivotLowArr = ta.pivotlow(rsiSeries, divLookbackL, divLookbackR).toArray();
  const markers = [];
  const isBullDiv = new Array(n).fill(false);
  const isBearDiv = new Array(n).fill(false);
  if (enableDivCheck) {
    const plRsi = [];
    const plLow = [];
    const phRsi = [];
    const phHigh = [];
    let plCalls = NaN;
    let phCalls = NaN;
    let prevFoundPL = false;
    let prevFoundPH = false;
    for (let i = 0; i < n; i++) {
      const rsiRight = rsiArr[i - divLookbackR] ?? NaN;
      const lowRight = bars[i - divLookbackR]?.low ?? NaN;
      const highRight = bars[i - divLookbackR]?.high ?? NaN;
      const foundPL = pivotLowArr[i] != null && !isNaN(pivotLowArr[i]);
      if (foundPL) {
        plRsi.push(rsiRight);
        plLow.push(lowRight);
      }
      let rsiHL = false;
      if (plRsi.length >= 2 && rsiRight > plRsi[plRsi.length - 2]) {
        if (prevFoundPL)
          plCalls = 0;
        else if (!isNaN(plCalls))
          plCalls++;
        rsiHL = plCalls >= minBarsInRange && plCalls <= maxBarsInRange;
      }
      const priceLL = plLow.length >= 2 && lowRight < plLow[plLow.length - 2];
      if (foundPL && rsiHL && priceLL) {
        const t = bars[i - divLookbackR].time;
        markers.push({
          time: t,
          position: "atPriceBottom",
          price: rsiRight,
          shape: "labelUp",
          color: bullColor,
          text: " Bull ",
          textColor: TEXT_COL
        });
        markers.push({
          time: t,
          position: "atPriceBottom",
          price: lowRight,
          shape: "labelUp",
          color: NONE_COL,
          text: "\u25B2\nBull",
          textColor: bullColor,
          forceOverlay: true
        });
        isBullDiv[i] = true;
      }
      const foundPH = pivotHighArr[i] != null && !isNaN(pivotHighArr[i]);
      if (foundPH) {
        phRsi.push(rsiRight);
        phHigh.push(highRight);
      }
      let rsiLH = false;
      if (phRsi.length >= 2 && rsiRight < phRsi[phRsi.length - 2]) {
        if (prevFoundPH)
          phCalls = 0;
        else if (!isNaN(phCalls))
          phCalls++;
        rsiLH = phCalls >= minBarsInRange && phCalls <= maxBarsInRange;
      }
      const priceHH = phHigh.length >= 2 && highRight > phHigh[phHigh.length - 2];
      if (foundPH && rsiLH && priceHH) {
        const t = bars[i - divLookbackR].time;
        markers.push({
          time: t,
          position: "atPriceTop",
          price: rsiRight,
          shape: "labelDown",
          color: bearColor,
          text: " Bear ",
          textColor: TEXT_COL
        });
        markers.push({
          time: t,
          position: "atPriceTop",
          price: highRight,
          shape: "labelDown",
          color: NONE_COL,
          text: "Bear\n\u25BC",
          textColor: bearColor,
          forceOverlay: true
        });
        isBearDiv[i] = true;
      }
      prevFoundPL = foundPL;
      prevFoundPH = foundPH;
    }
  }
  const allLines = [];
  let aliveCount = 0;
  let oldest = 0;
  const newLine = (x1, x2, y, color, width) => {
    const ln = { x1, x2, y, color, width, style: "solid", deleted: false };
    allLines.push(ln);
    aliveCount++;
    while (aliveCount > MAX_LINES) {
      while (allLines[oldest].deleted)
        oldest++;
      allLines[oldest].deleted = true;
      aliveCount--;
    }
    return ln;
  };
  const deleteLine = (ln) => {
    if (!ln.deleted) {
      ln.deleted = true;
      aliveCount--;
    }
  };
  const futureExt = 15;
  if (showDivLevels) {
    const bearZones = [];
    const bullZones = [];
    const update = (arr, cond, isBull, i) => {
      const b = bars[i];
      if (cond) {
        const levelY = isBull ? bars[i - divLookbackR].low : bars[i - divLookbackR].high;
        const col = isBull ? bullColor : bearColor;
        const l1 = newLine(i - 5, i, levelY, col, 1);
        const l2 = newLine(i - 5, i, levelY, col + "4d", 6);
        arr.push({ primary: l1, bg: l2 });
      }
      if (arr.length > qtyDivLevels) {
        const expired = arr.shift();
        deleteLine(expired.primary);
        deleteLine(expired.bg);
      }
      for (let k = 0; k < arr.length; k++) {
        const dl = arr[k];
        const y1 = dl.primary.y;
        if (isBull ? b.high > y1 : b.low < y1) {
          dl.primary.x2 = i + futureExt;
          dl.bg.x2 = i + futureExt;
        } else {
          dl.primary.x2 = i;
          dl.primary.style = "dashed";
          deleteLine(dl.bg);
          arr.splice(k, 1);
        }
      }
    };
    for (let i = 0; i < n; i++) {
      update(bearZones, isBearDiv[i], false, i);
      update(bullZones, isBullDiv[i], true, i);
    }
  }
  const interval = barInterval(bars);
  const lines = [];
  for (const ln of allLines) {
    if (ln.deleted)
      continue;
    lines.push({
      time1: barTime(bars, ln.x1, interval),
      price1: ln.y,
      time2: barTime(bars, ln.x2, interval),
      price2: ln.y,
      color: ln.color,
      width: ln.width,
      style: ln.style,
      forceOverlay: true
    });
  }
  const hexRgb = (c) => [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16)
  ];
  const [br, bg, bb] = hexRgb(bullColor);
  const [rr, rg, rb] = hexRgb(bearColor);
  const plot0 = rsiArr.map((v, i) => {
    if (isNaN(v))
      return { time: bars[i].time, value: NaN };
    const t = Math.max(0, Math.min(1, (v - 30) / 40));
    const r = Math.round(br + t * (rr - br));
    const g = Math.round(bg + t * (rg - bg));
    const b = Math.round(bb + t * (rb - bb));
    return { time: bars[i].time, value: v, color: `rgb(${r},${g},${b})` };
  });
  const plot1 = bars.map((b) => ({ time: b.time, value: 50 }));
  const constant = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { "plot0": plot0, "plot1": plot1 },
    // Pine: fill(rsiLine, p50, 70, 30, divBearColor, na)
    //      fill(rsiLine, p50, 70, 30, na, divBullColor)
    fills: [
      {
        plot1: "plot0",
        plot2: "plot1",
        gradient: { topValue: constant(70), bottomValue: constant(30), topColor: constant(bearColor), bottomColor: constant(null) }
      },
      {
        plot1: "plot0",
        plot2: "plot1",
        gradient: { topValue: constant(70), bottomValue: constant(30), topColor: constant(null), bottomColor: constant(bullColor) }
      }
    ],
    markers,
    lines
  };
}
var RsiMomentumDivergence = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RsiMomentumDivergence,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
