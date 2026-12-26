import {
  backgroundColorOf,
  lastBarConfirmedOf,
  mintickOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/breakout-pattern-setup.ts
import {
  ta,
  str,
  color,
  Series,
  line,
  label,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  pivotLen: 5,
  minTouches: 2,
  maxChannelBars: 120,
  convergenceMin: 0.02,
  touchTolerance: 0.15,
  deviationMax: 0.3,
  minChannelWidthAtr: 0.5,
  volConfirm: 1.2,
  volContraction: true,
  momentumFilter: true,
  showPatterns: true,
  showSignals: true,
  showBg: false,
  historyMode: "Last Only",
  labelSize: "Small",
  showWatermark: true,
  showFill: true,
  lineColor: "#FFEB3B",
  lineWidth: 2,
  showLevels: true,
  slPadding: 0,
  labelOffset: 20,
  showDash: true,
  dashPos: "Top Right",
  dashSize: "Small",
  theme: "Auto",
  bullColor: "#00E676",
  bearColor: "#FF5252",
  webhook: false
};
var GRP_MAIN = "\u2699\uFE0F Main Settings";
var GRP_FILTER = "\u{1F50D} Filters";
var GRP_VISUAL = "\u{1F3A8} Visual";
var GRP_RISK = "\u{1F6E1}\uFE0F Risk Management";
var GRP_LINES = "\u{1F4D0} Channel Lines";
var GRP_DASH = "\u{1F4CA} Dashboard";
var GRP_ALERT = "\u{1F514} Alerts";
var GRP_COLORS = "\u{1F3A8} Colors";
var GRP_ADV = "\u{1F527} Advanced";
var inputConfig = [
  {
    id: "pivotLen",
    type: "int",
    title: "Pivot Detection Length",
    defval: 5,
    min: 2,
    max: 30,
    group: GRP_MAIN,
    tooltip: "Bars left/right for swing pivot detection.\n\u2022 Recommended: 3\u201310"
  },
  {
    id: "minTouches",
    type: "int",
    title: "Min Touches per Boundary",
    defval: 2,
    min: 2,
    max: 6,
    group: GRP_MAIN,
    tooltip: "Minimum pivot touches per trendline.\n\u2022 Recommended: 2\u20133"
  },
  {
    id: "maxChannelBars",
    type: "int",
    title: "Max Channel Width (bars)",
    defval: 120,
    min: 20,
    max: 500,
    step: 10,
    group: GRP_MAIN,
    tooltip: "Maximum lookback.\n\u2022 Recommended: 60\u2013150"
  },
  {
    id: "convergenceMin",
    type: "float",
    title: "Min Convergence Rate",
    defval: 0.02,
    min: 0,
    max: 0.5,
    step: 0.01,
    group: GRP_MAIN,
    tooltip: "Min narrowing rate (0\u20131).\n\u2022 Recommended: 0.02\u20130.15"
  },
  {
    id: "touchTolerance",
    type: "float",
    title: "Touch Tolerance (ATR)",
    defval: 0.15,
    min: 0.01,
    max: 0.5,
    step: 0.01,
    group: GRP_ADV,
    tooltip: "Pivot distance to count as touch.\n\u2022 Recommended: 0.10\u20130.25"
  },
  {
    id: "deviationMax",
    type: "float",
    title: "Max Deviation (ATR)",
    defval: 0.3,
    min: 0.05,
    max: 1,
    step: 0.05,
    group: GRP_ADV,
    tooltip: "Max pivot overshoot.\n\u2022 Recommended: 0.2\u20130.5"
  },
  {
    id: "minChannelWidthAtr",
    type: "float",
    title: "Min Channel Width (ATR)",
    defval: 0.5,
    min: 0.1,
    max: 3,
    step: 0.1,
    group: GRP_ADV,
    tooltip: "Min width filter.\n\u2022 Recommended: 0.3\u20131.0"
  },
  {
    id: "volConfirm",
    type: "float",
    title: "Volume Spike Mult",
    defval: 1.2,
    min: 0.5,
    max: 3,
    step: 0.1,
    group: GRP_FILTER,
    tooltip: "Volume vs SMA(20).\n\u2022 Set 0.5 to disable on forex"
  },
  {
    id: "volContraction",
    type: "bool",
    title: "Volume Contraction Filter",
    defval: true,
    group: GRP_FILTER,
    tooltip: "Require volume decline inside channel"
  },
  {
    id: "momentumFilter",
    type: "bool",
    title: "Momentum Confirmation",
    defval: true,
    group: GRP_FILTER,
    tooltip: "RSI > 50 for bull, < 50 for bear"
  },
  { id: "showPatterns", type: "bool", title: "Show Channel Patterns", defval: true, group: GRP_VISUAL },
  { id: "showSignals", type: "bool", title: "Show Breakout Signals", defval: true, group: GRP_VISUAL },
  {
    id: "showBg",
    type: "bool",
    title: "Show Pattern Background",
    defval: false,
    group: GRP_VISUAL,
    tooltip: "Subtle bgcolor while price is inside channel"
  },
  {
    id: "historyMode",
    type: "string",
    title: "Pattern History",
    defval: "Last Only",
    options: ["All", "Last Only"],
    group: GRP_VISUAL,
    tooltip: "All: full history | Last Only: clean chart"
  },
  {
    id: "labelSize",
    type: "string",
    title: "Label Size",
    defval: "Small",
    options: ["Tiny", "Small", "Normal"],
    group: GRP_VISUAL,
    tooltip: "Size of \u25B2 \u25BC \u2717 labels"
  },
  { id: "showWatermark", type: "bool", title: "Show Watermark", defval: true, group: GRP_VISUAL },
  {
    id: "showFill",
    type: "bool",
    title: "Show Channel Fill",
    defval: true,
    group: GRP_LINES,
    tooltip: "Show/hide the shaded area between channel boundaries"
  },
  {
    id: "lineColor",
    type: "color",
    title: "Line Color",
    defval: "#FFEB3B",
    group: GRP_LINES,
    tooltip: "Color of channel boundary lines (before breakout)"
  },
  {
    id: "lineWidth",
    type: "int",
    title: "Line Width",
    defval: 2,
    min: 1,
    max: 4,
    group: GRP_LINES,
    tooltip: "Thickness of channel boundary lines.\n\u2022 1 = thin\n\u2022 2 = default\n\u2022 3\u20134 = bold"
  },
  {
    id: "showLevels",
    type: "bool",
    title: "Show Trade Levels",
    defval: true,
    group: GRP_RISK,
    tooltip: "Display Entry / SL / TP1 / TP2 / TP3 lines and labels"
  },
  {
    id: "slPadding",
    type: "float",
    title: "SL Padding (ATR)",
    defval: 0,
    min: 0,
    max: 1,
    step: 0.05,
    group: GRP_RISK,
    tooltip: "Extra buffer beyond opposite boundary for SL.\n\u2022 0 = exactly at boundary\n\u2022 0.2 = boundary + 0.2\xD7ATR\n\u2022 Recommended: 0.1\u20130.3"
  },
  {
    id: "labelOffset",
    type: "int",
    title: "Label Offset (bars)",
    defval: 20,
    min: 5,
    max: 50,
    group: GRP_RISK,
    tooltip: "How far right of last candle to place level labels.\n\u2022 Recommended: 15\u201325"
  },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: GRP_DASH },
  {
    id: "dashPos",
    type: "string",
    title: "Position",
    defval: "Top Right",
    options: ["Top Left", "Top Right", "Bottom Left", "Bottom Right"],
    group: GRP_DASH
  },
  {
    id: "dashSize",
    type: "string",
    title: "Font Size",
    defval: "Small",
    options: ["Tiny", "Small", "Normal"],
    group: GRP_DASH,
    tooltip: "Dashboard text size.\n\u2022 Tiny: compact\n\u2022 Small: default\n\u2022 Normal: larger, easier to read"
  },
  { id: "theme", type: "string", title: "Theme", defval: "Auto", options: ["Auto", "Dark", "Light"], group: GRP_VISUAL },
  { id: "bullColor", type: "color", title: "Bull", defval: "#00E676", inline: "colors", group: GRP_COLORS },
  { id: "bearColor", type: "color", title: "Bear", defval: "#FF5252", inline: "colors", group: GRP_COLORS },
  { id: "webhook", type: "bool", title: "Webhook JSON Format", defval: false, group: GRP_ALERT }
];
var plotConfig = [];
var metadata = {
  title: "Breakout Pattern Setup [WillyAlgoTrader]",
  shortTitle: "BPS",
  overlay: true
};
var INDICATOR_VERSION = "v1.7.2";
var MAX_PIVOTS = 60;
var RESCAN_INTERVAL = 10;
var MAX_PIVOT_SCAN = 15;
var WARMUP_MINIMUM = 50;
var LINE_EPSILON = 1e-10;
var MAX_WIDTH_MULT = 10;
var VOL_CONTR_THRESH = 0.85;
var BG_TRANSPARENCY = 90;
var MAX_HIST_LINES = 400;
var MAX_HIST_FILLS = 200;
var MAX_HIST_LABELS = 200;
var TRADE_TIMEOUT_MULT = 3;
var DASH = "\u2014";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var nz = (v, r = 0) => isNaN(v) ? r : v;
var A = (s) => s.toArray().map((v) => v ?? NaN);
var safeDiv = (num, den, fallback = 0) => ne(den, 0) && !isNaN(num) && !isNaN(den) ? num / den : fallback;
var lineAt = (x1, y1, x2, y2, x) => {
  const dx = x2 - x1;
  return gt(Math.abs(dx), LINE_EPSILON) ? y1 + (y2 - y1) * (x - x1) / dx : y1;
};
var redOf = (c) => {
  const s = String(c).trim();
  if (s.startsWith("#"))
    return parseInt(s.slice(1, 3), 16);
  const m = /\(([^,]+),/.exec(s);
  return m ? Math.trunc(Number(m[1])) : 0;
};
var SIZES = { Tiny: "tiny", Small: "small", Normal: "normal" };
var POSITIONS = {
  "Top Left": "top_left",
  "Top Right": "top_right",
  "Bottom Left": "bottom_left",
  "Bottom Right": "bottom_right"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const fmt = (x) => str.tostring(x, "mintick", mintick);
  const pct = (x) => `${str.tostring(x, "#.##")}%`;
  const isDark = cfg.theme === "Dark" ? true : cfg.theme === "Light" ? false : redOf(backgroundColorOf(chart)) < 128;
  const TEXT_COLOR = isDark ? "#E0E0E0" : "#1A1A1A";
  const TEXT_MUTED = isDark ? String(color.new("#9E9E9E", 0)) : String(color.new("#757575", 0));
  const TEXT_BRIGHT = isDark ? "#FFFFFF" : "#000000";
  const TABLE_BG = isDark ? String(color.new("#131722", 5)) : String(color.new("#FFFFFF", 5));
  const TABLE_BORDER = isDark ? String(color.new("#2A2E39", 0)) : String(color.new("#D0D0D0", 0));
  const TABLE_ROW_ALT = isDark ? String(color.new("#1C2030", 0)) : String(color.new("#F0F4F8", 0));
  const HEADER_BG = String(color.new("#2962FF", 0));
  const WM_COLOR = isDark ? String(color.new("#FFFFFF", 80)) : String(color.new("#000000", 80));
  const DASH_GREEN = isDark ? String(color.new("#00E676", 0)) : String(color.new("#1B8A2A", 0));
  const DASH_RED = isDark ? String(color.new("#FF5252", 0)) : String(color.new("#CC1A1A", 0));
  const DASH_CYAN = isDark ? String(color.new("#40E0D0", 0)) : String(color.new("#0E8C7F", 0));
  const BULL_BG = String(color.new(cfg.bullColor, 88));
  const BEAR_BG = String(color.new(cfg.bearColor, 88));
  const CHANNEL_LINE_COLOR = String(color.new(cfg.lineColor, 50));
  const SL_COLOR = String(color.new("#FF1744", 0));
  const TP_COLOR = String(color.new("#00E676", 0));
  const ENTRY_COLOR = String(color.new("#2979FF", 0));
  const TP_HIT_COLOR = String(color.new("#40E0D0", 0));
  const CHANNEL_FILL_COLOR = cfg.showFill ? String(color.new(cfg.lineColor, 90)) : String(color.new(cfg.lineColor, 100));
  const white = "#FFFFFF";
  const dashSize = SIZES[cfg.dashSize] ?? "small";
  const lblSize = SIZES[cfg.labelSize] ?? "small";
  const dashPos = POSITIONS[cfg.dashPos] ?? "top_right";
  const close = new Series(bars, (b) => b.close);
  const vols = bars.map((b) => nz(b.volume ?? NaN));
  const atr20 = A(ta.atr(bars, 20)).map((v) => nz(v, mintick * 10));
  const rsiVal = A(ta.rsi(close, 14)).map((v) => nz(v, 50));
  const volSma = A(ta.sma(new Series(bars, (b) => b.volume ?? NaN), 20)).map((v) => nz(v, 0));
  const cumVol = [];
  vols.forEach((v, i) => cumVol.push((i > 0 ? cumVol[i - 1] : 0) + v));
  const cumAt = (i, k) => i - k >= 0 ? cumVol[i - k] : NaN;
  const pivotLen = cfg.pivotLen;
  const maxCh = cfg.maxChannelBars;
  const WARMUP_BARS = Math.max(pivotLen * 2 + maxCh, WARMUP_MINIMUM);
  const showLastOnly = cfg.historyMode === "Last Only";
  const pivHigh = A(ta.pivothigh(new Series(bars, (b) => b.high), pivotLen, pivotLen));
  const pivLow = A(ta.pivotlow(new Series(bars, (b) => b.low), pivotLen, pivotLen));
  resetDrawings({ line: 500, label: 500 });
  const hiPrices = [];
  const hiBars = [];
  const loPrices = [];
  const loBars = [];
  let channelActive = false;
  let hiX1 = 0, hiY1 = 0, hiX2 = 0, hiY2 = 0;
  let loX1 = 0, loY1 = 0, loX2 = 0, loY2 = 0;
  let chHiTouches = 0;
  let chLoTouches = 0;
  let chConvergence = 0;
  let chMaxWidth = 0;
  let chDetectBar = 0;
  const chHiLine = varDrawing();
  const chLoLine = varDrawing();
  const chFill = varDrawing();
  let breakoutDir = 0;
  let breakoutBar = 0;
  let breakStrength = DASH;
  let volContraction = 0;
  let entryPrice = 0;
  let slPrice = 0;
  let slPriceOrig = 0;
  let tp1Price = 0, tp2Price = 0, tp3Price = 0;
  let tp1Hit = false, tp2Hit = false, tp3Hit = false, slHit = false, beExit = false;
  let tradeOpen = false;
  let lastTradeResult = DASH;
  let totalPatterns = 0;
  let bullBreaks = 0;
  let bearBreaks = 0;
  let winCount = 0;
  let lossCount = 0;
  let timeoutCount = 0;
  let lastSignalBar = 0;
  let lastSignalType = DASH;
  let dirScore = 50;
  const histLines = [];
  const histFills = [];
  const histLabels = [];
  const lineEntry = varDrawing();
  const lineSL = varDrawing();
  const lineTP1 = varDrawing();
  const lineTP2 = varDrawing();
  const lineTP3 = varDrawing();
  const lbEntry = varDrawing();
  const lbSL = varDrawing();
  const lbTP1 = varDrawing();
  const lbTP2 = varDrawing();
  const lbTP3 = varDrawing();
  let hasTradeDrawings = false;
  const dashTable = varDrawing();
  const wmTable = varDrawing();
  const deleteTradeDrawings = () => {
    for (const l of [lineEntry, lineSL, lineTP1, lineTP2, lineTP3])
      if (l.value)
        line.delete(l.value);
    for (const l of [lbEntry, lbSL, lbTP1, lbTP2, lbTP3])
      if (l.value)
        label.delete(l.value);
  };
  const bgColors = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const tfPeriod = chartTimeframe(bars, chart);
  let prevTp1 = false, prevTp2 = false, prevTp3 = false, prevSl = false, prevBe = false;
  const alertCalls = [];
  const tickerStr = tickeridOf(chart);
  const pushAlert = (time, message) => alertCalls.push({ time, message, freq: "once_per_bar_close" });
  const formatAlertMsg = (action, emoji, strLbl, close2, sl, tp1, tp2, tp3) => {
    const priceStr = fmt(close2);
    const slAlStr = fmt(sl);
    const t1Str = fmt(tp1);
    const t2Str = fmt(tp2);
    const t3Str = fmt(tp3);
    const jsonMsg = '{"action":"' + action + '","ticker":"' + tickerStr + '","price":' + priceStr + ',"sl":' + slAlStr + ',"tp1":' + t1Str + ',"tp2":' + t2Str + ',"tp3":' + t3Str + ',"strength":"' + strLbl + '","tf":"' + tfPeriod + '"}';
    const textMsg = emoji + " " + action.toUpperCase() + " [" + strLbl + "] | " + tickerStr + " | " + tfPeriod + " | Entry: " + priceStr + " | SL: " + slAlStr + " | TP1: " + t1Str + " | TP2: " + t2Str + " | TP3: " + t3Str;
    return cfg.webhook ? jsonMsg : textMsg;
  };
  const formatEventMsg = (eventName, emoji, close2) => {
    const pStr = fmt(close2);
    return cfg.webhook ? '{"event":"' + eventName + '","ticker":"' + tickerStr + '","price":' + pStr + "}" : emoji + " " + eventName.toUpperCase() + " | " + tickerStr + " | " + pStr;
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const isWarmedUp = i >= WARMUP_BARS;
    const atr = atr20[i];
    const hasVolume = nz(b.volume ?? NaN, 0) > 0;
    if (!isNaN(pivHigh[i])) {
      hiPrices.unshift(pivHigh[i]);
      hiBars.unshift(i - pivotLen);
    }
    if (!isNaN(pivLow[i])) {
      loPrices.unshift(pivLow[i]);
      loBars.unshift(i - pivotLen);
    }
    while (hiPrices.length > MAX_PIVOTS) {
      hiPrices.pop();
      hiBars.pop();
    }
    while (loPrices.length > MAX_PIVOTS) {
      loPrices.pop();
      loBars.pop();
    }
    const newPivot = !isNaN(pivHigh[i]) || !isNaN(pivLow[i]);
    const rescanDue = i % RESCAN_INTERVAL === 0;
    const shouldScan = (newPivot || rescanDue) && !channelActive && !tradeOpen && isWarmedUp && hiPrices.length >= cfg.minTouches && loPrices.length >= cfg.minTouches;
    let channelJustDetected = false;
    if (shouldScan) {
      const hX = [];
      const hY = [];
      const lX = [];
      const lY = [];
      for (let k = 0; k <= Math.min(hiPrices.length - 1, MAX_PIVOT_SCAN); k++) {
        if (i - hiBars[k] <= maxCh) {
          hX.push(hiBars[k]);
          hY.push(hiPrices[k]);
        }
      }
      for (let k = 0; k <= Math.min(loPrices.length - 1, MAX_PIVOT_SCAN); k++) {
        if (i - loBars[k] <= maxCh) {
          lX.push(loBars[k]);
          lY.push(loPrices[k]);
        }
      }
      const devTol = atr * cfg.deviationMax;
      const touchTol = atr * cfg.touchTolerance;
      const fit = (X, Y, upper) => {
        const cnt = X.length;
        let best = { x1: 0, y1: 0, x2: 0, y2: 0, touches: 0, found: false };
        if (cnt >= cfg.minTouches) {
          for (let a = 0; a <= cnt - 2; a++) {
            for (let c = a + 1; c <= cnt - 1; c++) {
              const ax = X[a], ay = Y[a], bx = X[c], by = Y[c];
              if (ge(Math.abs(bx - ax), 1)) {
                let ok = true;
                let touches = 0;
                for (let k = 0; k <= cnt - 1; k++) {
                  const diff = Y[k] - lineAt(ax, ay, bx, by, X[k]);
                  if (upper ? gt(diff, devTol) : lt(diff, -devTol)) {
                    ok = false;
                    break;
                  }
                  if (le(Math.abs(diff), touchTol))
                    touches += 1;
                }
                if (ok && touches >= cfg.minTouches && touches > best.touches) {
                  best = { x1: ax, y1: ay, x2: bx, y2: by, touches, found: true };
                }
              }
            }
          }
        }
        return best;
      };
      const hi = fit(hX, hY, true);
      const lo = fit(lX, lY, false);
      if (hi.found && lo.found) {
        const hiMinX = Math.min(hi.x1, hi.x2);
        const hiMaxX = Math.max(hi.x1, hi.x2);
        const loMinX = Math.min(lo.x1, lo.x2);
        const loMaxX = Math.max(lo.x1, lo.x2);
        const overlapStart = Math.max(hiMinX, loMinX);
        const overlapEnd = Math.min(hiMaxX, loMaxX);
        let maxH = 0;
        if (gt(overlapEnd, overlapStart)) {
          const samples = Math.max(Math.trunc((overlapEnd - overlapStart) / 5), 2);
          for (let s = 0; s <= samples; s++) {
            const sx = overlapStart + (overlapEnd - overlapStart) * s / samples;
            const hu = lineAt(hi.x1, hi.y1, hi.x2, hi.y2, sx);
            const lw = lineAt(lo.x1, lo.y1, lo.x2, lo.y2, sx);
            if (gt(hu - lw, maxH))
              maxH = hu - lw;
          }
        } else {
          const midX = (hiMinX + hiMaxX + loMinX + loMaxX) / 4;
          maxH = Math.abs(lineAt(hi.x1, hi.y1, hi.x2, hi.y2, midX) - lineAt(lo.x1, lo.y1, lo.x2, lo.y2, midX));
        }
        const startX = Math.min(Math.min(hi.x1, hi.x2), Math.min(lo.x1, lo.x2));
        const endX = i;
        const upperNow = lineAt(hi.x1, hi.y1, hi.x2, hi.y2, endX);
        const lowerNow = lineAt(lo.x1, lo.y1, lo.x2, lo.y2, endX);
        const widthNow = upperNow - lowerNow;
        const upperStart = lineAt(hi.x1, hi.y1, hi.x2, hi.y2, startX);
        const lowerStart = lineAt(lo.x1, lo.y1, lo.x2, lo.y2, startX);
        const widthStart = upperStart - lowerStart;
        const convRate = gt(widthStart, 0) ? 1 - safeDiv(widthNow, widthStart, 1) : 0;
        const notInv = gt(widthNow, 0);
        const isConv = ge(convRate, cfg.convergenceMin);
        const widthOk = ge(widthNow, atr * cfg.minChannelWidthAtr) && lt(widthNow, atr * MAX_WIDTH_MULT);
        const prevClose = i > 0 ? bars[i - 1].close : NaN;
        const isInside = notInv && le(prevClose, upperNow) && ge(prevClose, lowerNow);
        const patStartIdx = Math.trunc(startX);
        const patBars = Math.max(i - patStartIdx, 1);
        const safPatBars = Math.min(patBars, i);
        const preBars = Math.min(safPatBars, patStartIdx);
        const volInPat = hasVolume && safPatBars > 0 ? safeDiv(cumVol[i] - nz(cumAt(i, safPatBars), 0), safPatBars, volSma[i]) : volSma[i];
        const volPrePat = hasVolume && preBars > 0 ? safeDiv(nz(cumAt(i, safPatBars), 0) - nz(cumAt(i, safPatBars + preBars), 0), preBars, volSma[i]) : volSma[i];
        const volContRatio = safeDiv(volInPat, volPrePat, 1);
        const volContOk = cfg.volContraction ? !hasVolume || lt(volContRatio, VOL_CONTR_THRESH) : true;
        if (notInv && isConv && widthOk && isInside && volContOk) {
          if (showLastOnly) {
            for (const ln of histLines)
              line.delete(ln);
            histLines.length = 0;
            for (const fl of histFills)
              linefill.delete(fl);
            histFills.length = 0;
            for (const lb of histLabels)
              label.delete(lb);
            histLabels.length = 0;
            hasTradeDrawings = false;
          }
          channelActive = true;
          hiX1 = hi.x1;
          hiY1 = hi.y1;
          hiX2 = hi.x2;
          hiY2 = hi.y2;
          loX1 = lo.x1;
          loY1 = lo.y1;
          loX2 = lo.x2;
          loY2 = lo.y2;
          chHiTouches = hi.touches;
          chLoTouches = lo.touches;
          chConvergence = convRate;
          chMaxWidth = maxH;
          chDetectBar = i;
          breakoutDir = 0;
          breakStrength = DASH;
          volContraction = volContRatio;
          channelJustDetected = true;
          totalPatterns += 1;
          lastTradeResult = DASH;
        }
      }
    }
    while (histLines.length > MAX_HIST_LINES)
      line.delete(histLines.shift());
    while (histFills.length > MAX_HIST_FILLS)
      linefill.delete(histFills.shift());
    while (histLabels.length > MAX_HIST_LABELS)
      label.delete(histLabels.shift());
    if (channelActive && cfg.showPatterns) {
      const hiProjNow = lineAt(hiX1, hiY1, hiX2, hiY2, i);
      const loProjNow = lineAt(loX1, loY1, loX2, loY2, i);
      if (channelJustDetected) {
        const drawStart = Math.trunc(Math.min(Math.min(hiX1, hiX2), Math.min(loX1, loX2)));
        const hiStartY = lineAt(hiX1, hiY1, hiX2, hiY2, drawStart);
        const loStartY = lineAt(loX1, loY1, loX2, loY2, drawStart);
        if (showLastOnly) {
          if (chHiLine.value)
            line.delete(chHiLine.value);
          if (chLoLine.value)
            line.delete(chLoLine.value);
          if (chFill.value)
            linefill.delete(chFill.value);
        }
        chHiLine.value = line.new(drawStart, hiStartY, i, hiProjNow, "bar_index", "none", CHANNEL_LINE_COLOR, "solid", cfg.lineWidth);
        chLoLine.value = line.new(drawStart, loStartY, i, loProjNow, "bar_index", "none", CHANNEL_LINE_COLOR, "solid", cfg.lineWidth);
        chFill.value = linefill.new(chHiLine.value, chLoLine.value, CHANNEL_FILL_COLOR);
        histLines.push(chHiLine.value, chLoLine.value);
        histFills.push(chFill.value);
      } else {
        if (chHiLine.value) {
          line.set_x2(chHiLine.value, i);
          line.set_y2(chHiLine.value, hiProjNow);
        }
        if (chLoLine.value) {
          line.set_x2(chLoLine.value, i);
          line.set_y2(chLoLine.value, loProjNow);
        }
      }
    }
    let rawBullBreak = false;
    let rawBearBreak = false;
    let strengthScore = 0;
    let breakBoundary = 0;
    let oppBoundary = 0;
    const channelMature = channelActive && breakoutDir === 0;
    const confirmed = i < n - 1 || lastConfirmed;
    if (channelMature && confirmed && isWarmedUp) {
      const upper = lineAt(hiX1, hiY1, hiX2, hiY2, i);
      const lower = lineAt(loX1, loY1, loX2, loY2, i);
      const bodyLen = Math.abs(b.close - b.open);
      const candleLen = b.high - b.low;
      const bodyRatio = gt(candleLen, 0) ? bodyLen / candleLen : 0;
      const bodyMid = (b.open + b.close) / 2;
      const volOk = hasVolume ? gt(b.volume ?? NaN, volSma[i] * cfg.volConfirm) : true;
      const momOk = cfg.momentumFilter ? gt(b.close, upper) ? gt(rsiVal[i], 50) : lt(rsiVal[i], 50) : true;
      const score = (penetration, bodyCommit) => (penetration * 0.25 + bodyRatio * 0.15 + bodyCommit * 0.15 + (volOk ? 1 : 0.4) * 0.25 + (momOk ? 1 : 0.4) * 0.2) * 100;
      if (gt(b.close, upper)) {
        rawBullBreak = true;
        breakBoundary = upper;
        oppBoundary = lower;
        const penetration = gt(atr, 0) ? Math.min((b.close - upper) / atr, 2) / 2 : 0.5;
        strengthScore = score(penetration, gt(bodyMid, upper) ? 1 : 0.3);
      }
      if (lt(b.close, lower)) {
        rawBearBreak = true;
        breakBoundary = lower;
        oppBoundary = upper;
        const penetration = gt(atr, 0) ? Math.min((lower - b.close) / atr, 2) / 2 : 0.5;
        strengthScore = score(penetration, lt(bodyMid, lower) ? 1 : 0.3);
      }
    }
    if (channelActive && breakoutDir === 0) {
      const upperNow = lineAt(hiX1, hiY1, hiX2, hiY2, i);
      const lowerNow = lineAt(loX1, loY1, loX2, loY2, i);
      const upperPrev = lineAt(hiX1, hiY1, hiX2, hiY2, i - 1);
      const lowerPrev = lineAt(loX1, loY1, loX2, loY2, i - 1);
      const midSlope = (upperNow + lowerNow - (upperPrev + lowerPrev)) / 2;
      const slopeBias = gt(midSlope, 0) ? Math.min(midSlope / (atr * 0.01), 1) : Math.max(midSlope / (atr * 0.01), -1);
      const rsiBias = (rsiVal[i] - 50) / 50;
      const chRange = upperNow - lowerNow;
      const posInCh = gt(chRange, 0) ? (b.close - lowerNow) / chRange : 0.5;
      const posBias = (posInCh - 0.5) * 2;
      const combined = slopeBias * 0.35 + rsiBias * 0.35 + posBias * 0.3;
      dirScore = Math.max(0, Math.min(100, 50 + combined * 50));
    }
    if (!channelActive)
      dirScore = 50;
    const confirmedBullBreak = rawBullBreak;
    const confirmedBearBreak = rawBearBreak;
    const strengthOf = () => ge(strengthScore, 65) ? "Strong" : ge(strengthScore, 35) ? "Medium" : "Weak";
    const colourChannel = (c, bg) => {
      if (chHiLine.value) {
        line.set_color(chHiLine.value, String(color.new(c, 40)));
        line.set_width(chHiLine.value, cfg.lineWidth);
      }
      if (chLoLine.value) {
        line.set_color(chLoLine.value, String(color.new(c, 40)));
        line.set_width(chLoLine.value, cfg.lineWidth);
      }
      if (chFill.value)
        linefill.set_color(chFill.value, cfg.showFill ? bg : String(color.new(c, 100)));
    };
    const openTrade = (dir) => {
      breakoutDir = dir;
      breakoutBar = i;
      entryPrice = b.close;
      slPrice = oppBoundary - dir * atr * cfg.slPadding;
      slPriceOrig = slPrice;
      const targetPrice = breakBoundary + dir * chMaxWidth;
      const fullMove = Math.abs(dir === 1 ? targetPrice - entryPrice : entryPrice - targetPrice);
      tp1Price = entryPrice + dir * fullMove / 3;
      tp2Price = entryPrice + dir * fullMove * 2 / 3;
      tp3Price = entryPrice + dir * fullMove;
      tp1Hit = false;
      tp2Hit = false;
      tp3Hit = false;
      slHit = false;
      beExit = false;
      tradeOpen = true;
      breakStrength = strengthOf();
      lastSignalBar = i;
    };
    if (confirmedBullBreak) {
      openTrade(1);
      bullBreaks += 1;
      lastSignalType = "Bull Break";
      colourChannel(cfg.bullColor, BULL_BG);
    }
    if (confirmedBearBreak) {
      openTrade(-1);
      bearBreaks += 1;
      lastSignalType = "Bear Break";
      colourChannel(cfg.bearColor, BEAR_BG);
    }
    if (channelActive && breakoutDir === 0 && i - chDetectBar > maxCh)
      channelActive = false;
    if (tradeOpen && breakoutDir !== 0 && !slHit && !beExit && i > breakoutBar) {
      const long = breakoutDir === 1;
      const tpSide = long ? ge(b.high, tp1Price) : le(b.low, tp1Price);
      const tp2Side = long ? ge(b.high, tp2Price) : le(b.low, tp2Price);
      const tp3Side = long ? ge(b.high, tp3Price) : le(b.low, tp3Price);
      const slSide = long ? le(b.low, slPrice) : ge(b.high, slPrice);
      if (slSide) {
        if (tp1Hit) {
          beExit = true;
          lastTradeResult = "BE Exit";
          if (lbEntry.value) {
            label.set_text(lbEntry.value, `ENTRY ${fmt(entryPrice)} \u2014 BE EXIT`);
            label.set_color(lbEntry.value, String(color.new(TP_HIT_COLOR, 60)));
          }
        } else {
          slHit = true;
          lossCount += 1;
          lastTradeResult = "SL Hit";
        }
      } else {
        if (tpSide && !tp1Hit) {
          tp1Hit = true;
          winCount += 1;
          slPrice = entryPrice;
          if (lbEntry.value)
            label.set_text(lbEntry.value, `ENTRY ${fmt(entryPrice)} (SL \u2192 BE)`);
          if (lbSL.value) {
            const slPctUpd = pct(Math.abs(slPriceOrig - entryPrice) / entryPrice * 100);
            label.set_text(lbSL.value, `SL orig ${fmt(slPriceOrig)} (\u2212${slPctUpd})`);
            label.set_color(lbSL.value, String(color.new(SL_COLOR, 75)));
          }
        }
        if (tp2Side && !tp2Hit)
          tp2Hit = true;
        if (tp3Side && !tp3Hit) {
          tp3Hit = true;
          lastTradeResult = "TP3 \u2713";
        }
      }
    }
    const tradeTimedOut = tradeOpen && breakoutDir !== 0 && !(tp3Hit || slHit || beExit) && i - breakoutBar > maxCh * TRADE_TIMEOUT_MULT;
    if (tradeTimedOut) {
      timeoutCount += 1;
      lastTradeResult = tp1Hit ? "Timeout (TP1 \u2713)" : "Timeout";
      pushAlert(b.time, formatEventMsg("trade_timeout", "\u231B", b.close));
    }
    if (tradeOpen && (tp3Hit || slHit || beExit || tradeTimedOut)) {
      tradeOpen = false;
      channelActive = false;
      breakoutDir = 0;
      if (!showLastOnly && hasTradeDrawings) {
        if (lineEntry.value)
          histLines.push(lineEntry.value, lineSL.value, lineTP1.value, lineTP2.value, lineTP3.value);
        if (lbEntry.value)
          histLabels.push(lbEntry.value, lbSL.value, lbTP1.value, lbTP2.value, lbTP3.value);
      }
      hasTradeDrawings = false;
    }
    const anyBreak = confirmedBullBreak || confirmedBearBreak;
    if (anyBreak && cfg.showLevels) {
      if (showLastOnly)
        deleteTradeDrawings();
      const lineEnd = i + cfg.labelOffset;
      const labelPos = i + cfg.labelOffset + 2;
      lineEntry.value = line.new(i, entryPrice, lineEnd, entryPrice, "bar_index", "none", ENTRY_COLOR, "solid", 2);
      lineSL.value = line.new(i, slPrice, lineEnd, slPrice, "bar_index", "none", SL_COLOR, "solid", 2);
      lineTP1.value = line.new(i, tp1Price, lineEnd, tp1Price, "bar_index", "none", TP_COLOR, "dashed", 1);
      lineTP2.value = line.new(i, tp2Price, lineEnd, tp2Price, "bar_index", "none", TP_COLOR, "dashed", 1);
      lineTP3.value = line.new(i, tp3Price, lineEnd, tp3Price, "bar_index", "none", TP_COLOR, "dashed", 2);
      const pctOf = (p) => pct(Math.abs(p - entryPrice) / entryPrice * 100);
      const lev = (y, text, c) => label.new(
        labelPos,
        y,
        text,
        "bar_index",
        "price",
        String(color.new(c, 60)),
        "label_left",
        TEXT_BRIGHT,
        "small"
      );
      lbEntry.value = lev(entryPrice, `ENTRY ${fmt(entryPrice)}`, ENTRY_COLOR);
      lbSL.value = lev(slPrice, `SL ${fmt(slPrice)} (\u2212${pctOf(slPrice)})`, SL_COLOR);
      lbTP1.value = lev(tp1Price, `TP1 ${fmt(tp1Price)} (+${pctOf(tp1Price)})`, TP_COLOR);
      lbTP2.value = lev(tp2Price, `TP2 ${fmt(tp2Price)} (+${pctOf(tp2Price)})`, TP_COLOR);
      lbTP3.value = lev(tp3Price, `TP3 ${fmt(tp3Price)} (+${pctOf(tp3Price)})`, TP_COLOR);
      hasTradeDrawings = true;
      if (showLastOnly) {
        histLines.push(lineEntry.value, lineSL.value, lineTP1.value, lineTP2.value, lineTP3.value);
        histLabels.push(lbEntry.value, lbSL.value, lbTP1.value, lbTP2.value, lbTP3.value);
      }
    }
    if (cfg.showLevels && hasTradeDrawings && !anyBreak && tradeOpen) {
      const newLineEnd = i + cfg.labelOffset;
      const newLabelPos = i + cfg.labelOffset + 2;
      for (const l of [lineEntry, lineSL, lineTP1, lineTP2, lineTP3])
        if (l.value)
          line.set_x2(l.value, newLineEnd);
      for (const l of [lbEntry, lbSL, lbTP1, lbTP2, lbTP3])
        if (l.value)
          label.set_x(l.value, newLabelPos);
    }
    const tpUpdate = (hit, prev, ln, lb, name, price) => {
      if (!cfg.showLevels || !ln || !hit)
        return;
      line.set_color(ln, TP_HIT_COLOR);
      line.set_style(ln, "solid");
      if (lb && !prev) {
        label.set_text(lb, `${name} \u2713 ${fmt(price)} (+${pct(Math.abs(price - entryPrice) / entryPrice * 100)})`);
        label.set_color(lb, String(color.new(TP_HIT_COLOR, 60)));
      }
    };
    tpUpdate(tp1Hit, prevTp1, lineTP1.value, lbTP1.value, "TP1", tp1Price);
    tpUpdate(tp2Hit, prevTp2, lineTP2.value, lbTP2.value, "TP2", tp2Price);
    tpUpdate(tp3Hit, prevTp3, lineTP3.value, lbTP3.value, "TP3", tp3Price);
    if (cfg.showLevels && lbSL.value && slHit && !prevSl) {
      const slPctUpd = pct(Math.abs(slPriceOrig - entryPrice) / entryPrice * 100);
      label.set_text(lbSL.value, `SL \u2717 ${fmt(slPriceOrig)} (\u2212${slPctUpd})`);
    }
    if (confirmedBullBreak) {
      pushAlert(b.time, formatAlertMsg("buy", "\u{1F7E2}", breakStrength, b.close, slPrice, tp1Price, tp2Price, tp3Price));
    }
    if (confirmedBearBreak) {
      pushAlert(b.time, formatAlertMsg("sell", "\u{1F534}", breakStrength, b.close, slPrice, tp1Price, tp2Price, tp3Price));
    }
    if (channelJustDetected) {
      const priceStr = fmt(b.close);
      const jsonMsg = '{"action":"pattern","ticker":"' + tickerStr + '","price":' + priceStr + ',"tf":"' + tfPeriod + '"}';
      const textMsg = "\u{1F7E1} PATTERN DETECTED | " + tickerStr + " | TF: " + tfPeriod + " | Price: " + priceStr;
      pushAlert(b.time, cfg.webhook ? jsonMsg : textMsg);
    }
    if (tp1Hit && !prevTp1)
      pushAlert(b.time, formatEventMsg("tp1_hit", "\u{1F3AF}", b.close));
    if (tp2Hit && !prevTp2)
      pushAlert(b.time, formatEventMsg("tp2_hit", "\u{1F3AF}", b.close));
    if (tp3Hit && !prevTp3)
      pushAlert(b.time, formatEventMsg("tp3_hit", "\u{1F3C6}", b.close));
    if (slHit && !prevSl)
      pushAlert(b.time, formatEventMsg("sl_hit", "\u{1F6D1}", b.close));
    if (beExit && !prevBe)
      pushAlert(b.time, formatEventMsg("be_exit", "\u2696\uFE0F", b.close));
    prevTp1 = tp1Hit;
    prevTp2 = tp2Hit;
    prevTp3 = tp3Hit;
    prevSl = slHit;
    prevBe = beExit;
    if (cfg.showSignals && confirmedBullBreak) {
      histLabels.push(label.new(
        i,
        b.low,
        "Long",
        "bar_index",
        "price",
        cfg.bullColor,
        "label_up",
        white,
        lblSize,
        void 0,
        `Bull Breakout [${breakStrength}]`
      ));
    }
    if (cfg.showSignals && confirmedBearBreak) {
      histLabels.push(label.new(
        i,
        b.high,
        "Short",
        "bar_index",
        "price",
        cfg.bearColor,
        "label_down",
        white,
        lblSize,
        void 0,
        `Bear Breakout [${breakStrength}]`
      ));
    }
    if (cfg.showBg && channelActive && breakoutDir === 0) {
      bgColors.push({ time: b.time, color: String(color.new(cfg.lineColor, BG_TRANSPARENCY)) });
    }
    if (cfg.showDash && i === n - 1) {
      if (!dashTable.value) {
        dashTable.value = table.new(dashPos, 2, 14, TABLE_BG, TABLE_BORDER, 1, TABLE_BORDER, 1);
      }
      const t = dashTable.value;
      const row = (r, name, value, valueColor, bg) => {
        table.cell(t, 0, r, name, 0, 0, TEXT_MUTED, "left", void 0, dashSize, bg);
        table.cell(t, 1, r, value, 0, 0, valueColor, "right", void 0, dashSize, bg);
      };
      table.cell(t, 0, 0, "WillyAlgoTrader", 0, 0, white, "center", void 0, "small", HEADER_BG);
      table.merge_cells(t, 0, 0, 1, 0);
      const patternStr = channelActive ? breakoutDir === 0 ? "Active" : breakoutDir === 1 ? "Bull Break" : "Bear Break" : tradeOpen ? breakoutDir === 1 ? "Bull Trade" : "Bear Trade" : "Scanning";
      const patternColor = channelActive ? breakoutDir === 0 ? TEXT_COLOR : breakoutDir === 1 ? DASH_GREEN : DASH_RED : tradeOpen ? breakoutDir === 1 ? DASH_GREEN : DASH_RED : TEXT_MUTED;
      row(1, "Pattern", patternStr, patternColor);
      const strengthColor = breakStrength === "Strong" ? DASH_GREEN : breakStrength === "Medium" ? TEXT_COLOR : breakStrength === "Weak" ? DASH_RED : TEXT_MUTED;
      const strengthDisp = breakStrength !== DASH ? breakStrength : DASH;
      row(2, "Strength", strengthDisp, strengthDisp !== DASH ? strengthColor : TEXT_MUTED);
      const tradeStr = tradeOpen ? tp2Hit ? "TP2 \u2713" : tp1Hit ? "TP1 \u2713 (BE)" : "Active" : lastTradeResult !== DASH ? lastTradeResult : "No Trade";
      const tradeCol = tradeOpen ? tp1Hit ? DASH_GREEN : TEXT_COLOR : lastTradeResult === "TP3 \u2713" ? DASH_CYAN : lastTradeResult === "SL Hit" ? DASH_RED : lastTradeResult === "BE Exit" ? DASH_CYAN : str.contains(lastTradeResult, "Timeout") ? TEXT_COLOR : TEXT_MUTED;
      row(3, "Trade", tradeStr, tradeCol);
      const waiting = channelActive && breakoutDir === 0;
      const scoreStr = waiting ? `${str.tostring(dirScore, "#.0")}%` : DASH;
      const scoreColor = gt(dirScore, 60) ? DASH_GREEN : lt(dirScore, 40) ? DASH_RED : TEXT_COLOR;
      row(4, "Bull Prob", scoreStr, waiting ? scoreColor : TEXT_MUTED);
      const rrRatio = tradeOpen ? safeDiv(Math.abs(tp1Price - entryPrice), Math.abs(slPriceOrig - entryPrice), 0) : 0;
      const rrStr = gt(rrRatio, 0) ? `1:${str.tostring(rrRatio, "#.##")}` : DASH;
      const rrColor = ge(rrRatio, 2) ? DASH_GREEN : ge(rrRatio, 1) ? TEXT_COLOR : gt(rrRatio, 0) ? DASH_RED : TEXT_MUTED;
      row(5, "R:R (TP1)", rrStr, rrColor);
      const touchStr = channelActive ? `${str.tostring(chHiTouches)}H / ${str.tostring(chLoTouches)}L` : DASH;
      row(6, "Touches", touchStr, channelActive ? TEXT_COLOR : TEXT_MUTED);
      const volCStr = channelActive ? `${str.tostring(volContraction * 100, "#.0")}%` : DASH;
      const volCColor = lt(volContraction, 0.7) ? DASH_GREEN : lt(volContraction, VOL_CONTR_THRESH) ? TEXT_COLOR : DASH_RED;
      row(7, "Vol Contr", channelActive ? volCStr : DASH, channelActive ? volCColor : TEXT_MUTED);
      const convStr = channelActive ? `${str.tostring(chConvergence * 100, "#.0")}%` : DASH;
      row(8, "Converge", convStr, channelActive ? TEXT_COLOR : TEXT_MUTED);
      row(9, "Patterns", str.tostring(totalPatterns), TEXT_COLOR);
      row(10, "Breaks", `${str.tostring(bullBreaks)}\u25B2 ${str.tostring(bearBreaks)}\u25BC`, TEXT_COLOR);
      const totalClosed = winCount + lossCount;
      const winRate = safeDiv(winCount, totalClosed, 0);
      const wrStr = totalClosed > 0 ? `${str.tostring(winRate * 100, "#.0")}%` : DASH;
      const wrDisp = wrStr + (timeoutCount > 0 ? ` (${str.tostring(timeoutCount)} t/o)` : "");
      const wrColor = totalClosed > 0 ? ge(winRate, 0.5) ? DASH_GREEN : DASH_RED : TEXT_MUTED;
      row(11, "Win Rate", wrDisp, wrColor);
      const sigAgoStr = lastSignalBar > 0 ? `${str.tostring(i - lastSignalBar)} bars` : DASH;
      const sigDisplay = lastSignalType !== DASH ? `${lastSignalType} (${sigAgoStr})` : DASH;
      const sigColor = lastSignalType === "Bull Break" ? DASH_GREEN : lastSignalType === "Bear Break" ? DASH_RED : TEXT_MUTED;
      row(12, "Last Sig", sigDisplay, sigColor);
      table.cell(t, 0, 13, tfPeriod, 0, 0, TEXT_MUTED, "left", void 0, dashSize, TABLE_ROW_ALT);
      table.cell(t, 1, 13, INDICATOR_VERSION, 0, 0, TEXT_MUTED, "right", void 0, dashSize, TABLE_ROW_ALT);
    }
    if (i === n - 1 && cfg.showWatermark) {
      const clear = String(color.new(color.black, 100));
      if (!wmTable.value)
        wmTable.value = table.new("bottom_center", 1, 1, clear, clear, 0, clear, 0);
      table.cell(wmTable.value, 0, 0, "WillyAlgoTrader", 0, 0, WM_COLOR, "center", void 0, "normal", clear);
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    bgColors,
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    linefills: out.linefills ?? [],
    tables: out.tables ?? [],
    alertCalls
  };
}
var BreakoutPatternSetup = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  BreakoutPatternSetup,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
