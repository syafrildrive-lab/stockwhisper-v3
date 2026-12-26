import {
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/cm-macd-custom-mtf-v5.ts
import {
  ta,
  Series,
  color,
  timeframe,
  str,
  getSourceSeries,
  mapToChart
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  res: "",
  fastLength: 12,
  slowLength: 26,
  src: "close",
  signalLength: 9,
  smaSource: "EMA",
  smaSignal: "EMA",
  showMacd: true,
  showMacdLW: 3,
  showSignalLW: 2,
  showHist: true,
  showHistLW: 5,
  showTrend: true,
  showHB: false,
  showCross: false,
  showDots: true,
  showDotsLW: 5,
  colMacd: "#FF6D00",
  colSignal: "#2962FF",
  colTrndUp: "#4BAF4F",
  colTrndDn: "#B71D1C",
  colGrowAbove: "#26A69A",
  colFallAbove: "#B2DFDB",
  colGrowBelow: "#FF5252",
  colFallBelow: "#FFCDD2",
  alertLong: true,
  alertShort: true,
  alertLongA: false,
  alertShortB: false
};
var G_SHOW = "Show Plots?";
var G_COL = "Color Settings";
var G_HIST = "Histogram Colors";
var G_ALERT = "Alerts";
var inputConfig = [
  { id: "res", type: "timeframe", title: "Indicator TimeFrame", defval: "" },
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "signalLength", type: "int", title: "Signal Smoothing", defval: 9, min: 1, max: 999 },
  { id: "smaSource", type: "string", title: "Oscillator MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "smaSignal", type: "string", title: "Signal Line MA Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "showMacd", type: "bool", title: "Show MACD Lines", defval: true, group: G_SHOW, inline: "SP10" },
  { id: "showMacdLW", type: "int", title: "MACD Width", defval: 3, min: 0, max: 5, group: G_SHOW, inline: "SP11" },
  { id: "showSignalLW", type: "int", title: "Signal Width", defval: 2, min: 0, max: 5, group: G_SHOW, inline: "SP11" },
  { id: "showHist", type: "bool", title: "Show Histogram", defval: true, group: G_SHOW, inline: "SP20" },
  { id: "showHistLW", type: "int", title: "-- Width", defval: 5, min: 0, max: 5, group: G_SHOW, inline: "SP20" },
  { id: "showTrend", type: "bool", title: "Show MACD Lines w/ Trend Color", defval: true, group: G_SHOW, inline: "SP30" },
  { id: "showHB", type: "bool", title: "Show Highlight Price Bars", defval: false, group: G_SHOW, inline: "SP40" },
  { id: "showCross", type: "bool", title: "Show BackGround on Cross", defval: false, group: G_SHOW, inline: "SP50" },
  { id: "showDots", type: "bool", title: "Show Circle on Cross", defval: true, group: G_SHOW, inline: "SP60" },
  { id: "showDotsLW", type: "int", title: "-- Width", defval: 5, min: 0, max: 5, group: G_SHOW, inline: "SP60" },
  { id: "colMacd", type: "color", title: "MACD Line\u2003\u2006", defval: "#FF6D00", group: G_COL, inline: "CS1" },
  { id: "colSignal", type: "color", title: "Signal Line\u2003\u2003", defval: "#2962FF", group: G_COL, inline: "CS1" },
  { id: "colTrndUp", type: "color", title: "Trend Up\u2003\u2006\u2006\u2006\u2006\u2006", defval: "#4BAF4F", group: G_COL, inline: "CS2" },
  { id: "colTrndDn", type: "color", title: "Trend Down\u2003\u2006\u2006\u2006", defval: "#B71D1C", group: G_COL, inline: "CS2" },
  { id: "colGrowAbove", type: "color", title: "Above\u2004\u2004\u2005Grow", defval: "#26A69A", group: G_HIST, inline: "Hist10" },
  { id: "colFallAbove", type: "color", title: "Fall", defval: "#B2DFDB", group: G_HIST, inline: "Hist10" },
  { id: "colGrowBelow", type: "color", title: "Below\u2003Grow", defval: "#FF5252", group: G_HIST, inline: "Hist20" },
  { id: "colFallBelow", type: "color", title: "Fall", defval: "#FFCDD2", group: G_HIST, inline: "Hist20" },
  { id: "alertLong", type: "bool", title: "MACD Cross Up", defval: true, group: G_ALERT, inline: "Alert10" },
  { id: "alertShort", type: "bool", title: "MACD Cross Dn", defval: true, group: G_ALERT, inline: "Alert10" },
  { id: "alertLongA", type: "bool", title: "MACD Cross Up & > 0", defval: false, group: G_ALERT, inline: "Alert20" },
  { id: "alertShortB", type: "bool", title: "MACD Cross Dn & < 0", defval: false, group: G_ALERT, inline: "Alert20" }
];
var SILVER = "#B2B5BE";
var GRAY = "#787B86";
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#26A69A", lineWidth: 5, style: "columns" },
  { id: "plot1", title: "Signal", color: "#2962FF", lineWidth: 2 },
  { id: "plot2", title: "MACD", color: "#4BAF4F", lineWidth: 3 },
  { id: "plot3", title: "Dots", color: "#4BAF4F", lineWidth: 5, style: "circles" },
  { id: "plot4", title: "Dots", color: "#B71D1C", lineWidth: 5, style: "circles" }
];
var hlineConfig = [
  { id: "hline_0", price: 0, color: GRAY, linestyle: "dashed", linewidth: 1, title: "0 Line" }
];
var metadata = {
  title: "_CM_MacD_Ult_MTF_V2.1",
  shortTitle: "_CM_Ult_MacD_MTF_V2.1",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b);
