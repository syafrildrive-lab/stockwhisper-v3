import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-entry-bands.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  tpAggressiveness: "low",
  src: "hlc3",
  len: 21,
  atrLen: 14,
  useATR: true,
  showRej: true,
  showBounce: true,
  colorbar: true,
  green: "#00ffbb",
  red: "#ff1100",
  gray: "#787B86"
};
var G1 = "Indicator Settings";
var G2 = "Visual Options";
var inputConfig = [
  { id: "tpAggressiveness", type: "string", title: "TP Aggressiveness", defval: "low", options: ["low", "medium", "high"], group: G1, tooltip: "Controls how aggressive the Take Profit (TP) trigger is. Low = slower exits, High = faster exits.", display: "data_window" },
  { id: "src", type: "source", title: "Source", defval: "hlc3", group: G1, tooltip: "Price source used for band calculations", display: "data_window" },
  { id: "len", type: "int", title: "Length", defval: 21, group: G1, tooltip: "Length for the basis calculation", display: "data_window" },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, group: G1, tooltip: "Length for ATR or Stdev volatility basis", display: "data_window" },
  { id: "useATR", type: "bool", title: "Use ATR", defval: true, group: G1, tooltip: "Toggle between ATR or standard deviation for band width", display: "data_window" },
  { id: "showRej", type: "bool", title: "Show Take Profit Crosses", defval: true, group: G2, display: "data_window" },
  { id: "showBounce", type: "bool", title: "Show Basis Bounce Arrows", defval: true, group: G2, display: "data_window" },
  { id: "colorbar", type: "bool", title: "Custom Bar Color", defval: true, group: G2, display: "data_window" },
  { id: "green", type: "color", title: "Bullish Color", defval: "#00ffbb", group: G2, display: "data_window" },
  { id: "red", type: "color", title: "Bearish Color", defval: "#ff1100", group: G2, display: "data_window" },
  { id: "gray", type: "color", title: "Basis Color", defval: "#787B86", group: G2, display: "data_window" }
];
var c = (col, t) => String(color.new(col, t));
var plotConfig = [
  { id: "plot0", title: "Basis", color: "#787B86", lineWidth: 1 },
  { id: "plot1", title: "Upper 0.618", color: c("#ff1100", 60), lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Upper 2.618", color: c("#ff1100", 30), lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Lower 0.618", color: c("#00ffbb", 60), lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Lower 2.618", color: c("#00ffbb", 30), lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "Upper 1.0", color: c("#ff1100", 50), lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Upper 1.618", color: c("#ff1100", 40), lineWidth: 1, style: "linebr" },
  { id: "plot7", title: "Lower 1.0", color: c("#00ffbb", 50), lineWidth: 1, style: "linebr" },
  { id: "plot8", title: "Lower 1.618", color: c("#00ffbb", 40), lineWidth: 1, style: "linebr" }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot2", title: "Downtrend Band Fill" },
  { id: "fill1", plot1: "plot3", plot2: "plot4", title: "Uptrend Band Fill" }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Long Entry", style: "labelup", location: "absolute", color: "#00ffbb", text: "\u25B2", textcolor: "#FFFFFF" },
  { id: "shape1", kind: "shape", title: "Short Entry", style: "labeldown", location: "absolute", color: "#ff1100", text: "\u25BC", textcolor: "#FFFFFF" },
  { id: "shape2", kind: "shape", title: "Rejection Long", style: "xcross", location: "belowbar", color: "#ff1100", size: "tiny" },
  { id: "shape3", kind: "shape", title: "Rejection Short", style: "xcross", location: "abovebar", color: "#00ffbb", size: "tiny" },
  { id: "shape4", kind: "shape", title: "Long Bounce", style: "triangleup", location: "belowbar", color: "#00ffbb", size: "tiny" },
  { id: "shape5", kind: "shape", title: "Short Bounce", style: "triangledown", location: "abovebar", color: "#ff1100", size: "tiny" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var alertConditions = [
  { id: "alert0", title: "Long Entry", message: "" },
  { id: "alert1", title: "Short Entry", message: "" },
  { id: "alert2", title: "Rejection Long (TP for Short)", message: "" },
  { id: "alert3", title: "Rejection Short (TP for Long)", message: "" },
  { id: "alert4", title: "Long Bounce", message: "" },
  { id: "alert5", title: "Short Bounce", message: "" }
];
var metadata = {
  title: "Fibonacci Entry Bands [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Entry Bands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const mult1 = 0.618;
  const mult2 = 1;
  const mult3 = 1.618;
  const mult4 = 2.618;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const lineColors = [
    cfg.gray,
    c(cfg.red, 60),
    c(cfg.red, 30),
    c(cfg.green, 60),
    c(cfg.green, 30),
    c(cfg.red, 50),
    c(cfg.red, 40),
    c(cfg.green, 50),
    c(cfg.green, 40)
  ];
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(_bars, chart) {
      if (!cfg.useATR)
        taStep.stdev().step(0, cfg.len);
      const s = {
        ema1: taStep.ema(cfg.len),
        ema2: taStep.ema(cfg.len),
        atr: cfg.useATR ? taStep.atr(cfg.atrLen) : null,
        dev: cfg.useATR ? null : new WindowStdev(cfg.len),
        longX: taStep.crossover(),
        shortX: taStep.crossunder(),
        con1X: taStep.crossunder(),
        con2X: taStep.crossover(),
        bgFill: c(backgroundColorOf(chart), 90),
        basis: [],
        plots: Array.from({ length: 9 }, () => []),
        up1: [],
        up4: [],
        lo1: [],
        lo4: [],
        markers: [],
        barColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { trend: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ema1, s.ema2, ...s.atr ? [s.atr] : [], ...s.dev ? [s.dev] : [], s.longX, s.shortX, s.con1X, s.con2X];
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [s.basis, ...s.plots, s.up1, s.up4, s.lo1, s.lo4, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      const basis = s.ema2.step(s.ema1.step(src));
      s.basis[i] = basis;
      const vol = s.atr ? s.atr.step(b.high, b.low, b.close) : s.dev.step(src);
      const prev = i > 0 ? s.basis[i - 1] : NaN;
      v.trend = gt(basis, prev) ? 1 : lt(basis, prev) ? -1 : v.trend;
      const trend = v.trend;
      const upper1 = basis + vol * mult1;
      const upper2 = basis + vol * mult2;
      const upper3 = basis + vol * mult3;
      const upper4 = basis + vol * mult4;
      const lower1 = basis + -1 * vol * mult1;
      const lower2 = basis + -1 * vol * mult2;
      const lower3 = basis + -1 * vol * mult3;
      const lower4 = basis + -1 * vol * mult4;
      const up1 = trend === -1 ? upper1 : NaN;
      const up4 = trend === -1 ? upper4 : NaN;
      const lo1 = trend === 1 ? lower1 : NaN;
      const lo4 = trend === 1 ? lower4 : NaN;
      s.up1[i] = up1;
      s.up4[i] = up4;
      s.lo1[i] = lo1;
      s.lo4[i] = lo4;
      const p = s.plots;
      p[0][i] = { time: t, value: fin(basis), color: lineColors[0] };
      p[1][i] = { time: t, value: fin(up1), color: lineColors[1] };
      p[2][i] = { time: t, value: fin(up4), color: lineColors[2] };
      p[3][i] = { time: t, value: fin(lo1), color: lineColors[3] };
      p[4][i] = { time: t, value: fin(lo4), color: lineColors[4] };
      p[5][i] = { time: t, value: fin(trend === -1 ? upper2 : NaN), color: lineColors[5] };
      p[6][i] = { time: t, value: fin(trend === -1 ? upper3 : NaN), color: lineColors[6] };
      p[7][i] = { time: t, value: fin(trend === 1 ? lower2 : NaN), color: lineColors[7] };
      p[8][i] = { time: t, value: fin(trend === 1 ? lower3 : NaN), color: lineColors[8] };
      const longSignal = s.longX.step(basis, prev);
      const shortSignal = s.shortX.step(basis, prev);
      const tpLongBand = cfg.tpAggressiveness === "medium" ? lower2 : cfg.tpAggressiveness === "high" ? lower1 : lower4;
      const tpShortBand = cfg.tpAggressiveness === "medium" ? upper2 : cfg.tpAggressiveness === "high" ? upper1 : upper4;
      const con1 = s.con1X.step(b.close, tpLongBand);
      const con2 = s.con2X.step(b.close, tpShortBand);
      let normDist = trend !== 0 ? Math.abs(b.close - basis) / (vol * mult4) : 0;
      normDist = Math.min(normDist, 1);
      const alpha = Math.min(Math.round(normDist * 100), 70);
      const avgOc = (b.open + b.close) / 2;
      let barCol = null;
      if (trend === 1)
        barCol = lt(avgOc, basis) ? cfg.gray : c(cfg.green, alpha);
      else if (trend === -1)
        barCol = gt(avgOc, basis) ? cfg.gray : c(cfg.red, alpha);
      if (cfg.colorbar && barCol !== null)
        s.barColors.push({ id: "barcolor0", time: t, color: barCol });
      if (longSignal && Number.isFinite(lower4)) {
        s.markers.push({ id: "shape0", time: t, position: "atPriceBottom", price: lower4, shape: "labelUp", color: cfg.green, text: "\u25B2", textColor: "#FFFFFF" });
      }
      if (shortSignal && Number.isFinite(upper4)) {
        s.markers.push({ id: "shape1", time: t, position: "atPriceTop", price: upper4, shape: "labelDown", color: cfg.red, text: "\u25BC", textColor: "#FFFFFF" });
      }
      const rejectionLong = cfg.showRej && con1 && trend === -1;
      const rejectionShort = cfg.showRej && con2 && trend === 1;
      if (rejectionLong)
        s.markers.push({ id: "shape2", time: t, position: "belowBar", shape: "xcross", color: cfg.red, size: "tiny" });
      if (rejectionShort)
        s.markers.push({ id: "shape3", time: t, position: "aboveBar", shape: "xcross", color: cfg.green, size: "tiny" });
      const longBounce = cfg.showBounce && trend === 1 && lt(b.low, basis) && gt(b.close, basis) && !longSignal;
      const shortBounce = cfg.showBounce && trend === -1 && gt(b.high, basis) && lt(b.close, basis) && !shortSignal;
      if (longBounce)
        s.markers.push({ id: "shape4", time: t, position: "belowBar", shape: "triangleUp", color: cfg.green, size: "tiny" });
      if (shortBounce)
        s.markers.push({ id: "shape5", time: t, position: "aboveBar", shape: "triangleDown", color: cfg.red, size: "tiny" });
      const f = s.flags;
      f[0][i] = longSignal;
      f[1][i] = shortSignal;
      f[2][i] = rejectionLong;
      f[3][i] = rejectionShort;
      f[4][i] = longBounce;
      f[5][i] = shortBounce;
      for (let k = 0; k < 6; k++)
        if (f[k][i])
          s.times[k].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const gradient = (top, bottom, bottomColor) => ({
        topValue: top.slice(),
        bottomValue: bottom.slice(),
        topColor: new Array(n).fill(s.bgFill),
        bottomColor: new Array(n).fill(bottomColor)
      });
      const fills = [
        { id: "fill0", plot1: "plot1", plot2: "plot2", options: { title: "Downtrend Band Fill" }, gradient: gradient(s.up1, s.up4, c(cfg.red, 70)) },
        { id: "fill1", plot1: "plot3", plot2: "plot4", options: { title: "Uptrend Band Fill" }, gradient: gradient(s.lo1, s.lo4, c(cfg.green, 70)) }
      ];
      const [plot0, plot1, plot2, plot3, plot4, plot5, plot6, plot7, plot8] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4, plot5, plot6, plot7, plot8 },
        fills,
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var FibonacciEntryBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  alertConditions
};
export {
  FibonacciEntryBands,
  alertConditions,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
