import {
  backgroundColorOf,
  lastBarConfirmedOf,
  mintickOf,
  tickerOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/liquidity-pools-pro.ts
import {
  ta,
  math,
  str,
  color,
  array,
  timeframe,
  Series,
  barInterval,
  barTime,
  line,
  label,
  box,
  resample,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  adaptivePivot: true,
  manualPivotLen: 8,
  rightConfirm: 2,
  atrTolerance: 0.25,
  maxLookback: 200,
  maxActivePools: 40,
  minStrengthShow: 0,
  halfLifeBars: 150,
  useVolumeWeight: true,
  enableSweepSignals: true,
  minStrengthSignal: 25,
  requireBodyReversal: true,
  useHtfConfluence: false,
  htfTimeframe: "240",
  riskPreset: "Balanced",
  atrLenRisk: 14,
  slMult: 1.5,
  tp1Mult: 1,
  tp2Mult: 2,
  tp3Mult: 3,
  slMode: "ATR",
  wickBuffer: 0.25,
  showSlTp: true,
  showSlTpLabels: true,
  useBreakEven: true,
  showPctOnLabels: true,
  acctSize: 1e4,
  riskPerTrade: 1,
  theme: "Auto",
  showZones: true,
  showStrengthBar: true,
  showLabels: true,
  showVolume: true,
  showSwept: true,
  showSignals: true,
  showWatermark: true,
  labelFontSize: "Small",
  signalFontSize: "Small",
  showDash: true,
  dashPos: "Top Right",
  webhook: false,
  alertClose: true,
  alertUpdate: false,
  bullColor: "#00E676",
  bearColor: "#FF5252"
};
var GRP_DETECT = "\u{1F3AF} Liquidity Detection";
var GRP_SCORE = "\u{1F4AA} Strength Scoring";
var GRP_SIGNAL = "\u{1F4E1} Sweep Signals";
var GRP_HTF = "\u{1F52D} HTF Confluence";
var GRP_RISK = "\u{1F6E1}\uFE0F Risk Management";
var GRP_VISUAL = "\u{1F3A8} Visual";
var GRP_DASH = "\u{1F4CA} Dashboard";
var GRP_ALERT = "\u{1F514} Alerts";
var GRP_COLORS = "\u{1F3A8} Colors";
var FONT_SIZES = ["Tiny", "Small", "Normal", "Large", "Huge"];
var inputConfig = [
  { id: "adaptivePivot", type: "bool", title: "Adaptive Pivot Length", defval: true, group: GRP_DETECT, tooltip: "When ON: pivot length adapts to volatility (ATR-driven).\n\u2022 High volatility \u2192 longer pivots (less noise)\n\u2022 Low volatility \u2192 shorter pivots (more responsive)\nWhen OFF: uses Manual Pivot Length below." },
  { id: "manualPivotLen", type: "int", title: "Manual Pivot Length", defval: 8, min: 2, max: 50, group: GRP_DETECT, tooltip: "Used when Adaptive Pivot is OFF. Bars on each side of a pivot.\n\u2022 5\u20138: scalping/intraday\n\u2022 10\u201315: swing\n\u2022 20+: position trading" },
  { id: "rightConfirm", type: "int", title: "Right Confirmation Bars", defval: 2, min: 1, max: 10, group: GRP_DETECT, tooltip: "Bars to the right needed to confirm a pivot.\nLower = faster signals but more revisions.\nHigher = more reliable but lagging." },
  { id: "atrTolerance", type: "float", title: "Equality Tolerance (\xD7ATR)", defval: 0.25, min: 0.05, max: 2, step: 0.05, group: GRP_DETECT, tooltip: "Two pivots are 'equal' if their distance \u2264 this \xD7 ATR.\n\u2022 0.15: strict (tighter pools, fewer matches)\n\u2022 0.25: balanced (recommended)\n\u2022 0.50: loose (wider pools, more matches)\nWorks across instruments (BTC, EURUSD, indices) without re-tuning." },
  { id: "maxLookback", type: "int", title: "Max Pivot Lookback (bars)", defval: 200, min: 50, max: 1e3, group: GRP_DETECT, tooltip: "Max bars to look back when matching a new pivot to historical pivots.\nHigher = catch older pools, slower compute." },
  { id: "maxActivePools", type: "int", title: "Max Active Pools", defval: 40, min: 5, max: 100, group: GRP_DETECT, tooltip: "Maximum number of active (un-swept) liquidity pools tracked simultaneously.\nWeakest pools are pruned when exceeded." },
  { id: "minStrengthShow", type: "int", title: "Min Strength to Display", defval: 0, min: 0, max: 100, group: GRP_SCORE, tooltip: "Pools with strength below this value are hidden.\n\u2022 0: show all pools (recommended for visualization)\n\u2022 30: filter out weak\n\u2022 50+: only strong pools\nDoes NOT affect signal generation \u2014 see 'Min Pool Strength for Signal'." },
  { id: "halfLifeBars", type: "int", title: "Strength Half-Life (bars)", defval: 150, min: 20, max: 1e3, group: GRP_SCORE, tooltip: "Number of bars after which a pool's age-strength halves.\nFresh pools score higher; old pools decay.\n\u2022 50: aggressive decay\n\u2022 150: balanced\n\u2022 500: slow decay" },
  { id: "useVolumeWeight", type: "bool", title: "Volume-Weighted Strength", defval: true, group: GRP_SCORE, tooltip: "Add cumulative volume at level to strength score.\nDisable on instruments without reliable volume (some Forex)." },
  { id: "enableSweepSignals", type: "bool", title: "Enable Sweep Signals (BUY/SELL)", defval: true, group: GRP_SIGNAL, tooltip: "Generate BUY/SELL signals on liquidity sweep + reversal close.\nLogic: wick pierces level, then bar closes back inside (failed breakout)." },
  { id: "minStrengthSignal", type: "int", title: "Min Pool Strength for Signal", defval: 25, min: 0, max: 100, group: GRP_SIGNAL, tooltip: "Only generate sweep signals from pools with strength above this value.\nReference values:\n\u2022 Fresh 1-touch pool: ~35 strength\n\u2022 Fresh 2-touch pool: ~44\n\u2022 Fresh 3-touch pool: ~53\n\u2022 25 (default): catches fresh single-touch pools\n\u2022 40: requires 2+ touches\n\u2022 60: only strong multi-touch + volume/HTF" },
  { id: "requireBodyReversal", type: "bool", title: "Require Body Reversal", defval: true, group: GRP_SIGNAL, tooltip: "ON: Bar close must be back inside (real reversal, recommended).\nOFF: Any wick sweep counts (more signals, more noise)." },
  { id: "useHtfConfluence", type: "bool", title: "Enable HTF Confluence", defval: false, group: GRP_HTF, tooltip: "Boost strength of pools that align with higher-timeframe pivots.\nDisable for pure single-TF analysis." },
  { id: "htfTimeframe", type: "timeframe", title: "Higher Timeframe", defval: "240", group: GRP_HTF, tooltip: "Higher timeframe to check for pivot confluence (e.g., 240 = 4H, D = Daily)." },
  { id: "riskPreset", type: "string", title: "Risk Preset", defval: "Balanced", options: ["Conservative", "Balanced", "Aggressive", "Scalping", "Custom"], group: GRP_RISK, tooltip: "Quick risk presets:\n\u2022 Conservative: SL 2.5\xD7ATR, TP 1R/2R/4R\n\u2022 Balanced: SL 1.5\xD7ATR, TP 1R/2R/3R\n\u2022 Aggressive: SL 1.0\xD7ATR, TP 1.5R/2.5R/4R\n\u2022 Scalping: SL 0.8\xD7ATR, TP 0.8R/1.5R/2R\n\u2022 Custom: use manual multipliers below" },
  { id: "atrLenRisk", type: "int", title: "ATR Length (Risk)", defval: 14, min: 5, max: 50, group: GRP_RISK, tooltip: "ATR period for stop-loss calculation." },
  { id: "slMult", type: "float", title: "Custom SL \xD7ATR", defval: 1.5, min: 0.5, max: 5, step: 0.1, group: GRP_RISK, tooltip: "Used when preset = Custom. SL distance as multiple of ATR." },
  { id: "tp1Mult", type: "float", title: "Custom TP1 \xD7Risk", defval: 1, min: 0.5, max: 5, step: 0.1, group: GRP_RISK },
  { id: "tp2Mult", type: "float", title: "Custom TP2 \xD7Risk", defval: 2, min: 1, max: 10, step: 0.1, group: GRP_RISK },
  { id: "tp3Mult", type: "float", title: "Custom TP3 \xD7Risk", defval: 3, min: 1.5, max: 15, step: 0.1, group: GRP_RISK },
  { id: "slMode", type: "string", title: "SL Placement", defval: "ATR", options: ["ATR", "Sweep Wick"], group: GRP_RISK, tooltip: "Where the stop-loss goes:\n\u2022 ATR: fixed distance = SL \xD7ATR from entry (classic).\n\u2022 Sweep Wick: behind the wick of the sweep bar + buffer.\nSweep Wick ties invalidation to structure: if price violates the\nswept extreme again, the failed-breakout idea is broken.\nTP1/TP2/TP3 remain R-multiples of the ACTUAL SL distance in both modes." },
  { id: "wickBuffer", type: "float", title: "Wick Buffer (\xD7ATR)", defval: 0.25, min: 0, max: 2, step: 0.05, group: GRP_RISK, tooltip: "Extra distance beyond the sweep-bar wick when SL Placement = Sweep Wick.\nProtects from stop-runs that pierce the wick by a hair.\nIf the resulting SL distance is below 0.1\xD7ATR (hair-thin wick, zero\nbuffer), the ATR distance is used instead." },
  { id: "showSlTp", type: "bool", title: "Show SL/TP Lines", defval: true, group: GRP_RISK },
  { id: "showSlTpLabels", type: "bool", title: "Show SL/TP Labels", defval: true, group: GRP_RISK },
  { id: "useBreakEven", type: "bool", title: "Break-Even After TP1", defval: true, group: GRP_RISK, tooltip: "When TP1 is hit, move stop-loss to entry price (break-even).\nThe trailed SL replaces the original \u2014 trade closes at break-even\ninstead of original SL if price reverses.\nLets winners run to TP2/TP3 risk-free." },
  { id: "showPctOnLabels", type: "bool", title: "Show % Distance on Labels", defval: true, group: GRP_RISK, tooltip: "Append % distance from entry to SL/TP labels (e.g. 'SL 1.2300 (-0.36%)').\nHelps quick assessment of risk/reward without mental math." },
  { id: "acctSize", type: "float", title: "Account Size ($)", defval: 1e4, min: 0, group: GRP_RISK, tooltip: "Used only for the dashboard Pos Size row and the qty field in\nwebhook entry alerts. Does NOT affect signal logic." },
  { id: "riskPerTrade", type: "float", title: "Risk per Trade (%)", defval: 1, min: 0.05, max: 100, step: 0.25, group: GRP_RISK, tooltip: "Percent of Account Size risked per trade.\nPosition size = (Account \xD7 Risk%) / distance from entry to SL." },
  { id: "theme", type: "string", title: "Theme", defval: "Auto", options: ["Auto", "Dark", "Light"], group: GRP_VISUAL, tooltip: "Chart color theme.\n\u2022 Auto: detect from chart background\n\u2022 Dark: optimized for dark backgrounds\n\u2022 Light: optimized for light backgrounds" },
  { id: "showZones", type: "bool", title: "Show Liquidity Zones", defval: true, group: GRP_VISUAL },
  { id: "showStrengthBar", type: "bool", title: "Show Strength Bar", defval: true, group: GRP_VISUAL, tooltip: "Show colored intensity bar inside each zone reflecting strength score." },
  { id: "showLabels", type: "bool", title: "Show Pool Labels", defval: true, group: GRP_VISUAL },
  { id: "showVolume", type: "bool", title: "Show Volume in Labels", defval: true, group: GRP_VISUAL },
  { id: "showSwept", type: "bool", title: "Keep Swept Zones", defval: true, group: GRP_VISUAL, tooltip: "ON: dimmed swept zones remain on chart.\nOFF: zones are deleted on sweep." },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Markers", defval: true, group: GRP_VISUAL },
  { id: "showWatermark", type: "bool", title: "Show Watermark", defval: true, group: GRP_VISUAL },
  { id: "labelFontSize", type: "string", title: "SL/TP Label Font Size", defval: "Small", options: FONT_SIZES, group: GRP_VISUAL, tooltip: "Font size for SL/TP/Entry labels (price + percent values).\nDefault: Small. Use Tiny for compact look on busy charts." },
  { id: "signalFontSize", type: "string", title: "Signal Marker Size (Long/Short)", defval: "Small", options: FONT_SIZES, group: GRP_VISUAL, tooltip: "Font size for Long/Short signal markers below/above bars.\nDefault: Small. Use Normal/Large for better visibility on dense charts." },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: GRP_DASH },
  { id: "dashPos", type: "string", title: "Position", defval: "Top Right", options: ["Top Left", "Top Right", "Bottom Left", "Bottom Right", "Middle Right"], group: GRP_DASH },
  { id: "webhook", type: "bool", title: "Webhook JSON Format", defval: false, group: GRP_ALERT, tooltip: "Format alert messages as JSON for webhook integrations (autotrading bots)." },
  { id: "alertClose", type: "bool", title: "Alert on Position Close", defval: true, group: GRP_ALERT, tooltip: "Send an alert on every position-closing event:\nSL hit, break-even stop-out, or TP3 hit.\nKeep ON for bots \u2014 otherwise a position opened by an entry alert\ncan close (e.g. by TP3) without any notification." },
  { id: "alertUpdate", type: "bool", title: "Alert on TP1/TP2 & BE Updates", defval: false, group: GRP_ALERT, tooltip: "Send informational alerts while a trade is running:\nTP1/TP2 hits and break-even activation.\nDisabled by default (can be noisy)." },
  { id: "bullColor", type: "color", title: "Bullish (Demand) Color", defval: "#00E676", group: GRP_COLORS },
  { id: "bearColor", type: "color", title: "Bearish (Supply) Color", defval: "#FF5252", group: GRP_COLORS }
];
var plotConfig = [];
var metadata = {
  title: "Liquidity Pools Pro [WillyAlgoTrader]",
  shortTitle: "LP Pro",
  overlay: true
};
var INDICATOR_VERSION = "v1.2.0";
var STATE_ACTIVE = 0;
var STATE_SWEPT = 1;
var STATE_MITIGATED = 2;
var MAX_OBJECTS = 500;
var LINE_LOOKAHEAD = 30;
var LINE_EXTEND = 5;
var LABEL_OFFSET = 31;
var HTF_PIVOT_LEN = 3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var ne = (a, b) => Math.abs(a - b) > EPS;
var safeDiv = (num, den, fallback = 0) => ne(den, 0) && !Number.isNaN(num) && !Number.isNaN(den) ? num / den : fallback;
var sizeFromString = (s) => s === "Tiny" ? "tiny" : s === "Small" ? "small" : s === "Normal" ? "normal" : s === "Large" ? "large" : s === "Huge" ? "huge" : "small";
var cornerOf = (s) => {
  switch (s) {
    case "Top Left":
      return "top_left";
    case "Bottom Left":
      return "bottom_left";
    case "Bottom Right":
      return "bottom_right";
    case "Middle Right":
      return "middle_right";
    default:
      return "top_right";
  }
};
function formatVolume(v) {
  if (Number.isNaN(v))
    return "\u2014";
  if (ge(v, 1e9))
    return str.format("{0,number,#.##}B", v / 1e9);
  if (ge(v, 1e6))
    return str.format("{0,number,#.##}M", v / 1e6);
  if (ge(v, 1e3))
    return str.format("{0,number,#.#}K", v / 1e3);
  return str.tostring(v, "#");
}
var strengthToTransparency = (strength) => Math.trunc(88 - Math.max(0, Math.min(100, strength)) * 0.33);
function htfPivots(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  let htf = bars;
  let group = bars.map((_b, i) => i);
  if (!(tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart))) {
    if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
      throw new Error(`The higher timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data (switch "Enable HTF Confluence" off or choose a higher timeframe)`);
    }
    const exchange = securityBars(bars, tf, context);
    if (exchange) {
      htf = exchange.htf;
      group = exchange.group;
    } else {
      const grouped = resample(bars, periodStarts(bars, tf));
      htf = grouped.bars;
      group = grouped.group;
    }
  }
  const ph = ta.pivothigh(new Series(htf, (b) => b.high), HTF_PIVOT_LEN, HTF_PIVOT_LEN).toArray().map((v) => v ?? NaN);
  const pl = ta.pivotlow(new Series(htf, (b) => b.low), HTF_PIVOT_LEN, HTF_PIVOT_LEN).toArray().map((v) => v ?? NaN);
  return {
    high: group.map((g) => g >= 1 ? ph[g - 1] : NaN),
    low: group.map((g) => g >= 1 ? pl[g - 1] : NaN)
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  if (n === 0)
    return { ...base, boxes: [], lines: [], labels: [], tables: [], alertCalls: [] };
  const MINTICK = mintickOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const tickText = (v) => str.tostring(v, "mintick", MINTICK);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const isDark = cfg.theme === "Dark" ? true : cfg.theme === "Light" ? false : color.r(backgroundColorOf(chart)) < 128;
  const C = (c, t) => String(color.new(c, t));
  const TEXT_COLOR = isDark ? "#E0E0E0" : "#1A1A1A";
  const TEXT_MUTED = isDark ? C("#9E9E9E", 0) : C("#757575", 0);
  const BULL_TEXT = isDark ? "#00E676" : "#00695C";
  const BEAR_TEXT = isDark ? "#FF5252" : "#D32F2F";
  const NEUTRAL_TEXT = isDark ? "#FFEB3B" : "#BF360C";
  const BULL_LABEL_TEXT = "#004D25";
  const BEAR_LABEL_TEXT = "#FFFFFF";
  const TABLE_BG = isDark ? C("#131722", 5) : C("#FFFFFF", 5);
  const TABLE_BORDER = isDark ? C("#2A2E39", 50) : C("#D0D0D0", 50);
  const TABLE_ROW_ALT = isDark ? C("#1C2030", 0) : C("#F0F4F8", 0);
  const HEADER_BG = C("#1565C0", 0);
  const HEADER_TEXT = "#FFFFFF";
  const SL_COLOR = isDark ? C("#EF5350", 0) : C("#C62828", 0);
  const TP1_COLOR = isDark ? C("#4CAF50", 25) : C("#2E7D32", 25);
  const TP2_COLOR = isDark ? C("#4CAF50", 35) : C("#2E7D32", 35);
  const TP3_COLOR = isDark ? C("#4CAF50", 0) : C("#2E7D32", 0);
  const ENTRY_COLOR = isDark ? C("#42A5F5", 0) : C("#1565C0", 0);
  const TP_HIT_COLOR = isDark ? C("#26C6DA", 0) : C("#00838F", 0);
  const BE_COLOR = isDark ? C("#FFA726", 0) : C("#BF360C", 0);
  const LABEL_TEXT = isDark ? "#1A1A1A" : "#FFFFFF";
  const WM_COLOR = isDark ? C("#FFFFFF", 80) : C("#000000", 80);
  const BULL_ZONE_BORDER = cfg.bullColor;
  const BEAR_ZONE_BORDER = cfg.bearColor;
  const SWEPT_BORDER = isDark ? C("#9E9E9E", 60) : C("#616161", 60);
  const SWEPT_BG = isDark ? C("#9E9E9E", 92) : C("#9E9E9E", 88);
  const MITIGATED_BORDER = isDark ? C("#616161", 70) : C("#424242", 70);
  const MITIGATED_BG = isDark ? C("#616161", 94) : C("#424242", 92);
  const CLEAR = C(String(color.black), 100);
  const SL_DIM = C(SL_COLOR, 70);
  const [effectiveSLMult, effectiveTP1Mult, effectiveTP2Mult, effectiveTP3Mult] = cfg.riskPreset === "Conservative" ? [2.5, 1, 2, 4] : cfg.riskPreset === "Aggressive" ? [1, 1.5, 2.5, 4] : cfg.riskPreset === "Scalping" ? [0.8, 0.8, 1.5, 2] : cfg.riskPreset === "Custom" ? [cfg.slMult, cfg.tp1Mult, cfg.tp2Mult, cfg.tp3Mult] : [1.5, 1, 2, 3];
  const formatPctFromEntry = (level, entry) => {
    if (cfg.showPctOnLabels && !Number.isNaN(level) && !Number.isNaN(entry) && ne(entry, 0)) {
      const pct = (level - entry) / entry * 100;
      return " (" + (ge(pct, 0) ? "+" : "") + str.tostring(pct, "#.##") + "%)";
    }
    return "";
  };
  const nz0 = (a) => a.map((v) => Number.isNaN(v) ? 0 : v);
  const atrFast = nz0(A(ta.atr(bars, 14)));
  const atrSlow = nz0(A(ta.atr(bars, 50)));
  const riskAtrArr = nz0(A(ta.atr(bars, cfg.atrLenRisk)));
  const leftLenArr = bars.map((_b, i) => {
    if (!cfg.adaptivePivot)
      return cfg.manualPivotLen;
    const volRatio = safeDiv(atrFast[i], atrSlow[i], 1);
    return Math.trunc(math.round(Math.max(4, Math.min(16, 10 / Math.max(0.5, volRatio)))));
  });
  const rightLen = cfg.rightConfirm;
  const WARMUP_BARS = Math.max(50, cfg.atrLenRisk + 10);
  const leftLenS = Series.fromArray(bars, leftLenArr);
  const pivotHighs = A(ta.pivothigh(new Series(bars, (b) => b.high), leftLenS, rightLen));
  const pivotLows = A(ta.pivotlow(new Series(bars, (b) => b.low), leftLenS, rightLen));
  const htf = cfg.useHtfConfluence ? htfPivots(bars, cfg.htfTimeframe, chart) : null;
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  const inMs = bars[0].time >= 1e12;
  const pineTime = (t) => inMs ? t : t * 1e3;
  let pools = [];
  let totalMitigationsCount = 0;
  let signalsFiredCount = 0;
  let totalPoolsEverCount = 0;
  let volMedian = NaN;
  let tolerance = 0;
  let barIndex = 0;
  const computeStrength = (p) => {
    const ageBars = barIndex - p.lastTouchIdx;
    const decay = math.pow(0.5, safeDiv(ageBars, cfg.halfLifeBars, 0));
    const touchPts = Math.min(35, (p.touchCount - 1) * 9);
    const recencyPts = 35 * decay;
    let volPts = 0;
    if (cfg.useVolumeWeight && !Number.isNaN(volMedian) && gt(volMedian, 0)) {
      const r = safeDiv(p.cumulativeVol, volMedian, 0);
      volPts = Math.min(20, math.log(Math.max(1, r)) * 8);
    }
    const total = touchPts + recencyPts + volPts + p.htfBonus;
    return Math.max(0, Math.min(100, total));
  };
  const findMatchingPool = (price, isHigh, tol) => {
    for (let k = 0; k < pools.length; k++) {
      const p = pools[k];
      if (p.state === STATE_ACTIVE && p.isHigh === isHigh) {
        const dist = Math.abs(price - p.level);
        if (le(dist, tol) && barIndex - p.lastTouchIdx <= cfg.maxLookback)
          return k;
      }
    }
    return -1;
  };
  const updatePoolWithTouch = (p, touchPrice, touchIdx, touchVol) => {
    const newLevel = (p.level * p.touchCount + touchPrice) / (p.touchCount + 1);
    p.level = newLevel;
    p.levelTop = newLevel + tolerance / 2;
    p.levelBot = newLevel - tolerance / 2;
    p.lastTouchIdx = touchIdx;
    p.touchCount += 1;
    p.cumulativeVol += touchVol;
  };
  const createPool = (price, idx, t, vol, isHigh, htfBonus) => {
    const borderClr = isHigh ? BEAR_ZONE_BORDER : BULL_ZONE_BORDER;
    const x = pineTime(t);
    const zoneBox = box.new(x, price + tolerance / 2, x, price - tolerance / 2, borderClr, 1, void 0, void 0, "bar_time", C(borderClr, 88));
    const midLine = line.new(x, price, x, price, "bar_time", "none", C(borderClr, 50), "dotted", 1);
    const poolLabel = label.new(x, price, "", "bar_time", "price", CLEAR, "label_left", isHigh ? BEAR_TEXT : BULL_TEXT, "small");
    pools.push({
      level: price,
      levelTop: price + tolerance / 2,
      levelBot: price - tolerance / 2,
      lastTouchIdx: idx,
      firstBarTime: t,
      touchCount: 1,
      cumulativeVol: vol,
      isHigh,
      state: STATE_ACTIVE,
      sweptAtIdx: 0,
      sweptAtTime: 0,
      htfBonus,
      zoneBox,
      poolLabel,
      midLine
    });
  };
  const removePool = (k) => {
    const victim = pools[k];
    box.delete(victim.zoneBox);
    line.delete(victim.midLine);
    label.delete(victim.poolLabel);
    pools.splice(k, 1);
  };
  const processPivot = (pivot, isHigh, htfLevel) => {
    const pivotIdx = barIndex - rightLen;
    const pivotBar = bars[pivotIdx];
    const pVol = Number.isNaN(pivotBar.volume ?? NaN) ? 0 : pivotBar.volume;
    const htfBonus = cfg.useHtfConfluence && !Number.isNaN(htfLevel) && le(Math.abs(pivot - htfLevel), tolerance * 1.5) ? 20 : 0;
    const matchIdx = findMatchingPool(pivot, isHigh, tolerance);
    if (matchIdx >= 0) {
      const pp = pools[matchIdx];
      updatePoolWithTouch(pp, pivot, pivotIdx, pVol);
      if (gt(htfBonus, 0) && lt(pp.htfBonus, 20))
        pp.htfBonus = 20;
    } else {
      createPool(pivot, pivotIdx, pivotBar.time, pVol, isHigh, htfBonus);
      totalPoolsEverCount += 1;
    }
  };
  const signalMarkerSize = sizeFromString(cfg.signalFontSize);
  const labelSize = sizeFromString(cfg.labelFontSize);
  let activeEntry = NaN;
  let activeSL = NaN;
  let activeTP1 = NaN;
  let activeTP2 = NaN;
  let activeTP3 = NaN;
  let activeDir = 0;
  let initialRiskDist = NaN;
  let tp1Reached = false;
  let tp2Reached = false;
  let tp3Reached = false;
  let beActive = false;
  let activePoolStrength = NaN;
  let tradeCounter = 0;
  let activeTradeId = 0;
  const alertCalls = [];
  const tickerid = tickeridOf(chart);
  const tfPeriod = chartTimeframe(bars, chart);
  const nz = (v) => Number.isNaN(v) ? 0 : v;
  const slLine = varDrawing();
  const tp1Line = varDrawing();
  const tp2Line = varDrawing();
  const tp3Line = varDrawing();
  const entryLine = varDrawing();
  const slLabel = varDrawing();
  const tp1Label = varDrawing();
  const tp2Label = varDrawing();
  const tp3Label = varDrawing();
  const entryLabel = varDrawing();
  const riskLines = [slLine, tp1Line, tp2Line, tp3Line, entryLine];
  const riskLabels = [slLabel, tp1Label, tp2Label, tp3Label, entryLabel];
  let riskLinesActive = false;
  const deleteRiskDrawings = () => {
    for (const l of riskLines)
      if (l.value)
        line.delete(l.value);
    for (const l of riskLabels)
      if (l.value)
        label.delete(l.value);
  };
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const { high, low, close } = b;
    barIndex = i;
    const isLast = i === n - 1;
    setDrawingBar(i, isLast);
    const isConfirmed = !isLast || lastConfirmed;
    const isWarmedUp = i >= WARMUP_BARS;
    const ph = pivotHighs[i];
    const pl = pivotLows[i];
    tolerance = atrFast[i] * cfg.atrTolerance;
    if (!Number.isNaN(ph) && isWarmedUp)
      processPivot(ph, true, htf ? htf.high[i] : NaN);
    if (!Number.isNaN(pl) && isWarmedUp)
      processPivot(pl, false, htf ? htf.low[i] : NaN);
    if (pools.length >= 3 && (Number.isNaN(volMedian) || i % 25 === 0)) {
      volMedian = array.median(pools.map((p) => p.cumulativeVol));
    }
    if (pools.length > 0 && isWarmedUp && isConfirmed && cfg.useVolumeWeight) {
      const barVol = Number.isNaN(b.volume ?? NaN) ? 0 : b.volume;
      if (gt(barVol, 0)) {
        for (const p of pools) {
          if (p.state !== STATE_ACTIVE)
            continue;
          const touched = ge(high, p.levelBot) && le(high, p.levelTop) || ge(low, p.levelBot) && le(low, p.levelTop) || le(low, p.levelBot) && ge(high, p.levelTop);
          if (touched && i > p.lastTouchIdx)
            p.cumulativeVol += barVol;
        }
      }
    }
    let sweepBuySignal = false;
    let sweepSellSignal = false;
    let signalPoolStrength = 0;
    let anySignalFiredThisBar = false;
    if (pools.length > 0 && isWarmedUp && isConfirmed) {
      for (const p of pools) {
        if (!(p.state === STATE_ACTIVE && i >= p.lastTouchIdx + rightLen + 1))
          continue;
        const s = computeStrength(p);
        const wickSweep = p.isHigh ? gt(high, p.levelTop) : lt(low, p.levelBot);
        const closeBack = p.isHigh ? lt(close, p.level) : gt(close, p.level);
        if (!wickSweep)
          continue;
        p.state = closeBack ? STATE_MITIGATED : STATE_SWEPT;
        p.sweptAtIdx = i;
        p.sweptAtTime = b.time;
        if (closeBack)
          totalMitigationsCount += 1;
        const signalEligible = cfg.requireBodyReversal ? closeBack : true;
        if (cfg.enableSweepSignals && signalEligible && ge(s, cfg.minStrengthSignal)) {
          if (p.isHigh)
            sweepSellSignal = true;
          else
            sweepBuySignal = true;
          if (gt(s, signalPoolStrength))
            signalPoolStrength = s;
          anySignalFiredThisBar = true;
        }
      }
    }
    if (anySignalFiredThisBar)
      signalsFiredCount += 1;
    if (pools.length > 0 && isConfirmed) {
      if (!cfg.showSwept) {
        for (let k = pools.length - 1; k >= 0; k--) {
          if (pools[k].state !== STATE_ACTIVE)
            removePool(k);
        }
      }
      if (pools.length > cfg.maxActivePools) {
        let oldestSweptIdx = -1;
        let oldestSweptIdxBar = i + 1;
        pools.forEach((p, k) => {
          if (p.state !== STATE_ACTIVE && p.sweptAtIdx < oldestSweptIdxBar) {
            oldestSweptIdxBar = p.sweptAtIdx;
            oldestSweptIdx = k;
          }
        });
        if (oldestSweptIdx >= 0) {
          removePool(oldestSweptIdx);
        } else {
          let worstIdx = -1;
          let worstStr = 1e9;
          pools.forEach((p, k) => {
            if (p.state !== STATE_ACTIVE)
              return;
            const s = computeStrength(p);
            if (lt(s, worstStr)) {
              worstStr = s;
              worstIdx = k;
            }
          });
          if (worstIdx >= 0)
            removePool(worstIdx);
        }
      }
    }
    if (isLast) {
      for (const p of pools) {
        const s = computeStrength(p);
        const visible = cfg.showZones && (p.state === STATE_ACTIVE ? ge(s, cfg.minStrengthShow) : cfg.showSwept);
        const zoneBox = p.zoneBox;
        const midLine = p.midLine;
        const poolLabel = p.poolLabel;
        if (visible) {
          const rightT = p.state === STATE_ACTIVE ? b.time : p.sweptAtTime;
          const baseClr = p.isHigh ? BEAR_ZONE_BORDER : BULL_ZONE_BORDER;
          const bgTransp = cfg.showStrengthBar ? strengthToTransparency(s) : 88;
          let borderClr = baseClr;
          let bgClr = C(baseClr, bgTransp);
          if (p.state === STATE_SWEPT) {
            borderClr = SWEPT_BORDER;
            bgClr = SWEPT_BG;
          } else if (p.state === STATE_MITIGATED) {
            borderClr = MITIGATED_BORDER;
            bgClr = MITIGATED_BG;
          }
          box.set_left(zoneBox, pineTime(p.firstBarTime));
          box.set_right(zoneBox, pineTime(rightT));
          box.set_top(zoneBox, p.levelTop);
          box.set_bottom(zoneBox, p.levelBot);
          line.set_x1(midLine, pineTime(p.firstBarTime));
          line.set_x2(midLine, pineTime(rightT));
          line.set_y1(midLine, p.level);
          line.set_y2(midLine, p.level);
          box.set_border_color(zoneBox, borderClr);
          box.set_bgcolor(zoneBox, bgClr);
          line.set_color(midLine, C(borderClr, 40));
          if (cfg.showLabels) {
            const typeStr = p.isHigh ? "SSL" : "BSL";
            const countStr = p.touchCount > 1 ? str.format(" \xD7{0}", p.touchCount) : "";
            const strStr = str.format(" [{0}]", math.round(s));
            const volStr = cfg.showVolume ? " " + formatVolume(p.cumulativeVol) : "";
            const stateStr = p.state === STATE_SWEPT ? "Swept " : p.state === STATE_MITIGATED ? "Mit. " : "";
            label.set_x(poolLabel, pineTime(rightT));
            label.set_y(poolLabel, p.level);
            label.set_text(poolLabel, stateStr + typeStr + countStr + strStr + volStr);
            label.set_textcolor(poolLabel, p.state === STATE_ACTIVE ? p.isHigh ? BEAR_TEXT : BULL_TEXT : C(TEXT_MUTED, 20));
          } else {
            label.set_text(poolLabel, "");
          }
        } else {
          box.set_left(zoneBox, pineTime(b.time));
          box.set_right(zoneBox, pineTime(b.time));
          line.set_x1(midLine, pineTime(b.time));
          line.set_x2(midLine, pineTime(b.time));
          label.set_text(poolLabel, "");
        }
      }
    }
    if (cfg.showSignals && sweepBuySignal) {
      label.new(i, low, "Long", "bar_index", "belowbar", cfg.bullColor, "label_up", BULL_LABEL_TEXT, signalMarkerSize);
    }
    if (cfg.showSignals && sweepSellSignal) {
      label.new(i, high, "Short", "bar_index", "abovebar", cfg.bearColor, "label_down", BEAR_LABEL_TEXT, signalMarkerSize);
    }
    const riskAtr = riskAtrArr[i];
    const slDistance = riskAtr * effectiveSLMult;
    const barWouldCloseLong = activeDir === 1 && !Number.isNaN(activeSL) && !Number.isNaN(activeTP3) && (le(low, activeSL) || ge(high, activeTP3));
    const barWouldCloseShort = activeDir === -1 && !Number.isNaN(activeSL) && !Number.isNaN(activeTP3) && (ge(high, activeSL) || le(low, activeTP3));
    const positionActive = activeDir !== 0 && !barWouldCloseLong && !barWouldCloseShort;
    const confirmedBuy = sweepBuySignal && isConfirmed && isWarmedUp && !positionActive;
    const confirmedSell = sweepSellSignal && isConfirmed && isWarmedUp && !positionActive;
    const replacingTrade = (confirmedBuy || confirmedSell) && activeDir !== 0;
    const replacedSLHit = replacingTrade && (activeDir === 1 ? le(low, activeSL) : ge(high, activeSL));
    const replacedTP3Hit = replacingTrade && !replacedSLHit;
    const replacedWasBE = replacingTrade && beActive;
    const replacedEntry = replacingTrade ? activeEntry : NaN;
    const replacedSL = replacingTrade ? activeSL : NaN;
    const replacedTP3 = replacingTrade ? activeTP3 : NaN;
    const replacedTradeId = replacingTrade ? activeTradeId : 0;
    let justOpened = false;
    if (confirmedBuy || confirmedSell) {
      const sign = confirmedBuy ? 1 : -1;
      const wickDist = (confirmedBuy ? close - low : high - close) + riskAtr * cfg.wickBuffer;
      const slDist = cfg.slMode === "Sweep Wick" && gt(wickDist, 0) && ge(wickDist, riskAtr * 0.1) ? wickDist : slDistance;
      tradeCounter += 1;
      activeTradeId = tradeCounter;
      activeEntry = close;
      activeSL = close - sign * slDist;
      activeTP1 = close + sign * slDist * effectiveTP1Mult;
      activeTP2 = close + sign * slDist * effectiveTP2Mult;
      activeTP3 = close + sign * slDist * effectiveTP3Mult;
      initialRiskDist = slDist;
      activeDir = confirmedBuy ? 1 : -1;
      activePoolStrength = signalPoolStrength;
      tp1Reached = false;
      tp2Reached = false;
      tp3Reached = false;
      beActive = false;
      justOpened = true;
    }
    const effectiveSL = activeSL;
    const hitUp = (level) => ge(high, level);
    const hitDown = (level) => le(low, level);
    const slHit = !justOpened && (activeDir === 1 ? hitDown(effectiveSL) : activeDir === -1 ? hitUp(effectiveSL) : false);
    const tpHit = (level) => !justOpened && (activeDir === 1 ? hitUp(level) : activeDir === -1 ? hitDown(level) : false);
    const tp3Hit = tpHit(activeTP3);
    const tp1FirstTouch = tpHit(activeTP1) && !tp1Reached && activeDir !== 0;
    const tp2FirstTouch = tpHit(activeTP2) && !tp2Reached && activeDir !== 0;
    const tp3FirstTouch = tp3Hit && !tp3Reached && activeDir !== 0;
    if (tp1FirstTouch)
      tp1Reached = true;
    if (tp2FirstTouch)
      tp2Reached = true;
    if (tp3FirstTouch)
      tp3Reached = true;
    let beJustActivated = false;
    if (cfg.useBreakEven && tp1FirstTouch && !slHit && activeDir !== 0 && !beActive) {
      activeSL = activeEntry;
      beActive = true;
      beJustActivated = true;
    }
    const closedBySL = slHit && activeDir !== 0;
    const wasBeActive = beActive;
    const alertTradeIdVal = activeTradeId;
    const alertEntryVal = activeEntry;
    const alertSLVal = effectiveSL;
    const alertTP1Val = activeTP1;
    const alertTP2Val = activeTP2;
    const alertTP3Val = activeTP3;
    if ((slHit || tp3Hit) && activeDir !== 0) {
      activeDir = 0;
      activeSL = NaN;
      activeTP1 = NaN;
      activeTP2 = NaN;
      activeTP3 = NaN;
      activeEntry = NaN;
      activePoolStrength = NaN;
      initialRiskDist = NaN;
      tp1Reached = false;
      tp2Reached = false;
      tp3Reached = false;
      beActive = false;
    }
    {
      const alert = (message) => alertCalls.push({ time: b.time, message, freq: "once_per_bar_close" });
      const alertPrice = tickText(close);
      const alertSLStr = tickText(nz(activeSL));
      const alertTP1Str = tickText(nz(activeTP1));
      const alertTP2Str = tickText(nz(activeTP2));
      const alertTP3Str = tickText(nz(activeTP3));
      const alertRRStr = str.tostring(effectiveTP1Mult, "#.#");
      const alertStrStr = str.tostring(nz(activePoolStrength), "#");
      const alertIdStr = str.tostring(activeTradeId);
      const alertQtyStr = Number.isNaN(initialRiskDist) || le(initialRiskDist, 0) ? "0" : str.tostring(cfg.acctSize * cfg.riskPerTrade / 100 / initialRiskDist, "#.######");
      const eventJson = (action, event, id, entry, price) => '{"action":"' + action + '","event":"' + event + '","id":' + str.tostring(id) + ',"ticker":"' + tickerid + '","tf":"' + tfPeriod + '","entry":' + tickText(nz(entry)) + ',"price":' + tickText(nz(price)) + "}";
      const entryJson = (action) => '{"action":"' + action + '","event":"entry","id":' + alertIdStr + ',"qty":' + alertQtyStr + ',"ticker":"' + tickerid + '","tf":"' + tfPeriod + '","price":' + alertPrice + ',"sl":' + alertSLStr + ',"tp1":' + alertTP1Str + ',"tp2":' + alertTP2Str + ',"tp3":' + alertTP3Str + ',"rr":' + alertRRStr + ',"pool_strength":' + alertStrStr + "}";
      const entryText = (head) => head + tickerid + " | ID: " + alertIdStr + " | TF: " + tfPeriod + " | Price: " + alertPrice + " | Pool: " + alertStrStr + "/100 | SL: " + alertSLStr + " | TP1: " + alertTP1Str + " | TP2: " + alertTP2Str + " | TP3: " + alertTP3Str + " | R:R: " + alertRRStr;
      if ((closedBySL || replacedSLHit) && cfg.alertClose && isConfirmed) {
        const beStop = closedBySL ? wasBeActive : replacedWasBE;
        const exId = closedBySL ? alertTradeIdVal : replacedTradeId;
        const exEntry = closedBySL ? alertEntryVal : replacedEntry;
        const exSL = closedBySL ? alertSLVal : replacedSL;
        const slText = (beStop ? "\u{1F6E1}\uFE0F BE STOP-OUT | " : "\u{1F6D1} SL HIT | ") + tickerid + " | ID: " + str.tostring(exId) + " | Entry: " + tickText(nz(exEntry)) + " | SL: " + tickText(nz(exSL));
        alert(cfg.webhook ? eventJson("exit", beStop ? "be_stop" : "sl_hit", exId, exEntry, exSL) : slText);
      }
      if (tp1FirstTouch && !slHit && cfg.alertUpdate && isConfirmed) {
        const tp1Text = "\u{1F3AF} TP1 HIT | " + tickerid + " | ID: " + str.tostring(alertTradeIdVal) + " | TP1: " + tickText(alertTP1Val);
        alert(cfg.webhook ? eventJson("update", "tp1_hit", alertTradeIdVal, alertEntryVal, alertTP1Val) : tp1Text);
      }
      if (beJustActivated && cfg.alertUpdate && isConfirmed) {
        const beText = "\u{1F6E1}\uFE0F BREAK-EVEN | " + tickerid + " | ID: " + str.tostring(alertTradeIdVal) + " | SL moved to " + tickText(alertEntryVal);
        alert(cfg.webhook ? eventJson("update", "break_even", alertTradeIdVal, alertEntryVal, alertEntryVal) : beText);
      }
      if (tp2FirstTouch && !slHit && cfg.alertUpdate && isConfirmed) {
        const tp2Text = "\u{1F3AF} TP2 HIT | " + tickerid + " | ID: " + str.tostring(alertTradeIdVal) + " | TP2: " + tickText(alertTP2Val);
        alert(cfg.webhook ? eventJson("update", "tp2_hit", alertTradeIdVal, alertEntryVal, alertTP2Val) : tp2Text);
      }
      if ((tp3FirstTouch && !slHit || replacedTP3Hit) && cfg.alertClose && isConfirmed) {
        const tp3Id = replacedTP3Hit ? replacedTradeId : alertTradeIdVal;
        const tp3E = replacedTP3Hit ? replacedEntry : alertEntryVal;
        const tp3V = replacedTP3Hit ? replacedTP3 : alertTP3Val;
        const tp3Text = "\u{1F3C6} TP3 HIT | " + tickerid + " | ID: " + str.tostring(tp3Id) + " | TP3: " + tickText(nz(tp3V));
        alert(cfg.webhook ? eventJson("exit", "tp3_hit", tp3Id, tp3E, tp3V) : tp3Text);
      }
      if (confirmedBuy)
        alert(cfg.webhook ? entryJson("buy") : entryText("\u{1F7E2} SWEEP BUY | "));
      if (confirmedSell && !confirmedBuy)
        alert(cfg.webhook ? entryJson("sell") : entryText("\u{1F534} SWEEP SELL | "));
    }
    if ((confirmedBuy || confirmedSell) && cfg.showSlTp) {
      deleteRiskDrawings();
      const level = (y, lineColor, style) => line.new(i, y, i + LINE_LOOKAHEAD, y, "bar_index", "none", lineColor, style, 1);
      entryLine.value = level(activeEntry, ENTRY_COLOR, "dotted");
      slLine.value = level(activeSL, SL_COLOR, "solid");
      tp1Line.value = level(activeTP1, TP1_COLOR, "dashed");
      tp2Line.value = level(activeTP2, TP2_COLOR, "dashed");
      tp3Line.value = level(activeTP3, TP3_COLOR, "dashed");
      if (cfg.showSlTpLabels) {
        const tag = (y, text, bg) => label.new(i + LABEL_OFFSET, y, text, "bar_index", "price", bg, "label_left", LABEL_TEXT, labelSize);
        entryLabel.value = tag(activeEntry, "ENTRY " + tickText(activeEntry), ENTRY_COLOR);
        slLabel.value = tag(activeSL, "SL " + tickText(activeSL) + formatPctFromEntry(activeSL, activeEntry), SL_COLOR);
        tp1Label.value = tag(activeTP1, "TP1 " + tickText(activeTP1) + formatPctFromEntry(activeTP1, activeEntry), TP1_COLOR);
        tp2Label.value = tag(activeTP2, "TP2 " + tickText(activeTP2) + formatPctFromEntry(activeTP2, activeEntry), TP2_COLOR);
        tp3Label.value = tag(activeTP3, "TP3 " + tickText(activeTP3) + formatPctFromEntry(activeTP3, activeEntry), TP3_COLOR);
      }
      riskLinesActive = true;
    }
    const markHit = (lineVar, labelVar, name, level) => {
      const l = lineVar.value;
      line.set_color(l, TP_HIT_COLOR);
      line.set_style(l, "solid");
      if (cfg.showSlTpLabels && labelVar.value) {
        label.set_text(labelVar.value, name + " \u2713 " + tickText(level) + formatPctFromEntry(level, activeEntry));
        label.set_color(labelVar.value, TP_HIT_COLOR);
      }
    };
    if (cfg.showSlTp && tp1Line.value && tp1Reached)
      markHit(tp1Line, tp1Label, "TP1", activeTP1);
    if (cfg.showSlTp && tp2Line.value && tp2Reached)
      markHit(tp2Line, tp2Label, "TP2", activeTP2);
    if (cfg.showSlTp && tp3Line.value && tp3Reached)
      markHit(tp3Line, tp3Label, "TP3", activeTP3);
    if (cfg.showSlTp && beActive && activeDir !== 0) {
      if (slLine.value)
        line.set_color(slLine.value, SL_DIM);
      if (cfg.showSlTpLabels) {
        if (slLabel.value)
          label.set_color(slLabel.value, SL_DIM);
        if (entryLabel.value) {
          label.set_text(entryLabel.value, "ENTRY " + tickText(activeEntry) + "  \u2192 SL (BE)");
          label.set_color(entryLabel.value, BE_COLOR);
        }
      }
    }
    if (activeDir === 0 && riskLinesActive && cfg.showSlTp) {
      deleteRiskDrawings();
      riskLinesActive = false;
    }
    if (activeDir !== 0 && riskLinesActive && cfg.showSlTp) {
      const newEnd = i + LINE_EXTEND;
      if (slLine.value) {
        for (const l of riskLines)
          if (l.value)
            line.set_x2(l.value, newEnd);
      }
      if (cfg.showSlTpLabels && slLabel.value) {
        for (const l of riskLabels)
          if (l.value)
            label.set_x(l.value, newEnd + 1);
      }
    }
  }
  setDrawingBar(null);
  const last = bars[n - 1];
  barIndex = n - 1;
  const tables = [];
  if (cfg.showDash) {
    let activeBullPools = 0;
    let activeBearPools = 0;
    let strongestBull = 0;
    let strongestBear = 0;
    let strongestBullLevel = NaN;
    let strongestBearLevel = NaN;
    let nearestBullDist = 1e9;
    let nearestBearDist = 1e9;
    let nearestBullLevel = NaN;
    let nearestBearLevel = NaN;
    for (const p of pools) {
      if (p.state !== STATE_ACTIVE)
        continue;
      const s = computeStrength(p);
      const d = Math.abs(p.level - last.close);
      if (p.isHigh) {
        activeBearPools += 1;
        if (gt(s, strongestBear)) {
          strongestBear = s;
          strongestBearLevel = p.level;
        }
        if (lt(d, nearestBearDist) && gt(p.level, last.close)) {
          nearestBearDist = d;
          nearestBearLevel = p.level;
        }
      } else {
        activeBullPools += 1;
        if (gt(s, strongestBull)) {
          strongestBull = s;
          strongestBullLevel = p.level;
        }
        if (lt(d, nearestBullDist) && lt(p.level, last.close)) {
          nearestBullDist = d;
          nearestBullLevel = p.level;
        }
      }
    }
    const inTrade = activeDir !== 0;
    const currentRR = inTrade ? effectiveTP1Mult : 0;
    const riskPctVal = inTrade && !Number.isNaN(activeEntry) && ne(activeEntry, 0) && !Number.isNaN(activeSL) ? Math.abs(activeEntry - activeSL) / activeEntry * 100 : 0;
    const cells = [];
    const cell = (column, row2, text, textColor, alt = false) => {
      cells.push({ column, row: row2, text, textColor, textSize: "small", ...alt ? { bgColor: TABLE_ROW_ALT } : {} });
    };
    const row = (r, name, value, valueColor) => {
      cell(0, r, name, TEXT_MUTED, r % 2 === 0 && r < 17);
      cell(1, r, value, valueColor, r % 2 === 0 && r < 17);
    };
    const strengthText = (level, strength) => Number.isNaN(level) ? "\u2014" : tickText(level) + " [" + str.tostring(math.round(strength)) + "]";
    const levelText = (level) => Number.isNaN(level) ? "\u2014" : tickText(level);
    const targetText = (level, reached) => inTrade && !Number.isNaN(level) ? (reached ? "\u2713 " : "") + tickText(level) : "\u2014";
    cells.push({ column: 0, row: 0, text: "\u{1F4A7} Liquidity Pools Pro", textColor: HEADER_TEXT, bgColor: HEADER_BG, textSize: "small", textHAlign: "center" });
    cell(0, 1, "Symbol", TEXT_MUTED);
    cell(1, 1, tickerOf(chart), TEXT_COLOR);
    cell(0, 2, "TF", TEXT_MUTED);
    cell(1, 2, chartTimeframe(bars, chart), TEXT_COLOR);
    cell(0, 3, "Pivot Len", TEXT_MUTED, true);
    cell(1, 3, str.tostring(leftLenArr[n - 1]) + (cfg.adaptivePivot ? " (adapt)" : ""), TEXT_COLOR, true);
    cell(0, 4, "Active Pools", TEXT_MUTED);
    cell(1, 4, str.tostring(activeBullPools + activeBearPools) + " (\u2191" + str.tostring(activeBullPools) + " \u2193" + str.tostring(activeBearPools) + ")", TEXT_COLOR);
    cell(0, 5, "Strong SSL \u2191", TEXT_MUTED, true);
    cell(1, 5, strengthText(strongestBearLevel, strongestBear), BEAR_TEXT, true);
    cell(0, 6, "Strong BSL \u2193", TEXT_MUTED);
    cell(1, 6, strengthText(strongestBullLevel, strongestBull), BULL_TEXT);
    cell(0, 7, "Nearest Above", TEXT_MUTED, true);
    cell(1, 7, levelText(nearestBearLevel), BEAR_TEXT, true);
    cell(0, 8, "Nearest Below", TEXT_MUTED);
    cell(1, 8, levelText(nearestBullLevel), BULL_TEXT);
    cell(0, 9, "Stats", TEXT_MUTED);
    cell(
      1,
      9,
      "Mit:" + str.tostring(totalMitigationsCount) + " Sig:" + str.tostring(signalsFiredCount) + "/" + str.tostring(totalPoolsEverCount),
      signalsFiredCount > 0 ? BULL_TEXT : NEUTRAL_TEXT
    );
    cell(0, 10, "Position", TEXT_MUTED, true);
    cell(
      1,
      10,
      activeDir === 1 ? "\u{1F7E2} LONG" : activeDir === -1 ? "\u{1F534} SHORT" : "FLAT",
      activeDir === 1 ? BULL_TEXT : activeDir === -1 ? BEAR_TEXT : TEXT_MUTED,
      true
    );
    row(
      11,
      "SL",
      inTrade && !Number.isNaN(activeSL) ? beActive ? "BE @ " + tickText(activeSL) : tickText(activeSL) : "\u2014",
      beActive ? BE_COLOR : SL_COLOR
    );
    row(12, "TP1", targetText(activeTP1, tp1Reached), tp1Reached ? TP_HIT_COLOR : TP1_COLOR);
    row(13, "TP2", targetText(activeTP2, tp2Reached), tp2Reached ? TP_HIT_COLOR : TP2_COLOR);
    row(14, "TP3", targetText(activeTP3, tp3Reached), tp3Reached ? TP_HIT_COLOR : TP3_COLOR);
    row(
      15,
      "Plan R:R",
      inTrade ? str.tostring(currentRR, "#.#") + "R" : "\u2014",
      ge(currentRR, 2) ? BULL_TEXT : ge(currentRR, 1) ? NEUTRAL_TEXT : BEAR_TEXT
    );
    row(
      16,
      "Risk %",
      inTrade ? str.tostring(riskPctVal, "#.##") + "%" : "\u2014",
      gt(riskPctVal, 3) ? BEAR_TEXT : gt(riskPctVal, 1) ? NEUTRAL_TEXT : BULL_TEXT
    );
    const riskCashD = cfg.acctSize * cfg.riskPerTrade / 100;
    row(17, "Pos Size", inTrade && !Number.isNaN(initialRiskDist) && gt(initialRiskDist, 0) ? str.tostring(riskCashD / initialRiskDist, "#.####") + " ($" + str.tostring(riskCashD, "#.##") + ")" : "\u2014", TEXT_COLOR);
    cells.push({ column: 0, row: 18, text: "Version " + INDICATOR_VERSION, textColor: TEXT_MUTED, textSize: "tiny", textHAlign: "center" });
    tables.push({
      position: cornerOf(cfg.dashPos),
      columns: 2,
      rows: 19,
      cells,
      merges: [{ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 }, { startColumn: 0, startRow: 18, endColumn: 1, endRow: 18 }],
      bgColor: TABLE_BG,
      frameColor: TABLE_BORDER,
      frameWidth: 1,
      borderColor: TABLE_BORDER,
      borderWidth: 1
    });
  }
  if (cfg.showWatermark) {
    tables.push({
      position: "bottom_center",
      columns: 1,
      rows: 1,
      cells: [{ column: 0, row: 0, text: "WillyAlgoTrader", textColor: WM_COLOR, textSize: "normal", textHAlign: "center", bgColor: CLEAR }],
      bgColor: CLEAR,
      borderColor: CLEAR,
      borderWidth: 0,
      frameColor: CLEAR,
      frameWidth: 0
    });
  }
  const interval = barInterval(bars);
  const X = (x, xloc) => xloc === "bar_time" ? inMs ? x : x / 1e3 : barTime(bars, x, interval);
  return {
    ...base,
    boxes: box.all().map((o) => ({
      time1: X(o.left, o.xloc),
      price1: o.top,
      time2: X(o.right, o.xloc),
      price2: o.bottom,
      bgColor: String(o.bgcolor),
      borderColor: String(o.border_color),
      borderWidth: o.border_width ?? 1
    })),
    lines: line.all().map((l) => ({
      time1: X(l.x1, l.xloc),
      price1: l.y1,
      time2: X(l.x2, l.xloc),
      price2: l.y2,
      color: String(l.color),
      width: l.width ?? 1,
      style: l.style ?? "solid"
    })),
    labels: label.all().map((l) => ({
      time: X(l.x, l.xloc),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: String(l.textcolor),
      style: l.style,
      size: l.size,
      ...l.yloc !== "price" ? { yloc: l.yloc } : {}
    })),
    tables,
    alertCalls
  };
}
var LiquidityPoolsPro = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  LiquidityPoolsPro,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
