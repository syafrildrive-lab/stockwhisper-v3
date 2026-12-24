import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/jurik-moving-average.ts
import { getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  length: 7,
  phase: 100,
  power: 2,
  src: "close",
  highlightDirection: true,
  applyBarColors: true,
  applyBgColors: false,
  awaitBarConfirmation: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 7, min: 1 },
  { id: "phase", type: "int", title: "Phase", defval: 100, min: -100, max: 100 },
  { id: "power", type: "int", title: "Power", defval: 2, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "highlightDirection", type: "bool", title: "Highlight Direction", defval: true },
  { id: "applyBarColors", type: "bool", title: "Apply Bar Colors", defval: true },
  { id: "applyBgColors", type: "bool", title: "Apply Background Colors", defval: false },
  { id: "awaitBarConfirmation", type: "bool", title: "Await Bar Confirmation", defval: true }
];
var BULLISH_JMA = "#09b71e";
var BEARISH_JMA = "#e91e63";
var DEFAULT_JMA = "#6d1e7f";
var BULLISH = "#4CAF50";
var BEARISH = "#F44336";
var plotConfig = [
  { id: "plot0", title: "JMA", color: BULLISH_JMA, lineWidth: 2 }
];
var metadata = {
  title: "Jurik Moving Average Surrogate",
  shortTitle: "JMA Surrogate",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const { length, phase, power, src, highlightDirection, applyBarColors, applyBgColors, awaitBarConfirmation } = { ...defaultInputs, ...inputs };
  const source = getSourceSeries(bars, src).toArray();
  const n = bars.length;
  const phaseRatio = phase < -100 ? 0.5 : phase > 100 ? 2.5 : phase / 100 + 1.5;
  const beta = 0.45 * (length - 1) / (0.45 * (length - 1) + 2);
  const alpha = Math.pow(beta, power);
  const jma = new Array(n);
  let e0 = NaN;
  let e1 = NaN;
  let e2 = NaN;
  const nz = (v) => isNaN(v) ? 0 : v;
  for (let i = 0; i < n; i++) {
    const s = source[i] ?? NaN;
    const prevJma = i > 0 ? jma[i - 1] : NaN;
    e0 = (1 - alpha) * s + alpha * nz(e0);
    e1 = (1 - beta) * (s - e0) + beta * nz(e1);
    e2 = Math.pow(1 - alpha, 2) * (e0 + phaseRatio * e1 - nz(prevJma)) + Math.pow(alpha, 2) * nz(e2);
    jma[i] = e2 + nz(prevJma);
  }
  const bullBar = String(color.new(BULLISH, 50));
  const bearBar = String(color.new(BEARISH, 50));
  const bullBg = String(color.new(BULLISH, 88));
  const bearBg = String(color.new(BEARISH, 88));
  const plot0 = [];
  const barColors = [];
  const bgColors = [];
  const maColors = [];
  for (let i = 0; i < n; i++) {
    const bullish = i > 0 && jma[i] > jma[i - 1];
    const maColor = highlightDirection ? bullish ? BULLISH_JMA : BEARISH_JMA : DEFAULT_JMA;
    maColors.push(maColor);
    plot0.push({ time: bars[i].time, value: jma[i], color: maColor });
    if (applyBarColors)
      barColors.push({ time: bars[i].time, color: bullish ? bullBar : bearBar });
    if (applyBgColors)
      bgColors.push({ time: bars[i].time, color: bullish ? bullBg : bearBg });
  }
  const awaitOk = (i) => !awaitBarConfirmation || i < n - 1 || lastBarConfirmedOf(chart);
  const bullFlags = maColors.map((c, i) => i > 0 && c === BULLISH_JMA && maColors[i - 1] !== BULLISH_JMA && awaitOk(i));
  const bearFlags = maColors.map((c, i) => i > 0 && c === BEARISH_JMA && maColors[i - 1] !== BEARISH_JMA && awaitOk(i));
  const anyFlags = maColors.map((c, i) => i > 0 && c !== maColors[i - 1] && awaitOk(i));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    barColors,
    bgColors,
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags, anyFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bullish Color Change", message: "JMA Surrogate - Bullish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert1", title: "Bearish Color Change", message: "JMA Surrogate - Bearish Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" },
  { id: "alert2", title: "Any Color Change", message: "JMA Surrogate - Any Color Change\nSymbol: {{exchange}}:{{ticker}}\nPrice: {{close}}" }
];
var JurikMovingAverage = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  JurikMovingAverage,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
