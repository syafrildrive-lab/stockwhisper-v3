import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/r-trend-exhaustion.ts
import {
  ta,
  color,
  Series,
  box,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var MODE1 = "1 Oscillator Mode";
var MODE2 = "2 Overlay Mode (top and bottom no oscillator)";
var MODE3 = "3 Candle Mode";
var FORMULA1 = "Standard (2 Period)";
var FORMULA2 = "Average";
var STRATEGIES = [
  "1 Trend Following @ Square",
  "2 Reversal @ Square",
  "3 Reversal Trade @ Triangle",
  "4 Re-enter Trend Trade @ Triangle",
  "5 Pings",
  "6 Zero Line Cross"
];
var defaultInputs = {
  coldColor: "#2466A7",
  hotColor: "#CA0017",
  drawBoxes: true,
  maxBoxes: 60,
  mode: MODE1,
  transparency: 80,
  formula: FORMULA1,
  src: "close",
  threshold: 20,
  smoothType: "ema",
  averageMa: 3,
  plotShading: true,
  plotCrosses: false,
  plotZeroCrosses: false,
  shortLength: 21,
  shortSmoothingLength: 7,
  longLength: 112,
  longSmoothingLength: 3,
  bullStartOn: true,
  bullStartTxt: "%RTE bull trend start \u23F9",
  bearStartOn: true,
  bearStartTxt: "%RTE bear trend start \u23F9",
  bullReversalOn: true,
  bullReversalTxt: "%RTE bull trend break \u25BC",
  bearReversalOn: true,
  bearReversalTxt: "%RTE bear trend break \u25B2",
  bullCrossOn: false,
  bullCrossTxt: "Bullish crossover",
  bearCrossOn: false,
  bearCrossTxt: "Bearish crossover",
  plotStrategyEntry: false,
  longDealsEnabled: true,
  shortDealsEnabled: true,
  strategyEntry: "3 Reversal Trade @ Triangle"
};
var G_SETTINGS = "Settings v2.3";
var G_LOOKBACK = "Dual Signal Setup (Fast/Slow Lookback)";
var G_ALERTS = "Alerts";
var G_STRATEGY = "Strategy (send external signal to TTS backtester)";
var inputConfig = [
  { id: "coldColor", type: "color", title: "Cold Color", defval: "#2466A7", group: G_SETTINGS, inline: "col" },
  { id: "hotColor", type: "color", title: "Hot Color", defval: "#CA0017", group: G_SETTINGS, inline: "col" },
  { id: "drawBoxes", type: "bool", title: "Draw Boxes on Chart", defval: true, group: G_SETTINGS, inline: "overlay" },
  { id: "maxBoxes", type: "int", title: "#", defval: 60, min: 1, max: 300, group: G_SETTINGS, inline: "overlay", active: "drawBoxes" },
  {
    id: "mode",
    type: "string",
    title: "Display Mode",
    defval: MODE1,
    options: [MODE1, MODE2, MODE3],
    group: G_SETTINGS,
    tooltip: "Modes 2 & 3 are more advanced and expect that you most likely overlay the indicator on top of price action itself or another indiciator using the object tree panel."
  },
  { id: "transparency", type: "int", title: "Base Transparency", defval: 80, min: 0, max: 100, group: G_SETTINGS },
  { id: "formula", type: "string", title: "Formula", defval: FORMULA1, options: [FORMULA1, FORMULA2], group: G_SETTINGS },
  { id: "src", type: "source", title: "Source", defval: "close", group: G_SETTINGS },
  {
    id: "threshold",
    type: "int",
    title: "Exhaustion Threshold",
    defval: 20,
    min: 1,
    max: 50,
    group: G_SETTINGS,
    tooltip: "Sets the overbought/oversold zone size and offset. Lower values will produce less results, higher values towards 50 will produce many results."
  },
  {
    id: "smoothType",
    type: "string",
    title: "Smoothing Type",
    defval: "ema",
    group: G_SETTINGS,
    options: ["sma", "ema", "hma", "rma", "wma", "vwma", "swma", "highlow", "linreg", "median", "mom", "percentrank"]
  },
  { id: "averageMa", type: "int", title: "Average Formula MA", defval: 3, group: G_SETTINGS },
  { id: "plotShading", type: "bool", title: "Fill Gradients in OB/OS Zone", defval: true, group: G_SETTINGS },
  {
    id: "plotCrosses",
    type: "bool",
    title: "Highlight Crossovers",
    defval: false,
    group: G_SETTINGS,
    tooltip: "Experimental idea for plotting crossovers with attempted bull/bear coloring. This needs to be combined with other TA but typically crossover condition results in interesting price action during or after."
  },
  {
    id: "plotZeroCrosses",
    type: "bool",
    title: "Plot Zero Line Crosses",
    defval: false,
    group: G_SETTINGS,
    tooltip: "Experimental idea for plotting crosses"
  },
  { id: "shortLength", type: "int", title: "Fast Length", defval: 21, group: G_LOOKBACK },
  { id: "shortSmoothingLength", type: "int", title: "Fast Smoothing Length", defval: 7, group: G_LOOKBACK },
  { id: "longLength", type: "int", title: "Slow Length", defval: 112, min: 1, group: G_LOOKBACK },
  { id: "longSmoothingLength", type: "int", title: "Slow Smoothing Length", defval: 3, group: G_LOOKBACK },
  { id: "bullStartOn", type: "bool", title: "Bull trend start \u23F9", defval: true, group: G_ALERTS, inline: "bullStart" },
  { id: "bullStartTxt", type: "string", title: "", defval: "%RTE bull trend start \u23F9", group: G_ALERTS, inline: "bullStart" },
  { id: "bearStartOn", type: "bool", title: "Bear trend start \u23F9", defval: true, group: G_ALERTS, inline: "bearStart" },
  { id: "bearStartTxt", type: "string", title: "", defval: "%RTE bear trend start \u23F9", group: G_ALERTS, inline: "bearStart" },
  { id: "bullReversalOn", type: "bool", title: "Bull trend break \u25BC", defval: true, group: G_ALERTS, inline: "bullReversal" },
  { id: "bullReversalTxt", type: "string", title: "", defval: "%RTE bull trend break \u25BC", group: G_ALERTS, inline: "bullReversal" },
  { id: "bearReversalOn", type: "bool", title: "Bear trend break \u25B2", defval: true, group: G_ALERTS, inline: "bearReversal" },
  { id: "bearReversalTxt", type: "string", title: "", defval: "%RTE bear trend break \u25B2", group: G_ALERTS, inline: "bearReversal" },
  { id: "bullCrossOn", type: "bool", title: "Bull cross \u23FA", defval: false, group: G_ALERTS, inline: "bullCross" },
  { id: "bullCrossTxt", type: "string", title: "", defval: "Bullish crossover", group: G_ALERTS, inline: "bullCross" },
  { id: "bearCrossOn", type: "bool", title: "Bear cross \u23FA", defval: false, group: G_ALERTS, inline: "bearCross" },
  { id: "bearCrossTxt", type: "string", title: "", defval: "Bearish crossover", group: G_ALERTS, inline: "bearCross" },
  { id: "plotStrategyEntry", type: "bool", title: "Plot Strategy Entries on Chart", defval: false, group: G_STRATEGY },
  { id: "longDealsEnabled", type: "bool", title: "Enable Long Deals", defval: true, group: G_STRATEGY },
  { id: "shortDealsEnabled", type: "bool", title: "Enable Short Deals", defval: true, group: G_STRATEGY },
  {
    id: "strategyEntry",
    type: "string",
    title: "Strategy Entry",
    defval: "3 Reversal Trade @ Triangle",
    options: [...STRATEGIES],
    group: G_STRATEGY
  }
];
var FG_DEFAULT = "#DBDBDB";
var LONG_COLOR = "rgb(139, 174, 255)";
var plotConfig = [
  { id: "plot0", title: "Fast Period %R", color: FG_DEFAULT, lineWidth: 1 },
  { id: "plot1", title: "Slow Period %R", color: LONG_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Average Formula %R", color: FG_DEFAULT, lineWidth: 1 },
  { id: "plot3", title: "Crossover Dot (small)", color: "#CA0017", lineWidth: 4, style: "circles" },
  { id: "plot4", title: "Crossover Dot (big)", color: "#CA0017", lineWidth: 12, style: "circles" },
  { id: "plot5", title: "\u{1F50C}Signal to TTS", color: "#808000", lineWidth: 1, display: "data_window" }
];
var alertConditions = [
  { id: "alert0", title: "Arrow Down (Bearish Reversal)", message: "Arrow Down: Overbought trend is exhausted" },
  { id: "alert1", title: "Arrow Up (Bullish Reversal)", message: "Arrow Up: Oversold trend is exhausted" },
  { id: "alert2", title: "Overbought Trend Started", message: "Warning: Possible overbought trend exhaustion" },
  { id: "alert3", title: "Oversold Trend Started", message: "Warning: Possible oversold trend exhaustion" },
  { id: "alert4", title: "Bullish Crossover", message: "Potential bullish crossover printed" },
  { id: "alert5", title: "Bearish Crossover", message: "Potential bearish crossover printed" }
];
var hasAlertFunction = true;
var metadata = {
  title: "%R Trend Exhaustion [upslidedown]",
  shortTitle: "%R Trend Exhaustion [upslidedown]",
  overlay: false
};
var MAX_BOXES = 300;
var BOX_TEXT = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function sourceValue(b, name) {
  switch (name) {
    case "open":
      return b.open;
    case "high":
      return b.high;
    case "low":
      return b.low;
    case "hl2":
      return (b.high + b.low) / 2;
    case "hlc3":
      return (b.high + b.low + b.close) / 3;
    case "hlcc4":
      return (b.high + b.low + 2 * b.close) / 4;
    case "ohlc4":
      return (b.open + b.high + b.low + b.close) / 4;
    case "volume":
      return b.volume ?? NaN;
    default:
      return b.close;
  }
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const S = (a) => Series.fromArray(bars, a);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const volS = new Series(bars, (b) => b.volume ?? NaN);
  const src = bars.map((b) => sourceValue(b, cfg.src));
  const mode = cfg.mode;
  const compact = mode === MODE2;
  const useAverage = cfg.formula === FORMULA2;
  const threshold = cfg.threshold;
  const bullcol = cfg.coldColor;
  const bearcol = cfg.hotColor;
  const invisible = String(color.rgb(0, 0, 0, 100));
  const bullXlight = String(color.new(bullcol, cfg.transparency));
  const bearXlight = String(color.new(bearcol, cfg.transparency));
  const bullLight = String(color.new(bullcol, cfg.transparency - 10));
  const bearLight = String(color.new(bearcol, cfg.transparency - 10));
  const bullMedium = String(color.new(bullcol, cfg.transparency - 20));
  const bearMedium = String(color.new(bearcol, cfg.transparency - 20));
  const shortcol = foregroundColorOf(chart);
  const bullSignalLoc = -107;
  const bearSignalLoc = 5;
  const ma = (x, type, length) => {
    const s = S(x);
    switch (type) {
      case "ema":
        return A(ta.ema(s, length));
      case "sma":
        return A(ta.sma(s, length));
      case "rma":
        return A(ta.rma(s, length));
      case "hma":
        return A(ta.hma(s, length));
      case "wma":
        return A(ta.wma(s, length));
      case "vwma":
        return A(ta.vwma(s, length, volS));
      case "swma":
        return A(ta.swma(s));
      case "linreg":
        return A(ta.linreg(s, length, 0));
      case "median":
        return A(ta.median(s, length));
      case "mom":
        return A(ta.mom(s, length));
      case "percentrank":
        return A(ta.percentrank(s, length));
      default: {
        const hh = A(ta.highest(highS, length));
        const ll = A(ta.lowest(lowS, length));
        return hh.map((h, i) => (h + ll[i]) / 2);
      }
    }
  };
  const pr = (length) => {
    const max = A(ta.highest(highS, length));
    const min = A(ta.lowest(lowS, length));
    return src.map((v, i) => 100 * (v - max[i]) / (max[i] - min[i]));
  };
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  let sR = pr(cfg.shortLength);
  let lR = pr(cfg.longLength);
  let avgR = sR.map((v, i) => (v + lR[i]) / 2);
  if (cfg.shortSmoothingLength > 1)
    sR = ma(sR, cfg.smoothType, cfg.shortSmoothingLength);
  if (cfg.longSmoothingLength > 1)
    lR = ma(lR, cfg.smoothType, cfg.longSmoothingLength);
  if (cfg.averageMa > 1)
    avgR = ma(avgR, cfg.smoothType, cfg.averageMa);
  const crossLong1 = A(ta.crossover(S(sR), -50));
  const crossLong2 = A(ta.crossover(S(lR), -50));
  const crossShort1 = A(ta.crossunder(S(sR), -50));
  const crossShort2 = A(ta.crossunder(S(lR), -50));
  const crossBearArr = A(ta.crossover(S(lR), S(sR)));
  const crossBullArr = A(ta.crossunder(S(lR), S(sR)));
  const location = (tORb) => {
    if (mode === MODE2)
      return tORb === "top" ? "top" : "bottom";
    if (mode === MODE3)
      return tORb === "top" ? "aboveBar" : "belowBar";
    return "absolute";
  };
  const topLoc = location("top");
  const bottomLoc = location("bottom");
  const markers = [];
  const shapeAt = (time, loc, value, m) => {
    const position = loc === "absolute" ? "atPriceMiddle" : loc;
    markers.push({ time, position, ...loc === "absolute" ? { price: value } : {}, ...m });
  };
  resetDrawings({ box: MAX_BOXES });
  const obBox = varDrawing();
  const osBox = varDrawing();
  let obBoxTop = NaN;
  let obBoxBottom = NaN;
  let osBoxTop = NaN;
  let osBoxBottom = NaN;
  const printedBoxes = [];
  const fast = new Array(n).fill(NaN);
  const slow = new Array(n).fill(NaN);
  const average = new Array(n).fill(NaN);
  const dotSmall = [];
  const dotBig = [];
  const signal = new Array(n).fill(NaN);
  const flags = [[], [], [], [], [], []];
  const alertCalls = [];
  let prevOb = false;
  let prevOs = false;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time;
    const s = sR[i];
    const l = lR[i];
    let overbought = ge(s, -threshold) && ge(l, -threshold);
    let oversold = le(s, -100 + threshold) && le(l, -100 + threshold);
    const crossZeroLong = crossLong1[i] === 1 || crossLong2[i] === 1;
    const crossZeroShort = crossShort1[i] === 1 || crossShort2[i] === 1;
    const zeroLong = gt(s, -50) && gt(l, -50) && crossZeroLong;
    const zeroShort = lt(s, -50) && lt(l, -50) && crossZeroShort;
    if (useAverage) {
      overbought = ge(avgR[i], -threshold);
      oversold = le(avgR[i], -100 + threshold);
    }
    const obReversal = !overbought && prevOb;
    const osReversal = !oversold && prevOs;
    const obTrendStart = overbought && !prevOb;
    const osTrendStart = oversold && !prevOs;
    prevOb = overbought;
    prevOs = oversold;
    const crossBear = crossBearArr[i] === 1;
    const crossBull = crossBullArr[i] === 1;
    [obReversal, osReversal, obTrendStart, osTrendStart, crossBull, crossBear].forEach((f, k) => flags[k].push(f));
    if (mode === MODE1 && !useAverage) {
      fast[i] = finite(s);
      slow[i] = finite(l);
    }
    if (mode === MODE1 && useAverage)
      average[i] = finite(avgR[i]);
    const tiny = { text: "", textColor: invisible, size: "tiny" };
    if (obReversal)
      shapeAt(t, topLoc, bearSignalLoc, { shape: "triangleDown", color: bearcol, ...tiny, id: "shape0" });
    if (osReversal)
      shapeAt(t, bottomLoc, bullSignalLoc, { shape: "triangleUp", color: bullcol, ...tiny, id: "shape1" });
    if (cfg.drawBoxes && obReversal && !isNaN(obBoxTop)) {
      markers.push({
        time: t,
        position: "atPriceMiddle",
        price: obBoxTop,
        shape: "triangleDown",
        color: bearcol,
        ...tiny,
        forceOverlay: true,
        id: "shape2"
      });
    }
    if (cfg.drawBoxes && osReversal && !isNaN(osBoxBottom)) {
      markers.push({
        time: t,
        position: "atPriceMiddle",
        price: osBoxBottom,
        shape: "triangleUp",
        color: bullcol,
        ...tiny,
        forceOverlay: true,
        id: "shape3"
      });
    }
    if (overbought)
      shapeAt(t, topLoc, bearSignalLoc, { shape: "square", color: bearMedium, ...tiny, id: "shape4" });
    if (oversold)
      shapeAt(t, bottomLoc, bullSignalLoc, { shape: "square", color: bullMedium, ...tiny, id: "shape5" });
    if (cfg.drawBoxes) {
      if (obTrendStart) {
        if (obBox.value)
          box.delete(obBox.value);
        obBoxTop = b.high;
        obBoxBottom = b.low;
        obBox.value = box.new(
          i - 1,
          obBoxTop,
          i,
          obBoxBottom,
          bearMedium,
          1,
          void 0,
          void 0,
          void 0,
          bearXlight,
          void 0,
          void 0,
          BOX_TEXT,
          void 0,
          void 0,
          void 0,
          void 0,
          true
        );
        printedBoxes.push(obBox.value);
        if (printedBoxes.length > cfg.maxBoxes)
          box.delete(printedBoxes.shift());
      } else if (overbought && obBox.value) {
        box.set_right(obBox.value, i);
        if (gt(b.high, obBoxTop)) {
          obBoxTop = b.high;
          box.set_top(obBox.value, obBoxTop);
        }
        if (lt(b.low, obBoxBottom)) {
          obBoxBottom = b.low;
          box.set_bottom(obBox.value, obBoxBottom);
        }
      } else if (!overbought && obBox.value) {
        box.set_right(obBox.value, i - 1);
        obBox.value = void 0;
      }
      if (osTrendStart) {
        if (osBox.value)
          box.delete(osBox.value);
        osBoxTop = b.high;
        osBoxBottom = b.low;
        osBox.value = box.new(
          i - 1,
          osBoxTop,
          i,
          osBoxBottom,
          bullMedium,
          1,
          void 0,
          void 0,
          void 0,
          bullXlight,
          void 0,
          void 0,
          BOX_TEXT,
          void 0,
          void 0,
          void 0,
          void 0,
          true
        );
        printedBoxes.push(osBox.value);
        if (printedBoxes.length > cfg.maxBoxes)
          box.delete(printedBoxes.shift());
      } else if (oversold && osBox.value) {
        box.set_right(osBox.value, i);
        if (gt(b.high, osBoxTop)) {
          osBoxTop = b.high;
          box.set_top(osBox.value, osBoxTop);
        }
        if (lt(b.low, osBoxBottom)) {
          osBoxBottom = b.low;
          box.set_bottom(osBox.value, osBoxBottom);
        }
      } else if (!oversold && osBox.value) {
        box.set_right(osBox.value, i - 1);
        osBox.value = void 0;
      }
    }
    if (zeroLong && cfg.plotZeroCrosses)
      shapeAt(t, topLoc, bearSignalLoc, { shape: "triangleUp", color: color.yellow, ...tiny, id: "shape6" });
    if (zeroShort && cfg.plotZeroCrosses)
      shapeAt(t, bottomLoc, bullSignalLoc, { shape: "triangleDown", color: color.yellow, ...tiny, id: "shape7" });
    const dot = !compact && cfg.plotCrosses && (crossBull || crossBear) ? finite(l) : NaN;
    dotSmall.push({ time: t, value: dot, color: crossBull ? bullcol : bearcol });
    dotBig.push({ time: t, value: dot, color: crossBull ? bullLight : bearLight });
    if (obTrendStart)
      shapeAt(t, topLoc, bearSignalLoc, { shape: "circle", color: "transparent", text: "\u25E1", textColor: bearcol, id: "char8" });
    if (osTrendStart)
      shapeAt(t, bottomLoc, bullSignalLoc, { shape: "circle", color: "transparent", text: "\u25E0", textColor: bullcol, id: "char9" });
    const call = (on, cond, message) => {
      if (on && cond)
        alertCalls.push({ time: t, message, freq: "once_per_bar_close" });
    };
    call(cfg.bullStartOn, obTrendStart, cfg.bullStartTxt);
    call(cfg.bearStartOn, osTrendStart, cfg.bearStartTxt);
    call(cfg.bullReversalOn, obReversal, cfg.bullReversalTxt);
    call(cfg.bearReversalOn, osReversal, cfg.bearReversalTxt);
    call(cfg.bullCrossOn, crossBull, cfg.bullCrossTxt);
    call(cfg.bearCrossOn, crossBear, cfg.bearCrossTxt);
    let startLongDeal = false;
    let startShortDeal = false;
    switch (cfg.strategyEntry) {
      case "1 Trend Following @ Square":
        if (obTrendStart && cfg.longDealsEnabled)
          startLongDeal = true;
        else if (osTrendStart && cfg.shortDealsEnabled)
          startShortDeal = true;
        break;
      case "2 Reversal @ Square":
        if (osTrendStart && cfg.longDealsEnabled)
          startLongDeal = true;
        else if (obTrendStart && cfg.shortDealsEnabled)
          startShortDeal = true;
        break;
      case "3 Reversal Trade @ Triangle":
        if (obReversal && cfg.shortDealsEnabled)
          startShortDeal = true;
        else if (osReversal && cfg.longDealsEnabled)
          startLongDeal = true;
        break;
      case "4 Re-enter Trend Trade @ Triangle":
        if (osReversal && cfg.shortDealsEnabled)
          startShortDeal = true;
        else if (obReversal && cfg.longDealsEnabled)
          startLongDeal = true;
        break;
      case "5 Pings":
        if (crossBull && cfg.longDealsEnabled)
          startLongDeal = true;
        else if (crossBear && cfg.shortDealsEnabled)
          startShortDeal = true;
        break;
      case "6 Zero Line Cross":
        if (zeroLong && cfg.longDealsEnabled)
          startLongDeal = true;
        else if (zeroShort && cfg.shortDealsEnabled)
          startShortDeal = true;
        break;
    }
    signal[i] = i === 0 ? 16 ** 10 : (startShortDeal ? 2 : 0) + 10 * (startLongDeal ? 2 : 0);
    if (cfg.plotStrategyEntry && startLongDeal) {
      markers.push({
        time: t,
        position: "belowBar",
        shape: "triangleUp",
        color: bullcol,
        size: "tiny",
        text: "Long",
        textColor: shortcol,
        forceOverlay: true,
        id: "shape10"
      });
    }
    if (cfg.plotStrategyEntry && startShortDeal) {
      markers.push({
        time: t,
        position: "aboveBar",
        shape: "triangleDown",
        color: bearcol,
        size: "tiny",
        text: "Short",
        textColor: shortcol,
        forceOverlay: true,
        id: "shape11"
      });
    }
  }
  setDrawingBar(null);
  const gradientBullColor = cfg.plotShading ? String(color.new(bullcol, 100)) : invisible;
  const gradientBearColor = cfg.plotShading ? String(color.new(bearcol, 100)) : invisible;
  const constant = (v) => new Array(n).fill(v);
  const P = (values, c) => values.map((value, i) => ({ time: bars[i].time, value, color: c }));
  const hl = (value, title, c) => ({ value, options: { title, color: c, linestyle: "solid", linewidth: 1 } });
  const middleColor = String(color.new(shortcol, 80));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
    plots: {
      plot0: P(fast, shortcol),
      plot1: P(slow, LONG_COLOR),
      plot2: P(average, shortcol),
      plot3: dotSmall,
      plot4: dotBig,
      plot5: signal.map((value, i) => ({ time: bars[i].time, value }))
    },
    // the hlines are na outside the oscillator mode
    hlines: mode === MODE1 ? [
      hl(0, "Top", bearMedium),
      hl(-threshold, "Top Threshold", bearMedium),
      hl(-50, "Middle Line", middleColor),
      hl(-100 + threshold, "Bottom Threshold", bullMedium),
      hl(-100, "Bottom", bullMedium)
    ] : [],
    fills: [
      { plot1: "plot0", plot2: "plot1", options: { title: "Overbought Gradient Fill" }, gradient: {
        topValue: constant(0),
        bottomValue: constant(-30),
        topColor: constant(String(color.new(gradientBearColor, 0))),
        bottomColor: constant(gradientBearColor)
      } },
      { plot1: "plot0", plot2: "plot1", options: { title: "Oversold Gradient Fill" }, gradient: {
        topValue: constant(-70),
        bottomValue: constant(-100),
        topColor: constant(gradientBullColor),
        bottomColor: constant(String(color.new(gradientBullColor, 0)))
      } }
    ],
    markers,
    boxes: drawingOutputs(bars).boxes ?? [],
    alerts: alertStates(alertConditions, bars, flags),
    alertCalls
  };
}
var RTrendExhaustion = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  RTrendExhaustion,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
