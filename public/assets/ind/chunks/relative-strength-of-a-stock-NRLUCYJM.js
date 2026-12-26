import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/relative-strength-of-a-stock.ts
import {
  ta,
  Series,
  color,
  str,
  getSourceSeries,
  time as pineTime
} from "oakscriptjs";
var BULL_INPUT = String(color.new("#4CAF50", 85));
var BEAR_INPUT = String(color.new("#F23645", 85));
var defaultInputs = {
  source: "close",
  comparativeTickerId: "NSE:NIFTY",
  length: 123,
  showZeroLine: true,
  showRefDateLbl: true,
  toggleRSColor: true,
  showRSTrend: false,
  base: 5,
  showMA: false,
  lengthRSMA: 50,
  showMAColor: true,
  showBubbles: true,
  lengthPriceSMA: 50,
  bullishColor: BULL_INPUT,
  bearishColor: BEAR_INPUT
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "comparativeTickerId", type: "symbol", title: "Comparative Symbol", defval: "NSE:NIFTY" },
  { id: "length", type: "int", title: "Period", defval: 123, min: 1 },
  { id: "showZeroLine", type: "bool", title: "Show Zero Line", defval: true },
  { id: "showRefDateLbl", type: "bool", title: "Show Reference Label", defval: true },
  { id: "toggleRSColor", type: "bool", title: "Toggle RS color on crossovers", defval: true },
  { id: "showRSTrend", type: "bool", title: "RS Trend,", defval: false, group: "RS Trend", inline: "RS Trend" },
  { id: "base", type: "int", title: "Range", defval: 5, min: 1, group: "RS Trend", inline: "RS Trend" },
  { id: "showMA", type: "bool", title: "", defval: false, group: "RS Mean", inline: "RS Mean" },
  { id: "lengthRSMA", type: "int", title: "Period", defval: 50, min: 1, group: "RS Mean", inline: "RS Mean" },
  { id: "showMAColor", type: "bool", title: "Trend Color", defval: true, group: "RS Mean", inline: "RS Mean" },
  { id: "showBubbles", type: "bool", title: "", defval: true, group: "Price Confirmation", inline: "Color" },
  { id: "lengthPriceSMA", type: "int", title: "Period", defval: 50, min: 1, group: "Price Confirmation", inline: "Color" },
  { id: "bullishColor", type: "color", title: "+ve", defval: BULL_INPUT, group: "Price Confirmation", inline: "Color" },
  { id: "bearishColor", type: "color", title: "-ve", defval: BEAR_INPUT, group: "Price Confirmation", inline: "Color" }
];
var GREEN = "#4CAF50";
var RED = "#F23645";
var BLUE = "#2962FF";
var MAROON = "#880E4F";
var GRAY = "#787B86";
var WHITE = "#FFFFFF";
var plotConfig = [
  { id: "plot0", title: "Zero Line / RS Trend", color: MAROON, lineWidth: 2 },
  { id: "plot1", title: "RS", color: GREEN, lineWidth: 3 },
  { id: "plot2", title: "MA", color: GRAY, lineWidth: 2 },
  { id: "plot3", title: "Confirmation Bubbles", color: BULL_INPUT, lineWidth: 10, style: "circles" }
];
var drawingKinds = ["label"];
var alertConditions = [
  { id: "alert0", title: "Rising Strength", message: "Rising Strength" },
  { id: "alert1", title: "Declining Strength", message: "Declining Strength" }
];
var metadata = {
  title: "Relative Strength",
  shortTitle: "Relative Strength",
  overlay: false
};
function requiredSymbols(inputs = {}, chart) {
  const { comparativeTickerId } = { ...defaultInputs, ...inputs };
  return [{ symbol: comparativeTickerId, timeframe: chartTimeframe([], chart) }];
}
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > 1e-10);
var fin = (v) => Number.isFinite(v) ? v : NaN;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, base } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const S = (a) => Series.fromArray(bars, a);
  const baseSym = A(getSourceSeries(bars, cfg.source));
  const tf = chartTimeframe(bars, chart);
  const [other] = symbolBarsOf([{ symbol: cfg.comparativeTickerId, timeframe: tf }], chart);
  const comp = securityOtherValues(
    bars,
    other,
    "",
    A(getSourceSeries([...other], cfg.source)),
    otherSymbolChart(bars, chart),
    { other: chart?.symbolInfo?.(cfg.comparativeTickerId) }
  );
  const res = bars.map((_, i) => i >= length ? baseSym[i] / baseSym[i - length] / (comp[i] / comp[i - length]) - 1 : NaN);
  const smaRes = A(ta.sma(S(res), cfg.lengthRSMA));
  const smaSymb = A(ta.sma(S(baseSym), cfg.lengthPriceSMA));
  const symbRising = A(ta.rising(S(smaSymb), 3));
  const symbFalling = A(ta.falling(S(smaSymb), 3));
  const maRising = A(ta.rising(S(smaRes), 3)).map((v) => v === 1);
  const maFalling = A(ta.falling(S(smaRes), 3)).map((v) => v === 1);
  const p0 = [];
  const p1 = [];
  const p2 = [];
  const p3 = [];
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const r = res[i];
    const resColor = cfg.toggleRSColor ? gt(r, 0) ? GREEN : RED : BLUE;
    const y0 = i >= base ? r - res[i - base] : NaN;
    const angle0 = Math.atan(y0 / base);
    const zeroLineColor = cfg.showRSTrend ? gt(angle0, 0) ? GREEN : MAROON : MAROON;
    const posDiv = symbRising[i] === 1 && ge(baseSym[i], smaSymb[i]);
    const negDiv = symbFalling[i] === 1 && lt(baseSym[i], smaSymb[i]);
    const divStarted = posDiv || negDiv;
    const divColor = divStarted ? posDiv ? cfg.bullishColor : cfg.bearishColor : void 0;
    const maColor = cfg.showMAColor && maRising[i] ? GREEN : cfg.showMAColor && maFalling[i] ? RED : GRAY;
    p0.push({ time, value: cfg.showZeroLine ? 0 : NaN, color: zeroLineColor });
    p1.push({ time, value: fin(r), color: resColor });
    p2.push({ time, value: cfg.showMA ? fin(smaRes[i]) : NaN, color: maColor });
    p3.push(divColor !== void 0 ? { time, value: cfg.showBubbles ? fin(r) : NaN, color: divColor } : { time, value: NaN });
  }
  const labels = [];
  const last = n - 1;
  if (cfg.showRefDateLbl && n > 0 && last - length >= 0) {
    const ref = last - length;
    const tz = timezoneOf(chart);
    const msOf = (t) => chart?.timeUnit === "ms" || t >= 1e12 ? t : t * 1e3;
    const tRef = msOf(bars[ref].time);
    const text = `RS-${str.tostring(length)} reference, ${str.tostring(pineTime.dayofmonth(tRef, tz))}-${str.tostring(pineTime.month(tRef, tz))}-${str.tostring(pineTime.year(tRef, tz))}`;
    labels.push({
      time: bars[ref].time,
      price: 0,
      text,
      color: BLUE,
      textColor: WHITE,
      style: gt(res[ref], 0) ? "label_up" : "label_down",
      size: "normal",
      yloc: "price"
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: p0, plot1: p1, plot2: p2, plot3: p3 },
    labels,
    alerts: alertStates(alertConditions, bars, [maRising, maFalling])
  };
}
var RelativeStrengthOfAStock = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds,
  alertConditions,
  requiredSymbols
};
export {
  RelativeStrengthOfAStock,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};
