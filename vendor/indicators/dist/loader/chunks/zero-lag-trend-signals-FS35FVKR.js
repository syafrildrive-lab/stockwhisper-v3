import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/zero-lag-trend-signals.ts
import { ta, Series, color, timeframe } from "oakscriptjs";
var defaultInputs = {
  length: 70,
  mult: 1.2,
  t1: "5",
  t2: "15",
  t3: "60",
  t4: "240",
  t5: "1D",
  green: "#00FFBB",
  red: "#FF1100"
};
var G_MAIN = "Main Calculations";
var G_TF = "Extra Timeframes";
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 70, group: G_MAIN, tooltip: "The Look-Back window for the Zero-Lag EMA calculations" },
  { id: "mult", type: "float", title: "Band Multiplier", defval: 1.2, group: G_MAIN, tooltip: "This value controls the thickness of the bands, a larger value makes the indicato less noisy" },
  { id: "t1", type: "timeframe", title: "Time frame 1", defval: "5", group: G_TF },
  { id: "t2", type: "timeframe", title: "Time frame 2", defval: "15", group: G_TF },
  { id: "t3", type: "timeframe", title: "Time frame 3", defval: "60", group: G_TF },
  { id: "t4", type: "timeframe", title: "Time frame 4", defval: "240", group: G_TF },
  { id: "t5", type: "timeframe", title: "Time frame 5", defval: "1D", group: G_TF },
  { id: "green", type: "color", title: "Bullish Color", defval: "#00FFBB", group: "Appearance" },
  { id: "red", type: "color", title: "Bearish Color", defval: "#FF1100", group: "Appearance" }
];
var plotConfig = [
  { id: "plot0", title: "Zero Lag Basis", color: String(color.new("#00FFBB", 70)), lineWidth: 2 },
  { id: "plot1", title: "Upper Deviation Band", color: String(color.new("#FF1100", 90)), lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Lower Deviation Band", color: String(color.new("#00FFBB", 90)), lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Zero Lag Trend Signals (MTF) [AlgoAlpha]",
  shortTitle: "AlgoAlpha - 0\uFE0F\u20E3Zero Lag Signals",
  overlay: true
};
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, latest: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  return higherTimeframeBars(bars, tf, context);
}
function trendOf(bars, length, mult) {
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const lag = Math.floor((length - 1) / 2);
  const closeS = Series.fromArray(bars, bars.map((b) => b.close));
  const zlema = A(ta.ema(Series.fromArray(bars, bars.map((b, i) => i >= lag ? b.close + (b.close - bars[i - lag].close) : NaN)), length));
  const volatility = A(ta.highest(ta.atr(bars, length), length * 3)).map((v) => v * mult);
  const upperBand = zlema.map((v, i) => v + volatility[i]);
  const lowerBand = zlema.map((v, i) => v - volatility[i]);
  const up = ta.crossover(closeS, Series.fromArray(bars, upperBand)).toArray();
  const down = ta.crossunder(closeS, Series.fromArray(bars, lowerBand)).toArray();
  const trend = [];
  let state = 0;
  for (let i = 0; i < n; i++) {
    if (up[i])
      state = 1;
    if (down[i])
      state = -1;
    trend.push(state);
  }
  return { closeS, zlema, volatility, upperBand, lowerBand, trend };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const CHART_BG = backgroundColorOf(chart);
  const CHART_FG = foregroundColorOf(chart);
  const n = bars.length;
  const { green, red } = cfg;
  const green70 = String(color.new(green, 70));
  const red70 = String(color.new(red, 70));
  const green90 = String(color.new(green, 90));
  const red90 = String(color.new(red, 90));
  const tfTrends = [cfg.t1, cfg.t2, cfg.t3, cfg.t4, cfg.t5].map((tf) => {
    const { htf, latest } = timeframeBars(bars, tf, chart);
    const htfTrend = n === 0 ? [] : trendOf(htf, cfg.length, cfg.mult).trend;
    return latest.map((k) => k >= 0 ? htfTrend[k] : NaN);
  });
  const signals = tfTrends.map((s) => n === 0 ? NaN : s[n - 1]);
  const { closeS, zlema, volatility, upperBand, lowerBand, trend } = trendOf(bars, cfg.length, cfg.mult);
  const zlemaS = Series.fromArray(bars, zlema);
  const closeOver = ta.crossover(closeS, zlemaS).toArray();
  const closeUnder = ta.crossunder(closeS, zlemaS).toArray();
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const markers = [];
  const bullEntryFlags = new Array(n).fill(false);
  const bearEntryFlags = new Array(n).fill(false);
  const mid = [];
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const tr = trend[i];
    const tr1 = i > 0 ? trend[i - 1] : NaN;
    mid.push((bars[i].open + bars[i].close) / 2);
    plot0.push({ time, value: zlema[i], color: tr === 1 ? green70 : red70 });
    plot1.push({ time, value: tr === -1 ? upperBand[i] : NaN, color: red90 });
    plot2.push({ time, value: tr === 1 ? lowerBand[i] : NaN, color: green90 });
    if (tr < 0 && tr1 >= 0 && !isNaN(upperBand[i])) {
      markers.push({ id: "shape0", time, position: "atPriceTop", price: upperBand[i], shape: "labelDown", color: red, text: "\u25BC", textColor: CHART_FG, size: "small" });
    }
    if (tr > 0 && tr1 <= 0 && !isNaN(lowerBand[i])) {
      markers.push({ id: "shape1", time, position: "atPriceBottom", price: lowerBand[i], shape: "labelUp", color: green, text: "\u25B2", textColor: CHART_FG, size: "small" });
    }
    bullEntryFlags[i] = !!closeOver[i] && tr === 1 && tr1 === 1;
    bearEntryFlags[i] = !!closeUnder[i] && tr === -1 && tr1 === -1;
    const bullEntry = zlema[i] - volatility[i] * 1.5;
    if (bullEntryFlags[i] && !isNaN(bullEntry)) {
      markers.push({ id: "char2", time, position: "atPriceMiddle", price: bullEntry, shape: "circle", char: "\u25B2", color: green, size: "tiny" });
    }
    const bearEntry = zlema[i] + volatility[i] * 1.5;
    if (bearEntryFlags[i] && !isNaN(bearEntry)) {
      markers.push({ id: "char3", time, position: "atPriceMiddle", price: bearEntry, shape: "circle", char: "\u25BC", color: red, size: "tiny" });
    }
  }
  const tables = [];
  if (n > 0) {
    const cells = [];
    const cell = (column, row, text, bgColor) => {
      cells.push({ column, row, text, textColor: CHART_FG, textHAlign: "center", textSize: "auto", ...bgColor !== void 0 ? { bgColor } : {} });
    };
    cell(0, 0, "Time Frame");
    cell(1, 0, "Signal");
    [cfg.t1, cfg.t2, cfg.t3, cfg.t4, cfg.t5].forEach((tf, k) => {
      const bullish = signals[k] === 1;
      cell(0, k + 1, tf);
      cell(1, k + 1, bullish ? "Bullish" : "Bearish", bullish ? green70 : red70);
    });
    tables.push({
      position: "top_right",
      columns: 2,
      rows: 6,
      cells,
      bgColor: CHART_BG,
      borderWidth: 1,
      borderColor: CHART_FG,
      frameColor: CHART_FG,
      frameWidth: 1
    });
  }
  const trendFlags = [trend, ...tfTrends].flatMap((s) => {
    const over = crossedOver(s, 0);
    const under = crossedUnder(s, 0);
    return [over, under, over.map((v, i) => v || under[i])];
  });
  const alerts = alertStates(alertConditions, bars, [bullEntryFlags, bearEntryFlags, ...trendFlags, bullEntryFlags, bearEntryFlags]);
  const fillArr = (v) => new Array(n).fill(v);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      // fill(m, upper, (open + close) / 2, zlema + volatility, color.new(red, 90), color.new(red, 70))
      { plot1: "plot0", plot2: "plot1", gradient: {
        topValue: mid,
        bottomValue: upperBand,
        topColor: fillArr(red90),
        bottomColor: fillArr(red70)
      } },
      // fill(m, lower, (open + close) / 2, zlema - volatility, color.new(green, 90), color.new(green, 70))
      { plot1: "plot0", plot2: "plot2", gradient: {
        topValue: mid,
        bottomValue: lowerBand,
        topColor: fillArr(green90),
        bottomColor: fillArr(green70)
      } }
    ],
    markers,
    tables,
    alerts
  };
}
var TREND_ALERTS = ["", " Time Frame 1", " Time Frame 2", " Time Frame 3", " Time Frame 4", " Time Frame 5"].flatMap((tf) => [
  `Bullish Trend${tf}`,
  `Bearish Trend${tf}`,
  `(Bullish or Bearish) Trend${tf}`
]);
var alertConditions = [
  { title: "Bullish Entry Signal", message: "Bullish Entry Signal detected. Consider entering a long position." },
  { title: "Bearish Entry Signal", message: "Bearish Entry Signal detected. Consider entering a short position." },
  ...TREND_ALERTS.map((title) => ({ title, message: "Alert Fired!" })),
  { title: "Bullish Entry", message: "Alert Fired!" },
  { title: "Bearish Entry", message: "Alert Fired!" }
].map((d, k) => ({ id: `alert${k}`, ...d }));
var ZeroLagTrendSignals = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ZeroLagTrendSignals,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
