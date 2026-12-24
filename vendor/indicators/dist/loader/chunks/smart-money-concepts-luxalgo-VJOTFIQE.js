import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/smart-money-concepts-luxalgo.ts
import {
  ta,
  Series,
  array,
  color,
  compare,
  math,
  str,
  callsite,
  timeframe,
  barTime,
  line,
  label,
  box,
  resample,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  holdDrawing
} from "oakscriptjs";
var GREEN = "#089981";
var RED = "#F23645";
var BLUE = "#2157f3";
var GRAY = "#878b94";
var MONO_BULLISH = "#b2b5be";
var MONO_BEARISH = "#5d606b";
var BULLISH = 1;
var BEARISH = -1;
var BULLISH_LEG = 1;
var BEARISH_LEG = 0;
var ALL = "All";
var BOS = "BOS";
var CHOCH = "CHoCH";
var SOLID = "\u23AF\u23AF\u23AF";
var DASHED = "----";
var DOTTED = "\xB7\xB7\xB7\xB7";
var defaultInputs = {
  mode: "Historical",
  style: "Colored",
  showTrend: false,
  showInternals: true,
  showInternalBull: "All",
  internalBullColor: GREEN,
  showInternalBear: "All",
  internalBearColor: RED,
  internalFilterConfluence: false,
  internalStructureSize: "tiny",
  showStructure: true,
  showSwingBull: "All",
  swingBullColor: GREEN,
  showSwingBear: "All",
  swingBearColor: RED,
  swingStructureSize: "small",
  showSwings: false,
  swingsLength: 50,
  showHighLowSwings: true,
  showInternalOrderBlocks: true,
  internalOrderBlocksSize: 5,
  showSwingOrderBlocks: false,
  swingOrderBlocksSize: 5,
  orderBlockFilter: "Atr",
  orderBlockMitigation: "High/Low",
  // color.new(c, 80) as an input default: alpha byte 51; color.new(c, 70): alpha byte 77
  internalBullishOrderBlockColor: "#3179f533",
  internalBearishOrderBlockColor: "#f77c8033",
  swingBullishOrderBlockColor: "#1848cc33",
  swingBearishOrderBlockColor: "#b2283333",
  showEqualHighsLows: true,
  equalHighsLowsLength: 3,
  equalHighsLowsThreshold: 0.1,
  equalHighsLowsSize: "tiny",
  showFairValueGaps: false,
  fairValueGapsThreshold: true,
  fairValueGapsTimeframe: "",
  fairValueGapsBullColor: "#00ff684D",
  fairValueGapsBearColor: "#ff00084D",
  fairValueGapsExtend: 1,
  showDailyLevels: false,
  dailyLevelsStyle: SOLID,
  dailyLevelsColor: BLUE,
  showWeeklyLevels: false,
  weeklyLevelsStyle: SOLID,
  weeklyLevelsColor: BLUE,
  showMonthlyLevels: false,
  monthlyLevelsStyle: SOLID,
  monthlyLevelsColor: BLUE,
  showPremiumDiscountZones: false,
  premiumZoneColor: RED,
  equilibriumZoneColor: GRAY,
  discountZoneColor: GREEN
};
var SMART_GROUP = "Smart Money Concepts";
var INTERNAL_GROUP = "Real Time Internal Structure";
var SWING_GROUP = "Real Time Swing Structure";
var BLOCKS_GROUP = "Order Blocks";
var EQUAL_GROUP = "EQH/EQL";
var GAPS_GROUP = "Fair Value Gaps";
var LEVELS_GROUP = "Highs & Lows MTF";
var ZONES_GROUP = "Premium & Discount Zones";
var SHOWS = [ALL, BOS, CHOCH];
var SIZES = ["tiny", "small", "normal"];
var STYLES = [SOLID, DASHED, DOTTED];
var inputConfig = [
  {
    id: "mode",
    type: "string",
    title: "Mode",
    defval: "Historical",
    options: ["Historical", "Present"],
    group: SMART_GROUP,
    tooltip: "Allows to display historical Structure or only the recent ones"
  },
  {
    id: "style",
    type: "string",
    title: "Style",
    defval: "Colored",
    options: ["Colored", "Monochrome"],
    group: SMART_GROUP,
    tooltip: "Indicator color theme"
  },
  {
    id: "showTrend",
    type: "bool",
    title: "Color Candles",
    defval: false,
    group: SMART_GROUP,
    tooltip: "Display additional candles with a color reflecting the current trend detected by structure"
  },
  {
    id: "showInternals",
    type: "bool",
    title: "Show Internal Structure",
    defval: true,
    group: INTERNAL_GROUP,
    tooltip: "Display internal market structure"
  },
  { id: "showInternalBull", type: "string", title: "Bullish Structure", defval: ALL, options: SHOWS, group: INTERNAL_GROUP, inline: "ibull" },
  { id: "internalBullColor", type: "color", title: "", defval: GREEN, group: INTERNAL_GROUP, inline: "ibull" },
  { id: "showInternalBear", type: "string", title: "Bearish Structure", defval: ALL, options: SHOWS, group: INTERNAL_GROUP, inline: "ibear" },
  { id: "internalBearColor", type: "color", title: "", defval: RED, group: INTERNAL_GROUP, inline: "ibear" },
  {
    id: "internalFilterConfluence",
    type: "bool",
    title: "Confluence Filter",
    defval: false,
    group: INTERNAL_GROUP,
    tooltip: "Filter non significant internal structure breakouts"
  },
  { id: "internalStructureSize", type: "string", title: "Internal Label Size", defval: "tiny", options: SIZES, group: INTERNAL_GROUP },
  {
    id: "showStructure",
    type: "bool",
    title: "Show Swing Structure",
    defval: true,
    group: SWING_GROUP,
    tooltip: "Display swing market Structure"
  },
  { id: "showSwingBull", type: "string", title: "Bullish Structure", defval: ALL, options: SHOWS, group: SWING_GROUP, inline: "bull" },
  { id: "swingBullColor", type: "color", title: "", defval: GREEN, group: SWING_GROUP, inline: "bull" },
  { id: "showSwingBear", type: "string", title: "Bearish Structure", defval: ALL, options: SHOWS, group: SWING_GROUP, inline: "bear" },
  { id: "swingBearColor", type: "color", title: "", defval: RED, group: SWING_GROUP, inline: "bear" },
  { id: "swingStructureSize", type: "string", title: "Swing Label Size", defval: "small", options: SIZES, group: SWING_GROUP },
  {
    id: "showSwings",
    type: "bool",
    title: "Show Swings Points",
    defval: false,
    group: SWING_GROUP,
    inline: "swings",
    tooltip: "Display swing point as labels on the chart"
  },
  { id: "swingsLength", type: "int", title: "", defval: 50, min: 10, group: SWING_GROUP, inline: "swings" },
  {
    id: "showHighLowSwings",
    type: "bool",
    title: "Show Strong/Weak High/Low",
    defval: true,
    group: SWING_GROUP,
    tooltip: "Highlight most recent strong and weak high/low points on the chart"
  },
  {
    id: "showInternalOrderBlocks",
    type: "bool",
    title: "Internal Order Blocks",
    defval: true,
    group: BLOCKS_GROUP,
    inline: "iob",
    tooltip: "Display internal order blocks on the chart\n\nNumber of internal order blocks to display on the chart"
  },
  { id: "internalOrderBlocksSize", type: "int", title: "", defval: 5, min: 1, max: 20, group: BLOCKS_GROUP, inline: "iob" },
  {
    id: "showSwingOrderBlocks",
    type: "bool",
    title: "Swing Order Blocks",
    defval: false,
    group: BLOCKS_GROUP,
    inline: "ob",
    tooltip: "Display swing order blocks on the chart\n\nNumber of internal swing blocks to display on the chart"
  },
  { id: "swingOrderBlocksSize", type: "int", title: "", defval: 5, min: 1, max: 20, group: BLOCKS_GROUP, inline: "ob" },
  {
    id: "orderBlockFilter",
    type: "string",
    title: "Order Block Filter",
    defval: "Atr",
    options: ["Atr", "Cumulative Mean Range"],
    group: BLOCKS_GROUP,
    tooltip: "Method used to filter out volatile order blocks \n\nIt is recommended to use the cumulative mean range method when a low amount of data is available"
  },
  {
    id: "orderBlockMitigation",
    type: "string",
    title: "Order Block Mitigation",
    defval: "High/Low",
    options: ["Close", "High/Low"],
    group: BLOCKS_GROUP,
    tooltip: "Select what values to use for order block mitigation"
  },
  { id: "internalBullishOrderBlockColor", type: "color", title: "Internal Bullish OB", defval: "#3179f533", group: BLOCKS_GROUP },
  { id: "internalBearishOrderBlockColor", type: "color", title: "Internal Bearish OB", defval: "#f77c8033", group: BLOCKS_GROUP },
  { id: "swingBullishOrderBlockColor", type: "color", title: "Bullish OB", defval: "#1848cc33", group: BLOCKS_GROUP },
  { id: "swingBearishOrderBlockColor", type: "color", title: "Bearish OB", defval: "#b2283333", group: BLOCKS_GROUP },
  {
    id: "showEqualHighsLows",
    type: "bool",
    title: "Equal High/Low",
    defval: true,
    group: EQUAL_GROUP,
    tooltip: "Display equal highs and equal lows on the chart"
  },
  {
    id: "equalHighsLowsLength",
    type: "int",
    title: "Bars Confirmation",
    defval: 3,
    min: 1,
    group: EQUAL_GROUP,
    tooltip: "Number of bars used to confirm equal highs and equal lows"
  },
  {
    id: "equalHighsLowsThreshold",
    type: "float",
    title: "Threshold",
    defval: 0.1,
    min: 0,
    max: 0.5,
    step: 0.1,
    group: EQUAL_GROUP,
    tooltip: "Sensitivity threshold in a range (0, 1) used for the detection of equal highs & lows\n\nLower values will return fewer but more pertinent results"
  },
  { id: "equalHighsLowsSize", type: "string", title: "Label Size", defval: "tiny", options: SIZES, group: EQUAL_GROUP },
  {
    id: "showFairValueGaps",
    type: "bool",
    title: "Fair Value Gaps",
    defval: false,
    group: GAPS_GROUP,
    tooltip: "Display fair values gaps on the chart"
  },
  {
    id: "fairValueGapsThreshold",
    type: "bool",
    title: "Auto Threshold",
    defval: true,
    group: GAPS_GROUP,
    tooltip: "Filter out non significant fair value gaps"
  },
  {
    id: "fairValueGapsTimeframe",
    type: "timeframe",
    title: "Timeframe",
    defval: "",
    group: GAPS_GROUP,
    tooltip: "Fair value gaps timeframe"
  },
  { id: "fairValueGapsBullColor", type: "color", title: "Bullish FVG", defval: "#00ff684D", group: GAPS_GROUP },
  { id: "fairValueGapsBearColor", type: "color", title: "Bearish FVG", defval: "#ff00084D", group: GAPS_GROUP },
  {
    id: "fairValueGapsExtend",
    type: "int",
    title: "Extend FVG",
    defval: 1,
    min: 0,
    group: GAPS_GROUP,
    tooltip: "Determine how many bars to extend the Fair Value Gap boxes on chart"
  },
  { id: "showDailyLevels", type: "bool", title: "Daily", defval: false, group: LEVELS_GROUP, inline: "daily" },
  { id: "dailyLevelsStyle", type: "string", title: "", defval: SOLID, options: STYLES, group: LEVELS_GROUP, inline: "daily" },
  { id: "dailyLevelsColor", type: "color", title: "", defval: BLUE, group: LEVELS_GROUP, inline: "daily" },
  { id: "showWeeklyLevels", type: "bool", title: "Weekly", defval: false, group: LEVELS_GROUP, inline: "weekly" },
  { id: "weeklyLevelsStyle", type: "string", title: "", defval: SOLID, options: STYLES, group: LEVELS_GROUP, inline: "weekly" },
  { id: "weeklyLevelsColor", type: "color", title: "", defval: BLUE, group: LEVELS_GROUP, inline: "weekly" },
  { id: "showMonthlyLevels", type: "bool", title: "Monthly", defval: false, group: LEVELS_GROUP, inline: "monthly" },
  { id: "monthlyLevelsStyle", type: "string", title: "", defval: SOLID, options: STYLES, group: LEVELS_GROUP, inline: "monthly" },
  { id: "monthlyLevelsColor", type: "color", title: "", defval: BLUE, group: LEVELS_GROUP, inline: "monthly" },
  {
    id: "showPremiumDiscountZones",
    type: "bool",
    title: "Premium/Discount Zones",
    defval: false,
    group: ZONES_GROUP,
    tooltip: "Display premium, discount, and equilibrium zones on chart"
  },
  { id: "premiumZoneColor", type: "color", title: "Premium Zone", defval: RED, group: ZONES_GROUP },
  { id: "equilibriumZoneColor", type: "color", title: "Equilibrium Zone", defval: GRAY, group: ZONES_GROUP },
  { id: "discountZoneColor", type: "color", title: "Discount Zone", defval: GREEN, group: ZONES_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Concepts [LuxAlgo]",
  shortTitle: "LuxAlgo - Smart Money Concepts",
  overlay: true
};
var MAX_LABELS = 500;
var MAX_LINES = 500;
var MAX_BOXES = 500;
var { eq, ne, lt, gt, ge } = compare;
var TRANSPARENT = "transparent";
function getStyle(style) {
  return style === DASHED ? "dashed" : style === DOTTED ? "dotted" : "solid";
}
function timeframeBars(bars, tf, context) {
  const chartTf = chartTimeframe(bars, context);
  const lower = tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf);
  const exchange = lower ? null : securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const lastConfirmed = lastBarConfirmedOf(chart) ? last : last - 1;
  const present = cfg.mode === "Present";
  const mono = cfg.style === "Monochrome";
  const H = bars.map((b) => b.high);
  const L = bars.map((b) => b.low);
  const O = bars.map((b) => b.open);
  const C = bars.map((b) => b.close);
  const T = bars.map((b) => b.time);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const chartTf = chartTimeframe(bars, chart);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const chartInfo = chartTf === "" ? null : timeframe.info(chartTf);
  const lastBarTime = n > 0 ? T[last] : NaN;
  const swingBullishColor = mono ? MONO_BULLISH : cfg.swingBullColor;
  const swingBearishColor = mono ? MONO_BEARISH : cfg.swingBearColor;
  const fairValueGapBullishColor = mono ? String(color.new(MONO_BULLISH, 70)) : cfg.fairValueGapsBullColor;
  const fairValueGapBearishColor = mono ? String(color.new(MONO_BEARISH, 70)) : cfg.fairValueGapsBearColor;
  const premiumZoneColor = mono ? MONO_BEARISH : cfg.premiumZoneColor;
  const discountZoneColor = mono ? MONO_BULLISH : cfg.discountZoneColor;
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS, box: MAX_BOXES });
  const newLine = (x1, y1, x2, y2, lineColor, style = "solid") => line.new(x1, y1, x2, y2, "bar_time", void 0, lineColor, style);
  const newLabel = (o) => label.new(o.x, o.y, o.text, o.byIndex ? "bar_index" : "bar_time", "price", TRANSPARENT, o.style, o.textColor, o.size);
  const newBox = (o) => box.new(o.left, o.top, o.right, o.bottom, o.border, void 0, void 0, o.extend, "bar_time", o.bg);
  const point = (t, price) => ({ time: t, index: NaN, price });
  const newPivot = () => ({ currentLevel: NaN, lastLevel: NaN, crossed: false, barTime: n > 0 ? T[0] : NaN, barIndex: 0 });
  const swingHigh = newPivot();
  const swingLow = newPivot();
  const internalHigh = newPivot();
  const internalLow = newPivot();
  const equalHigh = newPivot();
  const equalLow = newPivot();
  const swingTrend = { bias: 0 };
  const internalTrend = { bias: 0 };
  const equalHighDisplay = { line: null, label: null };
  const equalLowDisplay = { line: null, label: null };
  const fairValueGaps = [];
  const parsedHighs = [];
  const parsedLows = [];
  const highs = [];
  const lows = [];
  const times = [];
  const trailing = { top: NaN, bottom: NaN, barTime: NaN, barIndex: NaN, lastTopTime: NaN, lastBottomTime: NaN };
  const swingOrderBlocks = [];
  const internalOrderBlocks = [];
  const swingOrderBlocksBoxes = [];
  const internalOrderBlocksBoxes = [];
  const initialTime = n > 0 ? T[0] : NaN;
  const atrMeasure = A(ta.atr(bars, 200));
  const volatilityMeasure = cfg.orderBlockFilter === "Atr" ? atrMeasure : A(ta.cum(ta.tr(bars, false))).map((v, i) => v / i);
  const highSeries = Series.fromArray(bars, H);
  const lowSeries = Series.fromArray(bars, L);
  const legState = (size) => ({
    leg: 0,
    highest: A(ta.highest(highSeries, size)),
    lowest: A(ta.lowest(lowSeries, size)),
    lowLabel: varDrawing(),
    highLabel: varDrawing()
  });
  const swingLeg = legState(cfg.swingsLength);
  const internalLeg = legState(5);
  const equalLeg = legState(cfg.equalHighsLowsLength);
  const structureState = () => ({
    bullishBar: true,
    bearishBar: true,
    over: callsite.crossover(),
    under: callsite.crossunder(),
    bull: { line: null, label: null },
    bear: { line: null, label: null }
  });
  const internalStructure = structureState();
  const swingStructure = structureState();
  let fvgBars = null;
  if (cfg.showFairValueGaps) {
    const tf = cfg.fairValueGapsTimeframe;
    if (tf.trim() !== "" && chartTf !== "" && timeframe.in_seconds(tf) < chartSeconds) {
      throw new Error(`Fair value gap timeframe "${tf}" is below the chart timeframe "${chartTf}": the bars do not carry lower timeframe data`);
    }
    fvgBars = timeframeBars(bars, tf, chart);
  }
  let fvgCum = 0;
  let swingsDisplay = null;
  const zones = [];
  const candles = [];
  const flags = alertConditions.map(() => new Array(n).fill(false));
  const AL = {
    internalBullishBOS: 0,
    internalBullishCHoCH: 1,
    internalBearishBOS: 2,
    internalBearishCHoCH: 3,
    swingBullishBOS: 4,
    swingBullishCHoCH: 5,
    swingBearishBOS: 6,
    swingBearishCHoCH: 7,
    internalBullishOrderBlock: 8,
    internalBearishOrderBlock: 9,
    swingBullishOrderBlock: 10,
    swingBearishOrderBlock: 11,
    equalHighs: 12,
    equalLows: 13,
    bullishFairValueGap: 14,
    bearishFairValueGap: 15
  };
  const fire = (k, i) => {
    flags[k][i] = true;
  };
  const drawStructure = (site, p, tag, structureColor, lineStyle, labelStyle, labelSize, i) => {
    if (site.line === null || site.label === null) {
      site.line = varDrawing(line.new(NaN, NaN, NaN, NaN, "bar_time"));
      site.label = varDrawing(label.new(NaN, NaN));
    }
    if (present) {
      line.delete(site.line.value);
      label.delete(site.label.value);
    }
    site.line.value = newLine(p.barTime, p.currentLevel, T[i], p.currentLevel, structureColor, lineStyle);
    site.label.value = newLabel({
      x: math.round(0.5 * (p.barIndex + i)),
      y: p.currentLevel,
      byIndex: true,
      text: tag,
      textColor: structureColor,
      style: labelStyle,
      size: labelSize
    });
  };
  const drawEqualHighLow = (p, level, size, isHigh, i) => {
    const display = isHigh ? equalHighDisplay : equalLowDisplay;
    const tag = isHigh ? "EQH" : "EQL";
    const equalColor = isHigh ? swingBearishColor : swingBullishColor;
    const labelStyle = isHigh ? "label_down" : "label_up";
    if (present) {
      if (display.line)
        line.delete(display.line);
      if (display.label)
        label.delete(display.label);
    }
    display.line = newLine(p.barTime, p.currentLevel, at(T, i - size), level, equalColor, "dotted");
    const labelPosition = math.round(0.5 * (p.barIndex + i - size));
    display.label = newLabel({
      x: labelPosition,
      y: level,
      byIndex: true,
      text: tag,
      textColor: equalColor,
      style: labelStyle,
      size: cfg.equalHighsLowsSize
    });
  };
  const drawSwingLabel = (l_abel, labelTime, labelPrice, tag, labelColor, labelStyle) => {
    if (present && l_abel.value)
      label.delete(l_abel.value);
    l_abel.value = newLabel({ x: labelTime, y: labelPrice, byIndex: false, text: tag, textColor: labelColor, style: labelStyle, size: "small" });
  };
  const getCurrentStructure = (st, size, equalHighLow, internal, i) => {
    const prevLeg = st.leg;
    const newLegHigh = gt(at(H, i - size), st.highest[i]);
    const newLegLow = lt(at(L, i - size), st.lowest[i]);
    if (newLegHigh)
      st.leg = BEARISH_LEG;
    else if (newLegLow)
      st.leg = BULLISH_LEG;
    const change = i > 0 ? st.leg - prevLeg : NaN;
    const isNewPivot = ne(change, 0);
    const pivotLow = eq(change, 1);
    if (!isNewPivot)
      return;
    const swing = !equalHighLow && !internal;
    if (pivotLow) {
      const p = equalHighLow ? equalLow : internal ? internalLow : swingLow;
      const level = at(L, i - size);
      if (equalHighLow && lt(Math.abs(p.currentLevel - level), cfg.equalHighsLowsThreshold * atrMeasure[i])) {
        drawEqualHighLow(p, level, size, false, i);
        fire(AL.equalLows, i);
      }
      p.lastLevel = p.currentLevel;
      p.currentLevel = level;
      p.crossed = false;
      p.barTime = at(T, i - size);
      p.barIndex = i - size;
      if (swing) {
        trailing.bottom = p.currentLevel;
        trailing.barTime = p.barTime;
        trailing.barIndex = p.barIndex;
        trailing.lastBottomTime = p.barTime;
      }
      if (cfg.showSwings && swing) {
        drawSwingLabel(st.lowLabel, p.barTime, p.currentLevel, lt(p.currentLevel, p.lastLevel) ? "LL" : "HL", swingBullishColor, "label_up");
      }
    } else {
      const p = equalHighLow ? equalHigh : internal ? internalHigh : swingHigh;
      const level = at(H, i - size);
      if (equalHighLow && lt(Math.abs(p.currentLevel - level), cfg.equalHighsLowsThreshold * atrMeasure[i])) {
        drawEqualHighLow(p, level, size, true, i);
        fire(AL.equalHighs, i);
      }
      p.lastLevel = p.currentLevel;
      p.currentLevel = level;
      p.crossed = false;
      p.barTime = at(T, i - size);
      p.barIndex = i - size;
      if (swing) {
        trailing.top = p.currentLevel;
        trailing.barTime = p.barTime;
        trailing.barIndex = p.barIndex;
        trailing.lastTopTime = p.barTime;
      }
      if (cfg.showSwings && swing) {
        drawSwingLabel(st.highLabel, p.barTime, p.currentLevel, gt(p.currentLevel, p.lastLevel) ? "HH" : "LH", swingBearishColor, "label_down");
      }
    }
  };
  const storeOrderBlock = (p, internal, bias, i) => {
    if (!(!internal && cfg.showSwingOrderBlocks || internal && cfg.showInternalOrderBlocks))
      return;
    let parsedIndex;
    if (bias === BEARISH) {
      const slice = array.slice(parsedHighs, p.barIndex, i);
      parsedIndex = p.barIndex + array.indexof(slice, array.max(slice));
    } else {
      const slice = array.slice(parsedLows, p.barIndex, i);
      parsedIndex = p.barIndex + array.indexof(slice, array.min(slice));
    }
    const block = {
      barHigh: array.get(parsedHighs, parsedIndex),
      barLow: array.get(parsedLows, parsedIndex),
      barTime: array.get(times, parsedIndex),
      bias
    };
    const orderBlocks = internal ? internalOrderBlocks : swingOrderBlocks;
    if (orderBlocks.length >= 100)
      orderBlocks.pop();
    orderBlocks.unshift(block);
  };
  const displayStructure = (st, internal, i) => {
    if (cfg.internalFilterConfluence) {
      const upperWick = H[i] - Math.max(C[i], O[i]);
      const lowerPart = Math.min(C[i], O[i] - L[i]);
      st.bullishBar = gt(upperWick, lowerPart);
      st.bearishBar = lt(upperWick, lowerPart);
    }
    const trend = internal ? internalTrend : swingTrend;
    const lineStyle = internal ? "dashed" : "solid";
    const labelSize = internal ? cfg.internalStructureSize : cfg.swingStructureSize;
    const storeBlocks = internal && cfg.showInternalOrderBlocks || !internal && cfg.showSwingOrderBlocks;
    const shown = (enabled, show, tag) => enabled && (show === ALL || show === BOS && tag !== CHOCH || show === CHOCH && tag === CHOCH);
    let p = internal ? internalHigh : swingHigh;
    let extraCondition = internal ? ne(internalHigh.currentLevel, swingHigh.currentLevel) && st.bullishBar : true;
    const bullishColor = mono ? MONO_BULLISH : internal ? cfg.internalBullColor : cfg.swingBullColor;
    const crossedOver = st.over(C[i], p.currentLevel);
    if (crossedOver && !p.crossed && extraCondition) {
      const tag = trend.bias === BEARISH ? CHOCH : BOS;
      if (internal)
        fire(tag === CHOCH ? AL.internalBullishCHoCH : AL.internalBullishBOS, i);
      else
        fire(tag === CHOCH ? AL.swingBullishCHoCH : AL.swingBullishBOS, i);
      p.crossed = true;
      trend.bias = BULLISH;
      const display = internal ? shown(cfg.showInternals, cfg.showInternalBull, tag) : shown(cfg.showStructure, cfg.showSwingBull, tag);
      if (display)
        drawStructure(st.bull, p, tag, bullishColor, lineStyle, "label_down", labelSize, i);
      if (storeBlocks)
        storeOrderBlock(p, internal, BULLISH, i);
    }
    p = internal ? internalLow : swingLow;
    extraCondition = internal ? ne(internalLow.currentLevel, swingLow.currentLevel) && st.bearishBar : true;
    const bearishColor = mono ? MONO_BEARISH : internal ? cfg.internalBearColor : cfg.swingBearColor;
    const crossedUnder = st.under(C[i], p.currentLevel);
    if (crossedUnder && !p.crossed && extraCondition) {
      const tag = trend.bias === BULLISH ? CHOCH : BOS;
      if (internal)
        fire(tag === CHOCH ? AL.internalBearishCHoCH : AL.internalBearishBOS, i);
      else
        fire(tag === CHOCH ? AL.swingBearishCHoCH : AL.swingBearishBOS, i);
      p.crossed = true;
      trend.bias = BEARISH;
      const display = internal ? shown(cfg.showInternals, cfg.showInternalBear, tag) : shown(cfg.showStructure, cfg.showSwingBear, tag);
      if (display)
        drawStructure(st.bear, p, tag, bearishColor, lineStyle, "label_up", labelSize, i);
      if (storeBlocks)
        storeOrderBlock(p, internal, BEARISH, i);
    }
  };
  const deleteOrderBlocks = (internal, i) => {
    const orderBlocks = internal ? internalOrderBlocks : swingOrderBlocks;
    const bearishSource = cfg.orderBlockMitigation === "Close" ? C[i] : H[i];
    const bullishSource = cfg.orderBlockMitigation === "Close" ? C[i] : L[i];
    for (let index = 0; index < orderBlocks.length; index++) {
      const block = orderBlocks[index];
      let crossed = false;
      if (gt(bearishSource, block.barHigh) && block.bias === BEARISH) {
        crossed = true;
        fire(internal ? AL.internalBearishOrderBlock : AL.swingBearishOrderBlock, i);
      } else if (lt(bullishSource, block.barLow) && block.bias === BULLISH) {
        crossed = true;
        fire(internal ? AL.internalBullishOrderBlock : AL.swingBullishOrderBlock, i);
      }
      if (crossed)
        orderBlocks.splice(index, 1);
    }
  };
  const drawOrderBlocks = (internal) => {
    const orderBlocks = internal ? internalOrderBlocks : swingOrderBlocks;
    const maxOrderBlocks = internal ? cfg.internalOrderBlocksSize : cfg.swingOrderBlocksSize;
    const blockBoxes = internal ? internalOrderBlocksBoxes : swingOrderBlocksBoxes;
    const shownCount = Math.min(maxOrderBlocks, orderBlocks.length);
    for (let index = 0; index < shownCount; index++) {
      const block = orderBlocks[index];
      const bearish = block.bias === BEARISH;
      const blockColor = mono ? String(color.new(bearish ? MONO_BEARISH : MONO_BULLISH, 80)) : internal ? bearish ? cfg.internalBearishOrderBlockColor : cfg.internalBullishOrderBlockColor : bearish ? cfg.swingBearishOrderBlockColor : cfg.swingBullishOrderBlockColor;
      const b = array.get(blockBoxes, index);
      box.set_top_left_point(b, point(block.barTime, block.barHigh));
      box.set_bottom_right_point(b, point(lastBarTime, block.barLow));
      box.set_border_color(b, internal ? TRANSPARENT : blockColor);
      box.set_bgcolor(b, blockColor);
    }
  };
  const drawLevels = (tf, sameTimeframe, style, levelColor, i) => {
    const { htf, group } = timeframeBars(bars, tf, chart);
    const g = group[i];
    const previous = g > 0 ? htf[g - 1] : null;
    const parsedTop = sameTimeframe ? H[i] : previous ? previous.high : NaN;
    const parsedBottom = sameTimeframe ? L[i] : previous ? previous.low : NaN;
    const parsedLeftTime = sameTimeframe ? T[i] : previous ? previous.time : NaN;
    const parsedRightTime = sameTimeframe ? T[i] : htf[g].time;
    let parsedTopTime = T[i];
    let parsedBottomTime = T[i];
    if (!sameTimeframe) {
      const leftIndex = array.binary_search_rightmost(times, parsedLeftTime);
      const rightIndex = array.binary_search_rightmost(times, parsedRightTime);
      const timeArray = array.slice(times, leftIndex, rightIndex);
      const topArray = array.slice(highs, leftIndex, rightIndex);
      const bottomArray = array.slice(lows, leftIndex, rightIndex);
      parsedTopTime = array.size(timeArray) > 0 ? array.get(timeArray, array.indexof(topArray, array.max(topArray))) : initialTime;
      parsedBottomTime = array.size(timeArray) > 0 ? array.get(timeArray, array.indexof(bottomArray, array.min(bottomArray))) : initialTime;
    }
    const rightTime = lastBarTime + 20 * (T[i] - at(T, i - 1));
    const lineStyle = getStyle(style);
    holdDrawing(newLine(parsedTopTime, parsedTop, rightTime, parsedTop, levelColor, lineStyle));
    holdDrawing(newLine(parsedBottomTime, parsedBottom, rightTime, parsedBottom, levelColor, lineStyle));
    holdDrawing(newLabel({ x: rightTime, y: parsedTop, byIndex: false, text: str.format("P{0}H", tf), textColor: levelColor, style: "label_left", size: "small" }));
    holdDrawing(newLabel({ x: rightTime, y: parsedBottom, byIndex: false, text: str.format("P{0}L", tf), textColor: levelColor, style: "label_left", size: "small" }));
  };
  const higherTimeframe = (tf) => chartSeconds > timeframe.in_seconds(tf);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const barDuration = T[i] - at(T, i - 1);
    if (i === 0) {
      if (cfg.showSwingOrderBlocks) {
        for (let k = 1; k <= cfg.swingOrderBlocksSize; k++) {
          swingOrderBlocksBoxes.push(newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, extend: "right" }));
        }
      }
      if (cfg.showInternalOrderBlocks) {
        for (let k = 1; k <= cfg.internalOrderBlocksSize; k++) {
          internalOrderBlocksBoxes.push(newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, extend: "right" }));
        }
      }
    }
    const highVolatilityBar = ge(H[i] - L[i], 2 * volatilityMeasure[i]);
    parsedHighs.push(highVolatilityBar ? L[i] : H[i]);
    parsedLows.push(highVolatilityBar ? H[i] : L[i]);
    highs.push(H[i]);
    lows.push(L[i]);
    times.push(T[i]);
    if (cfg.showTrend) {
      const candleColor = internalTrend.bias === BULLISH ? swingBullishColor : swingBearishColor;
      candles.push({ time: bars[i].time, open: O[i], high: H[i], low: L[i], close: C[i], color: candleColor, wickColor: candleColor, borderColor: candleColor });
    } else {
      candles.push({ time: bars[i].time, open: NaN, high: NaN, low: NaN, close: NaN });
    }
    if (cfg.showHighLowSwings || cfg.showPremiumDiscountZones) {
      trailing.top = math.max(H[i], trailing.top);
      trailing.lastTopTime = eq(trailing.top, H[i]) ? T[i] : trailing.lastTopTime;
      trailing.bottom = math.min(L[i], trailing.bottom);
      trailing.lastBottomTime = eq(trailing.bottom, L[i]) ? T[i] : trailing.lastBottomTime;
      if (cfg.showHighLowSwings) {
        if (swingsDisplay === null) {
          swingsDisplay = {
            topLine: holdDrawing(newLine(NaN, NaN, NaN, NaN, swingBearishColor)),
            bottomLine: holdDrawing(newLine(NaN, NaN, NaN, NaN, swingBullishColor)),
            topLabel: holdDrawing(newLabel({ x: NaN, y: NaN, byIndex: false, text: "", textColor: swingBearishColor, style: "label_down", size: "tiny" })),
            bottomLabel: holdDrawing(newLabel({ x: NaN, y: NaN, byIndex: false, text: "", textColor: swingBullishColor, style: "label_up", size: "tiny" }))
          };
        }
        const rightTimeBar = lastBarTime + 20 * barDuration;
        const d = swingsDisplay;
        line.set_first_point(d.topLine, point(trailing.lastTopTime, trailing.top));
        line.set_second_point(d.topLine, point(rightTimeBar, trailing.top));
        label.set_point(d.topLabel, point(rightTimeBar, trailing.top));
        label.set_text(d.topLabel, swingTrend.bias === BEARISH ? "Strong High" : "Weak High");
        line.set_first_point(d.bottomLine, point(trailing.lastBottomTime, trailing.bottom));
        line.set_second_point(d.bottomLine, point(rightTimeBar, trailing.bottom));
        label.set_point(d.bottomLabel, point(rightTimeBar, trailing.bottom));
        label.set_text(d.bottomLabel, swingTrend.bias === BULLISH ? "Strong Low" : "Weak Low");
      }
      if (cfg.showPremiumDiscountZones) {
        const { top, bottom } = trailing;
        const middleIndex = math.round(0.5 * (trailing.barIndex + last));
        const equilibriumLevel = math.avg(top, bottom);
        const zoneData = [
          [top, middleIndex, top, 0.95 * top + 0.05 * bottom, "Premium", premiumZoneColor, "label_down"],
          [equilibriumLevel, last, 0.525 * top + 0.475 * bottom, 0.525 * bottom + 0.475 * top, "Equilibrium", cfg.equilibriumZoneColor, "label_left"],
          [bottom, middleIndex, 0.95 * bottom + 0.05 * top, bottom, "Discount", discountZoneColor, "label_up"]
        ];
        zoneData.forEach(([labelLevel, labelIndex, zoneTop, zoneBottom, tag, zoneColor, style], k) => {
          if (zones.length <= k) {
            zones.push({
              label: holdDrawing(newLabel({ x: NaN, y: NaN, byIndex: true, text: tag, textColor: zoneColor, style, size: "small" })),
              box: holdDrawing(newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, bg: String(color.new(zoneColor, 80)), border: TRANSPARENT }))
            });
          }
          const zone = zones[k];
          box.set_top_left_point(zone.box, point(trailing.barTime, zoneTop));
          box.set_bottom_right_point(zone.box, point(lastBarTime, zoneBottom));
          label.set_point(zone.label, { time: NaN, index: labelIndex, price: labelLevel });
        });
      }
    }
    if (cfg.showFairValueGaps) {
      for (let index = 0; index < fairValueGaps.length; index++) {
        const gap = fairValueGaps[index];
        if (lt(L[i], gap.bottom) && gap.bias === BULLISH || gt(H[i], gap.top) && gap.bias === BEARISH) {
          box.delete(gap.topBox);
          box.delete(gap.bottomBox);
          fairValueGaps.splice(index, 1);
        }
      }
    }
    getCurrentStructure(swingLeg, cfg.swingsLength, false, false, i);
    getCurrentStructure(internalLeg, 5, false, true, i);
    if (cfg.showEqualHighsLows)
      getCurrentStructure(equalLeg, cfg.equalHighsLowsLength, true, false, i);
    if (cfg.showInternals || cfg.showInternalOrderBlocks || cfg.showTrend)
      displayStructure(internalStructure, true, i);
    if (cfg.showStructure || cfg.showSwingOrderBlocks || cfg.showHighLowSwings)
      displayStructure(swingStructure, false, i);
    if (cfg.showInternalOrderBlocks)
      deleteOrderBlocks(true, i);
    if (cfg.showSwingOrderBlocks)
      deleteOrderBlocks(false, i);
    if (fvgBars) {
      const { htf, group } = fvgBars;
      const g = group[i];
      const cur = htf[g];
      const prev1 = g > 0 ? htf[g - 1] : null;
      const prev2 = g > 1 ? htf[g - 2] : null;
      const lastClose = prev1 ? prev1.close : NaN;
      const lastOpen = prev1 ? prev1.open : NaN;
      const lastTime = prev1 ? prev1.time : NaN;
      const currentHigh = cur.high;
      const currentLow = cur.low;
      const currentTime = cur.time;
      const last2High = prev2 ? prev2.high : NaN;
      const last2Low = prev2 ? prev2.low : NaN;
      const barDeltaPercent = (lastClose - lastOpen) / (lastOpen * 100);
      const newTimeframe = i > 0 && group[i] !== group[i - 1];
      const delta = Math.abs(newTimeframe ? barDeltaPercent : 0);
      if (!Number.isNaN(delta))
        fvgCum += delta;
      const threshold = cfg.fairValueGapsThreshold ? (Number.isNaN(delta) ? NaN : fvgCum) / i * 2 : 0;
      const bullishFairValueGap = gt(currentLow, last2High) && gt(lastClose, last2High) && gt(barDeltaPercent, threshold) && newTimeframe;
      const bearishFairValueGap = lt(currentHigh, last2Low) && lt(lastClose, last2Low) && gt(-barDeltaPercent, threshold) && newTimeframe;
      const fairValueGapBox = (topPrice, bottomPrice, boxColor) => newBox({
        left: lastTime,
        top: topPrice,
        right: currentTime + cfg.fairValueGapsExtend * barDuration,
        bottom: bottomPrice,
        border: boxColor,
        bg: boxColor
      });
      if (bullishFairValueGap) {
        fire(AL.bullishFairValueGap, i);
        const middle = math.avg(currentLow, last2High);
        const topBox = fairValueGapBox(currentLow, middle, fairValueGapBullishColor);
        const bottomBox = fairValueGapBox(middle, last2High, fairValueGapBullishColor);
        fairValueGaps.unshift({ top: currentLow, bottom: last2High, bias: BULLISH, topBox, bottomBox });
      }
      if (bearishFairValueGap) {
        fire(AL.bearishFairValueGap, i);
        const middle = math.avg(currentHigh, last2Low);
        const topBox = fairValueGapBox(currentHigh, middle, fairValueGapBearishColor);
        const bottomBox = fairValueGapBox(middle, last2Low, fairValueGapBearishColor);
        fairValueGaps.unshift({ top: currentHigh, bottom: last2Low, bias: BEARISH, topBox, bottomBox });
      }
    }
    if (i === lastConfirmed || i === last) {
      if (cfg.showInternalOrderBlocks)
        drawOrderBlocks(true);
      if (cfg.showSwingOrderBlocks)
        drawOrderBlocks(false);
    }
    if (i === lastConfirmed) {
      if (chartInfo) {
        if (cfg.showDailyLevels && !higherTimeframe("D"))
          drawLevels("D", chartInfo.isdaily, cfg.dailyLevelsStyle, cfg.dailyLevelsColor, i);
        if (cfg.showWeeklyLevels && !higherTimeframe("W"))
          drawLevels("W", chartInfo.isweekly, cfg.weeklyLevelsStyle, cfg.weeklyLevelsColor, i);
        if (cfg.showMonthlyLevels && !higherTimeframe("M"))
          drawLevels("M", chartInfo.ismonthly, cfg.monthlyLevelsStyle, cfg.monthlyLevelsColor, i);
      }
    }
  }
  const onBar = (t) => {
    if (!(t <= lastBarTime))
      return t;
    let lo = 0;
    let hi = last;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (T[mid] < t)
        lo = mid + 1;
      else
        hi = mid;
    }
    return T[lo];
  };
  const indexTime = (index) => barTime(bars, index);
  const outLines = [];
  for (const o of line.all()) {
    if ([o.x1, o.y1, o.x2, o.y2].some(Number.isNaN))
      continue;
    const out = { time1: onBar(o.x1), price1: o.y1, time2: onBar(o.x2), price2: o.y2, color: String(o.color) };
    if (o.style !== "solid")
      out.style = o.style;
    outLines.push(out);
  }
  const outLabels = [];
  for (const o of label.all()) {
    if (Number.isNaN(o.x) || Number.isNaN(o.y))
      continue;
    const time = o.xloc === "bar_index" ? indexTime(o.x) : onBar(o.x);
    if (Number.isNaN(time))
      continue;
    const out = { time, price: o.y, text: o.text ?? "", color: TRANSPARENT, style: o.style, size: o.size };
    if (o.textcolor !== void 0)
      out.textColor = String(o.textcolor);
    outLabels.push(out);
  }
  const outBoxes = [];
  for (const o of box.all()) {
    if ([o.left, o.top, o.right, o.bottom].some(Number.isNaN))
      continue;
    const out = { time1: onBar(o.left), price1: o.top, time2: onBar(o.right), price2: o.bottom };
    if (o.bgcolor !== void 0)
      out.bgColor = String(o.bgcolor);
    if (o.border_color !== void 0)
      out.borderColor = String(o.border_color);
    if (o.extend === "right")
      out.extend = "right";
    outBoxes.push(out);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { trendCandles: candles },
    lines: outLines,
    labels: outLabels,
    boxes: outBoxes,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "Internal Bullish BOS", message: "Internal Bullish BOS formed" },
  { id: "alert1", title: "Internal Bullish CHoCH", message: "Internal Bullish CHoCH formed" },
  { id: "alert2", title: "Internal Bearish BOS", message: "Internal Bearish BOS formed" },
  { id: "alert3", title: "Internal Bearish CHoCH", message: "Internal Bearish CHoCH formed" },
  { id: "alert4", title: "Bullish BOS", message: "Internal Bullish BOS formed" },
  { id: "alert5", title: "Bullish CHoCH", message: "Internal Bullish CHoCH formed" },
  { id: "alert6", title: "Bearish BOS", message: "Bearish BOS formed" },
  { id: "alert7", title: "Bearish CHoCH", message: "Bearish CHoCH formed" },
  { id: "alert8", title: "Bullish Internal OB Breakout", message: "Price broke bullish internal OB" },
  { id: "alert9", title: "Bearish Internal OB Breakout", message: "Price broke bearish internal OB" },
  { id: "alert10", title: "Bullish Swing OB Breakout", message: "Price broke bullish swing OB" },
  { id: "alert11", title: "Bearish Swing OB Breakout", message: "Price broke bearish swing OB" },
  { id: "alert12", title: "Equal Highs", message: "Equal highs detected" },
  { id: "alert13", title: "Equal Lows", message: "Equal lows detected" },
  { id: "alert14", title: "Bullish FVG", message: "Bullish FVG formed" },
  { id: "alert15", title: "Bearish FVG", message: "Bearish FVG formed" }
];
var SmartMoneyConceptsLuxalgo = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmartMoneyConceptsLuxalgo,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
