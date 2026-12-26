import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/signal-table-autofib-sma-ema-rsi-atr-vol.ts
import {
  ta,
  math,
  str,
  color,
  Series,
  getSourceSeries,
  barInterval,
  barTime
} from "oakscriptjs";
var defaultInputs = {
  lang: "EN",
  themeName: "Dark",
  preset: "Manual",
  tableMode: "Desktop",
  tablePos: "Top Right",
  tableSize: "Small",
  showHud: true,
  hudExtra: false,
  hudGap: 30,
  hudBars: 40,
  showFib: false,
  fibonacciExtendRight: true,
  fibShowData: true,
  fibLookback: 233,
  fibColor: "#787B86",
  fib1: 618,
  fib2: 382,
  fib3: 786,
  ema1: 50,
  ema1Show: false,
  ema1Color: "#F7C948",
  ema2: 100,
  ema2Show: false,
  ema2Color: "#61AFEF",
  ema3: 200,
  ema3Show: false,
  ema3Color: "#C678DD",
  sma1: 50,
  sma1Show: false,
  sma1Color: "#98C379",
  sma2: 100,
  sma2Show: false,
  sma2Color: "#56B6C2",
  sma3: 200,
  sma3Show: false,
  sma3Color: "#E06C75",
  rsiPeriod: 14,
  rsiShow: true,
  rsiColor: "#C678DD",
  rsiMaPeriod: 10,
  atrPeriod: 14,
  atrShow: true,
  atrColor: "#E06C75",
  momPeriod: 14,
  momShow: true,
  momColor: "#D19A66",
  diLen: 14,
  lensig: 14,
  adxShow: true,
  adxColor: "#98C379",
  ml: 12,
  macdShow: true,
  sl: 26,
  hl: 9,
  macdLineColor: "#61AFEF",
  macdSignalColor: "#D19A66",
  start: 0.02,
  sarShow: false,
  increment: 0.02,
  maximum: 0.2,
  length: 20,
  bbShow: false,
  maType: "SMA",
  src: "close",
  mult: 2,
  offset: 0,
  conversionPeriods: 9,
  ichShow: false,
  basePeriods: 26,
  laggingSpan2Periods: 52,
  displacement: 26,
  vwapShow: false,
  stShow: false,
  stAtrIn: 10,
  stFactorIn: 3,
  donShow: false,
  donLenIn: 20,
  kelShow: false,
  kelLenIn: 20,
  kelMultIn: 1.5,
  hvnShow: false,
  hvnLook: 50,
  stochLenIn: 14,
  cciLenIn: 20,
  mfiLenIn: 14,
  wprLenIn: 14,
  chopLenIn: 14,
  showDiv: true,
  divLook: 5,
  pivotShow: false,
  leftLenH: 10,
  rightLenH: 10,
  textColorH: "#363A45",
  labelColorH: "#FFFFFF",
  leftLenL: 10,
  rightLenL: 10,
  textColorL: "#363A45",
  labelColorL: "#FFFFFF",
  pivotMax: 24
};
var inputConfig = [
  { id: "lang", type: "string", title: "Language", defval: "EN", options: ["EN", "TR"], group: "General" },
  { id: "themeName", type: "string", title: "Theme", defval: "Dark", options: ["Dark", "Light"], group: "General" },
  { id: "preset", type: "string", title: "Preset", defval: "Manual", options: ["Manual", "Scalping", "Swing"], group: "General" },
  { id: "tableMode", type: "string", title: "Table", defval: "Desktop", options: ["Off", "Desktop", "Mobile"], group: "Table" },
  { id: "tablePos", type: "string", title: "Position", defval: "Top Right", options: ["Top Right", "Bottom Right", "Middle Right", "Bottom Center", "Bottom Left"], group: "Table" },
  { id: "tableSize", type: "string", title: "Size", defval: "Small", options: ["Small", "Large", "Normal"], group: "Table" },
  { id: "showHud", type: "bool", title: "Show HUD", defval: true, group: "HUD" },
  { id: "hudExtra", type: "bool", title: "HUD extra osc (Stoch/CCI/MFI/%R)", defval: false, group: "HUD" },
  { id: "hudGap", type: "int", title: "Right gap (bars)", defval: 30, min: 30, max: 80, group: "HUD", tooltip: "HUD starts this many bars to the right of the last candle." },
  { id: "hudBars", type: "int", title: "HUD bars", defval: 40, min: 30, max: 50, group: "HUD", tooltip: "HUD panel width in bars (30\u201350)." },
  { id: "showFib", type: "bool", title: "Show Fibonacci", defval: false, group: "Fibonacci" },
  { id: "fibonacciExtendRight", type: "bool", title: "Extend right", defval: true, group: "Fibonacci", inline: "FG" },
  { id: "fibShowData", type: "bool", title: "Show labels", defval: true, group: "Fibonacci", inline: "FG" },
  { id: "fibLookback", type: "int", title: "Fibonacci Distance", defval: 233, min: 8, group: "Fibonacci" },
  { id: "fibColor", type: "color", title: "Fibonacci Color", defval: "#787B86", group: "Fibonacci" },
  { id: "fib1", type: "int", title: "Fib Level 1", defval: 618, max: 1618, group: "Fibonacci" },
  { id: "fib2", type: "int", title: "Fib Level 2", defval: 382, max: 1618, group: "Fibonacci" },
  { id: "fib3", type: "int", title: "Fib Level 3", defval: 786, max: 1618, group: "Fibonacci" },
  { id: "ema1", type: "int", title: "EMA 1", defval: 50, group: "MA", inline: "E1" },
  { id: "ema1Show", type: "bool", title: "", defval: false, group: "MA", inline: "E1" },
  { id: "ema1Color", type: "color", title: "EMA1 COLOR", defval: "#F7C948", group: "MA" },
  { id: "ema2", type: "int", title: "EMA 2", defval: 100, group: "MA", inline: "E2" },
  { id: "ema2Show", type: "bool", title: "", defval: false, group: "MA", inline: "E2" },
  { id: "ema2Color", type: "color", title: "EMA2 COLOR", defval: "#61AFEF", group: "MA" },
  { id: "ema3", type: "int", title: "EMA 3", defval: 200, group: "MA", inline: "E3" },
  { id: "ema3Show", type: "bool", title: "", defval: false, group: "MA", inline: "E3" },
  { id: "ema3Color", type: "color", title: "EMA3 COLOR", defval: "#C678DD", group: "MA" },
  { id: "sma1", type: "int", title: "SMA 1", defval: 50, group: "MA", inline: "S1" },
  { id: "sma1Show", type: "bool", title: "", defval: false, group: "MA", inline: "S1" },
  { id: "sma1Color", type: "color", title: "SMA1 COLOR", defval: "#98C379", group: "MA" },
  { id: "sma2", type: "int", title: "SMA 2", defval: 100, group: "MA", inline: "S2" },
  { id: "sma2Show", type: "bool", title: "", defval: false, group: "MA", inline: "S2" },
  { id: "sma2Color", type: "color", title: "SMA2 COLOR", defval: "#56B6C2", group: "MA" },
  { id: "sma3", type: "int", title: "SMA 3", defval: 200, group: "MA", inline: "S3" },
  { id: "sma3Show", type: "bool", title: "", defval: false, group: "MA", inline: "S3" },
  { id: "sma3Color", type: "color", title: "SMA3 COLOR", defval: "#E06C75", group: "MA" },
  { id: "rsiPeriod", type: "int", title: "RSI Period", defval: 14, group: "RSI", inline: "RSI" },
  { id: "rsiShow", type: "bool", title: "", defval: true, group: "RSI", inline: "RSI" },
  { id: "rsiColor", type: "color", title: "RSI COLOR", defval: "#C678DD", group: "RSI" },
  { id: "rsiMaPeriod", type: "int", title: "RSI MA Period", defval: 10, group: "RSI" },
  { id: "atrPeriod", type: "int", title: "ATR Period", defval: 14, group: "ATR", inline: "ATR" },
  { id: "atrShow", type: "bool", title: "", defval: true, group: "ATR", inline: "ATR" },
  { id: "atrColor", type: "color", title: "ATR COLOR", defval: "#E06C75", group: "ATR" },
  { id: "momPeriod", type: "int", title: "MOM Period", defval: 14, group: "MOM", inline: "MOM" },
  { id: "momShow", type: "bool", title: "", defval: true, group: "MOM", inline: "MOM" },
  { id: "momColor", type: "color", title: "MOM COLOR", defval: "#D19A66", group: "MOM" },
  { id: "diLen", type: "int", title: "DI Length", defval: 14, min: 1, max: 50, group: "ADX", inline: "ADX" },
  { id: "lensig", type: "int", title: "ADX Smoothing", defval: 14, min: 1, max: 50, group: "ADX", inline: "ADX" },
  { id: "adxShow", type: "bool", title: "", defval: true, group: "ADX", inline: "ADX" },
  { id: "adxColor", type: "color", title: "ADX COLOR", defval: "#98C379", group: "ADX" },
  { id: "ml", type: "int", title: "Macd Line", defval: 12, group: "MACD", inline: "MACD" },
  { id: "macdShow", type: "bool", title: "", defval: true, group: "MACD", inline: "MACD" },
  { id: "sl", type: "int", title: "Signal Line", defval: 26, group: "MACD" },
  { id: "hl", type: "int", title: "Hist Line", defval: 9, group: "MACD" },
  { id: "macdLineColor", type: "color", title: "MACD LINE COLOR", defval: "#61AFEF", group: "MACD" },
  { id: "macdSignalColor", type: "color", title: "MACD SIGNAL COLOR", defval: "#D19A66", group: "MACD" },
  { id: "start", type: "float", title: "Start", defval: 0.02, group: "P.SAR", inline: "SAR" },
  { id: "sarShow", type: "bool", title: "", defval: false, group: "P.SAR", inline: "SAR" },
  { id: "increment", type: "float", title: "Increment", defval: 0.02, group: "P.SAR" },
  { id: "maximum", type: "float", title: "Max Value", defval: 0.2, group: "P.SAR" },
  { id: "length", type: "int", title: "length", defval: 20, min: 1, group: "BB", inline: "BB" },
  { id: "bbShow", type: "bool", title: "", defval: false, group: "BB", inline: "BB" },
  { id: "maType", type: "string", title: "Basis MA Type", defval: "SMA", options: ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"], group: "BB" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "BB" },
  { id: "mult", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50, group: "BB" },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500, group: "BB" },
  { id: "conversionPeriods", type: "int", title: "Conversion Line Length", defval: 9, min: 1, group: "ICHIMOKU", inline: "ICHIMOKU" },
  { id: "ichShow", type: "bool", title: "", defval: false, group: "ICHIMOKU", inline: "ICHIMOKU" },
  { id: "basePeriods", type: "int", title: "Base Line Length", defval: 26, min: 1, group: "ICHIMOKU" },
  { id: "laggingSpan2Periods", type: "int", title: "Leading Span B Length", defval: 52, min: 1, group: "ICHIMOKU" },
  { id: "displacement", type: "int", title: "Lagging Span", defval: 26, min: 1, group: "ICHIMOKU" },
  { id: "vwapShow", type: "bool", title: "Show VWAP", defval: false, group: "VWAP" },
  { id: "stShow", type: "bool", title: "Show Supertrend", defval: false, group: "Supertrend", inline: "ST" },
  { id: "stAtrIn", type: "int", title: "ST ATR", defval: 10, min: 1, group: "Supertrend", inline: "ST" },
  { id: "stFactorIn", type: "float", title: "ST Factor", defval: 3, min: 0.1, group: "Supertrend" },
  { id: "donShow", type: "bool", title: "Show Donchian", defval: false, group: "Donchian", inline: "DON" },
  { id: "donLenIn", type: "int", title: "Donchian Length", defval: 20, min: 1, group: "Donchian", inline: "DON" },
  { id: "kelShow", type: "bool", title: "Show Keltner", defval: false, group: "Keltner", inline: "KEL" },
  { id: "kelLenIn", type: "int", title: "Keltner Length", defval: 20, min: 1, group: "Keltner", inline: "KEL" },
  { id: "kelMultIn", type: "float", title: "Keltner Mult", defval: 1.5, min: 0.1, group: "Keltner" },
  { id: "hvnShow", type: "bool", title: "Show HVN line", defval: false, group: "Volume summary" },
  { id: "hvnLook", type: "int", title: "HVN lookback", defval: 50, min: 10, max: 200, group: "Volume summary" },
  { id: "stochLenIn", type: "int", title: "Stoch Length", defval: 14, min: 1, group: "Stoch" },
  { id: "cciLenIn", type: "int", title: "CCI Length", defval: 20, min: 1, group: "CCI" },
  { id: "mfiLenIn", type: "int", title: "MFI Length", defval: 14, min: 1, group: "MFI" },
  { id: "wprLenIn", type: "int", title: "Williams %R", defval: 14, min: 1, group: "WPR" },
  { id: "chopLenIn", type: "int", title: "Chop Length", defval: 14, min: 2, group: "Chop" },
  { id: "showDiv", type: "bool", title: "Show divergence", defval: true, group: "Divergence" },
  { id: "divLook", type: "int", title: "Div pivot L/R", defval: 5, min: 2, max: 20, group: "Divergence" },
  { id: "pivotShow", type: "bool", title: "PIVOT SHOW", defval: false, group: "PIVOT" },
  { id: "leftLenH", type: "int", title: "Pivot High", defval: 10, min: 1, group: "PIVOT", inline: "Pivot High" },
  { id: "rightLenH", type: "int", title: "/", defval: 10, min: 1, group: "PIVOT", inline: "Pivot High" },
  { id: "textColorH", type: "color", title: "High text", defval: "#363A45", group: "PIVOT", inline: "PHC" },
  { id: "labelColorH", type: "color", title: "High fill", defval: "#FFFFFF", group: "PIVOT", inline: "PHC" },
  { id: "leftLenL", type: "int", title: "Pivot Low", defval: 10, min: 1, group: "PIVOT", inline: "Pivot Low" },
  { id: "rightLenL", type: "int", title: "/", defval: 10, min: 1, group: "PIVOT", inline: "Pivot Low" },
  { id: "textColorL", type: "color", title: "Low text", defval: "#363A45", group: "PIVOT", inline: "PLC" },
  { id: "labelColorL", type: "color", title: "Low fill", defval: "#FFFFFF", group: "PIVOT", inline: "PLC" },
  { id: "pivotMax", type: "int", title: "Max pivot labels", defval: 24, min: 4, max: 80, group: "PIVOT" }
];
var plotConfig = [
  { id: "plot0", title: "EMA1", color: "#F8FF32", lineWidth: 2 },
  { id: "plot1", title: "EMA2", color: "#00F3FF", lineWidth: 2 },
  { id: "plot2", title: "EMA3", color: "#FF4DFF", lineWidth: 2 },
  { id: "plot3", title: "SMA1", color: "#00FF9C", lineWidth: 2 },
  { id: "plot4", title: "SMA2", color: "#39FF14", lineWidth: 2 },
  { id: "plot5", title: "SMA3", color: "#FF2D6A", lineWidth: 2 },
  { id: "plot6", title: "ParabolicSAR", color: "#00F3FF", lineWidth: 2, style: "cross" },
  { id: "plot7", title: "Basis", color: "#FFB800", lineWidth: 2 },
  { id: "plot8", title: "Upper", color: "#00F3FF", lineWidth: 2 },
  { id: "plot9", title: "Lower", color: "#00F3FF", lineWidth: 2 },
  { id: "plot10", title: "Conversion Line", color: "#00F3FF", lineWidth: 2 },
  { id: "plot11", title: "Base Line", color: "#FF2D6A", lineWidth: 2 },
  { id: "plot12", title: "Lagging Span", color: "#00FF9C", lineWidth: 2 },
  { id: "plot13", title: "Leading Span A", color: "#00FF9C", lineWidth: 2 },
  { id: "plot14", title: "Leading Span B", color: "#FF2D6A", lineWidth: 2 },
  { id: "plot15", title: "Kumo Cloud Upper Line", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot16", title: "Kumo Cloud Lower Line", color: "#2962FF", lineWidth: 1, display: "none" },
  { id: "plot17", title: "VWAP", color: "#FFB800", lineWidth: 2 },
  { id: "plot18", title: "Supertrend", color: "#00FF9C", lineWidth: 2 },
  { id: "plot19", title: "Donchian High", color: "#00F3FF", lineWidth: 2 },
  { id: "plot20", title: "Donchian Low", color: "#00F3FF", lineWidth: 2 },
  { id: "plot21", title: "Keltner Upper", color: "#FF4DFF", lineWidth: 2 },
  { id: "plot22", title: "Keltner Lower", color: "#FF4DFF", lineWidth: 2 },
  { id: "plot23", title: "Keltner Basis", color: "#FF4DFF", lineWidth: 1 }
];
var metadata = {
  title: "Multicator Table",
  shortTitle: "Multicator Table",
  overlay: true
};
var usesVisibleRange = true;
var DAY_SECONDS = 86400;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (v, d) => Number.isNaN(v) ? d : v;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const C = (c2, t) => String(color.new(c2, t));
  const en = cfg.lang === "EN";
  const isDark = cfg.themeName === "Dark";
  const T = (dark, darkT, light, lightT = 0) => isDark ? C(dark, darkT) : C(light, lightT);
  const theme = {
    tableBg: T("#070b14", 8, "#f4f7fb"),
    tableHeader: T("#031018", 0, "#e4eef5"),
    tableText: T("#eaffff", 0, "#0b1c28"),
    frame: T("#00f3ff", 20, "#0b4f6c"),
    bull: T("#00ff9c", 35, "#c8f7d6"),
    bear: T("#ff2d6a", 28, "#ffd0d6"),
    neutral: T("#0d1524", 0, "#e8eef4"),
    hudBg: T("#05080f", 18, "#dfe7ef", 8),
    hudBorder: T("#00f3ff", 25, "#0b4f6c"),
    hudText: T("#eaffff", 0, "#0b1c28")
  };
  const colEma1 = T("#f8ff32", 0, "#7a5b00");
  const colEma2 = T("#00f3ff", 0, "#063a8c");
  const colEma3 = T("#ff4dff", 0, "#5b21b6");
  const colSma1 = T("#00ff9c", 0, "#14532d");
  const colSma2 = T("#39ff14", 0, "#0f766e");
  const colSma3 = T("#ff2d6a", 0, "#9f1239");
  const colRsi = T("#bf5af2", 0, "#6b21a8");
  const colRsiMa = T("#00f3ff", 0, "#1e3a5f");
  const colAtr = T("#ff2d6a", 0, "#9f1239");
  const colMom = T("#ffb800", 0, "#92400e");
  const colAdx = T("#00ff9c", 0, "#14532d");
  const colMacd = T("#00f3ff", 0, "#063a8c");
  const colMacdSig = T("#ffb800", 0, "#92400e");
  const colSar = T("#00f3ff", 0, "#063a8c");
  const colBbMid = T("#ffb800", 0, "#9a3412");
  const colBbBand = T("#00f3ff", 0, "#063a8c");
  const colIchTenkan = T("#00f3ff", 0, "#063a8c");
  const colIchKijun = T("#ff2d6a", 0, "#9f1239");
  const colIchChikou = T("#00ff9c", 0, "#14532d");
  const colFib = T("#00f3ff", 20, "#334155");
  const colVwap = T("#ffb800", 0, "#9a3412");
  const colSt = T("#00ff9c", 0, "#166534");
  const colDon = T("#00f3ff", 0, "#1e40af");
  const colKel = T("#ff4dff", 0, "#6b21a8");
  const colStoch = T("#39ff14", 0, "#3f6212");
  const colCci = T("#ffb800", 0, "#854d0e");
  const colMfi = T("#00f3ff", 0, "#0e7490");
  const colWpr = T("#ff2d6a", 0, "#9f1239");
  const neonHeaderText = T("#00f3ff", 0, "#0a6b7c");
  const colDefault = "#2962FF";
  const plotIds = plotConfig.map((p) => p.id);
  const meta = { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay };
  if (n === 0) {
    return {
      metadata: meta,
      plots: Object.fromEntries(plotIds.map((id) => [id, []])),
      fills: [],
      markers: [],
      lines: [],
      labels: [],
      boxes: [],
      polylines: [],
      tables: [],
      alerts: alertStates(alertConditions, bars, [])
    };
  }
  const scalp = cfg.preset === "Scalping";
  const swing = cfg.preset === "Swing";
  const rsiLenK = scalp ? 7 : swing ? 21 : cfg.rsiPeriod;
  const macdFast = scalp ? 8 : cfg.ml;
  const macdSlow = scalp ? 17 : cfg.sl;
  const macdSignal = scalp ? 9 : cfg.hl;
  const adxDiK = scalp ? 10 : cfg.diLen;
  const stochLenK = scalp ? 8 : swing ? 14 : cfg.stochLenIn;
  const stAtrK = scalp ? 7 : swing ? 10 : cfg.stAtrIn;
  const stFactorK = scalp ? 2.5 : swing ? 3 : cfg.stFactorIn;
  const tablePlace = cfg.tablePos === "Bottom Right" ? "bottom_right" : cfg.tablePos === "Middle Right" ? "middle_right" : cfg.tablePos === "Bottom Center" ? "bottom_center" : cfg.tablePos === "Bottom Left" ? "bottom_left" : "top_right";
  const textSz = cfg.tableSize === "Large" ? "large" : cfg.tableSize === "Normal" ? "normal" : "small";
  const open = bars.map((b) => b.open);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const volume = bars.map((b) => b.volume ?? NaN);
  const hlc3 = bars.map((b) => (b.high + b.low + b.close) / 3);
  const closeS = S(close);
  const highS = S(high);
  const lowS = S(low);
  const volumeS = S(volume);
  const hlc3S = S(hlc3);
  const last = n - 1;
  const fibHigh = A(ta.highest(highS, cfg.fibLookback));
  const fibLow = A(ta.lowest(lowS, cfg.fibLookback));
  const distToHigh = A(ta.highestbars(highS, cfg.fibLookback)).map(Math.abs);
  const distToLow = A(ta.lowestbars(lowS, cfg.fibLookback)).map(Math.abs);
  const ema50 = A(ta.ema(closeS, cfg.ema1));
  const ema100 = A(ta.ema(closeS, cfg.ema2));
  const ema200 = A(ta.ema(closeS, cfg.ema3));
  const emaRegime = A(ta.ema(closeS, 200));
  const sma50 = A(ta.sma(closeS, cfg.sma1));
  const sma100 = A(ta.sma(closeS, cfg.sma2));
  const sma200 = A(ta.sma(closeS, cfg.sma3));
  const chg = close.map((c2, i) => (c2 - at(close, i - 1)) / at(close, i - 1) * 100);
  const rsiS = ta.rsi(closeS, rsiLenK);
  const rsi = A(rsiS);
  const rsiMa = A(ta.sma(rsiS, cfg.rsiMaPeriod));
  const atr = A(ta.atr(bars, cfg.atrPeriod));
  const mom = A(ta.mom(closeS, cfg.momPeriod));
  const [diplusS, diminusS, adxS] = ta.dmi(bars, adxDiK, cfg.lensig);
  const diplus = A(diplusS);
  const diminus = A(diminusS);
  const adx = A(adxS);
  const [macdS, signalS, histS] = ta.macd(closeS, macdFast, macdSlow, macdSignal);
  const macdLine = A(macdS);
  const signalLine = A(signalS);
  const histLine = A(histS);
  const out = A(ta.sar(bars, cfg.start, cfg.increment, cfg.maximum));
  const volMa20 = A(ta.sma(volumeS, 20));
  const relVol = volume.map((v, i) => eq(volMa20[i], 0) ? 1 : v / volMa20[i]);
  const stochKS = ta.stoch(closeS, highS, lowS, stochLenK);
  const stochK = A(stochKS);
  const stochD = A(ta.sma(stochKS, 3));
  const cci = A(ta.cci(hlc3S, cfg.cciLenIn));
  const mfi = A(ta.mfi(hlc3S, cfg.mfiLenIn, volumeS));
  const wpr = A(ta.wpr(bars, cfg.wprLenIn));
  const obv = A(ta.obv(bars));
  const interval = barInterval(bars);
  const intraday = interval > 0 && interval < DAY_SECONDS;
  if (intraday && !hasCalendar(chart) && cfg.vwapShow) {
    throw new Error(
      'Multicator Table: on intraday bars "Show VWAP" needs the exchange time zone and session of the chart context (ta.vwap restarts on each trading day).'
    );
  }
  const newDay = intraday ? periodChanges(bars, "1D", chart).map((change, i) => i === 0 || change ? 1 : 0) : bars.map(() => 1);
  const vwapVal = intraday && !hasCalendar(chart) ? new Array(n).fill(NaN) : A(ta.vwap(hlc3S, volumeS, S(newDay)));
  const [stLineS, stDirS] = ta.supertrend(bars, stFactorK, stAtrK);
  const stLine = A(stLineS);
  const stDir = A(stDirS);
  const donHigh = A(ta.highest(highS, cfg.donLenIn));
  const donLow = A(ta.lowest(lowS, cfg.donLenIn));
  const kelBasis = A(ta.ema(closeS, cfg.kelLenIn));
  const kelAtr = A(ta.atr(bars, cfg.kelLenIn));
  const kelUpper = kelBasis.map((v, i) => v + cfg.kelMultIn * kelAtr[i]);
  const kelLower = kelBasis.map((v, i) => v - cfg.kelMultIn * kelAtr[i]);
  const atr1S = ta.atr(bars, 1);
  const chopHigh = A(ta.highest(highS, cfg.chopLenIn));
  const chopLow = A(ta.lowest(lowS, cfg.chopLenIn));
  const atr1Sum = A(math.sum(atr1S, cfg.chopLenIn));
  const hud = (s) => ({ lo: A(ta.lowest(s, cfg.hudBars))[last], hi: A(ta.highest(s, cfg.hudBars))[last] });
  const macdHud = hud(macdS);
  const signalHud = hud(signalS);
  const adxHud = hud(adxS);
  const momHud = hud(S(mom));
  const atrHud = hud(S(atr));
  const stochHud = hud(stochKS);
  const cciHud = hud(S(cci));
  const fallbackHigh = A(ta.highest(highS, 100))[last];
  const fallbackLow = A(ta.lowest(lowS, 100))[last];
  const srcS = getSourceSeries(bars, cfg.src);
  const basisS = cfg.maType === "EMA" ? ta.ema(srcS, cfg.length) : cfg.maType === "SMMA (RMA)" ? ta.rma(srcS, cfg.length) : cfg.maType === "WMA" ? ta.wma(srcS, cfg.length) : cfg.maType === "VWMA" ? ta.vwma(srcS, cfg.length, volumeS) : ta.sma(srcS, cfg.length);
  const basis = A(basisS);
  const dev = A(ta.stdev(srcS, cfg.length)).map((v) => cfg.mult * v);
  const upper = basis.map((v, i) => v + dev[i]);
  const lower = basis.map((v, i) => v - dev[i]);
  const donchian = (len) => {
    const ll = A(ta.lowest(lowS, len));
    const hh = A(ta.highest(highS, len));
    return ll.map((l, i) => (l + hh[i]) / 2);
  };
  const conversionLine = donchian(cfg.conversionPeriods);
  const baseLine = donchian(cfg.basePeriods);
  const leadLine1 = conversionLine.map((v, i) => (v + baseLine[i]) / 2);
  const leadLine2 = donchian(cfg.laggingSpan2Periods);
  const X = (index) => barTime(bars, index, interval);
  const plot = (show, vals, col, k = 0) => {
    const pts = [];
    for (let i = Math.max(0, -k); i < n; i++) {
      pts.push({
        time: k === 0 ? bars[i].time : X(i + k),
        value: show && Number.isFinite(vals[i]) ? vals[i] : NaN,
        color: typeof col === "string" ? col : col(i)
      });
    }
    return pts;
  };
  const lead = cfg.displacement - 1;
  const plots = {
    plot0: plot(cfg.ema1Show, ema50, colEma1),
    plot1: plot(cfg.ema2Show, ema100, colEma2),
    plot2: plot(cfg.ema3Show, ema200, colEma3),
    plot3: plot(cfg.sma1Show, sma50, colSma1),
    plot4: plot(cfg.sma2Show, sma100, colSma2),
    plot5: plot(cfg.sma3Show, sma200, colSma3),
    plot6: plot(cfg.sarShow, out, colSar),
    plot7: plot(cfg.bbShow, basis, colBbMid, cfg.offset),
    plot8: plot(cfg.bbShow, upper, colBbBand, cfg.offset),
    plot9: plot(cfg.bbShow, lower, colBbBand, cfg.offset),
    plot10: plot(cfg.ichShow, conversionLine, colIchTenkan),
    plot11: plot(cfg.ichShow, baseLine, colIchKijun),
    plot12: plot(cfg.ichShow, close, colIchChikou, -cfg.displacement + 1),
    plot13: plot(cfg.ichShow, leadLine1, colSma1, lead),
    plot14: plot(cfg.ichShow, leadLine2, colSma3, lead),
    plot15: plot(cfg.ichShow, leadLine1.map((a, i) => gt(a, leadLine2[i]) ? a : leadLine2[i]), colDefault, lead),
    plot16: plot(cfg.ichShow, leadLine1.map((a, i) => lt(a, leadLine2[i]) ? a : leadLine2[i]), colDefault, lead),
    plot17: plot(cfg.vwapShow, vwapVal, colVwap),
    plot18: plot(cfg.stShow, stLine, (i) => lt(stDir[i], 0) ? colSt : colSma3),
    plot19: plot(cfg.donShow, donHigh, colDon),
    plot20: plot(cfg.donShow, donLow, colDon),
    plot21: plot(cfg.kelShow, kelUpper, colKel),
    plot22: plot(cfg.kelShow, kelLower, colKel),
    plot23: plot(cfg.kelShow, kelBasis, colKel)
  };
  const bbFill = T("#00f3ff", 88, "#063a8c", 88);
  const kumoUp = T("#00ff9c", 82, "#14532d", 85);
  const kumoDown = T("#ff2d6a", 82, "#9f1239", 85);
  const fills = [
    { plot1: "plot8", plot2: "plot9", colors: bars.map(() => cfg.bbShow ? bbFill : "transparent").slice(Math.max(0, -cfg.offset)) },
    {
      plot1: "plot13",
      plot2: "plot14",
      colors: leadLine1.map((a, i) => cfg.ichShow ? gt(a, leadLine2[i]) ? kumoUp : kumoDown : "transparent")
    }
  ];
  const ph = A(ta.pivothigh(highS, cfg.leftLenH, cfg.rightLenH));
  const pl = A(ta.pivotlow(lowS, cfg.leftLenL, cfg.rightLenL));
  const phDiv = A(ta.pivothigh(highS, cfg.divLook, cfg.divLook));
  const plDiv = A(ta.pivotlow(lowS, cfg.divLook, cfg.divLook));
  const tickText = (v) => str.tostring(v, "mintick", MINTICK);
  let lastPh = NaN;
  let lastPhRsi = NaN;
  let lastPhMacd = NaN;
  let lastPl = NaN;
  let lastPlRsi = NaN;
  let lastPlMacd = NaN;
  const markers = [];
  const bullRsiMarkers = [];
  const bearRsiMarkers = [];
  const bullMacdMarkers = [];
  const bearMacdMarkers = [];
  const pivotLabels = [];
  const addPivot = (lb) => {
    pivotLabels.push(lb);
    if (pivotLabels.length > cfg.pivotMax)
      pivotLabels.shift();
  };
  for (let i = 0; i < n; i++) {
    let bearRsiDiv = false;
    let bullRsiDiv = false;
    let bearMacdDiv = false;
    let bullMacdDiv = false;
    if (!Number.isNaN(phDiv[i])) {
      const pr = at(rsi, i - cfg.divLook);
      const pm = at(macdLine, i - cfg.divLook);
      if (!Number.isNaN(lastPh)) {
        if (gt(phDiv[i], lastPh) && lt(pr, lastPhRsi))
          bearRsiDiv = true;
        if (gt(phDiv[i], lastPh) && lt(pm, lastPhMacd))
          bearMacdDiv = true;
      }
      lastPh = phDiv[i];
      lastPhRsi = pr;
      lastPhMacd = pm;
    }
    if (!Number.isNaN(plDiv[i])) {
      const lr = at(rsi, i - cfg.divLook);
      const lm = at(macdLine, i - cfg.divLook);
      if (!Number.isNaN(lastPl)) {
        if (lt(plDiv[i], lastPl) && gt(lr, lastPlRsi))
          bullRsiDiv = true;
        if (lt(plDiv[i], lastPl) && gt(lm, lastPlMacd))
          bullMacdDiv = true;
      }
      lastPl = plDiv[i];
      lastPlRsi = lr;
      lastPlMacd = lm;
    }
    const time = bars[i].time;
    if (cfg.showDiv && bullRsiDiv)
      bullRsiMarkers.push({ time, position: "belowBar", shape: "triangleUp", color: colSt, size: "tiny" });
    if (cfg.showDiv && bearRsiDiv)
      bearRsiMarkers.push({ time, position: "aboveBar", shape: "triangleDown", color: colSma3, size: "tiny" });
    if (cfg.showDiv && bullMacdDiv)
      bullMacdMarkers.push({ time, position: "belowBar", shape: "diamond", color: colMacd, size: "tiny" });
    if (cfg.showDiv && bearMacdDiv)
      bearMacdMarkers.push({ time, position: "aboveBar", shape: "diamond", color: colMacdSig, size: "tiny" });
    if (cfg.pivotShow) {
      if (!Number.isNaN(ph[i])) {
        addPivot({
          time: X(i - cfg.rightLenH),
          price: ph[i],
          text: tickText(ph[i]),
          style: "label_down",
          color: theme.tableBg,
          textColor: theme.tableText
        });
      }
      if (!Number.isNaN(pl[i])) {
        addPivot({
          time: X(i - cfg.rightLenL),
          price: pl[i],
          text: tickText(pl[i]),
          style: "label_up",
          color: theme.tableBg,
          textColor: theme.tableText
        });
      }
    }
  }
  markers.push(...bullRsiMarkers, ...bearRsiMarkers, ...bullMacdMarkers, ...bearMacdMarkers);
  const lines = [];
  const labels = [...pivotLabels];
  const boxes = [];
  const polylines = [];
  const roundTick = (v) => math.round_to_mintick(v, MINTICK);
  const tick = (v) => str.tostring(roundTick(v));
  const finite = (...v) => v.every((x) => Number.isFinite(x));
  if (cfg.showFib) {
    const fh = fibHigh[last];
    const fl = fibLow[last];
    const fromHigh = gt(distToLow[last], distToHigh[last]);
    const level = (k) => fromHigh ? fh - (fh - fl) * k / 1e3 : fl + (fh - fl) * k / 1e3;
    const fib618 = level(cfg.fib1);
    const fib50 = level(500);
    const fib382 = level(cfg.fib2);
    const fib786 = level(cfg.fib3);
    const xHigh = last - Math.trunc(distToHigh[last]);
    const xLow = last - Math.trunc(distToLow[last]);
    const xRight = last + 50;
    const xLbl = last + 55;
    const fibLine = (x1, y, style) => {
      if (!finite(x1, y))
        return;
      lines.push({
        time1: X(x1),
        price1: y,
        time2: X(xRight),
        price2: y,
        color: colFib,
        width: 1,
        style,
        extend: cfg.fibonacciExtendRight ? "right" : "none"
      });
    };
    fibLine(xHigh, fh, "solid");
    fibLine(xLow, fl, "solid");
    fibLine(last + 10, fib382, "dashed");
    fibLine(last + 10, fib50, "dashed");
    fibLine(last + 10, fib618, "dashed");
    fibLine(last + 10, fib786, "dashed");
    if (cfg.fibShowData) {
      const fibLabel = (y, text) => {
        if (!finite(y))
          return;
        labels.push({ time: X(xLbl), price: y, text, color: C(color.gray, 100), style: "none", textColor: theme.hudText });
      };
      fibLabel(fh, (en ? "Top ( " : "Tepe ( ") + tick(fh) + " )");
      fibLabel(fl, (en ? "Bottom ( " : "Dip ( ") + tick(fl) + " )");
      fibLabel(fib382, str.tostring(cfg.fib2 / 1e3) + " ( " + tick(fib382) + " )");
      fibLabel(fib618, str.tostring(cfg.fib1 / 1e3) + " ( " + tick(fib618) + " )");
      fibLabel(fib50, "% 50 ( " + tick(fib50) + " )");
      fibLabel(fib786, str.tostring(cfg.fib3 / 1e3) + " ( " + tick(fib786) + " )");
    }
  }
  let hvnPrice = close[last];
  let hvnVol = volume[last];
  for (let k = 1; k <= cfg.hvnLook - 1; k++) {
    if (gt(at(volume, last - k), hvnVol)) {
      hvnVol = at(volume, last - k);
      hvnPrice = at(close, last - k);
    }
  }
  if (cfg.hvnShow && finite(hvnPrice)) {
    lines.push({
      time1: X(Math.max(0, last - cfg.hvnLook)),
      price1: hvnPrice,
      time2: X(last + 10),
      price2: hvnPrice,
      color: colMom,
      style: "dotted",
      extend: "right"
    });
  }
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const visible = visibleRangeOf(bars, chart);
  let visTop0 = high[last];
  let visBot0 = low[last];
  let started = false;
  for (let k = 0; k < 5e3 && last - k >= 0; k++) {
    const t = bars[last - k].time * toMs;
    if (t >= visible.leftTime && t <= visible.rightTime) {
      if (!started) {
        visTop0 = high[last - k];
        visBot0 = low[last - k];
        started = true;
      } else {
        visTop0 = Math.max(visTop0, high[last - k]);
        visBot0 = Math.min(visBot0, low[last - k]);
      }
    }
    if (t < visible.leftTime)
      break;
  }
  const flat = lt(visTop0 - visBot0, MINTICK * 2);
  const geoTop = flat ? fallbackHigh : visTop0;
  const geoBot = flat ? fallbackLow : visBot0;
  const slotN = cfg.hudExtra ? 9 : 5;
  const hudGeometry = (slot) => {
    const visSpan = Math.max(geoTop - geoBot, MINTICK);
    const gapY = visSpan * 0.04;
    const count = Math.max(slotN, 1);
    const usable = visSpan - gapY * (count + 1);
    const h = usable / count;
    const yTop = geoTop - gapY - slot * (h + gapY);
    return [yTop, yTop - h];
  };
  const x0Hud = last + cfg.hudGap;
  const lenHud = cfg.hudBars;
  const sparkPoints = (vals, yBot, yTop, vmin, vmax) => {
    const pts = [];
    for (let i = 0; i <= lenHud - 1; i++) {
      const rng = Math.max(vmax - vmin, MINTICK);
      pts.push({ x: x0Hud + i, y: yBot + (nz(at(vals, last - (lenHud - 1 - i)), vmin) - vmin) / rng * (yTop - yBot) });
    }
    return pts;
  };
  const drawHud = (slot, title, lo, hi, vals1, col1, vals2, col2) => {
    const [yTop, yBot] = hudGeometry(slot);
    if (finite(yTop, yBot)) {
      boxes.push({
        time1: X(x0Hud),
        price1: yTop,
        time2: X(x0Hud + (lenHud - 1)),
        price2: yBot,
        borderColor: theme.hudBorder,
        bgColor: theme.hudBg,
        extend: "none"
      });
    }
    for (const [vals, col] of [[vals1, col1], [vals2, col2]]) {
      if (!vals || !col)
        continue;
      const points = sparkPoints(vals, yBot, yTop, lo, hi).filter((p) => Number.isFinite(p.y)).map((p) => ({ time: X(p.x), price: p.y }));
      if (points.length)
        polylines.push({ points, lineColor: col, fillColor: "transparent", lineStyle: "solid", lineWidth: 2 });
    }
    if (finite(yTop)) {
      labels.push({
        time: X(x0Hud),
        price: yTop,
        text: title,
        style: "none",
        color: C(color.black, 100),
        textColor: theme.hudText,
        size: "small",
        textAlign: "left"
      });
    }
  };
  if (cfg.showHud) {
    if (cfg.rsiShow)
      drawHud(0, "RSI " + tick(rsi[last]), 0, 100, rsi, colRsi, rsiMa, colRsiMa);
    if (cfg.macdShow) {
      drawHud(
        1,
        "MACD " + str.tostring(math.round(macdLine[last], 4)),
        Math.min(macdHud.lo, signalHud.lo),
        Math.max(macdHud.hi, signalHud.hi),
        macdLine,
        colMacd,
        signalLine,
        colMacdSig
      );
    }
    if (cfg.adxShow)
      drawHud(2, "ADX " + tick(adx[last]), 0, Math.max(50, adxHud.hi), adx, colAdx);
    if (cfg.momShow)
      drawHud(3, "MOM " + tick(mom[last]), momHud.lo, momHud.hi, mom, colMom);
    if (cfg.atrShow)
      drawHud(4, "ATR " + tick(atr[last]), atrHud.lo, atrHud.hi, atr, colAtr);
    if (cfg.hudExtra) {
      drawHud(5, "Stoch " + tick(stochK[last]), stochHud.lo, stochHud.hi, stochK, colStoch, stochD, colMfi);
      drawHud(6, "CCI " + tick(cci[last]), cciHud.lo, cciHud.hi, cci, colCci);
      drawHud(7, "MFI " + tick(mfi[last]), 0, 100, mfi, colMfi);
      drawHud(8, "%R " + tick(wpr[last]), -100, 0, wpr, colWpr);
    }
  }
  const c = close[last];
  const rsiL = rsi[last];
  const chgL = chg[last];
  const adxL = adx[last];
  const relVolL = relVol[last];
  const stDirL = stDir[last];
  const chopNum = Math.max(chopHigh[last] - chopLow[last], MINTICK);
  const chop = 100 * Math.log(Math.max(atr1Sum[last], MINTICK) / chopNum) / Math.log(cfg.chopLenIn);
  const donMid = (donHigh[last] + donLow[last]) / 2;
  const grad = (v, lo, hi, from, to) => String(color.from_gradient(v, lo, hi, from, to));
  const rsiBg = ge(rsiL, 70) ? theme.bear : le(rsiL, 30) ? theme.bull : grad(rsiL, 30, 70, theme.neutral, C("#7c3aed", isDark ? 45 : 70));
  const chgBg = gt(chgL, 0) ? grad(Math.min(Math.abs(chgL), 3), 0, 3, theme.neutral, theme.bull) : lt(chgL, 0) ? grad(Math.min(Math.abs(chgL), 3), 0, 3, theme.neutral, theme.bear) : theme.neutral;
  const adxBg = grad(Math.min(adxL, 50), 15, 40, theme.neutral, theme.bull);
  const volBg = gt(relVolL, 1.5) ? theme.bull : lt(relVolL, 0.65) ? theme.neutral : theme.tableBg;
  const votes = (gt(c, emaRegime[last]) ? 1 : 0) + (gt(adxL, 25) ? 1 : 0) + (gt(macdLine[last], signalLine[last]) ? 1 : 0) + (ge(rsiL, 40) && le(rsiL, 65) ? 1 : 0) + (lt(stDirL, 0) ? 1 : 0) + (gt(stochK[last], 50) ? 1 : 0) + (gt(mfi[last], 50) ? 1 : 0) + (ge(relVolL, 1) ? 1 : 0) + (gt(c, donMid) ? 1 : 0);
  const score = Math.trunc(math.round(votes / 9 * 100));
  const regimeRange = lt(adxL, 20) || gt(chop, 61.8);
  const regimeText = regimeRange ? en ? "Range" : "Yatay" : gt(c, emaRegime[last]) ? en ? "Trend up" : "Trend yukar\u0131" : en ? "Trend down" : "Trend a\u015Fa\u011F\u0131";
  const regimeBg = regimeRange ? theme.neutral : gt(c, emaRegime[last]) ? theme.bull : theme.bear;
  const scoreBg = score >= 66 ? theme.bull : score <= 33 ? theme.bear : theme.neutral;
  const maColor = (maVal) => gt(maVal, c) ? theme.bear : theme.bull;
  const g1 = en ? "Open" : "A\xE7\u0131l\u0131\u015F";
  const g2 = en ? "Close" : "Kapan\u0131\u015F";
  const g3 = en ? "Change" : "De\u011Fi\u015Fim";
  const g4 = "RSI";
  const g5 = "ATR";
  const g6 = en ? "Volume" : "Hacim";
  const tOpen = tick(open[last]);
  const tClose = tick(c);
  const tChg = (gt(chgL, 0) ? "\u25B2 " : lt(chgL, 0) ? "\u25BC " : "") + tick(chgL) + "%";
  const tRsi = tick(rsiL);
  const tAtr = tick(atr[last]);
  const tVol = str.tostring(volume[last], "volume");
  const stText = lt(stDirL, 0) ? en ? "UP" : "YUKARI" : en ? "DOWN" : "A\u015EA\u011EI";
  const tMacd = str.tostring(math.round(macdLine[last], 4));
  const macdBg = ge(macdLine[last], signalLine[last]) ? theme.bull : theme.bear;
  const stochBg = gt(stochK[last], 80) ? theme.bear : lt(stochK[last], 20) ? theme.bull : theme.tableBg;
  const vwapBg = ge(c, vwapVal[last]) ? theme.bull : theme.bear;
  const stBg = lt(stDirL, 0) ? theme.bull : theme.bear;
  const tRelVol = str.tostring(math.round(relVolL, 2)) + "x";
  const tObv = str.tostring(obv[last], "volume");
  const deskCells = [];
  const mobileCells = [];
  const cell = (cells, column, row, text, bgColor) => {
    cells.push({ column, row, text, bgColor, textColor: theme.tableText, textSize: textSz, textHAlign: "center" });
  };
  const headerCell = (cells, column, row, text) => {
    cells.push({ column, row, text, bgColor: theme.tableHeader, textColor: neonHeaderText, textSize: textSz, textHAlign: "center" });
  };
  if (cfg.tableMode === "Desktop") {
    const t = deskCells;
    [g1, g2, g3, g4, g5, g6].forEach((g, col) => headerCell(t, col, 0, g));
    cell(t, 0, 1, tOpen, theme.tableBg);
    cell(t, 1, 1, tClose, theme.tableBg);
    cell(t, 2, 1, tChg, chgBg);
    cell(t, 3, 1, tRsi, rsiBg);
    cell(t, 4, 1, tAtr, theme.tableBg);
    cell(t, 5, 1, tVol, volBg);
    headerCell(t, 0, 2, "SMA" + str.tostring(cfg.sma1));
    headerCell(t, 1, 2, "SMA" + str.tostring(cfg.sma2));
    headerCell(t, 2, 2, "SMA" + str.tostring(cfg.sma3));
    headerCell(t, 3, 2, "EMA" + str.tostring(cfg.ema1));
    headerCell(t, 4, 2, "EMA" + str.tostring(cfg.ema2));
    headerCell(t, 5, 2, "EMA" + str.tostring(cfg.ema3));
    [sma50, sma100, sma200, ema50, ema100, ema200].forEach((ma, col) => cell(t, col, 3, tick(ma[last]), maColor(ma[last])));
    ["ADX", "MOM", "MACD", "+DI/-DI", en ? "Score" : "Skor", en ? "Regime" : "Rejim"].forEach((g, col) => headerCell(t, col, 4, g));
    cell(t, 0, 5, tick(adxL), adxBg);
    cell(t, 1, 5, tick(mom[last]), ge(mom[last], 0) ? theme.bull : theme.bear);
    cell(t, 2, 5, tMacd, macdBg);
    cell(t, 3, 5, tick(diplus[last]) + "/" + tick(diminus[last]), gt(diplus[last], diminus[last]) ? theme.bull : theme.bear);
    cell(t, 4, 5, str.tostring(score), scoreBg);
    cell(t, 5, 5, regimeText, regimeBg);
    ["Stoch", "CCI", "MFI", "%R", "OBV", "VWAP"].forEach((g, col) => headerCell(t, col, 6, g));
    cell(t, 0, 7, tick(stochK[last]), stochBg);
    cell(t, 1, 7, tick(cci[last]), gt(cci[last], 100) ? theme.bear : lt(cci[last], -100) ? theme.bull : theme.tableBg);
    cell(t, 2, 7, tick(mfi[last]), gt(mfi[last], 80) ? theme.bear : lt(mfi[last], 20) ? theme.bull : theme.tableBg);
    cell(t, 3, 7, tick(wpr[last]), gt(wpr[last], -20) ? theme.bear : lt(wpr[last], -80) ? theme.bull : theme.tableBg);
    cell(t, 4, 7, tObv, theme.tableBg);
    cell(t, 5, 7, tick(vwapVal[last]), vwapBg);
    ["ST", "RelVol", "HVN", "Chop", "SAR", "Hist"].forEach((g, col) => headerCell(t, col, 8, g));
    cell(t, 0, 9, stText, stBg);
    cell(t, 1, 9, tRelVol, volBg);
    cell(t, 2, 9, tick(hvnPrice), theme.tableBg);
    cell(t, 3, 9, tick(chop), gt(chop, 61.8) ? theme.neutral : theme.bull);
    cell(t, 4, 9, tick(out[last]), ge(c, out[last]) ? theme.bull : theme.bear);
    cell(t, 5, 9, str.tostring(math.round(histLine[last], 4)), ge(histLine[last], 0) ? theme.bull : theme.bear);
  }
  if (cfg.tableMode === "Mobile") {
    const t = mobileCells;
    const row = (r, header, text, bg) => {
      headerCell(t, 0, r, header);
      cell(t, 1, r, text, bg);
    };
    row(0, g1, tOpen, theme.tableBg);
    row(1, g2, tClose, theme.tableBg);
    row(2, g3, tChg, chgBg);
    row(3, g4, tRsi, rsiBg);
    row(4, en ? "Score" : "Skor", str.tostring(score), scoreBg);
    row(5, en ? "Regime" : "Rejim", regimeText, regimeBg);
    row(6, "SMA" + str.tostring(cfg.sma1), tick(sma50[last]), maColor(sma50[last]));
    row(7, "EMA" + str.tostring(cfg.ema1), tick(ema50[last]), maColor(ema50[last]));
    row(8, "ADX", tick(adxL), adxBg);
    row(9, "MACD", tMacd, macdBg);
    row(10, "Stoch", tick(stochK[last]), stochBg);
    row(11, "CCI", tick(cci[last]), theme.tableBg);
    row(12, "MFI", tick(mfi[last]), theme.tableBg);
    row(13, "%R", tick(wpr[last]), theme.tableBg);
    row(14, "VWAP", tick(vwapVal[last]), vwapBg);
    row(15, "ST", stText, stBg);
    row(16, "RelVol", tRelVol, volBg);
    row(17, "HVN", tick(hvnPrice), theme.tableBg);
    row(18, "Chop", tick(chop), theme.tableBg);
    row(19, "OBV", tObv, theme.tableBg);
    row(20, g6, tVol, volBg);
    row(21, "MOM", tick(mom[last]), ge(mom[last], 0) ? theme.bull : theme.bear);
  }
  const frame = { borderColor: theme.frame, borderWidth: 1, frameColor: theme.frame, frameWidth: 2 };
  const tables = [];
  if (mobileCells.length && tablePlace !== "bottom_right") {
    tables.push({ position: "bottom_right", columns: 2, rows: 22, cells: mobileCells, ...frame });
  }
  if (deskCells.length)
    tables.push({ position: tablePlace, columns: 6, rows: 10, cells: deskCells, ...frame });
  const alerts = alertStates(alertConditions, bars, [
    rsi.map((r) => ge(r, 70)),
    rsi.map((r) => le(r, 30)),
    crossedOver(macdLine, signalLine),
    crossedUnder(macdLine, signalLine),
    crossedOver(close, emaRegime),
    crossedUnder(close, emaRegime)
  ]);
  return { metadata: meta, plots, fills, markers, lines, labels, boxes, polylines, tables, alerts };
}
var alertConditions = [
  { id: "alert0", title: "RSI >= 70", message: "RSI overbought" },
  { id: "alert1", title: "RSI <= 30", message: "RSI oversold" },
  { id: "alert2", title: "MACD cross up", message: "MACD bullish cross" },
  { id: "alert3", title: "MACD cross down", message: "MACD bearish cross" },
  { id: "alert4", title: "Close x EMA200 up", message: "Price crossed above EMA200" },
  { id: "alert5", title: "Close x EMA200 down", message: "Price crossed below EMA200" }
];
var MulticatorTable = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MulticatorTable,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};
