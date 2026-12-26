import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/alma-sd-bands-rakoquant.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  mode: "Daily / Swing",
  presetLenDaily: 111,
  presetLenIntra: 21,
  presetVolSmoothDaily: 75,
  presetVolSmoothIntra: 10,
  lenCustom: 34,
  volSmoothCustom: 14,
  src: "high",
  almaOffset: 0.85,
  almaSigma: 6,
  mult: 0.4,
  volType: "Price StdDev",
  useDeadband: true,
  deadMult: 0.35,
  showFill: true,
  paintBars: false,
  lineWidth: 4
};
var inputConfig = [
  { id: "mode", type: "string", title: "Mode", defval: "Daily / Swing", options: ["Daily / Swing", "Intraday", "Custom"], group: "Mode" },
  { id: "presetLenDaily", type: "int", title: "Daily Length", defval: 111, min: 5, group: "Mode Presets" },
  { id: "presetLenIntra", type: "int", title: "Intraday Length", defval: 21, min: 5, group: "Mode Presets" },
  { id: "presetVolSmoothDaily", type: "int", title: "Daily Vol Smooth", defval: 75, min: 1, group: "Mode Presets" },
  { id: "presetVolSmoothIntra", type: "int", title: "Intraday Vol Smooth", defval: 10, min: 1, group: "Mode Presets" },
  { id: "lenCustom", type: "int", title: "Length", defval: 34, min: 5, group: "Custom" },
  { id: "volSmoothCustom", type: "int", title: "Vol Smooth Length", defval: 14, min: 1, group: "Custom" },
  { id: "src", type: "source", title: "Source", defval: "high", group: "Source" },
  { id: "almaOffset", type: "float", title: "ALMA Offset (0..1)", defval: 0.85, min: 0, max: 1, step: 0.01, group: "ALMA" },
  { id: "almaSigma", type: "float", title: "ALMA Sigma", defval: 6, min: 0.5, step: 0.5, group: "ALMA" },
  { id: "mult", type: "float", title: "Band Multiplier (\u03C3)", defval: 0.4, min: 0.1, step: 0.1, group: "Bands" },
  { id: "volType", type: "string", title: "Volatility Type", defval: "Price StdDev", options: ["Price StdDev", "Return StdDev"], group: "Bands" },
  { id: "useDeadband", type: "bool", title: "Deadband Regime (less flicker)", defval: true, group: "Bands" },
  { id: "deadMult", type: "float", title: "Deadband (in \u03C3)", defval: 0.35, min: 0, step: 0.05, group: "Bands" },
  { id: "showFill", type: "bool", title: "Show Fill", defval: true, group: "Visuals" },
  { id: "paintBars", type: "bool", title: "Paint Candles", defval: false, group: "Visuals" },
  { id: "lineWidth", type: "int", title: "Band Width", defval: 4, min: 1, max: 4, group: "Visuals" }
];
var MID_COL = String(color.new(color.white, 0));
var NEUTRAL_COL = String(color.new(color.gray, 40));
var plotConfig = [
  { id: "plot0", title: "Upper Band", color: color.lime, lineWidth: 4 },
  { id: "plot1", title: "Lower Band", color: color.lime, lineWidth: 4 },
  { id: "plot2", title: "ALMA Basis", color: MID_COL, lineWidth: 1 },
  { id: "plot3", title: "Smoothed Vol (\u03C3)", color: color.blue, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "ALMA SD Bands | RakoQuant",
  shortTitle: "RQ ALMA SD BANDS",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const len = cfg.mode === "Custom" ? cfg.lenCustom : cfg.mode === "Intraday" ? cfg.presetLenIntra : cfg.presetLenDaily;
  const volSmoothLen = cfg.mode === "Custom" ? cfg.volSmoothCustom : cfg.mode === "Intraday" ? cfg.presetVolSmoothIntra : cfg.presetVolSmoothDaily;
  const src = getSourceSeries(bars, cfg.src);
  const basis = A(ta.alma(src, len, cfg.almaOffset, cfg.almaSigma));
  let rawVol;
  if (cfg.volType === "Return StdDev") {
    const ret = bars.map((b, i) => {
      const r = Math.log(b.close / (i > 0 && !isNaN(bars[i - 1].close) ? bars[i - 1].close : 0));
      return Number.isFinite(r) ? r : NaN;
    });
    rawVol = A(ta.stdev(S(ret), len));
  } else {
    rawVol = A(ta.stdev(src, len));
  }
  const vol = A(ta.alma(S(rawVol), volSmoothLen, cfg.almaOffset, cfg.almaSigma));
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const fillColors = [];
  const barColors = [];
  const candles = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const buyAlert = new Array(n).fill(false);
  const sellAlert = new Array(n).fill(false);
  let state = 0;
  let prevState = NaN;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const upper = basis[i] + cfg.mult * vol[i];
    const lower = basis[i] - cfg.mult * vol[i];
    const dead = cfg.useDeadband ? cfg.deadMult * vol[i] : 0;
    if (state === 0) {
      state = gt(b.close, basis[i] + dead) ? 1 : lt(b.close, basis[i] - dead) ? -1 : 0;
    } else if (state === 1) {
      state = lt(b.close, basis[i] - dead) ? -1 : 1;
    } else {
      state = gt(b.close, basis[i] + dead) ? 1 : -1;
    }
    const confirmed = i < n - 1 || lastConfirmed;
    buyAlert[i] = confirmed && state === 1 && prevState !== 1;
    sellAlert[i] = confirmed && state === -1 && prevState !== -1;
    prevState = state;
    const col = state === 1 ? color.lime : state === -1 ? color.red : NEUTRAL_COL;
    const bandCol = String(color.new(col, 0));
    plot0.push({ time: b.time, value: upper, color: bandCol });
    plot1.push({ time: b.time, value: lower, color: bandCol });
    plot2.push({ time: b.time, value: basis[i], color: MID_COL });
    plot3.push({ time: b.time, value: vol[i] });
    fillColors.push(cfg.showFill ? String(color.new(col, 92)) : "transparent");
    if (cfg.paintBars)
      barColors.push({ time: b.time, color: col });
    const c = cfg.paintBars ? col : "transparent";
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
    plots: { plot0, plot1, plot2, plot3 },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: fillColors }],
    barColors,
    plotCandles: { paintCandles: candles },
    alerts: alertStates(alertConditions, bars, [buyAlert, sellAlert])
  };
}
var alertConditions = [
  { id: "alert0", title: "RQ ALMA SD BANDS \u2014 BULL", message: "RQ ALMA SD BANDS BULL regime on {{exchange}}:{{ticker}} (close={{close}})" },
  { id: "alert1", title: "RQ ALMA SD BANDS \u2014 BEAR", message: "RQ ALMA SD BANDS BEAR regime on {{exchange}}:{{ticker}} (close={{close}})" }
];
var AlmaSdBandsRakoquant = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AlmaSdBandsRakoquant,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
