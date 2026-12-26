import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/trend-filter.ts
import { ta, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  damping: 0.9,
  risFal: 5,
  bands: 1,
  upCol: color.lime,
  dnCol: color.red,
  neutralCol: color.yellow,
  barCol: false,
  signals: false
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 20 },
  { id: "damping", type: "float", title: "Damping", defval: 0.9, min: 0.1, max: 1, step: 0.01 },
  { id: "risFal", type: "int", title: "Rising and Falling", defval: 5 },
  { id: "bands", type: "float", title: "Bands", defval: 1, min: 0.5, step: 0.1 },
  { id: "upCol", type: "color", title: "\u2191", defval: color.lime },
  { id: "dnCol", type: "color", title: "\u2193", defval: color.red },
  { id: "neutralCol", type: "color", title: "\u301C", defval: color.yellow },
  { id: "barCol", type: "bool", title: "BarColor", defval: false },
  { id: "signals", type: "bool", title: "Signals", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Two-Pole Filter", color: color.yellow, lineWidth: 3 }
];
var metadata = {
  title: "Trend Filter (2-pole)",
  shortTitle: "Trend Filter",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const { length, damping, risFal, bands, upCol, dnCol, neutralCol, barCol, signals } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atrArr = ta.atr(bars, 200).toArray().map((v) => (v ?? NaN) * bands);
  const omega = 2 * Math.PI / length;
  const alpha = damping * omega;
  const beta = Math.pow(omega, 2);
  const tpf = new Array(n);
  let f1 = NaN;
  let f2 = NaN;
  for (let i = 0; i < n; i++) {
    const f1Prev = isNaN(f1) ? 0 : f1;
    f1 = f1Prev + alpha * (bars[i].close - f1Prev);
    const f2Prev = isNaN(f2) ? 0 : f2;
    f2 = f2Prev + beta * (f1 - f2Prev);
    tpf[i] = f2;
  }
  const plot0 = [];
  const markers = [];
  const barColors = [];
  const colArr = new Array(n);
  let rising = 0;
  let falling = 0;
  let prevRising = NaN;
  let prevFalling = NaN;
  for (let i = 0; i < n; i++) {
    const prev2 = i >= 2 ? tpf[i - 2] : NaN;
    const up = tpf[i] > prev2;
    const dn = tpf[i] < prev2;
    if (up) {
      rising += 1;
      falling = 0;
    }
    if (dn) {
      rising = 0;
      falling += 1;
    }
    const col = String(up ? color.from_gradient(rising, 0, 15, neutralCol, upCol) : dn ? color.from_gradient(falling, 0, 15, neutralCol, dnCol) : neutralCol);
    colArr[i] = col;
    plot0.push({ time: bars[i].time, value: tpf[i], color: col });
    const atr = atrArr[i];
    if (falling >= risFal && !isNaN(atr)) {
      markers.push({ time: bars[i].time, position: "atPriceMiddle", price: tpf[i] + atr, shape: "circle", color: col, id: "shape0" });
    }
    if (rising >= risFal && !isNaN(atr)) {
      markers.push({ time: bars[i].time, position: "atPriceMiddle", price: tpf[i] - atr, shape: "circle", color: col, id: "shape1" });
    }
    const sigUp = signals && barIsConfirmed(i) && !isNaN(prevRising) && rising > risFal && prevRising <= risFal;
    const sigDn = signals && barIsConfirmed(i) && !isNaN(prevFalling) && falling > risFal && prevFalling <= risFal;
    if (sigDn && i >= 1 && !isNaN(atr)) {
      markers.push({
        time: bars[i - 1].time,
        position: "atPriceMiddle",
        price: tpf[i - 1] + atr,
        shape: "triangleDown",
        color: col,
        size: "tiny",
        id: "shape2"
      });
    }
    if (sigUp && i >= 1 && !isNaN(atr)) {
      markers.push({
        time: bars[i - 1].time,
        position: "atPriceMiddle",
        price: tpf[i - 1] - atr,
        shape: "triangleUp",
        color: col,
        size: "tiny",
        id: "shape3"
      });
    }
    if (barCol)
      barColors.push({ time: bars[i].time, color: col });
    prevRising = rising;
    prevFalling = falling;
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers,
    barColors
  };
}
var TrendFilter = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendFilter,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
