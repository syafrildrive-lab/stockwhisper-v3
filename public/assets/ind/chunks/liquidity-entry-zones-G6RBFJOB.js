import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-entry-zones.ts
import {
  ta,
  str,
  color,
  Series,
  line,
  box,
  label,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Bullish Liquidity Reclaim", message: "Bullish liquidity reclaim confirmed" },
  { id: "alert1", title: "Bearish Liquidity Reclaim", message: "Bearish liquidity reclaim confirmed" }
];
var defaultInputs = {
  localEmaLength: 50,
  useLocalEmaFilter: true,
  pivotLength: 5,
  storedLevels: 20,
  minSweepDistanceAtr: 0.1,
  reclaimRule: "Close Back Inside",
  minWickPercent: 0.35,
  maxBodyPercent: 0.65,
  minCandleRangeAtr: 0.2,
  requireBullishBody: true,
  requireBearishBody: true,
  confirmationWindow: 2,
  requireMidlineBreak: true,
  signalCooldownBars: 10,
  enableSimulation: true,
  atrLength: 14,
  stopLossAtrMultiplier: 1.5,
  takeProfitRRInput: "3 RR",
  blockSignalsInTrade: true,
  showStoppedTrades: false,
  showSignalLabels: true,
  showEntryLine: true,
  showStatusPanel: true,
  showSignalBarColors: true,
  showSweepGuides: true,
  guideExtendBars: 20,
  signalLabelSize: "Normal",
  panelPosition: "Bottom Right"
};
var G_TREND = "\u{1F4C8} Trend Filter";
var G_SWEEP = "\u{1F4A7} Liquidity Sweep Detection";
var G_QUALITY = "\u{1F9EA} Candle Quality Filters";
var G_CONFIRM = "\u2705 Entry Confirmation";
var G_SIM = "\u2696\uFE0F ATR Risk Projection";
var G_VISUAL = "\u{1F3A8} Visual Settings";
var inputConfig = [
  {
    id: "localEmaLength",
    type: "int",
    title: "\u{1F4CF} EMA Length",
    defval: 50,
    min: 1,
    group: G_TREND,
    display: "none",
    tooltip: "Defines the local EMA used for the optional trend filter. Higher values create a smoother directional filter."
  },
  {
    id: "useLocalEmaFilter",
    type: "bool",
    title: "\u{1F9ED} Use EMA Trend Filter",
    defval: true,
    group: G_TREND,
    display: "none",
    tooltip: "When enabled, long signals require price above the EMA and short signals require price below the EMA."
  },
  {
    id: "pivotLength",
    type: "int",
    title: "\u{1F9F1} Swing Pivot Length",
    defval: 5,
    min: 1,
    group: G_SWEEP,
    display: "none",
    tooltip: "Controls how swing highs and swing lows are detected for liquidity reference levels."
  },
  {
    id: "storedLevels",
    type: "int",
    title: "\u{1F4DA} Stored Liquidity Levels",
    defval: 20,
    min: 5,
    max: 100,
    group: G_SWEEP,
    display: "none",
    tooltip: "Maximum number of recent liquidity levels stored from swing highs and swing lows."
  },
  {
    id: "minSweepDistanceAtr",
    type: "float",
    title: "\u{1F4CF} Minimum Sweep Distance / ATR",
    defval: 0.1,
    min: 0.01,
    step: 0.01,
    group: G_SWEEP,
    display: "none",
    tooltip: "Minimum sweep distance measured as an ATR multiplier. Example: 0.10 means the sweep must exceed the level by at least 10% of ATR."
  },
  {
    id: "reclaimRule",
    type: "string",
    title: "\u{1F501} Reclaim Rule",
    defval: "Close Back Inside",
    options: ["Close Back Inside", "Strong Reclaim"],
    group: G_SWEEP,
    display: "none",
    tooltip: "Close Back Inside requires price to close back beyond the swept liquidity level. Strong Reclaim also requires a stronger close beyond the candle midpoint."
  },
  {
    id: "minWickPercent",
    type: "float",
    title: "\u{1F56F}\uFE0F Minimum Sweep Wick %",
    defval: 0.35,
    min: 0,
    max: 1,
    step: 0.01,
    group: G_QUALITY,
    display: "none",
    tooltip: "Minimum wick percentage required on the sweep candle. Higher values require stronger rejection wicks."
  },
  {
    id: "maxBodyPercent",
    type: "float",
    title: "\u{1F4E6} Maximum Body %",
    defval: 0.65,
    min: 0.05,
    max: 1,
    step: 0.01,
    group: G_QUALITY,
    display: "none",
    tooltip: "Maximum allowed candle body percentage. Lower values favor wick-heavy rejection candles."
  },
  {
    id: "minCandleRangeAtr",
    type: "float",
    title: "\u{1F4D0} Minimum Candle Range / ATR",
    defval: 0.2,
    min: 0.01,
    step: 0.01,
    group: G_QUALITY,
    display: "none",
    tooltip: "Minimum candle range measured as an ATR multiplier. Helps filter out very small sweep candles."
  },
  {
    id: "requireBullishBody",
    type: "bool",
    title: "\u{1F7E2} Long Confirmation Must Be Bullish",
    defval: true,
    group: G_QUALITY,
    display: "none",
    tooltip: "When enabled, long confirmations require the confirmation candle to close above its open."
  },
  {
    id: "requireBearishBody",
    type: "bool",
    title: "\u{1F534} Short Confirmation Must Be Bearish",
    defval: true,
    group: G_QUALITY,
    display: "none",
    tooltip: "When enabled, short confirmations require the confirmation candle to close below its open."
  },
  {
    id: "confirmationWindow",
    type: "int",
    title: "\u23F1\uFE0F Max Bars After Sweep For Confirmation",
    defval: 2,
    min: 0,
    max: 10,
    group: G_CONFIRM,
    display: "none",
    tooltip: "Maximum number of bars allowed after a valid sweep for confirmation to appear."
  },
  {
    id: "requireMidlineBreak",
    type: "bool",
    title: "\u2797 Require Sweep Candle Midline Break",
    defval: true,
    group: G_CONFIRM,
    display: "none",
    tooltip: "When enabled, confirmation must break the midpoint of the sweep candle in the signal direction."
  },
  {
    id: "signalCooldownBars",
    type: "int",
    title: "\u{1F9CA} Cooldown Bars Between Signals",
    defval: 10,
    min: 0,
    group: G_CONFIRM,
    display: "none",
    tooltip: "Minimum number of bars required between two confirmed signals."
  },
  {
    id: "enableSimulation",
    type: "bool",
    title: "\u{1F9EA} Enable Internal Trade Simulation",
    defval: true,
    group: G_SIM,
    display: "none",
    tooltip: "When enabled, the script projects ATR-based stop loss and RR-based take profit levels after each signal."
  },
  {
    id: "atrLength",
    type: "int",
    title: "\u{1F4D0} ATR Length",
    defval: 14,
    min: 1,
    group: G_SIM,
    display: "none",
    tooltip: "ATR period used to calculate the stop loss distance."
  },
  {
    id: "stopLossAtrMultiplier",
    type: "float",
    title: "\u{1F6D1} Stop Loss ATR Multiplier",
    defval: 1.5,
    min: 0.1,
    step: 0.1,
    group: G_SIM,
    display: "none",
    tooltip: "Stop Loss distance is calculated as ATR multiplied by this value."
  },
  {
    id: "takeProfitRRInput",
    type: "string",
    title: "\u{1F3AF} Take Profit RR",
    defval: "3 RR",
    options: ["1.5 RR", "2 RR", "3 RR", "4 RR", "5 RR", "6 RR"],
    group: G_SIM,
    display: "none",
    tooltip: "Take Profit is calculated from the ATR-based stop distance using the selected RR multiple."
  },
  {
    id: "blockSignalsInTrade",
    type: "bool",
    title: "\u{1F6A7} Block New Signals While Trade Is Active",
    defval: true,
    group: G_SIM,
    display: "none",
    tooltip: "When enabled, new signals are blocked while an internal projected trade is still active."
  },
  {
    id: "showStoppedTrades",
    type: "bool",
    title: "\u{1F441}\uFE0F Show Stopped Trades",
    defval: false,
    group: G_SIM,
    display: "none",
    tooltip: "When disabled, stopped-out trade projection objects are removed from the chart for a cleaner view."
  },
  {
    id: "showSignalLabels",
    type: "bool",
    title: "\u{1F3F7}\uFE0F Show Signal Labels",
    defval: true,
    group: G_VISUAL,
    display: "none",
    tooltip: "Shows BUY and SELL labels on confirmed signals."
  },
  {
    id: "showEntryLine",
    type: "bool",
    title: "\u26AA Show Entry Line",
    defval: true,
    group: G_VISUAL,
    display: "none",
    tooltip: "Shows the projected entry line after a confirmed signal."
  },
  {
    id: "showStatusPanel",
    type: "bool",
    title: "\u{1F4CA} Show Status Panel",
    defval: true,
    group: G_VISUAL,
    display: "none",
    tooltip: "Shows the live status dashboard. Performance rows such as trades, win rate, net result, and drawdown are not displayed."
  },
  {
    id: "showSignalBarColors",
    type: "bool",
    title: "\u{1F3A8} Color Signal Bars",
    defval: true,
    group: G_VISUAL,
    display: "none",
    tooltip: "Colors confirmed signal bars green for long and red for short."
  },
  {
    id: "showSweepGuides",
    type: "bool",
    title: "\u{1F9F2} Show Sweep Guides",
    defval: true,
    group: G_VISUAL,
    display: "none",
    tooltip: "Shows dotted sweep trace guides when valid liquidity sweeps are detected."
  },
  {
    id: "guideExtendBars",
    type: "int",
    title: "\u27A1\uFE0F Guide Extension Bars",
    defval: 20,
    min: 5,
    max: 100,
    group: G_VISUAL,
    display: "none",
    tooltip: "Controls how far sweep guide lines extend into the future."
  },
  {
    id: "signalLabelSize",
    type: "string",
    title: "\u{1F520} Signal Label Size",
    defval: "Normal",
    options: ["Tiny", "Small", "Normal", "Large"],
    group: G_VISUAL,
    display: "none",
    tooltip: "Controls the size of BUY, SELL, TP HIT, and SL HIT labels."
  },
  {
    id: "panelPosition",
    type: "string",
    title: "\u{1F4CD} Panel Position",
    defval: "Bottom Right",
    options: ["Top Right", "Top Left", "Bottom Right", "Bottom Left"],
    group: G_VISUAL,
    display: "none",
    tooltip: "Controls where the status panel appears on the chart."
  }
];
var plotConfig = [];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bull Sweep", style: "circle", location: "belowbar", color: "#22D3EE", size: "tiny" },
  { id: "shape1", kind: "shape", title: "Bear Sweep", style: "circle", location: "abovebar", color: "#22D3EE", size: "tiny" },
  {
    id: "shape2",
    kind: "shape",
    title: "Buy Signal Ring",
    style: "circle",
    location: "belowbar",
    color: "#22D3EE",
    size: "small"
  },
  {
    id: "shape3",
    kind: "shape",
    title: "Sell Signal Ring",
    style: "circle",
    location: "abovebar",
    color: "#22D3EE",
    size: "small"
  },
  {
    id: "shape4",
    kind: "shape",
    title: "Buy Signal Marker",
    style: "triangleup",
    location: "belowbar",
    color: "#10B981",
    size: "tiny"
  },
  {
    id: "shape5",
    kind: "shape",
    title: "Sell Signal Marker",
    style: "triangledown",
    location: "abovebar",
    color: "#EF4444",
    size: "tiny"
  }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["line", "label", "box", "table"];