var le = (a, b) => lt(a, b) || eq(a, b);
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    const own = bars.map((_b, i) => i);
    return { htf: bars, group: own, latest: own };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const { htf, group, latest, first } = higherTimeframeBars(bars, tf, context);
  return { htf: htf.map((b, k) => ({ ...b, time: bars[first[k]].time })), group, latest };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const { htf, group, latest } = timeframeBars(bars, cfg.res, chart);
  const source = getSourceSeries(htf, cfg.src);
  const ma = (type, s, len) => A(type === "SMA" ? ta.sma(s, len) : ta.ema(s, len));
  const fastHtf = ma(cfg.smaSource, source, cfg.fastLength);
  const slowHtf = ma(cfg.smaSource, source, cfg.slowLength);
  const macdHtf = fastHtf.map((v, k) => v - slowHtf[k]);
  const signalHtf = ma(cfg.smaSignal, Series.fromArray(htf, macdHtf), cfg.signalLength);
  const toChart = (values) => mapToChart(values, group, latest, false, false);
  const fastMa = toChart(fastHtf);
  const slowMa = toChart(slowHtf);
  const macd = fastMa.map((v, i) => v - slowMa[i]);
  const signal = toChart(signalHtf);
  const hist = macd.map((v, i) => v - signal[i]);
  const opaque = (c) => String(color.new(c, 0));
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const plot3 = [];
  const plot4 = [];
  const barColors = [];
  const bgColors = [];
  let histAIsUp = false;
  let histAIsDown = false;
  let histBIsDown = false;
  let histBIsUp = false;
  const signalColor = opaque(cfg.colSignal);
  const alertCalls = [];
  const tickerid = tickeridOf(chart);
  const period = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const m = macd[i];
    const s = signal[i];
    const m1 = i > 0 ? macd[i - 1] : NaN;
    const s1 = i > 0 ? signal[i - 1] : NaN;
    const h = hist[i];
    const h1 = i > 0 ? hist[i - 1] : NaN;
    const trendUp = gt(m, s);
    const trendDn = lt(m, s);
    const crossUp = ge(s1, m1) && lt(s, m);
    const crossDn = le(s1, m1) && gt(s, m);
    const trendCol = trendUp ? cfg.showTrend ? cfg.colTrndUp : cfg.colMacd : trendDn ? cfg.showTrend ? cfg.colTrndDn : cfg.colMacd : null;
    if (!eq(h, h1)) {
      histAIsUp = gt(h, h1) && gt(h, 0);
      histAIsDown = lt(h, h1) && gt(h, 0);
      histBIsDown = lt(h, h1) && le(h, 0);
      histBIsUp = gt(h, h1) && le(h, 0);
    }
    const histCol = histAIsUp ? cfg.colGrowAbove : histAIsDown ? cfg.colFallAbove : histBIsDown ? cfg.colGrowBelow : histBIsUp ? cfg.colFallBelow : SILVER;
    if (cfg.showCross && crossUp)
      bgColors.push({ id: "bgcolor0", time, color: cfg.colTrndUp });
    if (cfg.showCross && crossDn)
      bgColors.push({ id: "bgcolor1", time, color: cfg.colTrndDn });
    if (cfg.showHB && trendUp)
      barColors.push({ id: "barcolor0", time, color: cfg.colTrndUp });
    if (cfg.showHB && trendDn)
      barColors.push({ id: "barcolor1", time, color: cfg.colTrndDn });
    plot0.push({ time, value: cfg.showHist && truthy(h) ? h : NaN, color: opaque(histCol) });
    plot1.push({ time, value: cfg.showMacd && truthy(s) ? s : NaN, color: signalColor });
    plot2.push({ time, value: cfg.showMacd && truthy(m) ? m : NaN, color: opaque(trendCol) });
    plot3.push({ time, value: cfg.showDots && crossUp ? m : NaN, color: opaque(trendCol) });
    plot4.push({ time, value: cfg.showDots && crossDn ? m : NaN, color: opaque(trendCol) });
    const alert = (text) => alertCalls.push({
      time,
      freq: "once_per_bar_close",
      message: `Symbol = (${tickerid}) TimeFrame = (${period}) Current Price (${str.tostring(bars[i].close)}) ${text}`
    });
    if (cfg.alertLong && crossUp)
      alert("MACD Crosses Up.");
    if (cfg.alertShort && crossDn)
      alert("MACD Crosses Down.");
    if (cfg.alertLongA && crossUp && gt(m, 0))
      alert("MACD > 0 And Crosses Up.");
    if (cfg.alertShortB && crossDn && lt(m, 0))
      alert("MACD < 0 And Crosses Down.");
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2, plot3, plot4 },
    hlines: [{ value: 0, options: { title: "0 Line", color: GRAY, linestyle: "dashed", linewidth: 1 } }],
    barColors,
    bgColors,
    alertCalls
  };
}
var CmMacdCustomMtfV5 = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, hasAlertFunction };
export {
  CmMacdCustomMtfV5,
  calculate,
  defaultInputs,
  hasAlertFunction,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};
