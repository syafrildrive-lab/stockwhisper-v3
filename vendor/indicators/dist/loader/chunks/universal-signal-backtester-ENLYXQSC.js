import {
  mintickOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";

// src/community/universal-signal-backtester.ts
import {
  ta,
  math,
  str,
  color,
  array,
  Series,
  getSourceSeries,
  barInterval,
  barTime,
  time as pineTime
} from "oakscriptjs";
var defaultInputs = {
  sourceMode: "Predefined Crosses",
  predefCross: "9/21 EMA Cross",
  fastSource: "close",
  slowSource: "open",
  extLongSignal: "close",
  extShortSignal: "close",
  signalLogic: "Not NA (Plotshape/Markers)",
  tradeDirection: "Both",
  useAtrFilter: false,
  atrFilterLen: 50,
  distType: "ATR",
  atrLen: 14,
  useTp1: true,
  tp1Val: 1,
  useTp2: true,
  tp2Val: 2,
  useTp3: true,
  tp3Val: 3,
  useSl1: true,
  sl1Val: 1.5,
  useSl2: true,
  sl2Val: 2.5,
  useSl3: true,
  sl3Val: 3.5,
  showDash: true,
  dashPos: "Top Right",
  dashSize: "Small",
  heatmapPeriod: "Days of Week",
  suggestMetric: "Hit Rate",
  useCandleColor: true,
  useCosts: false,
  costProfile: "Manual",
  manualSpread: 1,
  manualComm: 0.01
};
var G_SRC = "Source Settings";
var G_FILTER = "Filters";
var G_TARGET = "Target Settings";
var G_TP = "Take Profit";
var G_SL = "Stop Loss";
var G_DASH = "Dashboard";
var G_COSTS = "Costs";
var inputConfig = [
  { id: "sourceMode", type: "string", title: "Source Mode", defval: "Predefined Crosses", options: ["Predefined Crosses", "External Sources (Crossovers)", "External Signals (Triggers)"], group: G_SRC },
  { id: "predefCross", type: "string", title: "Predefined Cross", defval: "9/21 EMA Cross", options: ["9/21 EMA Cross", "12/26 EMA Cross", "Golden/Death Cross (50/200 SMA)"], tooltip: "Used if Source Mode is Predefined Crosses.", group: G_SRC },
  { id: "fastSource", type: "source", title: "External Fast Source", defval: "close", tooltip: "Only used if Source Mode is External Sources (Crossovers).", group: G_SRC },
  { id: "slowSource", type: "source", title: "External Slow Source", defval: "open", tooltip: "Only used if Source Mode is External Sources (Crossovers).", group: G_SRC },
  { id: "extLongSignal", type: "source", title: "External Long Signal", defval: "close", tooltip: "Only used if Source Mode is External Signals (Triggers).", group: G_SRC },
  { id: "extShortSignal", type: "source", title: "External Short Signal", defval: "close", tooltip: "Only used if Source Mode is External Signals (Triggers).", group: G_SRC },
  { id: "signalLogic", type: "string", title: "External Signal Logic", defval: "Not NA (Plotshape/Markers)", options: ["Not NA (Plotshape/Markers)", "Crosses Over 0", "Crosses Under 0", "Value Changes", "Greater Than 0", "Less Than 0"], tooltip: "How should the script interpret the external signal?", group: G_SRC },
  { id: "tradeDirection", type: "string", title: "Trade Direction", defval: "Both", options: ["Both", "Long Only", "Short Only"] },
  { id: "useAtrFilter", type: "bool", title: "Use ATR Choppiness Filter", defval: false, group: G_FILTER, tooltip: "Ignores signals when volatility (ATR) is below its average, helping to avoid choppy clustering." },
  { id: "atrFilterLen", type: "int", title: "ATR Smoothing Length", defval: 50, group: G_FILTER },
  { id: "distType", type: "string", title: "Distance Type", defval: "ATR", options: ["ATR", "Ticks", "Points/Fiat"], group: G_TARGET },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, tooltip: "Only used if Distance Type is ATR", group: G_TARGET },
  { id: "useTp1", type: "bool", title: "Take Profit 1", defval: true, inline: "tp1", group: G_TP },
  { id: "tp1Val", type: "float", title: "", defval: 1, step: 0.5, inline: "tp1", group: G_TP },
  { id: "useTp2", type: "bool", title: "Take Profit 2", defval: true, inline: "tp2", group: G_TP },
  { id: "tp2Val", type: "float", title: "", defval: 2, step: 0.5, inline: "tp2", group: G_TP },
  { id: "useTp3", type: "bool", title: "Take Profit 3", defval: true, inline: "tp3", group: G_TP },
  { id: "tp3Val", type: "float", title: "", defval: 3, step: 0.5, inline: "tp3", group: G_TP },
  { id: "useSl1", type: "bool", title: "Stop Loss 1", defval: true, inline: "sl1", group: G_SL },
  { id: "sl1Val", type: "float", title: "", defval: 1.5, step: 0.5, inline: "sl1", group: G_SL },
  { id: "useSl2", type: "bool", title: "Stop Loss 2", defval: true, inline: "sl2", group: G_SL },
  { id: "sl2Val", type: "float", title: "", defval: 2.5, step: 0.5, inline: "sl2", group: G_SL },
  { id: "useSl3", type: "bool", title: "Stop Loss 3", defval: true, inline: "sl3", group: G_SL },
  { id: "sl3Val", type: "float", title: "", defval: 3.5, step: 0.5, inline: "sl3", group: G_SL },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: G_DASH },
  { id: "dashPos", type: "string", title: "Dashboard Position", defval: "Top Right", options: ["Top Right", "Bottom Right", "Bottom Left"], group: G_DASH },
  { id: "dashSize", type: "string", title: "Dashboard Size", defval: "Small", options: ["Tiny", "Small", "Normal", "Large"], group: G_DASH },
  { id: "heatmapPeriod", type: "string", title: "Heatmap Period", defval: "Days of Week", options: ["Days of Week", "Months"], group: G_DASH },
  { id: "suggestMetric", type: "string", title: "Suggested TP Metric", defval: "Hit Rate", options: ["Hit Rate", "Expected Profit", "Total Profit", "Risk/Reward"], group: G_DASH },
  { id: "useCandleColor", type: "bool", title: "Gradient Candle Coloring", defval: true, group: "Visuals" },
  { id: "useCosts", type: "bool", title: "Simulate Spread & Commission", defval: false, group: G_COSTS },
  { id: "costProfile", type: "string", title: "Cost Profile", defval: "Manual", options: ["Manual", "Forex (Avg)", "Crypto (Tier 1)", "Stocks (US)"], group: G_COSTS },
  { id: "manualSpread", type: "float", title: "Manual Spread (Ticks)", defval: 1, group: G_COSTS, tooltip: "Spread applied per round trip in ticks" },
  { id: "manualComm", type: "float", title: "Manual Commission (%)", defval: 0.01, group: G_COSTS, tooltip: "Commission applied per round trip as a % of position value" }
];
var TEAL = "#089981";
var RED = "#F23645";
var DATA = "#DBDBDB";
var HEADERS = "#808080";
var BACKGROUND = "#161616";
var BORDERS = "#2E2E2E";
var plotConfig = [
  { id: "plot0", title: "Fast Source", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "Ribbon 1", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Ribbon 2", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "Ribbon 3", color: "#2962FF", lineWidth: 1 },
  { id: "plot4", title: "Ribbon 4", color: "#2962FF", lineWidth: 1 },
  { id: "plot5", title: "Ribbon 5", color: "#2962FF", lineWidth: 1 },
  { id: "plot6", title: "Ribbon 6", color: "#2962FF", lineWidth: 1 },
  { id: "plot7", title: "Ribbon 7", color: "#2962FF", lineWidth: 1 },
  { id: "plot8", title: "Ribbon 8", color: "#2962FF", lineWidth: 1 },
  { id: "plot9", title: "Ribbon 9", color: "#2962FF", lineWidth: 1 },
  { id: "plot10", title: "Slow Source", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Universal Signal Backtester [LuxAlgo]",
  shortTitle: "LuxAlgo - Universal Signal Backtester",
  overlay: true
};
var MAX_OBJECTS = 500;
var DIVIDER = "\u2501".repeat(52);
var BLOCKS = ["\u2582", "\u2583", "\u2584", "\u2585", "\u2586", "\u2587"];
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (v) => Number.isFinite(v) ? v : 0;
var blockOf = (ratio) => {
  if (lt(ratio, 0.125))
    return " ";
  for (let k = 0; k < BLOCKS.length; k++)
    if (lt(ratio, 0.25 + 0.125 * k))
      return BLOCKS[k];
  return "\u2588";
};
var blockChar = (val, maxVal) => eq(maxVal, 0) || eq(val, 0) ? " " : blockOf(Math.abs(val) / maxVal);
var heatmapColor = (val, maxV, minV) => {
  if (gt(val, 0) && gt(maxV, 0))
    return String(color.from_gradient(val, 0, maxV, color.new(TEAL, 80), color.new(TEAL, 10)));
  if (lt(val, 0) && lt(minV, 0))
    return String(color.from_gradient(val, minV, 0, color.new(RED, 10), color.new(RED, 80)));
  return BACKGROUND;
};
function addLive(items, o) {
  items.push(o);
  if (items.length > MAX_OBJECTS + 5)
    items.splice(0, items.length - MAX_OBJECTS);
  return o;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const TIMEZONE = timezoneOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const timeMs = (i) => bars[i].time >= 1e12 ? bars[i].time : bars[i].time * 1e3;
  let fastLen = 9;
  let slowLen = 21;
  let isEma = true;
  if (cfg.predefCross === "12/26 EMA Cross") {
    fastLen = 12;
    slowLen = 26;
  } else if (cfg.predefCross === "Golden/Death Cross (50/200 SMA)") {
    fastLen = 50;
    slowLen = 200;
    isEma = false;
  }
  const closeS = getSourceSeries(bars, "close");
  const ribbonMa = (len) => {
    const l = math.round(len);
    return A(isEma ? ta.ema(closeS, l) : ta.sma(closeS, l));
  };
  const builtInFast = ribbonMa(fastLen);
  const builtInSlow = ribbonMa(slowLen);
  const stepLen = (slowLen - fastLen) / 10;
  const ribbon = [];
  for (let k = 1; k <= 9; k++)
    ribbon.push(ribbonMa(fastLen + stepLen * k));
  const isPredef = cfg.sourceMode === "Predefined Crosses";
  const isExtCross = cfg.sourceMode === "External Sources (Crossovers)";
  const isExtSig = cfg.sourceMode === "External Signals (Triggers)";
  const activeFast = isPredef ? builtInFast : A(getSourceSeries(bars, cfg.fastSource));
  const activeSlow = isPredef ? builtInSlow : A(getSourceSeries(bars, cfg.slowSource));
  const atrFilterVal = A(ta.atr(bars, 14)).map(nz);
  const atrFilterAvg = cfg.useAtrFilter ? A(ta.sma(S(atrFilterVal), cfg.atrFilterLen)) : [];
  const atrFilter = (i) => cfg.useAtrFilter ? gt(atrFilterVal[i], atrFilterAvg[i]) : true;
  const B = (s) => s.toArray().map((v) => Boolean(v));
  let baseLong = new Array(n).fill(false);
  let baseShort = new Array(n).fill(false);
  if (isPredef || isExtCross) {
    baseLong = B(ta.crossover(S(activeFast), S(activeSlow)));
    baseShort = B(ta.crossunder(S(activeFast), S(activeSlow)));
  } else if (isExtSig) {
    const longSig = A(getSourceSeries(bars, cfg.extLongSignal));
    const shortSig = A(getSourceSeries(bars, cfg.extShortSignal));
    const zero = S(new Array(n).fill(0));
    const prev = (a, i) => i >= 1 ? a[i - 1] : NaN;
    switch (cfg.signalLogic) {
      case "Not NA (Plotshape/Markers)":
        baseLong = longSig.map((v, i) => !Number.isNaN(v) && Number.isNaN(prev(longSig, i)));
        baseShort = shortSig.map((v, i) => !Number.isNaN(v) && Number.isNaN(prev(shortSig, i)));
        break;
      case "Crosses Over 0":
        baseLong = B(ta.crossover(S(longSig), zero));
        baseShort = B(ta.crossover(S(shortSig), zero));
        break;
      case "Crosses Under 0":
        baseLong = B(ta.crossunder(S(longSig), zero));
        baseShort = B(ta.crossunder(S(shortSig), zero));
        break;
      case "Value Changes":
        baseLong = longSig.map((v, i) => ne(v - prev(longSig, i), 0));
        baseShort = shortSig.map((v, i) => ne(v - prev(shortSig, i), 0));
        break;
      case "Greater Than 0":
        baseLong = longSig.map((v) => gt(v, 0));
        baseShort = shortSig.map((v) => gt(v, 0));
        break;
      default:
        baseLong = longSig.map((v) => lt(v, 0));
        baseShort = shortSig.map((v) => lt(v, 0));
    }
  }
  const canLong = cfg.tradeDirection === "Both" || cfg.tradeDirection === "Long Only";
  const canShort = cfg.tradeDirection === "Both" || cfg.tradeDirection === "Short Only";
  const atrVal = A(ta.atr(bars, cfg.atrLen)).map(nz);
  let spreadTicks = 0;
  let commPerc = 0;
  if (cfg.useCosts) {
    switch (cfg.costProfile) {
      case "Forex (Avg)":
        spreadTicks = 1;
        commPerc = 5e-3;
        break;
      case "Crypto (Tier 1)":
        spreadTicks = 1;
        commPerc = 0.12;
        break;
      case "Stocks (US)":
        spreadTicks = 2;
        commPerc = 0;
        break;
      default:
        spreadTicks = cfg.manualSpread;
        commPerc = cfg.manualComm;
    }
  }
  let isActive = false;
  let tradeDir = 0;
  let entryPx = 0;
  let entryTime = 0;
  let qtyLeft = 0;
  let tradePnl = 0;
  const newLevel = () => ({ active: false, px: 0, hit: false, line: null, label: null });
  const tps = [newLevel(), newLevel(), newLevel()];
  const sls = [newLevel(), newLevel(), newLevel()];
  const useTp = [cfg.useTp1, cfg.useTp2, cfg.useTp3];
  const useSl = [cfg.useSl1, cfg.useSl2, cfg.useSl3];
  const tpVal = [cfg.tp1Val, cfg.tp2Val, cfg.tp3Val];
  const slVal = [cfg.sl1Val, cfg.sl2Val, cfg.sl3Val];
  const hourlyPnL = new Array(24).fill(0);
  const activeYears = [];
  const activeWeeks = [];
  const monthlyMap = /* @__PURE__ */ new Map();
  const dailyMap = /* @__PURE__ */ new Map();
  const allTradePnL = [];
  const equityCurve = [];
  let totalTrades = 0;
  let wins = 0;
  let losses = 0;
  let grossWin = 0;
  let grossLoss = 0;
  let maxEq = 0;
  let currentEq = 0;
  let maxDd = 0;
  let lastHighTime = n > 0 ? timeMs(0) : 0;
  let maxStagMs = 0;
  const tpHits = [0, 0, 0];
  const lines = [];
  const labels = [];
  const markers = [];
  const barColors = [];
  const plotIds = plotConfig.map((p) => p.id);
  const plots = {};
  for (const id of plotIds)
    plots[id] = [];
  const cDistAbs = activeFast.map((v, i) => Math.abs(v - activeSlow[i]));
  const maxDistA = A(ta.sma(S(cDistAbs), 100)).map((v) => nz(v) * 2);
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const h = bar.high;
    const l = bar.low;
    const c = bar.close;
    const t = timeMs(i);
    const longCond = baseLong[i] && atrFilter(i);
    const shortCond = baseShort[i] && atrFilter(i);
    const multi = cfg.distType === "ATR" ? atrVal[i] : cfg.distType === "Ticks" ? MINTICK : 1;
    let isLongWin = false;
    let isLongLoss = false;
    let isShortWin = false;
    let isShortLoss = false;
    for (const lv of [...tps, ...sls]) {
      if (lv.active && !lv.hit && lv.line && lv.label) {
        lv.line.x2 = i;
        lv.label.x = i;
      }
    }
    const tpReached = (lv) => lv.active && !lv.hit && (tradeDir === 1 && ge(h, lv.px) || tradeDir === -1 && le(l, lv.px));
    const slReached = (lv) => lv.active && !lv.hit && (tradeDir === 1 && le(l, lv.px) || tradeDir === -1 && ge(h, lv.px));
    const mark = (lv, text) => {
      lv.hit = true;
      if (lv.label)
        lv.label.text = text;
    };
    const costOf = (qty) => (spreadTicks + entryPx * (commPerc / 100) / MINTICK) * qty;
    if (isActive) {
      let closedThisBar = false;
      sls.forEach((lv, k) => {
        if (slReached(lv))
          mark(lv, `SL ${k + 1} \u2717`);
      });
      if (sls[0].hit || sls[1].hit || sls[2].hit) {
        const exitPx = sls[0].hit ? sls[0].px : sls[1].hit ? sls[1].px : sls[2].px;
        const rawPnl = (exitPx - entryPx) * tradeDir / MINTICK * qtyLeft;
        tradePnl += rawPnl - costOf(qtyLeft);
        qtyLeft = 0;
        closedThisBar = true;
      }
      if (!closedThisBar) {
        const tpQty = 1 / Math.max(1, (tps[0].active ? 1 : 0) + (tps[1].active ? 1 : 0) + (tps[2].active ? 1 : 0));
        tps.forEach((lv, k) => {
          if (!tpReached(lv))
            return;
          tpHits[k] += 1;
          const rawPnl = (lv.px - entryPx) * tradeDir / MINTICK * tpQty;
          tradePnl += rawPnl - costOf(tpQty);
          qtyLeft -= tpQty;
          mark(lv, `TP ${k + 1} \u2713`);
        });
        if (le(qtyLeft, 1e-3))
          closedThisBar = true;
      }
      if (!closedThisBar) {
        if (tradeDir === 1 && shortCond || tradeDir === -1 && longCond) {
          const rawPnl = (c - entryPx) * tradeDir / MINTICK * qtyLeft;
          tradePnl += rawPnl - costOf(qtyLeft);
          qtyLeft = 0;
          closedThisBar = true;
        }
      }
      if (closedThisBar) {
        isActive = false;
        totalTrades += 1;
        allTradePnL.push(tradePnl);
        if (gt(tradePnl, 0)) {
          wins += 1;
          grossWin += tradePnl;
          if (tradeDir === 1)
            isLongWin = true;
          else
            isShortWin = true;
        } else if (lt(tradePnl, 0)) {
          losses += 1;
          grossLoss += Math.abs(tradePnl);
          if (tradeDir === 1)
            isLongLoss = true;
          else
            isShortLoss = true;
        }
        currentEq += tradePnl;
        equityCurve.push(currentEq);
        if (gt(currentEq, maxEq)) {
          maxEq = currentEq;
          lastHighTime = t;
        }
        const stag = t - lastHighTime;
        if (stag > maxStagMs)
          maxStagMs = stag;
        const dd = maxEq - currentEq;
        if (gt(dd, maxDd))
          maxDd = dd;
        const hr = pineTime.hour(entryTime, TIMEZONE);
        hourlyPnL[hr] += tradePnl;
        const y = pineTime.year(entryTime, TIMEZONE);
        const m = pineTime.month(entryTime, TIMEZONE) - 1;
        const ym = y * 100 + m;
        if (!activeYears.includes(y))
          activeYears.push(y);
        monthlyMap.set(ym, nz(monthlyMap.get(ym) ?? NaN) + tradePnl);
        const w = pineTime.weekofyear(entryTime, TIMEZONE);
        const d = pineTime.dayofweek(entryTime, TIMEZONE) - 1;
        const yw = y * 100 + w;
        const ywd = yw * 100 + d;
        if (!activeWeeks.includes(yw))
          activeWeeks.push(yw);
        dailyMap.set(ywd, nz(dailyMap.get(ywd) ?? NaN) + tradePnl);
      }
    }
    if (!isActive) {
      tps.forEach((lv, k) => {
        if (tpReached(lv))
          mark(lv, `TP ${k + 1} \u2713`);
      });
      sls.forEach((lv, k) => {
        if (slReached(lv))
          mark(lv, `SL ${k + 1} \u2717`);
      });
    }
    const currentStag = t - lastHighTime;
    if (currentStag > maxStagMs)
      maxStagMs = currentStag;
    if (!isActive) {
      const newDir = longCond && canLong ? 1 : shortCond && canShort ? -1 : 0;
      if (newDir !== 0) {
        isActive = true;
        tradeDir = newDir;
        entryPx = c;
        entryTime = t;
        qtyLeft = 1;
        tradePnl = 0;
        const tr = Math.max(1, totalTrades);
        const rate = tpHits.map((v) => v / tr);
        const dTp = tpVal.map((v) => v * multi);
        const dSl = slVal.map((v) => v * multi);
        const slDist = Math.max(MINTICK, dSl[0]);
        const metric = (k) => {
          switch (cfg.suggestMetric) {
            case "Expected Profit":
              return rate[k] * dTp[k];
            case "Total Profit":
              return tpHits[k] * dTp[k];
            case "Risk/Reward":
              return dTp[k] / slDist;
            default:
              return rate[k] * 100;
          }
        };
        let bestV = metric(0);
        let bestTp = 1;
        let bestRate = rate[0] * 100;
        if (gt(metric(1), bestV) && cfg.useTp2) {
          bestV = metric(1);
          bestTp = 2;
          bestRate = rate[1] * 100;
        }
        if (gt(metric(2), bestV) && cfg.useTp3) {
          bestV = metric(2);
          bestTp = 3;
          bestRate = rate[2] * 100;
        }
        const lblText = "TP" + str.tostring(bestTp) + " " + str.tostring(bestRate, "#.#") + "%";
        const offset = ne(atrVal[i], 0) ? atrVal[i] : h - l;
        const col = newDir === 1 ? TEAL : RED;
        const y1 = newDir === 1 ? l : h;
        const y2 = newDir === 1 ? l - offset * 1.5 : h + offset * 1.5;
        addLive(lines, { x1: i, y1, x2: i, y2, color: col });
        addLive(labels, { x: i, y: y2, text: "", color: String(color.new(col, 80)), style: "circle", size: "huge" });
        addLive(labels, { x: i, y: y2, text: lblText, color: "#363A45", textColor: "#FFFFFF", style: "label_center", size: "small" });
        tps.forEach((lv, k) => {
          lv.active = useTp[k];
          lv.px = c + newDir * dTp[k];
          lv.hit = false;
        });
        sls.forEach((lv, k) => {
          lv.active = useSl[k];
          lv.px = c - newDir * dSl[k];
          lv.hit = false;
        });
        const draw = (lv, text, levelColor) => {
          if (!lv.active)
            return;
          lv.line = addLive(lines, { x1: i, y1: lv.px, x2: i, y2: lv.px, color: levelColor });
          lv.label = addLive(labels, { x: i, y: lv.px, text, color: "#00000000", textColor: levelColor, style: "label_left", size: "tiny" });
        };
        tps.forEach((lv, k) => draw(lv, `TP ${k + 1}`, TEAL));
        sls.forEach((lv, k) => draw(lv, `SL ${k + 1}`, RED));
      }
    }
    const baseC = gt(activeFast[i], activeSlow[i]) ? TEAL : RED;
    const rColor = (idx) => String(color.new(baseC, idx * 8));
    const cDist = activeFast[i] - activeSlow[i];
    if (cfg.useCandleColor) {
      const candleColor = color.from_gradient(cDist, -maxDistA[i], maxDistA[i], RED, TEAL);
      barColors.push({ time: bar.time, color: String(candleColor) });
    }
    plots.plot0.push({ time: bar.time, value: activeFast[i], color: isPredef ? rColor(0) : "#2962FF" });
    for (let k = 1; k <= 9; k++) {
      plots[`plot${k}`].push({ time: bar.time, value: isPredef ? ribbon[k - 1][i] : NaN, color: rColor(k) });
    }
    plots.plot10.push({ time: bar.time, value: activeSlow[i], color: isPredef ? rColor(10) : "#FF6D00" });
    const shape = (on, position2, shapeColor, id) => {
      if (on)
        markers.push({ time: bar.time, position: position2, shape: "xcross", color: shapeColor, size: "tiny", id });
    };
    shape(isLongWin, "aboveBar", TEAL, "shape0");
    shape(isLongLoss, "aboveBar", RED, "shape1");
    shape(isShortWin, "belowBar", TEAL, "shape2");
    shape(isShortLoss, "belowBar", RED, "shape3");
  }
  const position = cfg.dashPos === "Top Right" ? "top_right" : cfg.dashPos === "Bottom Right" ? "bottom_right" : "bottom_left";
  const dashSize = cfg.dashSize.toLowerCase();
  const cells = [];
  const merges = [];
  const tables = [];
  if (n > 0) {
    if (cfg.showDash) {
      const merge = (startColumn, startRow2, endColumn, endRow) => {
        merges.push({ startColumn, startRow: startRow2, endColumn, endRow });
      };
      const cell = (column, row, text, textColor, extra = {}) => {
        cells.push({ column, row, text, textColor, textSize: dashSize, ...extra });
      };
      const tinyCell = (column, row, text, textColor, bgColor) => {
        cells.push({ column, row, text, textColor, textSize: "tiny", textHAlign: "center", ...bgColor !== void 0 ? { bgColor } : {} });
      };
      activeYears.sort((a, b) => a - b);
      activeWeeks.sort((a, b) => a - b);
      const winRate = totalTrades > 0 ? wins / totalTrades * 100 : 0;
      const pf = gt(grossLoss, 0) ? grossWin / grossLoss : gt(grossWin, 0) ? 99.9 : 0;
      const netProfit = grossWin - grossLoss;
      const recoveryFactor = gt(maxDd, 0) ? netProfit / maxDd : gt(netProfit, 0) ? 99.9 : 0;
      const count = allTradePnL.length;
      const meanPnL = count > 0 ? array.sum(allTradePnL) / count : 0;
      let devSum = 0;
      for (const p of allTradePnL)
        devSum += math.pow(p - meanPnL, 2);
      const stdDev = count > 0 ? Math.sqrt(devSum / count) : 0;
      const sharpe = gt(stdDev, 0) ? meanPnL / stdDev : 0;
      let eqStr = "";
      const eqSize = equityCurve.length;
      if (eqSize > 0) {
        const bins = 24;
        const step = eqSize / bins;
        const minE = array.min(equityCurve);
        const maxE = array.max(equityCurve);
        const rangeE = Math.max(1e-4, maxE - minE);
        for (let k = 0; k < bins; k++) {
          let idx = Math.floor(k * step);
          if (idx >= eqSize)
            idx = eqSize - 1;
          eqStr += blockOf((equityCurve[idx] - minE) / rangeE);
        }
      }
      const hitsText = (k) => {
        const perc = totalTrades > 0 ? tpHits[k] / totalTrades * 100 : 0;
        return str.tostring(tpHits[k]) + " (" + str.tostring(perc, "#.#") + "%)";
      };
      merge(0, 0, 23, 0);
      cell(0, 0, "Advanced Backtest Analytics", DATA, { textHAlign: "center", bgColor: BORDERS });
      const head4 = ["Total Trades", "Win Rate", "Profit Factor", "Total PnL (Ticks)"];
      const data4 = [
        [str.tostring(totalTrades), DATA],
        [str.tostring(winRate, "#.#") + "%", ge(winRate, 50) ? TEAL : RED],
        [str.tostring(pf, "#.##"), ge(pf, 1) ? TEAL : RED],
        [str.tostring(currentEq, "#.##"), ge(currentEq, 0) ? TEAL : RED]
      ];
      head4.forEach((text, k) => {
        merge(k * 6, 1, k * 6 + 5, 1);
        cell(k * 6, 1, text, HEADERS);
      });
      data4.forEach(([text, textColor], k) => {
        merge(k * 6, 2, k * 6 + 5, 2);
        cell(k * 6, 2, text, textColor);
      });
      const row3 = (row, texts, textColor) => {
        texts.forEach((text, k) => {
          merge(k * 8, row, k * 8 + 7, row);
          cell(k * 8, row, text, textColor);
        });
      };
      row3(3, ["Sharpe Ratio", "Recovery Factor", "Max Stagnation"], HEADERS);
      row3(4, [
        str.tostring(sharpe, "#.##"),
        str.tostring(recoveryFactor, "#.##"),
        str.tostring(math.round(maxStagMs / 864e5)) + "d"
      ], DATA);
      row3(5, ["TP 1 Hits", "TP 2 Hits", "TP 3 Hits"], HEADERS);
      row3(6, [hitsText(0), hitsText(1), hitsText(2)], DATA);
      merge(0, 7, 23, 7);
      cell(0, 7, "Equity Curve  " + eqStr, TEAL, { textHAlign: "left" });
      merge(0, 8, 23, 8);
      cell(0, 8, DIVIDER, BORDERS, { height: 0.5 });
      merge(0, 9, 23, 9);
      cell(0, 9, "Performance by Hour of Day", HEADERS);
      const maxH = array.max(hourlyPnL);
      const minH = array.min(hourlyPnL);
      const absMaxH = Math.max(Math.abs(maxH), Math.abs(minH));
      for (let k = 0; k <= 23; k++) {
        const val = hourlyPnL[k];
        cell(k, 10, blockChar(val, absMaxH), ge(val, 0) ? TEAL : RED);
        cells.push({ column: k, row: 11, text: str.tostring(k), textColor: HEADERS, textSize: "tiny" });
      }
      merge(0, 12, 23, 12);
      cell(0, 12, DIVIDER, BORDERS, { height: 0.5 });
      merge(0, 13, 23, 13);
      cell(0, 13, "Performance by " + cfg.heatmapPeriod, HEADERS);
      let startRow = 14;
      const fmt = (v) => str.tostring(v, "#.#");
      if (cfg.heatmapPeriod === "Months") {
        const allMonths = [...monthlyMap.values()];
        const maxM = allMonths.length > 0 ? array.max(allMonths) : 0;
        const minM = allMonths.length > 0 ? array.min(allMonths) : 0;
        merge(4, startRow, 5, startRow);
        tinyCell(4, startRow, "Year", HEADERS);
        for (let k = 0; k <= 11; k++)
          tinyCell(6 + k, startRow, MONTHS[k], HEADERS);
        merge(18, startRow, 19, startRow);
        tinyCell(18, startRow, "Total", HEADERS);
        startRow += 1;
        const nYears = activeYears.length;
        const drawYears = Math.min(nYears, 10);
        for (let k = 0; k < drawYears; k++) {
          const rOffset = startRow + k;
          const y = activeYears[nYears - drawYears + k];
          merge(4, rOffset, 5, rOffset);
          tinyCell(4, rOffset, str.tostring(y), DATA);
          let rowTotal = 0;
          for (let m = 0; m <= 11; m++) {
            const val = nz(monthlyMap.get(y * 100 + m) ?? NaN);
            rowTotal += val;
            tinyCell(6 + m, rOffset, eq(val, 0) ? "-" : fmt(val), DATA, eq(val, 0) ? BACKGROUND : heatmapColor(val, maxM, minM));
          }
          merge(18, rOffset, 19, rOffset);
          tinyCell(18, rOffset, fmt(rowTotal), DATA, eq(rowTotal, 0) ? BACKGROUND : heatmapColor(rowTotal, maxM * 3, minM * 3));
        }
      } else {
        const allDays = [...dailyMap.values()];
        const maxD = allDays.length > 0 ? array.max(allDays) : 0;
        const minD = allDays.length > 0 ? array.min(allDays) : 0;
        merge(3, startRow, 5, startRow);
        tinyCell(3, startRow, "Week", HEADERS);
        for (let k = 0; k <= 6; k++) {
          merge(6 + k * 2, startRow, 7 + k * 2, startRow);
          tinyCell(6 + k * 2, startRow, DAYS[k], HEADERS);
        }
        merge(20, startRow, 22, startRow);
        tinyCell(20, startRow, "Total", HEADERS);
        startRow += 1;
        const nWeeks = activeWeeks.length;
        const drawWeeks = Math.min(nWeeks, 10);
        for (let k = 0; k < drawWeeks; k++) {
          const rOffset = startRow + k;
          const yw = activeWeeks[nWeeks - drawWeeks + k];
          const y = Math.floor(yw / 100);
          const w = yw % 100;
          merge(3, rOffset, 5, rOffset);
          tinyCell(3, rOffset, str.tostring(y) + "-W" + str.tostring(w), DATA);
          let rowTotal = 0;
          for (let d = 0; d <= 6; d++) {
            const val = nz(dailyMap.get(yw * 100 + d) ?? NaN);
            rowTotal += val;
            const column = 6 + d * 2;
            merge(column, rOffset, column + 1, rOffset);
            tinyCell(column, rOffset, eq(val, 0) ? "-" : fmt(val), DATA, eq(val, 0) ? BACKGROUND : heatmapColor(val, maxD, minD));
          }
          merge(20, rOffset, 22, rOffset);
          tinyCell(20, rOffset, fmt(rowTotal), DATA, eq(rowTotal, 0) ? BACKGROUND : heatmapColor(rowTotal, maxD * 3, minD * 3));
        }
      }
    }
    tables.push({
      position,
      columns: 24,
      rows: 30,
      cells,
      merges,
      bgColor: BACKGROUND,
      borderColor: BACKGROUND,
      borderWidth: 1,
      frameColor: BORDERS,
      frameWidth: 1
    });
  }
  const interval = barInterval(bars);
  const X = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    barColors,
    lines: lines.map((ln) => ({ time1: X(ln.x1), price1: ln.y1, time2: X(ln.x2), price2: ln.y2, color: ln.color, style: "dashed" })),
    labels: labels.map((lb) => ({
      time: X(lb.x),
      price: lb.y,
      text: lb.text,
      color: lb.color,
      style: lb.style,
      size: lb.size,
      ...lb.textColor !== void 0 ? { textColor: lb.textColor } : {}
    })),
    tables
  };
}
var UniversalSignalBacktester = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  UniversalSignalBacktester,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