var metadata = {
  title: "Liquidity Entry Zones [trade_w_samet]",
  shortTitle: "Liquidity Entry Zones [trade_w_samet]",
  overlay: true
};
var MAX_OBJECTS = 500;
var CLR_BG = "#070A10";
var CLR_PANEL = "#0D121B";
var CLR_PANEL_ALT = "#121924";
var CLR_BORDER = "#2C394C";
var CLR_TEXT = "#F5F7FA";
var CLR_MUTED = "#94A3B8";
var CLR_CYAN = "#22D3EE";
var CLR_CYAN_SOFT = "#0891B2";
var CLR_GREEN = "#10B981";
var CLR_GREEN_SOFT = "#059669";
var CLR_RED = "#EF4444";
var CLR_RED_SOFT = "#DC2626";
var CLR_SILVER = "#CBD5E1";
var CLR_GOLD = "#FACC15";
var CLR_TRACE_BULL = "#4ADE80";
var CLR_TRACE_BEAR = "#F87171";
var BOX_TRANSPARENCY = 86;
var BOX_TEXT = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
var LABEL_SIZE = { Tiny: "tiny", Small: "small", Normal: "normal", Large: "large" };
var TABLE_POSITION = {
  "Top Left": "top_left",
  "Bottom Right": "bottom_right",
  "Bottom Left": "bottom_left",
  "Top Right": "top_right"
};
var TP_RR = { "1.5 RR": 1.5, "2 RR": 2, "3 RR": 3, "4 RR": 4, "5 RR": 5, "6 RR": 6 };
function qualityScore(wickPct, bodyPct, rangeAtr, minWick, maxBody, minRangeAtr, emaOk, reclaimOk, midBreakOk) {
  const wickScore = gt(minWick, 0) ? clamp(wickPct / minWick * 32, 0, 32) : 32;
  const bodyScore = gt(maxBody, 0) ? clamp((maxBody - bodyPct) / maxBody * 24, 0, 24) : 24;
  const rangeScore = gt(minRangeAtr, 0) ? clamp(rangeAtr / minRangeAtr * 18, 0, 18) : 18;
  return clamp(wickScore + bodyScore + rangeScore + (emaOk ? 10 : 0) + (reclaimOk ? 10 : 0) + (midBreakOk ? 6 : 0), 0, 100);
}
function pushPrune(arr, obj, max, del) {
  arr.push(obj);
  if (arr.length > max)
    del(arr.shift());
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const pivotLength = Math.trunc(cfg.pivotLength);
  const storedLevels = Math.trunc(cfg.storedLevels);
  const confirmationWindow = Math.trunc(cfg.confirmationWindow);
  const cooldown = Math.trunc(cfg.signalCooldownBars);
  const extendBars = Math.trunc(cfg.guideExtendBars);
  const takeProfitRR = TP_RR[cfg.takeProfitRRInput] ?? 6;
  const labelSize = LABEL_SIZE[cfg.signalLabelSize] ?? "normal";
  const strong = cfg.reclaimRule !== "Close Back Inside";
  const fmt = (v) => str.tostring(v, "#.##");
  const closeS = new Series(bars, (b) => b.close);
  const localEma = ta.ema(closeS, Math.trunc(cfg.localEmaLength)).toArray();
  const atrArr = ta.atr(bars, Math.trunc(cfg.atrLength)).toArray();
  const phArr = ta.pivothigh(new Series(bars, (b) => b.high), pivotLength, pivotLength).toArray();
  const plArr = ta.pivotlow(new Series(bars, (b) => b.low), pivotLength, pivotLength).toArray();
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  const delLine = (l) => line.delete(l);
  const delLabel = (l) => label.delete(l);
  const delBox = (b) => box.delete(b);
  const storedHighLevels = [];
  const storedHighBars = [];
  const storedLowLevels = [];
  const storedLowBars = [];
  const sweepTraceLines = [];
  const referenceLines = [];
  const sweepTraceLabels = [];
  const bracketLines = [];
  const scoreLabels = [];
  const signalBoxes = [];
  const pathLines = [];
  let pendingBullSweepBar = NaN;
  let pendingBullMid = NaN;
  let pendingBullScore = NaN;
  let pendingBearSweepBar = NaN;
  let pendingBearMid = NaN;
  let pendingBearScore = NaN;
  let lastSignalBar = NaN;
  let lastSignalScore = NaN;
  let positionDirection = 0;
  let simulatedEntry = NaN;
  let simulatedTP = NaN;
  let simulatedSL = NaN;
  let simulatedEntryOffset = NaN;
  let simulatedEntryBar = NaN;
  const activeTpBox = varDrawing();
  const activeSlBox = varDrawing();
  const activeEntryZone = varDrawing();
  const activeEntryLine1 = varDrawing();
  const activeEntryLine2 = varDrawing();
  const activeInvalidationLine = varDrawing();
  const activeProjectionLine = varDrawing();
  const activeEntryTag = varDrawing();
  const activeTpTag = varDrawing();
  const activeSlTag = varDrawing();
  const activeInvalidationTag = varDrawing();
  const tradeObjects = [
    activeTpBox,
    activeSlBox,
    activeEntryZone,
    activeEntryLine1,
    activeEntryLine2,
    activeInvalidationLine,
    activeProjectionLine,
    activeEntryTag,
    activeTpTag,
    activeSlTag,
    activeInvalidationTag
  ];
  const markers = [];
  const barColors = [];
  const longFlags = new Array(n).fill(false);
  const shortFlags = new Array(n).fill(false);
  const traceColorBull = String(color.new(CLR_TRACE_BULL, 0));
  const traceColorBear = String(color.new(CLR_TRACE_BEAR, 0));
  const ghostColorBull = String(color.new(CLR_TRACE_BULL, 82));
  const ghostColorBear = String(color.new(CLR_TRACE_BEAR, 82));
  const cyan = String(color.new(CLR_CYAN, 0));
  const tpBoxBg = String(color.new(CLR_CYAN, BOX_TRANSPARENCY));
  const slBoxBg = String(color.new(CLR_RED, BOX_TRANSPARENCY));
  const red = String(color.new(CLR_RED, 0));
  const green = String(color.new(CLR_GREEN, 0));
  const zoneBorder = String(color.new(CLR_CYAN, 40));
  const zoneBg = String(color.new(CLR_CYAN, 92));
  const entry2Color = String(color.new(CLR_CYAN, 70));
  const addSweepTrace = (i, price, bull) => {
    const traceLine = line.new(
      i,
      price,
      i + extendBars,
      price,
      "bar_index",
      "none",
      bull ? traceColorBull : traceColorBear,
      "dotted",
      1
    );
    const ghostLine = line.new(
      i,
      price,
      i + extendBars * 2,
      price,
      "bar_index",
      "none",
      bull ? ghostColorBull : ghostColorBear,
      "solid",
      1
    );
    const traceLab = label.new(
      i + extendBars,
      price,
      "SWEEP TRACE",
      "bar_index",
      void 0,
      bull ? CLR_GREEN_SOFT : CLR_RED_SOFT,
      bull ? "label_up" : "label_down",
      CLR_TEXT,
      "tiny"
    );
    pushPrune(sweepTraceLines, traceLine, 80, delLine);
    pushPrune(referenceLines, ghostLine, 20, delLine);
    pushPrune(sweepTraceLabels, traceLab, 40, delLabel);
  };
  const drawBrackets = (i, hi, lo, buffer, col) => {
    const leftX = i - 1;
    const rightX = i + 1;
    const topY = hi + buffer;
    const botY = lo - buffer;
    const topIn = hi + buffer * 0.35;
    const botIn = lo - buffer * 0.35;
    const mk = (x1, y1, x2, y2) => line.new(
      x1,
      y1,
      x2,
      y2,
      "bar_index",
      void 0,
      col,
      void 0,
      1
    );
    const ls = [
      mk(leftX, topY, i, topY),
      mk(leftX, topY, leftX, topIn),
      mk(leftX, botY, i, botY),
      mk(leftX, botY, leftX, botIn),
      mk(i, topY, rightX, topY),
      mk(rightX, topY, rightX, topIn),
      mk(i, botY, rightX, botY),
      mk(rightX, botY, rightX, botIn)
    ];
    for (const l of ls)
      pushPrune(bracketLines, l, 160, delLine);
  };
  const panel = n > 0 ? table.new(TABLE_POSITION[cfg.panelPosition] ?? "top_right", 2, 10, void 0, void 0, void 0, CLR_BORDER, 1) : null;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const ema = localEma[i] ?? NaN;
    const atr = atrArr[i] ?? NaN;
    const candleRange = b.high - b.low;
    const candleBody = Math.abs(b.close - b.open);
    const upperWick = b.high - Math.max(b.open, b.close);
    const lowerWick = Math.min(b.open, b.close) - b.low;
    const bodyPercent = gt(candleRange, 0) ? candleBody / candleRange : 0;
    const upperWickPercent = gt(candleRange, 0) ? upperWick / candleRange : 0;
    const lowerWickPercent = gt(candleRange, 0) ? lowerWick / candleRange : 0;
    const candleRangeAtr = !isNaN(atr) && gt(atr, 0) ? candleRange / atr : 0;
    const minSweepDistancePx = !isNaN(atr) ? cfg.minSweepDistanceAtr * atr : NaN;
    const minRangeDistancePx = !isNaN(atr) ? cfg.minCandleRangeAtr * atr : NaN;
    const stopLossDistance = !isNaN(atr) ? atr * cfg.stopLossAtrMultiplier : NaN;
    const takeProfitDistance = !isNaN(stopLossDistance) ? stopLossDistance * takeProfitRR : NaN;
    const riskModelReady = !isNaN(stopLossDistance) && gt(stopLossDistance, 0) && !isNaN(takeProfitDistance) && gt(takeProfitDistance, 0);
    const visualBuffer = Math.max(mintick * 8, candleRange * 0.08);
    const atrOrRange = isNaN(atr) ? candleRange : atr;
    const entryZoneHalf = Math.max(mintick * 6, atrOrRange * 0.04);
    const entryLineOffset = Math.max(mintick * 2, atrOrRange * 0.02);
    const ph = phArr[i] ?? NaN;
    const pl = plArr[i] ?? NaN;
    if (!isNaN(ph)) {
      storedHighLevels.push(ph);
      storedHighBars.push(i - pivotLength);
      if (storedHighLevels.length > storedLevels) {
        storedHighLevels.shift();
        storedHighBars.shift();
      }
    }
    if (!isNaN(pl)) {
      storedLowLevels.push(pl);
      storedLowBars.push(i - pivotLength);
      if (storedLowLevels.length > storedLevels) {
        storedLowLevels.shift();
        storedLowBars.shift();
      }
    }
    let sweptHighLevel = NaN;
    for (let k = storedHighLevels.length - 1; k >= 0; k--) {
      const level = storedHighLevels[k];
      if (storedHighBars[k] < i && gt(b.high, level) && !isNaN(minSweepDistancePx) && ge(b.high - level, minSweepDistancePx)) {
        sweptHighLevel = level;
        break;
      }
    }
    let sweptLowLevel = NaN;
    for (let k = storedLowLevels.length - 1; k >= 0; k--) {
      const level = storedLowLevels[k];
      if (storedLowBars[k] < i && lt(b.low, level) && !isNaN(minSweepDistancePx) && ge(level - b.low, minSweepDistancePx)) {
        sweptLowLevel = level;
        break;
      }
    }
    const mid = (b.high + b.low) / 2;
    const bearishReclaim = !isNaN(sweptHighLevel) && (strong ? lt(b.close, sweptHighLevel) && lt(b.close, mid) : lt(b.close, sweptHighLevel));
    const bullishReclaim = !isNaN(sweptLowLevel) && (strong ? gt(b.close, sweptLowLevel) && gt(b.close, mid) : gt(b.close, sweptLowLevel));
    const validSellSweep = !isNaN(sweptHighLevel) && bearishReclaim && ge(upperWickPercent, cfg.minWickPercent) && le(bodyPercent, cfg.maxBodyPercent) && !isNaN(minRangeDistancePx) && ge(candleRange, minRangeDistancePx);
    const validBuySweep = !isNaN(sweptLowLevel) && bullishReclaim && ge(lowerWickPercent, cfg.minWickPercent) && le(bodyPercent, cfg.maxBodyPercent) && !isNaN(minRangeDistancePx) && ge(candleRange, minRangeDistancePx);
    if (cfg.showSweepGuides && validBuySweep)
      addSweepTrace(i, sweptLowLevel, true);
    if (cfg.showSweepGuides && validSellSweep)
      addSweepTrace(i, sweptHighLevel, false);
    const bullEmaOk = !cfg.useLocalEmaFilter || gt(b.close, ema);
    const bearEmaOk = !cfg.useLocalEmaFilter || lt(b.close, ema);
    const bullMidOkNow = !cfg.requireMidlineBreak || gt(b.close, mid);
    const bearMidOkNow = !cfg.requireMidlineBreak || lt(b.close, mid);
    const bullSweepScoreNow = qualityScore(
      lowerWickPercent,
      bodyPercent,
      candleRangeAtr,
      cfg.minWickPercent,
      cfg.maxBodyPercent,
      cfg.minCandleRangeAtr,
      bullEmaOk,
      bullishReclaim,
      bullMidOkNow
    );
    const bearSweepScoreNow = qualityScore(
      upperWickPercent,
      bodyPercent,
      candleRangeAtr,
      cfg.minWickPercent,
      cfg.maxBodyPercent,
      cfg.minCandleRangeAtr,
      bearEmaOk,
      bearishReclaim,
      bearMidOkNow
    );
    if (validBuySweep) {
      pendingBullSweepBar = i;
      pendingBullMid = mid;
      pendingBullScore = bullSweepScoreNow;
    }
    if (validSellSweep) {
      pendingBearSweepBar = i;
      pendingBearMid = mid;
      pendingBearScore = bearSweepScoreNow;
    }
    const bullWindowOpen = !isNaN(pendingBullSweepBar) && i - pendingBullSweepBar <= confirmationWindow;
    const bearWindowOpen = !isNaN(pendingBearSweepBar) && i - pendingBearSweepBar <= confirmationWindow;
    const bullBodyOk = !cfg.requireBullishBody || gt(b.close, b.open);
    const bearBodyOk = !cfg.requireBearishBody || lt(b.close, b.open);
    const bullMidOk = !cfg.requireMidlineBreak || gt(b.close, pendingBullMid);
    const bearMidOk = !cfg.requireMidlineBreak || lt(b.close, pendingBearMid);
    const buyConfirmed = bullWindowOpen && bullBodyOk && bullEmaOk && bullMidOk;
    const sellConfirmed = bearWindowOpen && bearBodyOk && bearEmaOk && bearMidOk;
    const cooldownPassed = isNaN(lastSignalBar) || i - lastSignalBar > cooldown;
    const buySignal = buyConfirmed && cooldownPassed;
    const sellSignal = sellConfirmed && cooldownPassed && !buySignal;
    if (buySignal)
      lastSignalScore = isNaN(pendingBullScore) ? bullSweepScoreNow : pendingBullScore;
    if (sellSignal)
      lastSignalScore = isNaN(pendingBearScore) ? bearSweepScoreNow : pendingBearScore;
    if (buySignal || sellSignal)
      lastSignalBar = i;
    if (buySignal || !isNaN(pendingBullSweepBar) && i - pendingBullSweepBar > confirmationWindow) {
      pendingBullSweepBar = NaN;
      pendingBullMid = NaN;
      pendingBullScore = NaN;
    }
    if (sellSignal || !isNaN(pendingBearSweepBar) && i - pendingBearSweepBar > confirmationWindow) {
      pendingBearSweepBar = NaN;
      pendingBearMid = NaN;
      pendingBearScore = NaN;
    }
    const tradeIsActive = positionDirection !== 0;
    const allowSignal = cfg.enableSimulation ? riskModelReady && (cfg.blockSignalsInTrade ? !tradeIsActive : true) : true;
    const plotLongSignal = buySignal && allowSignal;
    const plotShortSignal = sellSignal && allowSignal;
    const scoreText = "Q:" + str.tostring(Math.round(isNaN(lastSignalScore) ? 0 : lastSignalScore));
    if (plotLongSignal) {
      drawBrackets(i, b.high, b.low, visualBuffer, CLR_CYAN);
      const bodyBox = box.new(
        i,
        Math.max(b.open, b.close),
        i + 1,
        Math.min(b.open, b.close),
        cyan,
        1,
        void 0,
        void 0,
        "bar_index",
        String(color.new(CLR_GREEN, 82)),
        void 0,
        void 0,
        BOX_TEXT
      );
      pushPrune(signalBoxes, bodyBox, 50, delBox);
      const scoreTag = label.new(
        i,
        b.low - visualBuffer * 1.2,
        scoreText,
        "bar_index",
        void 0,
        CLR_CYAN_SOFT,
        "label_up",
        CLR_TEXT,
        "tiny"
      );
      pushPrune(scoreLabels, scoreTag, 50, delLabel);
    }
    if (plotShortSignal) {
      drawBrackets(i, b.high, b.low, visualBuffer, CLR_CYAN);
      const bodyBox = box.new(
        i,
        Math.max(b.open, b.close),
        i + 1,
        Math.min(b.open, b.close),
        cyan,
        1,
        void 0,
        void 0,
        "bar_index",
        String(color.new(CLR_RED, 82)),
        void 0,
        void 0,
        BOX_TEXT
      );
      pushPrune(signalBoxes, bodyBox, 50, delBox);
      const scoreTag = label.new(
        i,
        b.high + visualBuffer * 1.2,
        scoreText,
        "bar_index",
        void 0,
        CLR_CYAN_SOFT,
        "label_down",
        CLR_TEXT,
        "tiny"
      );
      pushPrune(scoreLabels, scoreTag, 50, delLabel);
    }
    const createTrade = (dir) => {
      positionDirection = dir;
      simulatedEntry = b.close;
      simulatedSL = dir === 1 ? simulatedEntry - stopLossDistance : simulatedEntry + stopLossDistance;
      simulatedTP = dir === 1 ? simulatedEntry + takeProfitDistance : simulatedEntry - takeProfitDistance;
      simulatedEntryOffset = entryLineOffset;
      simulatedEntryBar = i;
      const e = simulatedEntry;
      activeTpBox.value = dir === 1 ? box.new(i, simulatedTP, i, e, cyan, 1, void 0, void 0, "bar_index", tpBoxBg, void 0, void 0, BOX_TEXT) : box.new(i, e, i, simulatedTP, cyan, 1, void 0, void 0, "bar_index", tpBoxBg, void 0, void 0, BOX_TEXT);
      activeSlBox.value = dir === 1 ? box.new(i, e, i, simulatedSL, red, 1, void 0, void 0, "bar_index", slBoxBg, void 0, void 0, BOX_TEXT) : box.new(i, simulatedSL, i, e, red, 1, void 0, void 0, "bar_index", slBoxBg, void 0, void 0, BOX_TEXT);
      activeEntryZone.value = box.new(
        i,
        e + entryZoneHalf,
        i,
        e - entryZoneHalf,
        zoneBorder,
        1,
        void 0,
        void 0,
        "bar_index",
        zoneBg,
        void 0,
        void 0,
        BOX_TEXT
      );
      if (cfg.showEntryLine) {
        const y2 = dir === 1 ? e + simulatedEntryOffset : e - simulatedEntryOffset;
        activeEntryLine1.value = line.new(i, e, i, e, "bar_index", "none", cyan, "solid", 1);
        activeEntryLine2.value = line.new(i, y2, i, y2, "bar_index", "none", entry2Color, "dotted", 1);
      }
      activeInvalidationLine.value = line.new(i, simulatedSL, i, simulatedSL, "bar_index", "none", red, "dashed", 1);
      const projY = dir === 1 ? e + (simulatedTP - e) * 0.22 : e - (e - simulatedTP) * 0.22;
      activeProjectionLine.value = line.new(
        i,
        e,
        i + 6,
        projY,
        "bar_index",
        "none",
        String(color.new(dir === 1 ? CLR_GREEN : CLR_RED, 15)),
        "dotted",
        1
      );
      pushPrune(pathLines, activeProjectionLine.value, 60, delLine);
      activeEntryTag.value = label.new(i, e, "ENTRY", "bar_index", void 0, CLR_CYAN_SOFT, "label_left", CLR_TEXT, "tiny");
      activeTpTag.value = label.new(
        i,
        simulatedTP,
        "TARGET " + fmt(takeProfitRR) + "R",
        "bar_index",
        void 0,
        CLR_GREEN_SOFT,
        "label_left",
        CLR_TEXT,
        "tiny"
      );
      activeSlTag.value = label.new(
        i,
        simulatedSL,
        "ATR STOP",
        "bar_index",
        void 0,
        CLR_RED_SOFT,
        "label_left",
        CLR_TEXT,
        "tiny"
      );
      activeInvalidationTag.value = label.new(
        i,
        simulatedSL,
        "INVALIDATION",
        "bar_index",
        void 0,
        CLR_RED_SOFT,
        "label_left",
        CLR_TEXT,
        "tiny"
      );
    };
    if (cfg.enableSimulation && plotLongSignal)
      createTrade(1);
    if (cfg.enableSimulation && plotShortSignal)
      createTrade(-1);
    if (cfg.enableSimulation && tradeIsActive) {
      if (activeTpBox.value)
        box.set_right(activeTpBox.value, i);
      if (activeSlBox.value)
        box.set_right(activeSlBox.value, i);
      if (activeEntryZone.value)
        box.set_right(activeEntryZone.value, i);
      if (activeEntryLine1.value) {
        line.set_x2(activeEntryLine1.value, i);
        line.set_y2(activeEntryLine1.value, simulatedEntry);
      }
      if (activeEntryLine2.value) {
        const off = isNaN(simulatedEntryOffset) ? entryLineOffset : simulatedEntryOffset;
        line.set_x2(activeEntryLine2.value, i);
        line.set_y2(activeEntryLine2.value, positionDirection === 1 ? simulatedEntry + off : simulatedEntry - off);
      }
      if (activeInvalidationLine.value) {
        line.set_x2(activeInvalidationLine.value, i);
        line.set_y2(activeInvalidationLine.value, simulatedSL);
      }
      const moveTag = (l, y) => {
        if (!l)
          return;
        label.set_x(l, i);
        label.set_y(l, y);
      };
      moveTag(activeEntryTag.value, simulatedEntry);
      moveTag(activeTpTag.value, simulatedTP);
      moveTag(activeSlTag.value, simulatedSL);
      moveTag(activeInvalidationTag.value, simulatedSL);
    }
    let exitWin = false;
    let exitLoss = false;
    const exitDirection = positionDirection;
    if (cfg.enableSimulation && tradeIsActive && i > simulatedEntryBar) {
      if (positionDirection === 1) {
        const slHit = le(b.low, simulatedSL);
        const tpHit = ge(b.high, simulatedTP);
        if (slHit)
          exitLoss = true;
        else if (tpHit)
          exitWin = true;
      }
      if (positionDirection === -1) {
        const slHit = ge(b.high, simulatedSL);
        const tpHit = le(b.low, simulatedTP);
        if (slHit)
          exitLoss = true;
        else if (tpHit)
          exitWin = true;
      }
    }
    const resetTrade = () => {
      positionDirection = 0;
      simulatedEntry = NaN;
      simulatedTP = NaN;
      simulatedSL = NaN;
      simulatedEntryOffset = NaN;
      simulatedEntryBar = NaN;
      for (const v of tradeObjects)
        v.value = void 0;
    };
    if (exitWin) {
      label.new(
        i,
        exitDirection === 1 ? b.high : b.low,
        "TP " + fmt(takeProfitRR) + "R HIT",
        "bar_index",
        void 0,
        CLR_GREEN,
        exitDirection === 1 ? "label_down" : "label_up",
        CLR_TEXT,
        labelSize
      );
      resetTrade();
    }
    if (exitLoss) {
      if (cfg.showStoppedTrades) {
        label.new(
          i,
          exitDirection === 1 ? b.low : b.high,
          "ATR SL HIT",
          "bar_index",
          void 0,
          CLR_RED,
          exitDirection === 1 ? "label_up" : "label_down",
          CLR_TEXT,
          labelSize
        );
      } else {
        if (activeTpBox.value)
          box.delete(activeTpBox.value);
        if (activeSlBox.value)
          box.delete(activeSlBox.value);
        if (activeEntryZone.value)
          box.delete(activeEntryZone.value);
        if (activeEntryLine1.value)
          line.delete(activeEntryLine1.value);
        if (activeEntryLine2.value)
          line.delete(activeEntryLine2.value);
        if (activeInvalidationLine.value)
          line.delete(activeInvalidationLine.value);
        if (activeProjectionLine.value)
          line.delete(activeProjectionLine.value);
        if (activeEntryTag.value)
          label.delete(activeEntryTag.value);
        if (activeTpTag.value)
          label.delete(activeTpTag.value);
        if (activeSlTag.value)
          label.delete(activeSlTag.value);
        if (activeInvalidationTag.value)
          label.delete(activeInvalidationTag.value);
      }
      resetTrade();
    }
    const t = b.time;
    if (validBuySweep)
      markers.push({ id: "shape0", time: t, position: "belowBar", shape: "circle", color: cyan, size: "tiny" });
    if (validSellSweep)
      markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "circle", color: cyan, size: "tiny" });
    if (plotLongSignal)
      markers.push({ id: "shape2", time: t, position: "belowBar", shape: "circle", color: cyan, size: "small" });
    if (plotShortSignal)
      markers.push({ id: "shape3", time: t, position: "aboveBar", shape: "circle", color: cyan, size: "small" });
    if (plotLongSignal) {
      markers.push({ id: "shape4", time: t, position: "belowBar", shape: "triangleUp", color: green, size: "tiny" });
    }
    if (plotShortSignal) {
      markers.push({ id: "shape5", time: t, position: "aboveBar", shape: "triangleDown", color: red, size: "tiny" });
    }
    if (cfg.showSignalLabels && plotLongSignal) {
      label.new(i, b.low, "BUY", "bar_index", void 0, CLR_GREEN_SOFT, "label_up", CLR_TEXT, labelSize);
    }
    if (cfg.showSignalLabels && plotShortSignal) {
      label.new(i, b.high, "SELL", "bar_index", void 0, CLR_RED_SOFT, "label_down", CLR_TEXT, labelSize);
    }
    if (cfg.showSignalBarColors && (plotLongSignal || plotShortSignal)) {
      barColors.push({ id: "barcolor0", time: t, color: plotLongSignal ? green : red });
    }
    longFlags[i] = plotLongSignal;
    shortFlags[i] = plotShortSignal;
    if (i === n - 1 && panel) {
      if (cfg.showStatusPanel) {
        const atrPct = !isNaN(atr) && b.close !== 0 ? atr / b.close * 100 : 0;
        const volatilityState = ge(atrPct, 0.8) ? "HIGH" : ge(atrPct, 0.35) ? "NORMAL" : "LOW";
        const volatilityColor = ge(atrPct, 0.8) ? CLR_RED : ge(atrPct, 0.35) ? CLR_CYAN : CLR_GREEN;
        const ms = b.time > 1e11 ? b.time : b.time * 1e3;
        const gmt3Hour = new Date(ms + 3 * 36e5).getUTCHours();
        const sessionState = gmt3Hour < 8 ? "ASIA" : gmt3Hour < 16 ? "LONDON" : "NEW YORK";
        const sessionColor = sessionState === "LONDON" ? CLR_CYAN : sessionState === "NEW YORK" ? CLR_GOLD : CLR_SILVER;
        const riskModelText = "SL " + fmt(cfg.stopLossAtrMultiplier) + " ATR / TP " + fmt(takeProfitRR) + "R";
        const biasText = cfg.useLocalEmaFilter ? gt(b.close, ema) ? "BULLISH" : lt(b.close, ema) ? "BEARISH" : "NEUTRAL" : "FILTER OFF";
        const biasColor = cfg.useLocalEmaFilter ? gt(b.close, ema) ? CLR_GREEN : lt(b.close, ema) ? CLR_RED : CLR_SILVER : CLR_MUTED;
        const sweepStateText = validBuySweep ? "BULL SWEEP DETECTED" : validSellSweep ? "BEAR SWEEP DETECTED" : bullWindowOpen ? "BULL SWEEP PENDING" : bearWindowOpen ? "BEAR SWEEP PENDING" : "IDLE";
        const sweepStateColor = validBuySweep ? CLR_GREEN : validSellSweep ? CLR_RED : bullWindowOpen || bearWindowOpen ? CLR_CYAN : CLR_MUTED;
        const signalStateText = plotLongSignal ? "BUY CONFIRMED" : plotShortSignal ? "SELL CONFIRMED" : tradeIsActive ? "TRADE ACTIVE" : "WAITING";
        const signalStateColor = plotLongSignal ? CLR_GREEN : plotShortSignal ? CLR_RED : tradeIsActive ? CLR_CYAN : CLR_MUTED;
        const nz0 = (v) => isNaN(v) ? 0 : v;
        const panelScore = bullWindowOpen ? nz0(pendingBullScore) : bearWindowOpen ? nz0(pendingBearScore) : nz0(lastSignalScore);
        const panelScoreColor = ge(panelScore, 75) ? CLR_GREEN : ge(panelScore, 55) ? CLR_CYAN : CLR_RED;
        const riskStateText = !riskModelReady ? "WARMING UP" : ge(atrPct, 0.8) ? "DEFENSIVE" : ge(atrPct, 0.35) ? "CONTROLLED" : "LOW VOL";
        const riskStateColor = !riskModelReady ? CLR_MUTED : ge(atrPct, 0.8) ? CLR_RED : ge(atrPct, 0.35) ? CLR_CYAN : CLR_GREEN;
        const cell = (col, row, text, bg, fg) => table.cell(panel, col, row, text, void 0, void 0, fg, void 0, void 0, "auto", bg);
        cell(0, 0, "LIQUIDITY ENTRY", CLR_PANEL_ALT, CLR_TEXT);
        cell(1, 0, "STATUS PANEL", CLR_PANEL_ALT, CLR_GOLD);
        cell(0, 1, "Simulation", CLR_PANEL, CLR_MUTED);
        cell(1, 1, cfg.enableSimulation ? "ON" : "OFF", CLR_PANEL, CLR_CYAN);
        cell(0, 2, "Risk Model", CLR_BG, CLR_TEXT);
        cell(1, 2, riskModelText, CLR_BG, CLR_GOLD);
        cell(0, 3, "Bias", CLR_BG, CLR_TEXT);
        cell(1, 3, biasText, CLR_BG, biasColor);
        cell(0, 4, "Sweep State", CLR_BG, CLR_TEXT);
        cell(1, 4, sweepStateText, CLR_BG, sweepStateColor);
        cell(0, 5, "Signal State", CLR_BG, CLR_TEXT);
        cell(1, 5, signalStateText, CLR_BG, signalStateColor);
        cell(0, 6, "Quality Score", CLR_BG, CLR_TEXT);
        cell(1, 6, fmt(panelScore), CLR_BG, panelScoreColor);
        cell(0, 7, "Volatility", CLR_BG, CLR_TEXT);
        cell(1, 7, volatilityState, CLR_BG, volatilityColor);
        cell(0, 8, "Session", CLR_BG, CLR_TEXT);
        cell(1, 8, sessionState, CLR_BG, sessionColor);
        cell(0, 9, "Risk State", CLR_BG, CLR_TEXT);
        cell(1, 9, riskStateText, CLR_BG, riskStateColor);
      } else {
        for (let col = 0; col <= 1; col++) {
          for (let row = 0; row <= 9; row++) {
            table.cell(panel, col, row, "", void 0, void 0, CLR_BG, void 0, void 0, "auto", CLR_BG);
          }
        }
      }
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors,
    ...drawingOutputs(bars),
    // alertcondition(plotLongSignal, ...) / alertcondition(plotShortSignal, ...)
    alerts: alertStates(alertConditions, bars, [longFlags, shortFlags])
  };
}
var LiquidityEntryZones = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  shapeConfig,
  barColorConfig,
  drawingKinds
};
export {
  LiquidityEntryZones,
  alertConditions,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
