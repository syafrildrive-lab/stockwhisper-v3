import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/saty-atr-levels.ts
import { ta, Series, str, color, timeframe, resample } from "oakscriptjs";
var defaultInputs = {
  tradingType: "Day",
  useOptionsLabels: true,
  atrLength: 14,
  triggerPercentage: 0.236,
  previousCloseLevelColor: "#FFFFFF",
  lowerTriggerLevelColor: "#FFEB3B",
  upperTriggerLevelColor: "#00BCD4",
  keyTargetLevelColor: "#B2B5BE",
  atrTargetLevelColor: "#FFFFFF",
  intermediateTargetLevelColor: "#787B86",
  showAllFibonacciLevels: true,
  showExtensions: false,
  levelSize: 2,
  showInfo: true,
  useCurrentClose: false,
  fastEma: 8,
  pivotEma: 21,
  slowEma: 34
};
var inputConfig = [
  { id: "tradingType", type: "string", title: "Trading Type", defval: "Day", options: ["Day", "Multiday", "Swing", "Position", "Long-term"] },
  { id: "useOptionsLabels", type: "bool", title: "Use Options Labels", defval: true },
  { id: "atrLength", type: "int", title: "ATR Length", defval: 14 },
  { id: "triggerPercentage", type: "float", title: "Trigger Percentage", defval: 0.236 },
  { id: "previousCloseLevelColor", type: "color", title: "Previous Close Level Color", defval: "#FFFFFF" },
  { id: "lowerTriggerLevelColor", type: "color", title: "Lower Trigger Level Color", defval: "#FFEB3B" },
  { id: "upperTriggerLevelColor", type: "color", title: "Upper Trigger Level Color", defval: "#00BCD4" },
  { id: "keyTargetLevelColor", type: "color", title: "Key Target Level Color", defval: "#B2B5BE" },
  { id: "atrTargetLevelColor", type: "color", title: "ATR Target Level Color", defval: "#FFFFFF" },
  { id: "intermediateTargetLevelColor", type: "color", title: "Intermediate Target Level Color", defval: "#787B86" },
  { id: "showAllFibonacciLevels", type: "bool", title: "Show All Fibonacci Levels", defval: true },
  { id: "showExtensions", type: "bool", title: "Show Extensions", defval: false },
  { id: "levelSize", type: "int", title: "Level Size", defval: 2 },
  { id: "showInfo", type: "bool", title: "Show Info Label", defval: true },
  { id: "useCurrentClose", type: "bool", title: "Use Current Close", defval: false },
  { id: "fastEma", type: "int", title: "Fast EMA", defval: 8 },
  { id: "pivotEma", type: "int", title: "Pivot EMA", defval: 21 },
  { id: "slowEma", type: "int", title: "Slow EMA", defval: 34 }
];
var L = (title, side, base, frac, css, show) => ({
  title,
  side,
  base,
  frac,
  css,
  show
});
var LEVELS = [
  L("-300.0%", -1, 2, 1, "atr", "extensions"),
  L("-261.8%", -1, 2, 0.618, "key", "extensions"),
  L("-223.6%", -1, 2, 0.236, "key", "extensions"),
  L("-200.0%", -1, 1, 1, "atr", "extensions"),
  L("-178.6%", -1, 1, 0.786, "mid", "fibonacciExtensions"),
  L("-161.8%", -1, 1, 0.618, "key", "extensions"),
  L("-150.0%", -1, 1, 0.5, "mid", "fibonacciExtensions"),
  L("-138.2%", -1, 1, 0.382, "mid", "fibonacciExtensions"),
  L("-123.6%", -1, 1, 0.236, "key", "extensions"),
  L("-100%", -1, 0, 1, "atr", "always"),
  L("-78.6%", -1, 0, 0.786, "mid", "fibonacci"),
  L("-61.8%", -1, 0, 0.618, "key", "always"),
  L("-50.0%", -1, 0, 0.5, "mid", "fibonacci"),
  L("-38.2%", -1, 0, 0.382, "mid", "fibonacci"),
  L("Lower Trigger", -1, 0, null, "lowerTrigger", "always"),
  L("Previous Close", 0, 0, 0, "previousClose", "always"),
  L("Upper Trigger", 1, 0, null, "upperTrigger", "always"),
  L("38.2%", 1, 0, 0.382, "mid", "fibonacci"),
  L("50.0%", 1, 0, 0.5, "mid", "fibonacci"),
  L("61.8%", 1, 0, 0.618, "key", "always"),
  L("78.6%", 1, 0, 0.786, "mid", "fibonacci"),
  L("100%", 1, 0, 1, "atr", "always"),
  L("123.6%", 1, 1, 0.236, "key", "extensions"),
  L("138.2%", 1, 1, 0.382, "mid", "fibonacciExtensions"),
  L("150.0%", 1, 1, 0.5, "mid", "fibonacciExtensions"),
  L("161.8%", 1, 1, 0.618, "key", "extensions"),
  L("178.6%", 1, 1, 0.786, "mid", "fibonacciExtensions"),
  L("200.0%", 1, 1, 1, "atr", "extensions"),
  L("223.6%", 1, 2, 0.236, "key", "extensions"),
  L("261.8%", 1, 2, 0.618, "key", "extensions"),
  L("300%", 1, 2, 1, "atr", "extensions")
];
var levelCss = (cfg, css) => {
  const base = css === "atr" ? cfg.atrTargetLevelColor : css === "key" ? cfg.keyTargetLevelColor : css === "mid" ? cfg.intermediateTargetLevelColor : css === "lowerTrigger" ? cfg.lowerTriggerLevelColor : css === "previousClose" ? cfg.previousCloseLevelColor : cfg.upperTriggerLevelColor;
  return String(color.new(base, 40));
};
var plotConfig = LEVELS.map((level, k) => ({
  id: `plot${k}`,
  title: level.title,
  color: levelCss(defaultInputs, level.css),
  lineWidth: 2,
  style: "stepline"
}));
var metadata = {
  title: "Saty ATR Levels",
  shortTitle: "Saty ATR Levels",
  overlay: true
};
var GREEN = "#4CAF50";
var RED = "#FF5252";
var ORANGE = "#FF9800";
var BLACK = "#363A45";
var EPS = 1e-10;
var ge = (a, b) => a - b > EPS || Math.abs(a - b) <= EPS;
var le = (a, b) => b - a > EPS || Math.abs(a - b) <= EPS;
var PERIOD = { Day: "D", Multiday: "W", Swing: "M", Position: "3M", "Long-term": "12M" };
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, group: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The period "${tf}" of the trading type is shorter than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const price = Series.fromArray(bars, bars.map((b) => b.close));
  const fast = A(ta.ema(price, cfg.fastEma));
  const pivot = A(ta.ema(price, cfg.pivotEma));
  const slow = A(ta.ema(price, cfg.slowEma));
  const { htf, group } = timeframeBars(bars, PERIOD[cfg.tradingType] ?? "D", chart);
  const atrHtf = A(ta.atr(htf, cfg.atrLength));
  const back = cfg.useCurrentClose ? 0 : 1;
  const previousClose = group.map((g) => g - back >= 0 ? htf[g - back].close : NaN);
  const atr = group.map((g) => g - back >= 0 ? atrHtf[g - back] : NaN);
  const shown = (show) => show === "always" || show === "extensions" && cfg.showExtensions || show === "fibonacci" && cfg.showAllFibonacciLevels || show === "fibonacciExtensions" && cfg.showAllFibonacciLevels && cfg.showExtensions;
  const levelAt = (level, i) => {
    const pc = previousClose[i];
    const a = atr[i];
    if (level.side === 0)
      return pc;
    const s = level.side;
    let base = pc;
    for (let k = 0; k < level.base; k++)
      base += s * a;
    if (level.frac === null)
      return base + s * (cfg.triggerPercentage * a);
    return level.frac === 1 ? base + s * a : base + s * (a * level.frac);
  };
  const plots = {};
  LEVELS.forEach((level, k) => {
    const css = levelCss(cfg, level.css);
    const show = shown(level.show);
    plots[`plot${k}`] = bars.map((b, i) => ({ time: b.time, value: show ? levelAt(level, i) : NaN, color: css }));
  });
  const cells = [];
  if (n > 0 && cfg.showInfo) {
    const i = n - 1;
    const g = group[i];
    const close = bars[i].close;
    const bullish = ge(close, fast[i]) && ge(fast[i], pivot[i]) && ge(pivot[i], slow[i]);
    const bearish = le(close, fast[i]) && le(fast[i], pivot[i]) && le(pivot[i], slow[i]);
    const trendColor = bullish ? GREEN : bearish ? RED : ORANGE;
    const range = htf[g].high - htf[g].low;
    const trPercentOfAtr = range / atr[i] * 100;
    const trVsAtrColor = le(trPercentOfAtr, 70) ? GREEN : ge(trPercentOfAtr, 90) ? RED : ORANGE;
    const longLabel = cfg.useOptionsLabels ? "Calls" : "Long";
    const shortLabel = cfg.useOptionsLabels ? "Puts" : "Short";
    const pc = previousClose[i];
    const a = atr[i];
    const f = (v) => str.tostring(v, "#.##");
    const cell = (row, text, bgColor) => {
      cells.push({ column: 0, row, text, bgColor, textColor: BLACK, textSize: "auto" });
    };
    cell(0, "Saty ATR Levels", trendColor);
    cell(1, `${cfg.tradingType} Range ($${f(range)}) is ${str.tostring(trPercentOfAtr, "#.#")}% of ATR ($${f(a)})`, trVsAtrColor);
    cell(2, `${longLabel} > $${f(pc + cfg.triggerPercentage * a)} | +1 ATR $${f(pc + a)}`, cfg.upperTriggerLevelColor);
    cell(3, `${shortLabel} < $${f(pc - cfg.triggerPercentage * a)} | -1 ATR: $${f(pc - a)}`, cfg.lowerTriggerLevelColor);
  }
  const tables = n > 0 ? [{ position: "top_right", columns: 1, rows: 4, cells }] : [];
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    tables
  };
}
var SatyAtrLevels = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SatyAtrLevels,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
