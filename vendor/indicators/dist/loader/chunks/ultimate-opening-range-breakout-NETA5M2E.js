import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ultimate-opening-range-breakout.ts
import {
  ta,
  str,
  color,
  time,
  timeframe,
  callsite,
  Series,
  label,
  resetDrawings,
  setDrawingBar,
  periodTime
} from "oakscriptjs";
var defaultInputs = {
  sessionInput: "0930-1000",
  sessionDays: "1234567",
  timezoneInput: "UTC-5",
  srcInput: "High/Low",
  showExtensions: true,
  extType: "Multiples",
  mult1: 1,
  mult2: 2,
  mult3: 3,
  bullColor: "#089981",
  bearColor: "#f23645",
  neutralColor: "#5b9cf6",
  bgTransp: 85,
  showLabels: true,
  sigLabelSize: "Small",
  showVP: true,
  vpRowsInput: 14,
  vpWidth: 30,
  vpColor: "rgba(91, 156, 246, 0.4)",
  stopPlotting: true,
  stopTimeType: "New York Close",
  manualEndTime: "16:00",
  showTrail: false,
  trailMult: 2,
  trailAtrLen: 14,
  dashboardInput: true,
  showOptimizer: false,
  dashboardPositionInput: "Top Right",
  dashboardSizeInput: "Small"
};
var TIMEZONES = [
  "UTC-12",
  "UTC-11",
  "UTC-10",
  "UTC-9",
  "UTC-8",
  "UTC-7",
  "UTC-6",
  "UTC-5",
  "UTC-4",
  "UTC-3",
  "UTC-2",
  "UTC-1",
  "UTC+0",
  "UTC+1",
  "UTC+2",
  "UTC+3",
  "UTC+4",
  "UTC+5",
  "UTC+6",
  "UTC+7",
  "UTC+8",
  "UTC+9",
  "UTC+10",
  "UTC+11",
  "UTC+12"
];
var inputConfig = [
  {
    id: "sessionInput",
    type: "session",
    title: "Opening Range Session",
    defval: "0930-1000",
    tooltip: "Define the time range for the opening range calculation. Format: HHMM-HHMM"
  },
  {
    id: "sessionDays",
    type: "string",
    title: "Days of Week",
    defval: "1234567",
    tooltip: "Select days to apply the opening range (1=Sunday, 7=Saturday)"
  },
  {
    id: "timezoneInput",
    type: "string",
    title: "Timezone",
    defval: "UTC-5",
    options: TIMEZONES,
    tooltip: "Adjust the timezone for the session input."
  },
  {
    id: "srcInput",
    type: "string",
    title: "Range Source",
    defval: "High/Low",
    options: ["High/Low", "Close"],
    tooltip: "Use the high/low of the session or the closing prices to define the range."
  },
  { id: "showExtensions", type: "bool", title: "Show Extension Levels", defval: true, group: "Extensions" },
  { id: "extType", type: "string", title: "Extension Type", defval: "Multiples", options: ["Multiples", "Fibonacci"], group: "Extensions" },
  { id: "mult1", type: "float", title: "Multiplier 1", defval: 1, min: 0, group: "Extensions" },
  { id: "mult2", type: "float", title: "Multiplier 2", defval: 2, min: 0, group: "Extensions" },
  { id: "mult3", type: "float", title: "Multiplier 3", defval: 3, min: 0, group: "Extensions" },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#089981", group: "Style", inline: "Colors" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#f23645", group: "Style", inline: "Colors" },
  { id: "neutralColor", type: "color", title: "Range Color", defval: "#5b9cf6", group: "Style", inline: "Colors" },
  { id: "bgTransp", type: "int", title: "Background Transparency", defval: 85, min: 0, max: 100, group: "Style" },
  { id: "showLabels", type: "bool", title: "Show Level Labels", defval: true, group: "Style" },
  {
    id: "sigLabelSize",
    type: "string",
    title: "Signal Label Size",
    defval: "Small",
    options: ["Tiny", "Small", "Normal", "Large"],
    group: "Style"
  },
  { id: "showVP", type: "bool", title: "Show Volume Profile", defval: true, group: "Volume Profile" },
  {
    id: "vpRowsInput",
    type: "int",
    title: "Number of Rows",
    defval: 14,
    min: 5,
    max: 50,
    group: "Volume Profile",
    tooltip: "Number of blocks to divide the opening range into. Lower values make the profile more 'blocky'."
  },
  {
    id: "vpWidth",
    type: "int",
    title: "Profile Width (%)",
    defval: 30,
    min: 1,
    max: 100,
    group: "Volume Profile",
    tooltip: "Width of the volume profile relative to the session length."
  },
  { id: "vpColor", type: "color", title: "Profile Color", defval: "rgba(91, 156, 246, 0.4)", group: "Volume Profile" },
  { id: "stopPlotting", type: "bool", title: "Limit Plotting Duration", defval: true, group: "Plotting Duration" },
  {
    id: "stopTimeType",
    type: "string",
    title: "End Plotting At",
    defval: "New York Close",
    options: ["New York Close", "London Close", "Manual Time", "End of Day"],
    group: "Plotting Duration",
    tooltip: "Choose when to stop drawing the levels on the chart."
  },
  {
    id: "manualEndTime",
    type: "string",
    title: "Manual End Time (HH:MM)",
    defval: "16:00",
    group: "Plotting Duration",
    tooltip: "Format: HH:MM. Used if 'Manual Time' is selected."
  },
  { id: "showTrail", type: "bool", title: "Show Trailing Stop", defval: false, group: "Trailing Stop" },
  {
    id: "trailMult",
    type: "float",
    title: "ATR Multiplier",
    defval: 2,
    min: 0.1,
    step: 0.1,
    group: "Trailing Stop",
    tooltip: "Multiplier for the ATR-based trailing stop."
  },
  { id: "trailAtrLen", type: "int", title: "ATR Length", defval: 14, min: 1, group: "Trailing Stop" },
  {
    id: "dashboardInput",
    type: "bool",
    title: "Show Hit Rate Dashboard",
    defval: true,
    group: "Dashboard",
    tooltip: "Enable or disable the dashboard."
  },
  {
    id: "showOptimizer",
    type: "bool",
    title: "Show Stop Optimizer",
    defval: false,
    group: "Dashboard",
    tooltip: "Simulates different ATR multipliers to find the most profitable distance."
  },
  {
    id: "dashboardPositionInput",
    type: "string",
    title: "Position",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: "Dashboard",
    tooltip: "Select the dashboard location."
  },
  {
    id: "dashboardSizeInput",
    type: "string",
    title: "Size",
    defval: "Small",
    options: ["Tiny", "Small", "Normal", "Large", "Huge"],
    group: "Dashboard",
    tooltip: "Select the dashboard size."
  }
];
var NEUTRAL_LINE = String(color.new("#5b9cf6", 20));
var BULL_LINE = String(color.new("#089981", 40));
var BEAR_LINE = String(color.new("#f23645", 40));
var plotConfig = [
  { id: "plot0", title: "OR High", color: NEUTRAL_LINE, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "OR Low", color: NEUTRAL_LINE, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "Upper Ext 1", color: BULL_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Upper Ext 2", color: BULL_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Upper Ext 3", color: BULL_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot5", title: "Lower Ext 1", color: BEAR_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Lower Ext 2", color: BEAR_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot7", title: "Lower Ext 3", color: BEAR_LINE, lineWidth: 1, style: "linebr" },
  { id: "plot8", title: "Trailing Stop", color: "#f23645", lineWidth: 2, style: "linebr" },
  { id: "plot9", title: "Trail Price Ref", color: "transparent" }
];
var metadata = {
  title: "Ultimate Opening Range Breakout [LuxAlgo]",
  shortTitle: "LuxAlgo - Ult ORB",
  overlay: true
};
var DATA = "#DBDBDB";
var HEADERS = "#808080";
var BACKGROUND = "#161616";
var BORDERS = "#2E2E2E";
var WHITE = "#FFFFFF";
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var nz = (v, alt) => Number.isFinite(v) ? v : alt;
function dayTimes(bars, timezone, chart) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  const tf = chartTimeframe(bars, chart);
  if (chart && hasCalendar(chart) && tf !== "") {
    const ctx = {
      timeframe: tf,
      timezone: chart.timezone,
      session: chart.session,
      regularSession: chart.regularSession,
      timeUnit: ms ? "ms" : "s"
    };
    return bars.map((b) => periodTime(b.time, "D", ctx, "", timezone));
  }
  return bars.map((b) => {
    const t = ms ? b.time : b.time * 1e3;
    return time.year(t, timezone) * 1e4 + time.month(t, timezone) * 100 + time.dayofmonth(t, timezone);
  });
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const { bullColor, bearColor, neutralColor, bgTransp, showExtensions, showTrail, trailMult } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ms = n > 0 && bars[0].time >= 1e12;
  const mintick = mintickOf(chart);
  const vpRows = cfg.vpRowsInput;
  const atrVal = A(ta.atr(bars, 200));
  const atrTrailArr = A(ta.atr(bars, Math.trunc(cfg.trailAtrLen)));
  const volSMA = A(ta.sma(new Series(bars, (b) => b.volume ?? NaN), 20));
  const orSession = `${cfg.sessionInput}:${cfg.sessionDays}`;
  const targetEndTime = cfg.stopTimeType === "New York Close" ? "1700" : cfg.stopTimeType === "London Close" ? "1130" : cfg.stopTimeType === "Manual Time" ? cfg.manualEndTime.replace(":", "") : "2359";
  const plottingSession = `${cfg.sessionInput.substring(0, 4)}-${targetEndTime}:${cfg.sessionDays}`;
  const chartTf = chartTimeframe(bars, chart);
  const barMs = chartTf !== "" ? timeframe.in_seconds(chartTf) * 1e3 : void 0;
  const within = (i, session) => time.inSession(ms ? bars[i].time : bars[i].time * 1e3, session, cfg.timezoneInput, barMs);
  const dayStarts = dayTimes(bars, cfg.timezoneInput, chart);
  const f1 = cfg.extType === "Fibonacci" ? 0.382 : cfg.mult1;
  const f2 = cfg.extType === "Fibonacci" ? 0.618 : cfg.mult2;
  const f3 = cfg.extType === "Fibonacci" ? 1 : cfg.mult3;
  const szSignal = cfg.sigLabelSize === "Tiny" ? "tiny" : cfg.sigLabelSize === "Small" ? "small" : cfg.sigLabelSize === "Normal" ? "normal" : "large";
  let dynamicTickSize = NaN;
  let orHigh = NaN;
  let orLow = NaN;
  let sessionEnded = false;
  let totalSessions = 0;
  const countU = [0, 0, 0];
  const countD = [0, 0, 0];
  let reachedU = [false, false, false];
  let reachedD = [false, false, false];
  const volMap = /* @__PURE__ */ new Map();
  let totalProfit = 0;
  let entryPrice = NaN;
  const optProfits = [0, 0, 0, 0, 0];
  const optMults = [1, 1.5, 2, 2.5, 3];
  const optStops = [NaN, NaN, NaN, NaN, NaN];
  const optActive = [0, 0, 0, 0, 0];
  let trailStop = NaN;
  let activeDir = 0;
  let canSignalUp = true;
  let canSignalDn = true;
  let prevInSession = false;
  let prevTrailStop = NaN;
  const crossUp = callsite.crossover();
  const crossDn = callsite.crossunder();
  resetDrawings({ label: MAX_LABELS, line: MAX_LABELS, box: MAX_LABELS });
  const labelData = /* @__PURE__ */ new Map();
  const newLabel = (l) => {
    labelData.set(label.new(l.x, l.y, l.text, "bar_index"), l);
  };
  const ids = ["plot0", "plot1", "plot2", "plot3", "plot4", "plot5", "plot6", "plot7", "plot8", "plot9"];
  const plots = Object.fromEntries(ids.map((id) => [id, []]));
  const bgColors = [];
  const bgCss = String(color.new(neutralColor, 90));
  const neutralLine = String(color.new(neutralColor, 20));
  const bullLine = String(color.new(bullColor, 40));
  const bearLine = String(color.new(bearColor, 40));
  const priceRefCss = String(color.new(foregroundColorOf(chart), 100));
  const trailTop = [];
  const trailBottom = [];
  const trailTopColor = [];
  const trailBottomColor = [];
  const bullHalf = String(color.new(bullColor, 50));
  const bullClear = String(color.new(bullColor, 100));
  const bearHalf = String(color.new(bearColor, 50));
  const bearClear = String(color.new(bearColor, 100));
  let u = [NaN, NaN, NaN];
  let d = [NaN, NaN, NaN];
  const upFlags = [];
  const dnFlags = [];
  const u3s = [];
  const d3s = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === last);
    const b = bars[i];
    const volume = b.volume ?? NaN;
    const inSession = within(i, orSession);
    const isNewDay = i > 0 && !isNaN(dayStarts[i]) && !isNaN(dayStarts[i - 1]) && dayStarts[i] !== dayStarts[i - 1];
    if (isNewDay || inSession && !prevInSession) {
      orHigh = NaN;
      orLow = NaN;
      sessionEnded = false;
      reachedU = [false, false, false];
      reachedD = [false, false, false];
      volMap.clear();
      entryPrice = NaN;
      optStops.fill(NaN);
      optActive.fill(0);
      dynamicTickSize = Math.max(mintick, nz(atrVal[i], b.high - b.low) / vpRows);
    }
    if (inSession) {
      const currentHigh = cfg.srcInput === "High/Low" ? b.high : Math.max(b.open, b.close);
      const currentLow = cfg.srcInput === "High/Low" ? b.low : Math.min(b.open, b.close);
      orHigh = isNaN(orHigh) ? currentHigh : Math.max(orHigh, currentHigh);
      orLow = isNaN(orLow) ? currentLow : Math.min(orLow, currentLow);
      const currentRange = orHigh - orLow;
      if (gt(currentRange, 0))
        dynamicTickSize = Math.max(mintick, currentRange / vpRows);
      const priceLevel = Math.round(b.close / dynamicTickSize) * dynamicTickSize;
      volMap.set(priceLevel, (volMap.has(priceLevel) ? volMap.get(priceLevel) : 0) + volume);
    }
    if (!inSession && prevInSession) {
      sessionEnded = true;
      totalSessions += 1;
    }
    const orRange = orHigh - orLow;
    u = [orHigh + orRange * f1, orHigh + orRange * f2, orHigh + orRange * f3];
    d = [orLow - orRange * f1, orLow - orRange * f2, orLow - orRange * f3];
    if (sessionEnded) {
      for (let k = 0; k < 3; k++) {
        if (ge(b.high, u[k]) && !reachedU[k]) {
          countU[k] += 1;
          reachedU[k] = true;
        }
      }
      for (let k = 0; k < 3; k++) {
        if (le(b.low, d[k]) && !reachedD[k]) {
          countD[k] += 1;
          reachedD[k] = true;
        }
      }
    }
    const displayAllowed = !cfg.stopPlotting || within(i, plottingSession);
    const atrTrail = atrTrailArr[i];
    const volSuffix = gt(volume, volSMA[i]) ? " (HV)" : " (LV)";
    const crossedUp = crossUp(b.close, orHigh);
    const crossedDn = crossDn(b.close, orLow);
    const breakoutUp = crossedUp && !inSession && sessionEnded;
    const breakoutDn = crossedDn && !inSession && sessionEnded;
    upFlags.push(breakoutUp);
    dnFlags.push(breakoutDn);
    u3s.push(u[2]);
    d3s.push(d[2]);
    if (isNewDay || inSession) {
      canSignalUp = true;
      canSignalDn = true;
      activeDir = 0;
      trailStop = NaN;
    }
    if (breakoutUp && canSignalUp && displayAllowed) {
      newLabel({ x: i, y: b.high, text: `BULL BREAK${volSuffix}`, color: bullColor, style: "label_down", size: szSignal });
      canSignalUp = false;
      if (activeDir === 0) {
        activeDir = 1;
        entryPrice = orHigh;
        trailStop = b.low - atrTrail * trailMult;
        for (let k = 0; k < 5; k++) {
          optActive[k] = 1;
          optStops[k] = b.low - atrTrail * optMults[k];
        }
      }
    }
    if (breakoutDn && canSignalDn && displayAllowed) {
      newLabel({ x: i, y: b.low, text: `BEAR BREAK${volSuffix}`, color: bearColor, style: "label_up", size: szSignal });
      canSignalDn = false;
      if (activeDir === 0) {
        activeDir = -1;
        entryPrice = orLow;
        trailStop = b.high + atrTrail * trailMult;
        for (let k = 0; k < 5; k++) {
          optActive[k] = -1;
          optStops[k] = b.high + atrTrail * optMults[k];
        }
      }
    }
    if (activeDir === 1) {
      const level = b.low - atrTrail * trailMult;
      trailStop = Math.max(nz(prevTrailStop, level), level);
      if (lt(b.close, trailStop) || !displayAllowed) {
        totalProfit += b.close - entryPrice;
        activeDir = 0;
        trailStop = NaN;
      }
    }
    if (activeDir === -1) {
      const level = b.high + atrTrail * trailMult;
      trailStop = Math.min(nz(prevTrailStop, level), level);
      if (gt(b.close, trailStop) || !displayAllowed) {
        totalProfit += entryPrice - b.close;
        activeDir = 0;
        trailStop = NaN;
      }
    }
    if (cfg.showOptimizer) {
      for (let k = 0; k < 5; k++) {
        const m = optMults[k];
        const a = optActive[k];
        const s = optStops[k];
        if (a === 1) {
          const level = b.low - atrTrail * m;
          const newStop = Math.max(nz(s, level), level);
          optStops[k] = newStop;
          if (lt(b.close, newStop) || !displayAllowed) {
            optProfits[k] += b.close - entryPrice;
            optActive[k] = 0;
          }
        } else if (a === -1) {
          const level = b.high + atrTrail * m;
          const newStop = Math.min(nz(s, level), level);
          optStops[k] = newStop;
          if (gt(b.close, newStop) || !displayAllowed) {
            optProfits[k] += entryPrice - b.close;
            optActive[k] = 0;
          }
        }
      }
    }
    if (inSession)
      bgColors.push({ time: b.time, color: bgCss });
    const ext = displayAllowed && showExtensions;
    plots.plot0.push({ time: b.time, value: displayAllowed ? orHigh : NaN, color: neutralLine });
    plots.plot1.push({ time: b.time, value: displayAllowed ? orLow : NaN, color: neutralLine });
    plots.plot2.push({ time: b.time, value: ext ? u[0] : NaN, color: bullLine });
    plots.plot3.push({ time: b.time, value: ext ? u[1] : NaN, color: bullLine });
    plots.plot4.push({ time: b.time, value: ext ? u[2] : NaN, color: bullLine });
    plots.plot5.push({ time: b.time, value: ext ? d[0] : NaN, color: bearLine });
    plots.plot6.push({ time: b.time, value: ext ? d[1] : NaN, color: bearLine });
    plots.plot7.push({ time: b.time, value: ext ? d[2] : NaN, color: bearLine });
    plots.plot8.push({ time: b.time, value: showTrail ? trailStop : NaN, color: activeDir === 1 ? bullColor : bearColor });
    plots.plot9.push({ time: b.time, value: showTrail ? b.close : NaN, color: priceRefCss });
    trailTop.push(activeDir === 1 ? b.close : trailStop);
    trailBottom.push(activeDir === 1 ? trailStop : b.close);
    trailTopColor.push(activeDir === 1 ? bullHalf : bearClear);
    trailBottomColor.push(activeDir === 1 ? bullClear : bearHalf);
    prevInSession = inSession;
    prevTrailStop = trailStop;
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const boxes = [];
  if (n > 0) {
    if (cfg.showVP && volMap.size > 0) {
      let maxVol = 0;
      for (const vol of volMap.values())
        maxVol = Math.max(maxVol, vol);
      const prices = [...volMap.keys()].sort((a, b) => a - b);
      const profileMaxBars = 15;
      const levelHeight = dynamicTickSize;
      const startX = last + 25;
      const pocCss = String(color.new(cfg.vpColor, 0));
      const cellCss = String(color.new(cfg.vpColor, 40));
      for (const p of prices) {
        if (ge(p, orLow - levelHeight / 2) && le(p, orHigh + levelHeight / 2)) {
          const vol = volMap.get(p);
          const isPOC = eq(vol, maxVol);
          const width = Math.max(1, Math.round(vol / Math.max(1e-10, maxVol) * profileMaxBars));
          if (isNaN(width))
            continue;
          boxes.push({
            time1: T(startX),
            price1: p + levelHeight / 2,
            time2: T(startX + width),
            price2: p - levelHeight / 2,
            borderColor: String(color.new(cfg.vpColor, 100)),
            bgColor: isPOC ? pocCss : cellCss,
            textColor: WHITE
          });
        }
      }
    }
    if (cfg.showLabels) {
      newLabel({ x: last + 2, y: orHigh, text: "OR High", color: neutralColor, style: "label_left", size: "small" });
      newLabel({ x: last + 2, y: orLow, text: "OR Low", color: neutralColor, style: "label_left", size: "small" });
      if (showExtensions) {
        const rate = (count) => str.tostring(totalSessions > 0 ? Math.round(count / totalSessions * 100) : 0);
        for (let k = 0; k < 3; k++) {
          newLabel({ x: last + 2, y: u[k], text: `Target ${k + 1} (${rate(countU[k])}%)`, color: bullColor, style: "label_left", size: "small" });
          newLabel({ x: last + 2, y: d[k], text: `Target ${k + 1} (${rate(countD[k])}%)`, color: bearColor, style: "label_left", size: "small" });
        }
      }
    }
  }
  const labels = label.all().map((obj) => labelData.get(obj));
  setDrawingBar(null);
  const tables = [];
  if (n > 0 && cfg.dashboardInput) {
    const textSize = cfg.dashboardSizeInput.toLowerCase();
    const position = cfg.dashboardPositionInput === "Top Right" ? "top_right" : cfg.dashboardPositionInput === "Bottom Right" ? "bottom_right" : "bottom_left";
    const cells = [];
    const merges = [];
    const cell = (column, row, text, textColor, textHAlign = "right", height = 0) => {
      cells.push({ column, row, text, textColor, textSize, textHAlign, ...height ? { height } : {} });
    };
    const mergeRow = (row) => merges.push({ startColumn: 0, startRow: row, endColumn: 3, endRow: row });
    const divider = (row) => {
      mergeRow(row);
      cell(0, row, "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501", BORDERS, "center", 0.5);
    };
    const rowsTotal = 13 + (showTrail ? 2 : 0) + (cfg.showOptimizer ? 2 : 0);
    mergeRow(0);
    cell(0, 0, "ORB Hit Rate", DATA, "center");
    divider(1);
    cell(0, 2, "Level", HEADERS, "left");
    cell(1, 2, "Hits", HEADERS);
    cell(2, 2, "Total", HEADERS);
    cell(3, 2, "Rate", HEADERS);
    divider(3);
    divider(7);
    divider(11);
    mergeRow(12);
    let nextRow = 13;
    if (showTrail) {
      divider(nextRow);
      nextRow += 1;
      mergeRow(nextRow);
      nextRow += 1;
    }
    if (cfg.showOptimizer) {
      divider(nextRow);
      nextRow += 1;
      mergeRow(nextRow);
    }
    const totalHits = Math.max(1, totalSessions);
    const level = (row, name, count, css) => {
      cell(0, row, name, HEADERS, "left");
      cell(1, row, str.tostring(count), css);
      cell(2, row, str.tostring(totalSessions), css);
      cell(3, row, `${str.tostring(Math.round(count / totalHits * 100))}%`, css);
    };
    level(4, "Bull T1", countU[0], bullColor);
    level(5, "Bull T2", countU[1], bullColor);
    level(6, "Bull T3", countU[2], bullColor);
    level(8, "Bear T1", countD[0], bearColor);
    level(9, "Bear T2", countD[1], bearColor);
    level(10, "Bear T3", countD[2], bearColor);
    cell(0, 12, `Tracked: ${str.tostring(totalSessions)} (${cfg.sessionInput})`, DATA, "center");
    nextRow = 13;
    if (showTrail) {
      nextRow += 1;
      cell(0, nextRow, `Cumulative Trail Profit: ${str.tostring(totalProfit, "#.##")}`, DATA, "center");
      nextRow += 1;
    }
    if (cfg.showOptimizer) {
      nextRow += 1;
      let bestIdx = 0;
      let maxP = -1e10;
      for (let k = 0; k < 5; k++) {
        if (gt(optProfits[k], maxP)) {
          maxP = optProfits[k];
          bestIdx = k;
        }
      }
      cell(0, nextRow, `Best ATR Mult: ${str.tostring(optMults[bestIdx])} (Profit: ${str.tostring(maxP, "#.##")})`, "#FFD700", "center");
    }
    tables.push({
      position,
      columns: 4,
      rows: rowsTotal,
      cells,
      merges,
      bgColor: BACKGROUND,
      frameColor: BORDERS,
      frameWidth: 1,
      borderWidth: 0
    });
  }
  const gradient = (top, bottom, topColor, bottomColor) => ({
    topValue: top.map((p) => p.value),
    bottomValue: bottom.map((p) => p.value),
    topColor: top.map(() => topColor),
    bottomColor: bottom.map(() => bottomColor)
  });
  const C = (css, transp) => String(color.new(css, transp));
  const closes = bars.map((b) => b.close);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: [
      { plot1: "plot0", plot2: "plot1", options: { title: "Range Fill" }, gradient: gradient(plots.plot0, plots.plot1, C(neutralColor, bgTransp), C(neutralColor, bgTransp)) },
      { plot1: "plot0", plot2: "plot2", options: { title: "Bull Zone 1" }, gradient: gradient(plots.plot2, plots.plot0, C(bullColor, bgTransp + 10), C(bullColor, bgTransp)) },
      { plot1: "plot2", plot2: "plot3", options: { title: "Bull Zone 2" }, gradient: gradient(plots.plot3, plots.plot2, C(bullColor, bgTransp + 5), C(bullColor, bgTransp + 10)) },
      { plot1: "plot3", plot2: "plot4", options: { title: "Bull Zone 3" }, gradient: gradient(plots.plot4, plots.plot3, C(bullColor, bgTransp), C(bullColor, bgTransp + 5)) },
      { plot1: "plot1", plot2: "plot5", options: { title: "Bear Zone 1" }, gradient: gradient(plots.plot1, plots.plot5, C(bearColor, bgTransp), C(bearColor, bgTransp + 10)) },
      { plot1: "plot5", plot2: "plot6", options: { title: "Bear Zone 2" }, gradient: gradient(plots.plot5, plots.plot6, C(bearColor, bgTransp + 10), C(bearColor, bgTransp + 5)) },
      { plot1: "plot6", plot2: "plot7", options: { title: "Bear Zone 3" }, gradient: gradient(plots.plot6, plots.plot7, C(bearColor, bgTransp + 5), C(bearColor, bgTransp)) },
      {
        plot1: "plot8",
        plot2: "plot9",
        options: { title: "Trailing Stop Fill" },
        gradient: { topValue: trailTop, bottomValue: trailBottom, topColor: trailTopColor, bottomColor: trailBottomColor }
      }
    ],
    bgColors,
    boxes,
    // a label with an na price is not drawn
    labels: labels.filter((l) => !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: l.color,
      textColor: WHITE,
      style: l.style,
      size: l.size
    })),
    tables,
    // alertcondition(breakoutUp / breakoutDn), alertcondition(ta.cross(close, u3) / ta.cross(close, d3))
    alerts: alertStates(alertConditions, bars, [upFlags, dnFlags, crossOf(closes, u3s), crossOf(closes, d3s)])
  };
}
function crossOf(a, b) {
  const over = crossedOver(a, b);
  const under = crossedUnder(a, b);
  return over.map((v, i) => v || under[i]);
}
var alertConditions = [
  { id: "alert0", title: "Bullish ORB", message: "Price broke above the opening range." },
  { id: "alert1", title: "Bearish ORB", message: "Price broke below the opening range." },
  { id: "alert2", title: "Target 3 Reached", message: "Price reached the final bullish target." },
  { id: "alert3", title: "Target 3 Reached", message: "Price reached the final bearish target." }
];
var UltimateOpeningRangeBreakout = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  UltimateOpeningRangeBreakout,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
