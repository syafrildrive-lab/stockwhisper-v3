import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  nowOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/macd-x-more-than-macd-by-dgt.ts
import {
  ta,
  str,
  color,
  Series,
  getSourceSeries,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  macdType: "MACD-SOURCE",
  sourceType: "Close",
  fast_length: 12,
  slow_length: 26,
  signal_length: 9,
  macdTrdDisp: false,
  hstThesh: false,
  stDevL: 1.75,
  stDevH: 2.25,
  exponential: true,
  highlight: false,
  dispLabel: false,
  histLabel: 0,
  dispSqueeze: false,
  bbkcLength: 20,
  bbMult: 2,
  kcMult: 1.25,
  colorRsi: false,
  rsiLength: 14,
  rsiOverBought: 70,
  rsiOverSold: 30,
  vbcb: true,
  vwcbLen: 21,
  vwcbUpper: 1.618,
  vwcbLower: 0.618,
  isBackTest: false,
  tradeMode: "Both",
  reverseOnSignal: true,
  dasCapital: 1e3,
  lenBckTst: 1,
  isStopLoss: false,
  stopLoss: 1,
  useCandleL: false,
  useCandleS: false,
  isSudden: true,
  isTest: false,
  lblInOutSL: true,
  lblWarnings: true,
  lblTrdStat: true
};
var SQZ = "Add-Ons";
var BT = "=============   Backtest Framework   =============";
var bt = { group: BT, active: { input: "isBackTest" } };
var inputConfig = [
  {
    id: "macdType",
    type: "string",
    title: "MACD Calculation Mode",
    defval: "MACD-SOURCE",
    options: ["MACD-TRADITIONAL", "MACD-HISTOGRAM", "MACD-LEADER", "MACD-SOURCE", "MACD-TRIX"],
    tooltip: "Select the internal MACD-X calculation engine:\n\n\u2022 MACD-TRADITIONAL \u2192 Classic fast/slow EMA MACD\n\u2022 MACD-HISTOGRAM   \u2192 Momentum derived from histogram slope\n\u2022 MACD-LEADER      \u2192 Early bias detection model\n\u2022 MACD-SOURCE      \u2192 Source-smoothed adaptive variant\n\u2022 MACD-TRIX        \u2192 Triple EMA momentum oscillator\n\nEach mode alters signal responsiveness and structure."
  },
  {
    id: "sourceType",
    type: "string",
    title: "  Source",
    defval: "Close",
    options: ["Close", "HLC3 (High + Low + Close) / 3", "On Balance Volume (OBV)", "Accumulation / Distribution", "Price Volume Trend (PVT)"],
    tooltip: "Select the data source used for MACD calculation.\n\n\u2022 Close \u2192 Standard price-based MACD\n\u2022 HLC3 \u2192 Smoothed price averaging\n\u2022 OBV / AD / PVT \u2192 Volume-derived momentum engines\n\nUsing volume-based sources transforms MACD into a flow oscillator."
  },
  { id: "fast_length", type: "int", title: "  Fast Length", defval: 12 },
  { id: "slow_length", type: "int", title: "  Slow Length", defval: 26 },
  { id: "signal_length", type: "int", title: "  Signal Smoothing", defval: 9, min: 1, max: 50 },
  {
    id: "macdTrdDisp",
    type: "bool",
    title: "Show Traditional MACD",
    defval: false,
    tooltip: "Displays classic MACD alongside MACD-X.\n\nWhen enabled, MACD-X will auto-highlight to visually separate the two engines."
  },
  {
    id: "hstThesh",
    type: "bool",
    title: "Enable Histogram Threshold Bands",
    defval: false,
    tooltip: "Plots deviation-based bands around the MACD histogram.\n\nUsed to identify extreme momentum expansion and statistically stretched conditions."
  },
  {
    id: "stDevL",
    type: "float",
    title: "  Lower Deviation Multiplier",
    defval: 1.75,
    min: 0,
    max: 5,
    step: 0.25,
    tooltip: "Lower statistical deviation threshold.\n\nDefines moderate momentum expansion zone.",
    active: { input: "hstThesh" }
  },
  {
    id: "stDevH",
    type: "float",
    title: "  Higher Deviation Multiplier",
    defval: 2.25,
    min: 0,
    max: 5,
    step: 0.25,
    tooltip: "Higher statistical deviation threshold.\n\nDefines extreme momentum expansion zone.\n\nValues above this level suggest exhaustion risk.",
    active: { input: "hstThesh" }
  },
  {
    id: "exponential",
    type: "bool",
    title: "Use Exponential Moving Average",
    defval: true,
    tooltip: "Switch between EMA and SMA for internal smoothing.\n\n\u2022 ON  \u2192 Faster reaction, more responsive signals\n\u2022 OFF \u2192 Smoother, slower structure"
  },
  {
    id: "highlight",
    type: "bool",
    title: "Highlight MACD-X / Signal-X Area",
    defval: false,
    tooltip: "Fills the area between MACD-X and Signal-X.\nHelps visualize momentum expansion and compression phases."
  },
  { id: "dispLabel", type: "bool", title: "Display Live Value Label", defval: false },
  { id: "histLabel", type: "int", title: "  Historical Label Readings", defval: 0, min: 0, active: { input: "dispLabel" } },
  {
    id: "dispSqueeze",
    type: "bool",
    title: "Enable Squeeze",
    defval: false,
    group: SQZ,
    tooltip: "Activates volatility compression detection\nbased on Bollinger Bands and Keltner Channels.\n\n\u2022 Compression \u2192 BB inside KC\n\u2022 Release     \u2192 BB expanding outside KC\n\nMACD-X acts as momentum confirmation."
  },
  {
    id: "bbkcLength",
    type: "int",
    title: "  Squeeze Length",
    defval: 20,
    min: 1,
    group: SQZ,
    active: { input: "dispSqueeze" },
    tooltip: "Lookback period used for both:\n\u2022 Bollinger Bands\n\u2022 Keltner Channels\n\nHigher values \u2192 Broader compression cycles."
  },
  {
    id: "bbMult",
    type: "float",
    title: "  Bollinger Band Multiplier",
    defval: 2,
    step: 0.25,
    group: SQZ,
    active: { input: "dispSqueeze" },
    tooltip: "Standard deviation multiplier for\nBollinger Bands width.\n\nHigher \u2192 Wider bands\nLower  \u2192 More frequent compression"
  },
  {
    id: "kcMult",
    type: "float",
    title: "  Keltner Channel Multiplier",
    defval: 1.25,
    step: 0.25,
    group: SQZ,
    active: { input: "dispSqueeze" },
    tooltip: "ATR-based multiplier for Keltner Channel width.\n\nControls how tight the squeeze detection is.\n\nLower values \u2192 Easier compression trigger."
  },
  {
    id: "colorRsi",
    type: "bool",
    title: "Enable RSI-Based MACD Coloring",
    defval: false,
    group: SQZ,
    tooltip: "Changes MACD-X color when RSI reaches\nextreme zones.\n\n\u2022 Above Overbought \u2192 Bearish highlight\n\u2022 Below Oversold   \u2192 Bullish highlight\n\nUseful for detecting exhaustion conditions."
  },
  {
    id: "rsiLength",
    type: "int",
    title: "  RSI Length",
    defval: 14,
    min: 1,
    group: SQZ,
    active: { input: "colorRsi" },
    tooltip: "Lookback period for RSI calculation.\n\nLower values \u2192 More reactive\nHigher values \u2192 Smoother structure"
  },
  {
    id: "rsiOverBought",
    type: "int",
    title: "  RSI Overbought Level",
    defval: 70,
    min: 51,
    max: 99,
    group: SQZ,
    active: { input: "colorRsi" },
    tooltip: "Upper RSI threshold.\n\nWhen RSI exceeds this level, MACD-X will shift to bearish emphasis."
  },
  {
    id: "rsiOverSold",
    type: "int",
    title: "  RSI Oversold Level",
    defval: 30,
    min: 1,
    max: 49,
    group: SQZ,
    active: { input: "colorRsi" },
    tooltip: "Lower RSI threshold.\n\nWhen RSI drops below this level, MACD-X will shift to bullish emphasis."
  },
  { id: "vbcb", type: "bool", title: "Enable Volume-Weighted Price Bars", defval: true, group: SQZ },
  { id: "vwcbLen", type: "int", title: "  Volume MA Length", defval: 21, min: 1, group: SQZ, active: { input: "vbcb" } },
  { id: "vwcbUpper", type: "float", title: "  Upper Threshold", defval: 1.618, min: 0.1, step: 0.1, group: SQZ, active: { input: "vbcb" } },
  { id: "vwcbLower", type: "float", title: "  Lower Threshold", defval: 0.618, min: 0.1, step: 0.1, group: SQZ, active: { input: "vbcb" } },
  { id: "isBackTest", type: "bool", title: "Enable Backtest", defval: false, group: BT, tooltip: "Enable or disable the backtest framework." },
  {
    id: "tradeMode",
    type: "string",
    title: "Trade Mode",
    defval: "Both",
    options: ["Long Only", "Short Only", "Both"],
    ...bt,
    tooltip: "Defines which trade directions are simulated.\n\n\u2022 Long Only  \u2014 enters on long signal, exits on short signal or stop loss\n\u2022 Short Only \u2014 enters on short signal, exits on long signal or stop loss\n\u2022 Both       \u2014 enters on either signal, optionally reverses on the opposite"
  },
  {
    id: "reverseOnSignal",
    type: "bool",
    title: "Reverse on Opposite Signal",
    defval: true,
    ...bt,
    tooltip: "Only applies when Trade Mode is Both.\nWhen enabled, an opposite signal immediately closes the current trade\nand opens a new one in the other direction \u2014 always in trade once started.\nWhen disabled, opposite signal exits only \u2014 no new trade until next entry signal."
  },
  {
    id: "dasCapital",
    type: "float",
    title: "Initial Capital",
    defval: 1e3,
    ...bt,
    tooltip: "Starting capital for the simulation.\nUsed to calculate compounding PnL and final equity."
  },
  {
    id: "lenBckTst",
    type: "float",
    title: "Period (Years)",
    defval: 1,
    min: 0,
    step: 0.1,
    ...bt,
    tooltip: "Lookback window for the simulation in years.\nCapped automatically if the selected timeframe has insufficient history."
  },
  {
    id: "isStopLoss",
    type: "bool",
    title: "Apply Stop Loss",
    defval: false,
    inline: "sl",
    ...bt,
    tooltip: "Exits the trade if price moves against the position intrabar.\nLong SL : low  reaches entry \xD7 (1 \u2212 %)\nShort SL: high reaches entry \xD7 (1 + %)"
  },
  { id: "stopLoss", type: "float", title: "  %", defval: 1, step: 0.1, min: 0, inline: "sl", ...bt },
  {
    id: "useCandleL",
    type: "bool",
    title: "Long Candle Confirmation",
    defval: false,
    ...bt,
    tooltip: "Long entries only taken on bullish bars (close > open)."
  },
  {
    id: "useCandleS",
    type: "bool",
    title: "Short Candle Confirmation",
    defval: false,
    ...bt,
    tooltip: "Short entries only taken on bearish bars (close < open)."
  },
  {
    id: "isSudden",
    type: "bool",
    title: "Avoid Same-Bar Conflicts",
    defval: true,
    ...bt,
    tooltip: "Skips entries when both long and short signals fire on the same bar.\nReduces false entries from volatile spikes."
  },
  {
    id: "isTest",
    type: "bool",
    title: "\u2757 Next Bar Mode (Repaints)",
    defval: false,
    ...bt,
    tooltip: "Uses the next bar's open for simulation instead of the confirmed bar open.\nProduces earlier entries but signals will repaint.\nFor testing and comparison only \u2014 do not use for live alerts."
  },
  {
    id: "lblInOutSL",
    type: "bool",
    title: "Show Entry / Exit Labels",
    defval: true,
    ...bt,
    tooltip: "Displays L / S / SL / TP labels at entry and exit bars with tooltips showing direction, price, change, and capital."
  },
  {
    id: "lblWarnings",
    type: "bool",
    title: "Show Early Warnings",
    defval: true,
    ...bt,
    tooltip: "Shows a \u26A0\uFE0F label when a signal fires but has not yet been confirmed.\nLabel is deleted on the following bar regardless of outcome."
  },
  {
    id: "lblTrdStat",
    type: "bool",
    title: "Show Trade Statistics",
    defval: true,
    ...bt,
    tooltip: "Displays a floating label with full trade summary.\nIncludes win rate, PnL, long/short breakdown, and current trade status."
  }
];
var GREEN = "#4CAF50";
var RED = "#F23645";
var ORANGE = "#FF9800";
var TEAL = "#089981";
var GRAY = "#787B86";
var WHITE = "#FFFFFF";
var DARK_GREEN = "#006400";
var DARK_RED = "#910000";
var BLUE_X = "#0094ff";
var ORANGE_X = "#ff6a00";
var OB_ZONE = String(color.new(RED, 75));
var OS_ZONE = String(color.new(TEAL, 75));
var plotConfig = [
  { id: "plot0", title: "Histogram-X", color: DARK_GREEN, lineWidth: 1, style: "columns", palette: [DARK_GREEN, GREEN, RED, DARK_RED] },
  { id: "plot1", title: "MACD-X", color: BLUE_X, lineWidth: 1, editable: false, palette: [DARK_RED, DARK_GREEN, BLUE_X] },
  { id: "plot2", title: "Signal-X", color: ORANGE_X, lineWidth: 1 },
  { id: "plot3", title: "MACD", color: BLUE_X, lineWidth: 1 },
  { id: "plot4", title: "Signal", color: ORANGE_X, lineWidth: 1 },
  { id: "plot5", title: "Overbought Lower Band", color: BLUE_X, lineWidth: 1, display: "none", editable: false },
  { id: "plot6", title: "Overbought Upper Band", color: BLUE_X, lineWidth: 1, display: "none", editable: false },
  { id: "plot7", title: "Oversold Upper Band", color: BLUE_X, lineWidth: 1, display: "none", editable: false },
  { id: "plot8", title: "Oversold Lower Band", color: BLUE_X, lineWidth: 1, display: "none", editable: false },
  {
    id: "plot9",
    title: "Entry / Exit Price",
    color: GRAY,
    lineWidth: 1,
    style: "circles",
    forceOverlay: true,
    editable: false,
    palette: [TEAL, RED, GRAY]
  }
];
var FILL_COLORS = [DARK_RED, DARK_GREEN, BLUE_X, ORANGE_X].map((c) => String(color.new(c, 66)));
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot2", title: "Plots Background", editable: false, palette: FILL_COLORS },
  { id: "fill1", plot1: "plot5", plot2: "plot6", title: "Overbought Zone", color: OB_ZONE },
  { id: "fill2", plot1: "plot7", plot2: "plot8", title: "Oversold Zone", color: OS_ZONE }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "In Squeeze", style: "diamond", location: "top", color: GRAY },
  { id: "shape1", kind: "shape", title: "Squeeze Release", style: "triangleup", location: "top", color: TEAL },
  { id: "shape2", kind: "shape", title: "Squeeze Release", style: "triangledown", location: "top", color: RED }
];
var barColorConfig = [
  { id: "barcolor0", kind: "barcolor", title: "Volume-Weighted Price Bars", editable: false },
  { id: "bgcolor0", kind: "bgcolor", title: "Backtest Background", editable: false }
];
var alertConditions = [
  { id: "alert0", title: "MACD-X : Trading Signal", message: "MACD-X Trading Signal Detected\n{{exchange}}:{{ticker}}\nPrice: {{close}}\nTime: {{time}}" },
  { id: "alert1", title: "Long : Early Warning", message: "MACD-X - Early Long Signal\n{{exchange}}:{{ticker}}\nPrice = {{close}}\nTime = {{time}}" },
  { id: "alert2", title: "Long : Confirmed", message: "MACD-X - Confirmed Long Signal\n{{exchange}}:{{ticker}}\nPrice = {{close}}\nTime = {{time}}" },
  { id: "alert3", title: "Short : Early Warning", message: "MACD-X - Early Short Signal\n{{exchange}}:{{ticker}}\nPrice = {{close}}\nTime = {{time}}" },
  { id: "alert4", title: "Short : Confirmed", message: "MACD-X - Confirmed Short Signal\n{{exchange}}:{{ticker}}\nPrice = {{close}}\nTime = {{time}}" }
];
var hasAlertFunction = true;
var drawingKinds = ["label", "table"];
var metadata = {
  title: "MACD-X, More Than MACD by DGT",
  shortTitle: "MACD-X \u263C\u263E",
  overlay: false
};
var YEAR_MS = 31556952e3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => b - a <= EPS;
var le = (a, b) => a - b <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (v) => Series.fromArray(bars, v);
  const ma = (v, l) => A(cfg.exponential ? ta.ema(S(v), l) : ta.sma(S(v), l));
  const close = bars.map((b) => b.close);
  const volume = bars.map((b) => b.volume ?? NaN);
  const source = cfg.sourceType === "HLC3 (High + Low + Close) / 3" ? A(getSourceSeries(bars, "hlc3")) : cfg.sourceType === "On Balance Volume (OBV)" ? A(ta.obv(bars)) : cfg.sourceType === "Accumulation / Distribution" ? A(ta.accdist(bars)) : cfg.sourceType === "Price Volume Trend (PVT)" ? A(ta.pvt(bars)) : close;
  const fastMa = ma(source, cfg.fast_length);
  const slowMa = ma(source, cfg.slow_length);
  const macd = fastMa.map((f, i) => f - slowMa[i]);
  const sig = cfg.signal_length;
  let macdx;
  if (cfg.macdType === "MACD-TRADITIONAL") {
    macdx = macd;
  } else if (cfg.macdType === "MACD-HISTOGRAM") {
    const m = ma(macd, sig);
    macdx = macd.map((v, i) => v - m[i]);
  } else if (cfg.macdType === "MACD-LEADER") {
    const a = ma(source.map((s, i) => s - fastMa[i]), cfg.fast_length);
    const b = ma(source.map((s, i) => s - slowMa[i]), cfg.slow_length);
    macdx = macd.map((v, i) => v + a[i] - b[i]);
  } else if (cfg.macdType === "MACD-SOURCE") {
    macdx = ma(source.map((s, i) => s - (fastMa[i] + slowMa[i]) / 2), sig);
  } else if (cfg.macdType === "MACD-TRIX") {
    const e3 = A(ta.ema(ta.ema(ta.ema(S(source.map((s) => Math.log(s))), sig * 2), sig * 2), sig * 2));
    macdx = e3.map((v, i) => i > 0 ? 1e4 * (v - e3[i - 1]) : NaN);
  } else {
    macdx = new Array(n).fill(NaN);
  }
  const signal = ma(macd, sig);
  const signalx = ma(macdx, sig);
  const histx = macdx.map((v, i) => v - signalx[i]);
  const highlight = cfg.macdTrdDisp || cfg.highlight;
  const rsiValue = cfg.colorRsi ? A(ta.rsi(S(source), cfg.rsiLength)) : new Array(n).fill(NaN);
  const ob = cfg.rsiOverBought;
  const os = cfg.rsiOverSold;
  const inSqz = new Array(n).fill(false);
  const noSqz = new Array(n).fill(false);
  const unSqz = new Array(n).fill(false);
  if (cfg.dispSqueeze) {
    const [, bbU, bbL] = ta.bb(S(close), cfg.bbkcLength, cfg.bbMult).map(A);
    const [, kcU, kcL] = ta.kc(bars, S(close), cfg.bbkcLength, cfg.kcMult, true).map(A);
    for (let i = 0; i < n; i++) {
      inSqz[i] = gt(bbL[i], kcL[i]) && lt(bbU[i], kcU[i]);
      noSqz[i] = lt(bbL[i], kcL[i]) && gt(bbU[i], kcU[i]);
      unSqz[i] = !inSqz[i] && !noSqz[i];
    }
  }
  const nan = () => new Array(n).fill(NaN);
  let [upperL, lowerL, upperH, lowerH] = [nan(), nan(), nan(), nan()];
  if (cfg.hstThesh) {
    [, upperL, lowerL] = ta.bb(S(histx), 233, cfg.stDevL).map(A);
    [, upperH, lowerH] = ta.bb(S(histx), 233, cfg.stDevH).map(A);
  }
  const mean = A(ta.sma(S(volume), cfg.vwcbLen));
  const vbcbColor = [];
  const vbcbTxt = [];
  for (let i = 0; i < n; i++) {
    const v = volume[i];
    const hi = gt(v, mean[i] * cfg.vwcbUpper);
    const avg = ge(v, mean[i] * cfg.vwcbLower) && le(v, mean[i] * cfg.vwcbUpper);
    const down = lt(bars[i].close, bars[i].open);
    vbcbColor.push(hi ? down ? DARK_RED : "#006400" : avg ? down ? RED : TEAL : down ? ORANGE : "#7FFFD4");
    vbcbTxt.push(hi ? "High Volume" : avg ? "Average Volume" : "Low Volume");
  }
  const hasVolume = volume.map((v) => !isNaN(v) && v !== 0);
  const histColor = histx.map((h, i) => {
    const growing = i > 0 && gt(h, histx[i - 1]);
    return ge(h, 0) ? growing ? DARK_GREEN : GREEN : growing ? RED : DARK_RED;
  });
  const macdColor = rsiValue.map((r) => gt(r, ob) ? DARK_RED : lt(r, os) ? DARK_GREEN : BLUE_X);
  const B = (s) => s.toArray().map((v) => Boolean(v));
  const cross = B(ta.cross(S(macdx), S(signalx)));
  const longAlert = B(ta.crossover(S(macdx), S(signalx)));
  const shortAlert = B(ta.crossunder(S(macdx), S(signalx)));
  const ticker = tickeridOf(chart);
  const tf = chartTimeframe(bars, chart);
  const status = cfg.histLabel > 0 ? "\n\nHistorical Bar Readings - " + str.tostring(cfg.histLabel) + " bar(s) earlier" : "\n\nCurrent Bar Readings";
  const lastCross = A(ta.valuewhen(S(cross.map(Number)), S(bars.map((_b, i) => i)), 0));
  const macdText = [];
  const rsiText = [];
  const sqzText = [];
  const vbcbText = [];
  for (let i = 0; i < n; i++) {
    const msCross = isNaN(lastCross[i]) ? NaN : i - lastCross[i];
    const mom = i > 0 && le(histx[i] - histx[i - 1], 0) ? "Falling - Last Signal Cross " : "Growing - Last Signal Cross ";
    macdText.push("Method : " + cfg.macdType + "\nSource : " + cfg.sourceType + status + "\nMACD	: " + mom + str.tostring(msCross) + " bar(s)");
    const r = rsiValue[i];
    const rsiState = ge(r, ob) ? "OverBought Zone" : le(r, os) ? "OverSold Zone" : gt(r, 60) ? "Bullish Zone" : lt(r, 40) ? "Bearish Zone" : "Neutral Zone";
    rsiText.push("\nRSI	: Value " + str.tostring(r, "#.#") + " - " + rsiState);
    sqzText.push(cfg.dispSqueeze ? inSqz[i] ? "\nSQZ  : Compression Phase (No Trade Zone)" : unSqz[i] ? "\nSQZ  : Release Phase" : ge(histx[i], 0) ? "\nSQZ  : Bullish Momentum" : "\nSQZ  : Bearish Momentum" : null);
    vbcbText.push(hasVolume[i] && cfg.vbcb ? "\nVolume : " + vbcbTxt[i] + " (" + str.tostring(volume[i], "volume") + ")" : null);
  }
  const at = (arr, i) => i - cfg.histLabel >= 0 ? arr[i - cfg.histLabel] ?? "" : "";
  const markers = [];
  const barColors = [];
  const bgColors = [];
  const fill0 = [];
  const plot9 = [];
  const alertCalls = [];
  let dir = 0;
  let entry = 0;
  let exitPrice = 0;
  let cap = cfg.dasCapital;
  let trades = 0;
  let winL = 0;
  let lossL = 0;
  let winS = 0;
  let lossS = 0;
  const stopLoss = cfg.stopLoss / 100;
  const mintick = mintickOf(chart);
  const now = nowOf(chart);
  let years = NaN;
  let prevStart = false;
  let prevValueLabel;
  const wLabel = varDrawing();
  let wLabelPrev;
  const statLbl = varDrawing();
  resetDrawings({ label: 50 });
  const logo = table.new("bottom_right", 1, 1);
  const logo2 = table.new("bottom_right", 1, 1, void 0, void 0, void 0, void 0, void 0, true);
  const fOpen = (i, d, lbl) => {
    const b = bars[i];
    entry = b.open;
    dir = d;
    trades += 1;
    if (lbl) {
      label.new(
        i,
        d === 1 ? b.low : b.high,
        d === 1 ? "L" : "S",
        "bar_index",
        "price",
        d === 1 ? TEAL : RED,
        d === 1 ? "label_up" : "label_down",
        WHITE,
        "tiny",
        void 0,
        "Direction .... : " + (d === 1 ? "Long" : "Short") + "\nEntry price .. : " + str.tostring(b.open) + "\nCapital ...... : " + str.tostring(cap, "#.##"),
        void 0,
        true
      );
    }
  };
  const fClose = (i, isSL, lbl) => {
    const b = bars[i];
    const d = dir;
    const ep = entry;
    const xp = isSL ? b.close : b.open;
    exitPrice = xp;
    const entrySafe = Math.max(ep, mintick);
    const exitSafe = Math.max(xp, mintick);
    const pnl = d === 1 ? exitSafe / entrySafe : entrySafe / exitSafe;
    const newCap = cap * pnl;
    const profit = gt(pnl, 1);
    cap = newCap;
    if (d === 1) {
      winL += profit ? 1 : 0;
      lossL += profit ? 0 : 1;
    } else {
      winS += profit ? 1 : 0;
      lossS += profit ? 0 : 1;
    }
    if (lbl) {
      label.new(
        i,
        d === 1 ? b.high : b.low,
        isSL ? "SL" : "TP",
        "bar_index",
        "price",
        profit ? TEAL : RED,
        d === 1 ? "label_down" : "label_up",
        WHITE,
        "tiny",
        void 0,
        "Exit type .... : " + (isSL ? "Stop Loss" : "Take Profit") + "\nDirection .... : " + (d === 1 ? "Long" : "Short") + "\nEntry / Exit . : " + str.tostring(ep) + " / " + str.tostring(xp) + "\nChange ....... : " + str.tostring((pnl - 1) * 100, "#.##") + "%\nCapital ...... : " + str.tostring(newCap, "#.##"),
        void 0,
        true
      );
    }
    dir = 0;
  };
  const alertCall = (i, message) => {
    alertCalls.push({ time: bars[i].time, message: message + str.tostring(bars[i].close), freq: "once_per_bar" });
  };
  const get = (arr, k) => k >= 0 && arr[k];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time;
    fill0.push(highlight ? gt(macdx[i], signalx[i]) ? gt(rsiValue[i], ob) ? FILL_COLORS[0] : lt(rsiValue[i], os) ? FILL_COLORS[1] : FILL_COLORS[2] : gt(rsiValue[i], ob) ? FILL_COLORS[0] : lt(rsiValue[i], os) ? FILL_COLORS[1] : FILL_COLORS[3] : "transparent");
    if (cfg.dispSqueeze && (unSqz[i] || inSqz[i])) {
      markers.push({ id: "shape0", time: t, position: "top", shape: "diamond", color: GRAY });
    }
    if (cfg.dispSqueeze && noSqz[i] && ge(histx[i], 0)) {
      markers.push({ id: "shape1", time: t, position: "top", shape: "triangleUp", color: TEAL });
    }
    if (cfg.dispSqueeze && noSqz[i] && lt(histx[i], 0)) {
      markers.push({ id: "shape2", time: t, position: "top", shape: "triangleDown", color: RED });
    }
    if (cfg.dispLabel && !cfg.isBackTest) {
      const tMs = t * 1e3;
      const change = i > 0 ? tMs - bars[i - 1].time * 1e3 : NaN;
      const l = label.new(
        tMs,
        0,
        at(macdText, i) + at(rsiText, i) + at(sqzText, i) + at(vbcbText, i),
        "bar_time",
        "price",
        BLUE_X,
        "label_left",
        WHITE,
        void 0,
        "left",
        "evaluation given herein does not constitute professional and/or financial advice"
      );
      label.set_x(l, label.get_x(l) + Math.round(change * 3));
      if (prevValueLabel)
        label.delete(prevValueLabel);
      prevValueLabel = l;
    }
    if (hasVolume[i] && cfg.vbcb)
      barColors.push({ id: "barcolor0", time: t, color: vbcbColor[i] });
    const startBckTst = gt(t * 1e3, now - cfg.lenBckTst * YEAR_MS);
    if (cfg.isBackTest) {
      const sigL = cfg.isTest ? get(longAlert, i - 1) : get(longAlert, i - 2);
      const sigS = cfg.isTest ? get(shortAlert, i - 1) : get(shortAlert, i - 2);
      const ref = cfg.isTest ? i : i - 1;
      const conflict = get(longAlert, ref) && get(shortAlert, ref);
      const rb = ref >= 0 ? bars[ref] : void 0;
      const okL = (!cfg.useCandleL || rb !== void 0 && gt(rb.close, rb.open)) && (!cfg.isSudden || !conflict);
      const okS = (!cfg.useCandleS || rb !== void 0 && lt(rb.close, rb.open)) && (!cfg.isSudden || !conflict);
      const longCond = sigL && okL;
      const shortCond = sigS && okS;
      const canLong = cfg.tradeMode !== "Short Only";
      const canShort = cfg.tradeMode !== "Long Only";
      const slL = cfg.isStopLoss && dir === 1 && le(b.low, entry * (1 - stopLoss));
      const slS = cfg.isStopLoss && dir === -1 && ge(b.high, entry * (1 + stopLoss));
      const slHit = slL || slS;
      if (startBckTst) {
        let reversed = false;
        if (cfg.reverseOnSignal && cfg.tradeMode === "Both") {
          if (dir === 1 && shortCond) {
            fClose(i, false, cfg.lblInOutSL);
            if (canShort)
              fOpen(i, -1, cfg.lblInOutSL);
            reversed = true;
          } else if (dir === -1 && longCond) {
            fClose(i, false, cfg.lblInOutSL);
            if (canLong)
              fOpen(i, 1, cfg.lblInOutSL);
            reversed = true;
          }
        }
        if (!reversed) {
          const exitL = dir === 1 && (shortCond || slHit);
          const exitS = dir === -1 && (longCond || slHit);
          if (exitL || exitS)
            fClose(i, slHit, cfg.lblInOutSL);
        }
        if (dir === 0) {
          if (longCond && canLong) {
            fOpen(i, 1, cfg.lblInOutSL);
            alertCall(i, "Long entry \u2014 " + ticker + " | Price: ");
          }
          if (shortCond && canShort) {
            fOpen(i, -1, cfg.lblInOutSL);
            alertCall(i, "Short entry \u2014 " + ticker + " | Price: ");
          }
        }
        if (slHit)
          alertCall(i, "Stop loss \u2014 " + ticker + " | Price: ");
      }
      if (cfg.lblWarnings) {
        if (canLong && dir !== 1 && get(longAlert, i - 1) && !shortAlert[i]) {
          wLabel.value = label.new(
            i,
            b.low,
            "\u26A0\uFE0F",
            "bar_index",
            "price",
            TEAL,
            "none",
            WHITE,
            "large",
            void 0,
            "Probable long entry \u2014 awaiting confirmation\nIf confirmed, trade executes at next bar open.",
            void 0,
            true
          );
          if (wLabelPrev)
            label.delete(wLabelPrev);
          alertCall(i, "Long early warning \u2014 " + ticker + " | Price: ");
        }
        if (canShort && dir !== -1 && get(shortAlert, i - 1) && !longAlert[i]) {
          wLabel.value = label.new(
            i,
            b.high,
            "\u26A0\uFE0F",
            "bar_index",
            "price",
            RED,
            "none",
            WHITE,
            "large",
            void 0,
            "Probable short entry \u2014 awaiting confirmation\nIf confirmed, trade executes at next bar open.",
            void 0,
            true
          );
          if (wLabelPrev)
            label.delete(wLabelPrev);
          alertCall(i, "Short early warning \u2014 " + ticker + " | Price: ");
        }
        if (i > 0 && wLabelPrev)
          label.delete(wLabelPrev);
      }
      if (cfg.lblTrdStat) {
        if (isNaN(years))
          years = (now - t * 1e3) / YEAR_MS;
        const totalWin = winL + winS;
        const totalLoss = lossL + lossS;
        const estimated = dir === 1 ? cap * (b.close / entry) : dir === -1 ? cap * (entry / b.close) : cap;
        const winRate = trades > 0 ? totalWin / trades * 100 : 0;
        const gainPct = (estimated / cfg.dasCapital - 1) * 100;
        const tradeDirTxt = dir === 1 ? "Long" : dir === -1 ? "Short" : "Flat";
        const short = lt(years, cfg.lenBckTst);
        const perTxt = short ? str.tostring(cfg.lenBckTst, "#.##") + " Yrs *** (" + str.tostring(i) + " bars max)" : str.tostring(cfg.lenBckTst, "#.##") + " Year(s)";
        const slTxt = cfg.isStopLoss ? str.tostring(stopLoss * 100, "#.#") + "% \u2014 level: " + str.tostring(dir === 1 ? entry * (1 - stopLoss) : dir === -1 ? entry * (1 + stopLoss) : 0, "#.##") : "Off";
        const sep = "\n\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550";
        const txt = "\u263C\u263E Trade Statistics | " + tf + " | " + perTxt + " | Trade Mode : " + cfg.tradeMode + sep + "\nWin Rate : " + str.tostring(winRate, "#.#") + "% | Trades : " + str.tostring(trades) + "\nWin/Loss : " + str.tostring(totalWin) + "/" + str.tostring(totalLoss) + " | Long  W/L : " + str.tostring(winL) + "/" + str.tostring(lossL) + " | Short W/L : " + str.tostring(winS) + "/" + str.tostring(lossS) + sep + "\nGain/Loss : " + str.tostring(gainPct, "#.##") + "% | Initial/Final Capital : " + str.tostring(cfg.dasCapital, "#.##") + "/" + str.tostring(estimated, "#.##") + sep + "\nStatus : " + tradeDirTxt + (dir !== 0 ? " | Entry Price : " + str.tostring(entry) + " | Unrealized : " + str.tostring((estimated / cap - 1) * 100, "#.##") + "%\nStop Loss : " + slTxt : "") + (short ? "\n*** max available history for this timeframe" : "");
        const statCol = gt(gainPct, 0) ? TEAL : lt(gainPct, 0) ? RED : GRAY;
        if (statLbl.value)
          label.delete(statLbl.value);
        statLbl.value = label.new(
          i + 5,
          b.close,
          txt,
          "bar_index",
          "price",
          statCol,
          "label_left",
          WHITE,
          "small",
          "left",
          void 0,
          void 0,
          true
        );
      }
      wLabelPrev = wLabel.value;
    }
    if (cfg.isBackTest && startBckTst) {
      const c = startBckTst !== prevStart ? String(color.new(GRAY, 90)) : dir === 1 ? String(color.new(TEAL, 92)) : dir === -1 ? String(color.new(RED, 92)) : null;
      if (c)
        bgColors.push({ id: "bgcolor0", time: t, color: c });
    }
    prevStart = startBckTst;
    plot9.push({
      time: t,
      value: dir !== 0 ? entry : gt(exitPrice, 0) ? exitPrice : NaN,
      color: dir === 1 ? TEAL : dir === -1 ? RED : GRAY
    });
    if (i === n - 1) {
      table.cell(logo, 0, 0, "\u263C\u263E  ", 0, 0, TEAL, void 0, void 0, "normal", void 0, "SoleMare Analytics");
      table.cell(logo2, 0, 0, "\u263C\u263E  ", 0, 0, TEAL, void 0, void 0, "normal", void 0, "SoleMare Analytics");
    }
  }
  setDrawingBar(null);
  const points = (v, colors) => v.map((value, i) => colors ? { time: bars[i].time, value, color: colors[i] } : { time: bars[i].time, value });
  const show = (on, v) => on ? v : nan();
  const fills = [
    { id: "fill0", plot1: "plot1", plot2: "plot2", options: { title: "Plots Background" }, colors: fill0 },
    { id: "fill1", plot1: "plot5", plot2: "plot6", options: { title: "Overbought Zone" }, colors: new Array(n).fill(OB_ZONE) },
    { id: "fill2", plot1: "plot7", plot2: "plot8", options: { title: "Oversold Zone" }, colors: new Array(n).fill(OS_ZONE) }
  ];
  const alarm = cross.map((c, i) => i === n - 1 ? get(cross, i - 1) : c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: points(histx, histColor),
      plot1: points(macdx, macdColor),
      plot2: points(signalx),
      plot3: points(show(cfg.macdTrdDisp, macd)),
      plot4: points(show(cfg.macdTrdDisp, signal)),
      plot5: points(upperL),
      plot6: points(upperH),
      plot7: points(lowerL),
      plot8: points(lowerH),
      plot9
    },
    fills,
    markers,
    barColors,
    bgColors,
    ...drawingOutputs(bars),
    alerts: alertStates(alertConditions, bars, [
      alarm,
      longAlert,
      longAlert.map((_v, i) => get(longAlert, i - 1)),
      shortAlert,
      shortAlert.map((_v, i) => get(shortAlert, i - 1))
    ]),
    alertCalls
  };
}
var MacdXMoreThanMacdByDgt = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  barColorConfig,
  alertConditions,
  drawingKinds,
  hasAlertFunction
};
export {
  MacdXMoreThanMacdByDgt,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  fillConfig,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
