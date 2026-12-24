import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf,
  mintickOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  sessionFlags
} from "./chunk-CWB3MYXU.js";

// src/community/orb-algo-flux-charts.ts
import {
  ta,
  str,
  timeframe,
  line,
  label,
  Series,
  periodTime,
  chartSessionFlags,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  orbTimeStr: "30",
  sensitivity: "Medium",
  breakoutCondition: "Close",
  tpMethod: "Dynamic",
  emaLength: 9,
  slMethod: "Balanced",
  adaptiveSL: true,
  customSessionEnabled: false,
  customSessionTime: "1000-1100",
  orbDisplayEnabled: true,
  orbLocation: "Top Right",
  backtestDisplayEnabled: true,
  backtestingLocation: "Top Center",
  backtestingExitRatios: "90% | 5% | 5%",
  showORBZones: true,
  plotEMA: false,
  highColor: "#4CAF50",
  lowColor: "#F23645"
};
var POSITION_OPTIONS = ["Top Right", "Right Center", "Top Center"];
var inputConfig = [
  { id: "orbTimeStr", type: "timeframe", title: "ORB Timeframe", defval: "30", group: "Algorithm" },
  { id: "sensitivity", type: "string", title: "Sensitivity", defval: "Medium", options: ["High", "Medium", "Low", "Lowest"], group: "Algorithm" },
  { id: "breakoutCondition", type: "string", title: "Breakout Condition", defval: "Close", options: ["Close", "EMA"], group: "Algorithm" },
  { id: "tpMethod", type: "string", title: "TP Method", defval: "Dynamic", options: ["Dynamic", "ATR"], group: "Algorithm" },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 9, min: 4, max: 34, group: "Algorithm" },
  // Pine options = [4, 9, 13, 20, 34]
  { id: "slMethod", type: "string", title: "Stop-Loss", defval: "Balanced", options: ["Safer", "Balanced", "Risky"], group: "Algorithm" },
  { id: "adaptiveSL", type: "bool", title: "Adaptive SL", defval: true, group: "Algorithm" },
  { id: "customSessionEnabled", type: "bool", title: "Enabled", defval: false, group: "Custom Session" },
  { id: "customSessionTime", type: "session", title: "Session", defval: "1000-1100", group: "Custom Session" },
  { id: "orbDisplayEnabled", type: "bool", title: "Enabled", defval: true, group: "ORB Dashboard" },
  { id: "orbLocation", type: "string", title: "Position", defval: "Top Right", options: POSITION_OPTIONS, group: "ORB Dashboard" },
  { id: "backtestDisplayEnabled", type: "bool", title: "Enabled", defval: true, group: "Backtesting" },
  { id: "backtestingLocation", type: "string", title: "Position", defval: "Top Center", options: POSITION_OPTIONS, group: "Backtesting" },
  {
    id: "backtestingExitRatios",
    type: "string",
    title: "Backtesting Exit Ratios",
    defval: "90% | 5% | 5%",
    options: ["75% | 15% | 10%", "50% | 25% | 25%", "34% | 33% | 33%", "90% | 5% | 5%", "100% | 0% | 0%", "0% | 100% | 0%", "0% | 0% | 100%"],
    tooltip: "TP 1 | TP 2 | TP 3",
    group: "Backtesting"
  },
  { id: "showORBZones", type: "bool", title: "Draw ORB Zones", defval: true, group: "Visuals", inline: "group1" },
  { id: "plotEMA", type: "bool", title: "Plot EMA", defval: false, group: "Visuals", inline: "group1" },
  { id: "highColor", type: "color", title: "High", defval: "#4CAF50", inline: "colors", group: "Visuals" },
  { id: "lowColor", type: "color", title: "Low", defval: "#F23645", inline: "colors", group: "Visuals" }
];
var BLUE = "#2962FF";
var GREEN = "#4CAF50";
var RED = "#F23645";
var WHITE = "#FFFFFF";
var BLACK = "#363A45";
var ORB_COLOR = "#3B3B3B43";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 1 }
];
var metadata = {
  title: "ORB Algo | Flux Charts",
  shortTitle: "ORB Algo | Flux Charts",
  overlay: true
};
var RENDER_MAX_BARS_BACK = 5e3;
var MINIMUM_PROFIT_PERCENT = 0.2;
var MINIMUM_PROFIT_INCREMENT_PERCENT = 0.075;
var ATR_TP_MULT = [0.75, 1.5, 2.25];
var MAX_LINES = 500;
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var POSITIONS = {
  "Top Right": "top_right",
  "Top Center": "top_center",
  "Right Center": "middle_right"
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const markers = [];
  let lines = [];
  let labels = [];
  const tables = [];
  const plot0 = [];
  const entryFlags = [], tpFlags = [], slFlags = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    markers,
    lines,
    labels,
    tables,
    // alertcondition(foundEntryTick, "Buy / Sell") / (foundTPTick, "Take Profit") / (foundSLTick, "Stop Loss")
    alerts: alertStates(alertConditions, bars, [entryFlags, tpFlags, slFlags])
  });
  if (n === 0)
    return result();
  if (timeframe.in_seconds(chartTimeframe(bars, chart)) > timeframe.in_seconds("15")) {
    throw new Error("ORB Algo only works on timeframes lower than 15 min.");
  }
  const ms = bars[0].time >= 1e12;
  const tMs = bars.map((b) => ms ? b.time : b.time * 1e3);
  const orbMs = timeframe.in_seconds(cfg.orbTimeStr) * 1e3;
  const retestsNeededForEntry = cfg.sensitivity === "High" ? 0 : cfg.sensitivity === "Medium" ? 1 : cfg.sensitivity === "Low" ? 2 : 3;
  const dynamicTP = cfg.tpMethod === "Dynamic";
  const atrTP = cfg.tpMethod === "ATR";
  const exitRatios = cfg.backtestingExitRatios.split(" | ").map((s) => (str.tonumber(s.replace("%", "")) ?? NaN) / 100);
  const arr = (s) => s.toArray().map((v) => v ?? NaN);
  const ema = arr(ta.ema(new Series(bars, (b) => (b.high + b.low) / 2), cfg.emaLength));
  const atr = arr(ta.atr(bars, 12));
  const chartTf = chartTimeframe(bars, chart);
  const tz = timezoneOf(chart);
  const sessionRunTime = (sess) => {
    const ctx = { timeframe: chartTf, timezone: tz, session: sess, timeUnit: "ms" };
    return tMs.map((t) => periodTime(t, "1440", ctx, sess));
  };
  const customRun = cfg.customSessionEnabled ? sessionRunTime(cfg.customSessionTime) : [];
  const customBegins = (i) => !isNaN(customRun[i]) && (i === 1 || isNaN(customRun[i - 1]) || customRun[i - 1] < customRun[i]);
  const regularFirst = () => {
    const flags = sessionFlags(bars, chart);
    if (flags)
      return flags.isfirstbar_regular;
    const session = chart?.session ?? chart?.regularSession;
    if (session === void 0 || chartTf === "")
      return null;
    try {
      return chartSessionFlags(bars.map((b) => b.time), {
        timeframe: chartTf,
        timezone: tz,
        session,
        regularSession: chart?.regularSession,
        timeUnit: ms ? "ms" : "s"
      }).isfirstbar_regular;
    } catch {
      return null;
    }
  };
  const exchangeFirst = cfg.customSessionEnabled ? null : regularFirst();
  const dayStart = exchangeFirst === null ? periodStarts(bars, "D", chart) : [];
  const newRange = (i) => {
    if (cfg.customSessionEnabled)
      return customBegins(i);
    return exchangeFirst !== null ? exchangeFirst[i] : dayStart[i] !== dayStart[i - 1];
  };
  const diffPercent = (val1, val2) => Math.abs(val1 - val2) / val2 * 100;
  const orbList = [];
  const lastClosed = lastBarConfirmedOf(chart) ? last : last - 1;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const time = b.time;
    plot0.push({ time, value: cfg.plotEMA ? ema[i] : NaN });
    let lastORB = orbList.length > 0 ? orbList[0] : null;
    let previousORB = null;
    let tp1Found = false;
    let tp2Found = false;
    let tp3Found = false;
    let slFound = false;
    let entryFound = false;
    if (i > 0 && i <= lastClosed) {
      if (newRange(i)) {
        if (lastORB !== null) {
          lastORB.endIndex = i - 1;
          if (!isNaN(lastORB.entryIndex) && isNaN(lastORB.slIndex)) {
            lastORB.slPrice = bars[i - 1].close;
            lastORB.slIndex = i - 1;
            previousORB = lastORB;
          }
        }
        lastORB = {
          h: NaN,
          l: NaN,
          startTime: tMs[i],
          startIndex: i,
          endIndex: NaN,
          state: "Opening Range",
          breakouts: [],
          entryBullish: false,
          entryIndex: NaN,
          entryPrice: NaN,
          entryATR: NaN,
          tp1Index: NaN,
          tp1Price: NaN,
          tp2Index: NaN,
          tp2Price: NaN,
          tp3Index: NaN,
          tp3Price: NaN,
          slIndex: NaN,
          slPrice: NaN
        };
        orbList.unshift(lastORB);
      }
      if (lastORB !== null) {
        const orb = lastORB;
        if (orb.state === "Opening Range" && tMs[i] < orb.startTime + orbMs) {
          orb.h = Math.max(isNaN(orb.h) ? 0 : orb.h, b.high);
          orb.l = Math.min(isNaN(orb.l) ? b.low : orb.l, b.low);
        }
        if (orb.state === "Opening Range" && tMs[i] >= orb.startTime + orbMs)
          orb.state = "Waiting For Breakouts";
        if (orb.state === "Waiting For Breakouts") {
          const conditionPrice = cfg.breakoutCondition === "EMA" ? ema[i] : b.close;
          if (gt(conditionPrice, orb.h) || lt(conditionPrice, orb.l)) {
            orb.breakouts.unshift({ isBullish: gt(conditionPrice, orb.h), startIndex: i, retests: 0 });
            orb.state = "In Breakout";
          }
        }
        if (orb.state === "In Breakout") {
          const cur = orb.breakouts[0];
          if (cur.isBullish && lt(b.close, orb.h) || !cur.isBullish && gt(b.close, orb.l))
            orb.state = "Waiting For Breakouts";
          if (i > cur.startIndex && (cur.isBullish && gt(b.close, orb.h) && lt(b.low, orb.h) || !cur.isBullish && lt(b.close, orb.l) && gt(b.high, orb.l))) {
            cur.retests += 1;
          }
          if (cur.retests >= retestsNeededForEntry) {
            orb.state = "Entry Taken";
            entryFound = true;
            orb.entryATR = atr[i];
            orb.entryIndex = i;
            orb.entryPrice = b.close;
            orb.entryBullish = cur.isBullish;
            const center = (orb.h + orb.l) / 2;
            if (cfg.slMethod === "Safer")
              orb.slPrice = orb.entryBullish ? (center + orb.h) / 2 : (center + orb.l) / 2;
            if (cfg.slMethod === "Balanced")
              orb.slPrice = center;
            if (cfg.slMethod === "Risky")
              orb.slPrice = orb.entryBullish ? (center + orb.l) / 2 : (center + orb.h) / 2;
          }
        }
        if (orb.state === "Entry Taken") {
          const bull = orb.entryBullish;
          const e = ema[i];
          const noStop = isNaN(orb.slIndex);
          if (dynamicTP) {
            const isProfitable = bull && gt(e, orb.entryPrice) || !bull && lt(e, orb.entryPrice);
            if (isProfitable && ge(diffPercent(e, orb.entryPrice), MINIMUM_PROFIT_PERCENT)) {
              const crossed = bull && lt(b.close, e) || !bull && gt(b.close, e);
              const further = (price) => (bull && gt(e, price) || !bull && lt(e, price)) && ge(diffPercent(e, price), MINIMUM_PROFIT_INCREMENT_PERCENT);
              if (noStop && isNaN(orb.tp1Index) && crossed) {
                orb.tp1Index = i;
                orb.tp1Price = e;
                tp1Found = true;
                if (cfg.adaptiveSL)
                  orb.slPrice = orb.entryPrice;
              } else if (noStop && !isNaN(orb.tp1Index) && isNaN(orb.tp2Index) && crossed) {
                if (further(orb.tp1Price)) {
                  orb.tp2Index = i;
                  orb.tp2Price = e;
                  tp2Found = true;
                }
              } else if (noStop && !isNaN(orb.tp2Index) && isNaN(orb.tp3Index) && crossed) {
                if (further(orb.tp2Price)) {
                  orb.tp3Index = i;
                  orb.tp3Price = e;
                  tp3Found = true;
                  orb.slIndex = -1;
                }
              }
            }
          }
          if (atrTP) {
            const target = (k) => orb.entryPrice + orb.entryATR * ATR_TP_MULT[k] * (bull ? 1 : -1);
            const reached = (price) => bull && ge(b.high, price) || !bull && le(b.low, price);
            if (noStop && isNaN(orb.tp1Index) && reached(target(0))) {
              orb.tp1Index = i;
              orb.tp1Price = target(0);
              tp1Found = true;
              if (cfg.adaptiveSL)
                orb.slPrice = orb.entryPrice;
            } else if (noStop && !isNaN(orb.tp1Index) && isNaN(orb.tp2Index) && reached(target(1))) {
              orb.tp2Index = i;
              orb.tp2Price = target(1);
              tp2Found = true;
            } else if (noStop && !isNaN(orb.tp2Index) && isNaN(orb.tp3Index) && reached(target(2))) {
              orb.tp3Index = i;
              orb.tp3Price = target(2);
              tp3Found = true;
              orb.slIndex = -1;
            }
          }
          if (!isNaN(orb.slPrice) && isNaN(orb.slIndex) && (bull && lt(b.low, orb.slPrice) || !bull && gt(b.high, orb.slPrice))) {
            if (!(i === orb.tp1Index || i === orb.tp2Index || i === orb.tp3Index)) {
              slFound = true;
              orb.slIndex = i;
            }
          }
        }
      }
    }
    entryFlags.push(entryFound);
    tpFlags.push(tp1Found || tp2Found || tp3Found);
    slFlags.push(slFound);
    if (i > last - RENDER_MAX_BARS_BACK && b.close !== 0 && !isNaN(b.close)) {
      const mark = (id, t, above, text, col) => markers.push({
        id,
        time: t,
        position: above ? "aboveBar" : "belowBar",
        shape: "xcross",
        color: col,
        text,
        textColor: WHITE,
        size: "tiny"
      });
      if (lastORB !== null) {
        const bull = lastORB.entryBullish;
        if (tp1Found)
          mark(bull ? "shape0" : "shape1", time, bull, "TP 1", BLUE);
        if (tp2Found)
          mark(bull ? "shape2" : "shape3", time, bull, "TP 2", BLUE);
        if (tp3Found)
          mark(bull ? "shape4" : "shape5", time, bull, "TP 3", BLUE);
        if (slFound)
          mark(bull ? "shape6" : "shape7", time, !bull, "SL", RED);
      }
      if (previousORB !== null) {
        const bull = previousORB.entryBullish;
        mark(bull ? "shape8" : "shape9", bars[i - 1].time, !bull, "Exit", RED);
      }
    }
  }
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  setDrawingBar(last, true);
  const lineData = /* @__PURE__ */ new Map();
  const labelData = /* @__PURE__ */ new Map();
  try {
    for (const orb of orbList) {
      if (!(orb.startIndex > last - RENDER_MAX_BARS_BACK))
        continue;
      if (cfg.showORBZones) {
        const end = isNaN(orb.endIndex) ? last : orb.endIndex;
        const x1 = bars[orb.startIndex].time;
        const x2 = bars[end].time;
        lineData.set(
          line.new(orb.startIndex, orb.h, end, orb.h, "bar_index", "none", cfg.highColor, "solid", 2),
          { time1: x1, price1: orb.h, time2: x2, price2: orb.h, color: cfg.highColor, width: 2 }
        );
        lineData.set(
          line.new(orb.startIndex, orb.l, end, orb.l, "bar_index", "none", cfg.lowColor, "solid", 2),
          { time1: x1, price1: orb.l, time2: x2, price2: orb.l, color: cfg.lowColor, width: 2 }
        );
      }
      if (!isNaN(orb.entryIndex)) {
        const price = orb.entryPrice + orb.entryATR * 3 * (orb.entryBullish ? -1 : 1);
        const style = orb.entryBullish ? "label_up" : "label_down";
        const text = orb.entryBullish ? "Buy" : "Sell";
        const col = orb.entryBullish ? GREEN : RED;
        labelData.set(
          label.new(orb.entryIndex, price, text, "bar_index", "price", col, style, WHITE),
          { time: bars[orb.entryIndex].time, price, text, color: col, textColor: WHITE, style }
        );
      }
    }
    lines = line.all().map((l) => lineData.get(l));
    labels = label.all().map((l) => labelData.get(l));
  } finally {
    setDrawingBar(null);
    resetDrawings();
  }
  const mintick = mintickOf(chart);
  const priceText = (v) => str.tostring(v, "mintick", mintick);
  const close = bars[last].close;
  if (cfg.orbDisplayEnabled) {
    const cells = [];
    const merges = [];
    const cell = (column, row, text, bgColor) => cells.push({
      column,
      row,
      text,
      textColor: WHITE,
      textSize: "auto",
      ...bgColor !== void 0 ? { bgColor } : {}
    });
    const merge = (startColumn, startRow, endColumn, endRow) => merges.push({ startColumn, startRow, endColumn, endRow });
    const orb = orbList.length > 0 ? orbList[0] : null;
    const entryPrice = orb !== null ? orb.entryPrice : NaN;
    const bull = orb !== null && orb.entryBullish;
    const none = isNaN(entryPrice);
    const side = none ? ORB_COLOR : bull ? GREEN : RED;
    merge(0, 0, 3, 0);
    cell(0, 0, "ORB Dashboard", ORB_COLOR);
    merge(0, 1, 0, 2);
    cell(0, 1, none ? "No Signal" : bull ? "Bullish" : "Bearish", side);
    cell(1, 1, bull ? "Buy Price" : "Sell Price", side);
    cell(1, 2, none ? "No Signal" : priceText(entryPrice), side);
    merge(2, 1, 3, 1);
    merge(2, 2, 3, 2);
    const curProfit = (close - entryPrice) * (bull ? 1 : -1);
    const curProfitPercent = curProfit / entryPrice * 100;
    const profitColor = none ? ORB_COLOR : gt(curProfit, 0) ? GREEN : RED;
    cell(2, 1, "Current Profit %", profitColor);
    cell(2, 2, isNaN(curProfitPercent) ? "No Signal" : `${str.tostring(curProfitPercent, "#.##")}%`, profitColor);
    if (orb !== null && !none) {
      if (atrTP) {
        ["TP 1", "TP 2", "TP 3", "SL"].forEach((text, column) => cell(column, 3, text));
        ATR_TP_MULT.forEach((mult, column) => cell(column, 4, priceText(orb.entryPrice + orb.entryATR * mult * (bull ? 1 : -1))));
        cell(3, 4, priceText(orb.slPrice));
      } else {
        merge(0, 3, 3, 3);
        merge(0, 4, 3, 4);
        cell(0, 3, "SL");
        cell(0, 4, priceText(orb.slPrice));
      }
    }
    tables.push({
      position: POSITIONS[cfg.orbLocation] ?? "middle_left",
      columns: 4,
      rows: 5,
      cells,
      merges,
      bgColor: ORB_COLOR,
      frameWidth: 2,
      frameColor: BLACK,
      borderWidth: 1,
      borderColor: BLACK
    });
  }
  if (cfg.backtestDisplayEnabled) {
    let totalProfitPercent = 0;
    let wins = 0;
    let losses = 0;
    for (const orb of orbList) {
      if (isNaN(orb.entryIndex))
        continue;
      let isSuccess = false;
      let totalProfitTaken = 0;
      [orb.tp1Price, orb.tp2Price, orb.tp3Price].forEach((price, k) => {
        if (isNaN(price))
          return;
        isSuccess = true;
        totalProfitPercent += diffPercent(price, orb.entryPrice) * exitRatios[k];
        totalProfitTaken += exitRatios[k];
      });
      if (!isNaN(orb.slIndex) && orb.slIndex !== -1) {
        totalProfitPercent -= diffPercent(orb.slPrice, orb.entryPrice) * (1 - totalProfitTaken);
        if (Math.abs(totalProfitTaken) <= EPS)
          losses += 1;
      }
      if (isSuccess)
        wins += 1;
    }
    const total = wins + losses;
    const cells = [];
    const cell = (column, row, text) => cells.push({
      column,
      row,
      text,
      textColor: WHITE,
      bgColor: ORB_COLOR,
      textSize: "auto"
    });
    cell(0, 0, "ORB Backtesting");
    cell(0, 1, "Total Days");
    cell(1, 1, str.tostring(orbList.length));
    cell(0, 2, "Wins");
    cell(1, 2, str.tostring(wins));
    cell(0, 3, "Losses");
    cell(1, 3, str.tostring(losses));
    cell(0, 4, "Winrate");
    cell(1, 4, `${str.tostring(100 * (wins / total), "#.##")}%`);
    cell(0, 5, "Average Profit");
    cell(1, 5, `${str.tostring(totalProfitPercent / total, "#.##")}%`);
    cell(0, 6, "Total Profit");
    cell(1, 6, `${str.tostring(totalProfitPercent, "#.##")}%`);
    tables.push({
      position: POSITIONS[cfg.backtestingLocation] ?? "middle_left",
      columns: 2,
      rows: 10,
      cells,
      merges: [{ startColumn: 0, startRow: 0, endColumn: 1, endRow: 0 }],
      bgColor: ORB_COLOR,
      frameWidth: 2,
      frameColor: BLACK,
      borderWidth: 1,
      borderColor: BLACK
    });
  }
  return result();
}
var alertConditions = [
  { id: "alert0", title: "Buy / Sell", message: "Alert Fired!" },
  { id: "alert1", title: "Take Profit", message: "Alert Fired!" },
  { id: "alert2", title: "Stop Loss", message: "Alert Fired!" }
];
var OrbAlgoFluxCharts = {
  alertConditions,
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OrbAlgoFluxCharts,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
