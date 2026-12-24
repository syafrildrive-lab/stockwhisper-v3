import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/kalman-hull-bands-for-loop-rakoquant.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  src: "high",
  R: 0.045,
  Q: 5e-4,
  hmaLen: 37,
  sdLen: 16,
  sdMode: "Residual vs Baseline",
  mult: 2,
  paintBars: true,
  showBaseline: true,
  showInactive: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "high", group: "Source" },
  { id: "R", type: "float", title: "R (Measurement Noise)", defval: 0.045, min: 1e-6, step: 1e-3, group: "Kalman Filter" },
  { id: "Q", type: "float", title: "Q (Process Noise)", defval: 5e-4, min: 1e-6, step: 1e-4, group: "Kalman Filter" },
  { id: "hmaLen", type: "int", title: "Hull Length", defval: 37, min: 1, group: "Baseline" },
  { id: "sdLen", type: "int", title: "Deviation Length (Loop StdDev)", defval: 16, min: 2, group: "Deviation" },
  { id: "sdMode", type: "string", title: "Deviation Mode", defval: "Residual vs Baseline", options: ["Residual vs Baseline", "Raw Source"], group: "Deviation" },
  { id: "mult", type: "float", title: "Deviation Multiplier", defval: 2, min: 0.1, step: 0.1, group: "Deviation" },
  { id: "paintBars", type: "bool", title: "Paint Candles", defval: true, group: "Visuals" },
  { id: "showBaseline", type: "bool", title: "Show Baseline", defval: true, group: "Visuals" },
  { id: "showInactive", type: "bool", title: "Show Inactive Rails (Faint)", defval: true, group: "Visuals" }
];
var BULL_COL = "#00ffc3";
var BEAR_COL = "#ff00d0";
var NEUT_COL = "#808080";
var INACTIVE_COL = String(color.new(NEUT_COL, 85));
var plotConfig = [
  { id: "plot0", title: "Upper Rail (Active)", color: BEAR_COL, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Upper Rail (Inactive)", color: INACTIVE_COL, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Lower Rail (Active)", color: BULL_COL, lineWidth: 2, style: "linebr" },
  { id: "plot3", title: "Lower Rail (Inactive)", color: INACTIVE_COL, lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Baseline", color: String(color.new(NEUT_COL, 65)), lineWidth: 1 }
];
var metadata = {
  title: "RakoQuant | Kalman Hull Bands For Loop",
  shortTitle: "RakoQuant | Kalman Hull Bands For Loop",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const src = A(getSourceSeries(bars, cfg.src));
  const kSrc = new Array(n);
  let xhat = NaN;
  let P = NaN;
  for (let i = 0; i < n; i++) {
    const x = src[i];
    if (isNaN(xhat)) {
      xhat = x;
      P = 1;
    }
    const xhatminus = xhat;
    const Pminus = P + cfg.Q;
    const K = Pminus / (Pminus + cfg.R);
    xhat = xhatminus + K * (x - xhatminus);
    P = (1 - K) * Pminus;
    kSrc[i] = xhat;
  }
  const baseline = A(ta.hma(Series.fromArray(bars, kSrc), cfg.hmaLen));
  const dev = bars.map((_b, i) => cfg.sdMode === "Residual vs Baseline" ? src[i] - baseline[i] : src[i]);
  const len = cfg.sdLen;
  const sd = bars.map((_b, j) => {
    const x = (i) => j - i >= 0 ? dev[j - i] : NaN;
    let sum = 0;
    for (let i = 0; i <= len - 1; i++)
      sum += x(i);
    const mean = sum / len;
    let variance = 0;
    for (let i = 0; i <= len - 1; i++) {
      const d = x(i) - mean;
      variance += d * d;
    }
    return Math.sqrt(variance / len);
  });
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const barColors = [];
  const candles = [];
  let state = 0;
  let prevUp = null;
  let prevLo = null;
  const buyFlags = [];
  const sellFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const upper = baseline[i] + cfg.mult * sd[i];
    const lower = baseline[i] - cfg.mult * sd[i];
    let bullBreak = false;
    if (!isNaN(b.close) && !isNaN(upper)) {
      bullBreak = prevUp !== null && b.close > upper && prevUp[0] <= prevUp[1];
      prevUp = [b.close, upper];
    }
    let bearBreak = false;
    if (!isNaN(b.close) && !isNaN(lower)) {
      bearBreak = prevLo !== null && b.close < lower && prevLo[0] >= prevLo[1];
      prevLo = [b.close, lower];
    }
    if (bullBreak)
      state = 1;
    else if (bearBreak)
      state = -1;
    const confirmed = i < n - 1 || lastBarConfirmedOf(chart);
    buyFlags.push(confirmed && bullBreak);
    sellFlags.push(confirmed && bearBreak);
    const activeCol = state === 1 ? BULL_COL : state === -1 ? BEAR_COL : NEUT_COL;
    plot0.push({ time: b.time, value: state === -1 ? upper : NaN, color: BEAR_COL });
    plot1.push({ time: b.time, value: cfg.showInactive && state !== -1 ? upper : NaN, color: INACTIVE_COL });
    plot2.push({ time: b.time, value: state === 1 ? lower : NaN, color: BULL_COL });
    plot3.push({ time: b.time, value: cfg.showInactive && state !== 1 ? lower : NaN, color: INACTIVE_COL });
    plot4.push({ time: b.time, value: cfg.showBaseline ? baseline[i] : NaN, color: String(color.new(activeCol, 65)) });
    if (cfg.paintBars)
      barColors.push({ time: b.time, color: activeCol });
    const c = cfg.paintBars ? activeCol : "transparent";
    candles.push({
      time: b.time,
      open: b.open,
      high: b.high,
      low: b.low,
      close: b.close,
      color: c,
      wickColor: c,
      borderColor: c,
      forceOverlay: true
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4 },
    barColors,
    plotCandles: { candles },
    alerts: alertStates(alertConditions, bars, [buyFlags, sellFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "RakoQuant Bull Breakout", message: "RakoQuant Kalman Hull Rail Bands turned BULL {{exchange}}:{{ticker}} (close={{close}})" },
  { id: "alert1", title: "RakoQuant Bear Breakout", message: "RakoQuant Kalman Hull Rail Bands turned BEAR {{exchange}}:{{ticker}} (close={{close}})" }
];
var KalmanHullBandsForLoopRakoquant = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KalmanHullBandsForLoopRakoquant,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
