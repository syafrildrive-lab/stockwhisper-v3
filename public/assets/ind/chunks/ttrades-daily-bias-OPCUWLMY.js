import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ttrades-daily-bias.ts
import { chartSessions, color, periodTime, str, timeframe } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  dStats: true,
  wStats: false,
  biasReason: true,
  bullColor: "#00897B",
  bearColor: "#FF5252",
  dBiasPlot: true,
  wBiasPlot: true,
  dBiasLoc: "Top",
  wBiasLoc: "Bottom",
  beforeRaidColor: "#2962FF",
  afterRaidColor: "#FF5252",
  stopExt: false,
  useDSep: true,
  useWSep: true,
  dSep: "rgba(54, 58, 69, 0.2)",
  wSep: "rgba(54, 58, 69, 0.7)",
  lineWidth: 1,
  tblShowStats: true,
  tblLoc: "Top Right",
  tblSize: "Normal"
};
var G_VIS = "Bias";
var G_PLT = "Plotting";
var G_STY = "Style";
var G_TBL = "Table";
var POSITIONS = ["Bottom Center", "Bottom Left", "Bottom Right", "Middle Center", "Middle Left", "Middle Right", "Top Center", "Top Left", "Top Right"];
var inputConfig = [
  { id: "dStats", type: "bool", title: "Daily Bias", defval: true, group: G_VIS, tooltip: "Apply TTrades bias concepts to the 1 Day timeframe" },
  { id: "wStats", type: "bool", title: "Weekly Bias", defval: false, group: G_VIS, tooltip: "Apply TTrades bias concepts to the 1 Week timeframe" },
  { id: "biasReason", type: "bool", title: "Show Bias Reasoning", defval: true, group: G_VIS, tooltip: "Show the reason why a given bias is being established" },
  { id: "bullColor", type: "color", title: "Bull / Bear Bias Colors", defval: "#00897B", inline: "COLOR", group: G_PLT },
  { id: "bearColor", type: "color", title: "", defval: "#FF5252", inline: "COLOR", group: G_PLT },
  { id: "dBiasPlot", type: "bool", title: "Plot Daily Bias", defval: true, inline: "DBIAS", group: G_PLT },
  { id: "wBiasPlot", type: "bool", title: "Plot Weekly Bias", defval: true, inline: "WBIAS", group: G_PLT },
  { id: "dBiasLoc", type: "string", title: "", defval: "Top", options: ["Top", "Bottom"], inline: "DBIAS", group: G_PLT },
  { id: "wBiasLoc", type: "string", title: "", defval: "Bottom", options: ["Top", "Bottom"], inline: "WBIAS", group: G_PLT },
  {
    id: "beforeRaidColor",
    type: "color",
    title: "Before / After Hit Colors",
    defval: "#2962FF",
    inline: "HIT",
    group: G_STY,
    tooltip: "All previous high and low lines will start out as this color"
  },
  {
    id: "afterRaidColor",
    type: "color",
    title: "",
    defval: "#FF5252",
    inline: "HIT",
    group: G_STY,
    tooltip: "Once a previous high or low line is reached, it will become this color"
  },
  {
    id: "stopExt",
    type: "bool",
    title: "Stop Extending Lines After Hit",
    defval: false,
    group: G_STY,
    tooltip: "Once a previous high or low line is reached, its line will stop extending"
  },
  { id: "useDSep", type: "bool", title: "Day Separator", defval: true, inline: "DSEP", group: G_STY },
  { id: "useWSep", type: "bool", title: "Week Separator", defval: true, inline: "WSEP", group: G_STY },
  { id: "dSep", type: "color", title: "", defval: "rgba(54, 58, 69, 0.2)", inline: "DSEP", group: G_STY },
  { id: "wSep", type: "color", title: "", defval: "rgba(54, 58, 69, 0.7)", inline: "WSEP", group: G_STY },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 1, group: G_STY },
  {
    id: "tblShowStats",
    type: "bool",
    title: "Show Statistics",
    defval: true,
    group: G_TBL,
    tooltip: "Show statistics on bias accuracy\n\nSuccess Rate: how often has price successfully reached the assigned draw on liquidity?\n\nClose Thru Rate: from the number of times that price reached the assigned draw on liquidity, how often did it close through that level?\n\nSample Size: the total number of times that a given bias was assigned"
  },
  { id: "tblLoc", type: "string", title: "Position", defval: "Top Right", options: POSITIONS, group: G_TBL },
  { id: "tblSize", type: "string", title: "Size", defval: "Normal", options: ["Auto", "Tiny", "Small", "Normal", "Large", "Huge"], group: G_TBL }
];
var plotConfig = [
  { id: "plot0", title: "Daily Bias", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot1", title: "Weekly Bias", color: "transparent", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "TTrades Daily Bias [TFO]",
  shortTitle: "TTrades Daily Bias [TFO]",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var newInfo = () => ({
  ph: NaN,
  pl: NaN,
  ch: NaN,
  cl: NaN,
  co: NaN,
  pUp: false,
  bias: 0,
  biasPh: 0,
  biasPl: 0,
  hitPh: 0,
  hitPl: 0,
  closePh: 0,
  closePl: 0
});
var newLevels = () => ({ ph: -1, pl: -1, hitPh: false, hitPl: false, phTime2: NaN, plTime2: NaN, phColor: "", plColor: "" });
var kept = (count) => count + 1 > MAX_OBJECTS + 5 ? MAX_OBJECTS : count + 1;
function calendarContext(bars, chart) {
  if (!hasCalendar(chart) || bars.length === 0)
    return null;
  const tf = chartTimeframe(bars, chart);
  if (tf === "")
    return null;
  const context = {
    timeframe: tf,
    timezone: chart.timezone,
    session: chart.session,
    regularSession: chart.regularSession,
    timeUnit: bars[0].time >= 1e12 ? "ms" : "s"
  };
  try {
    chartSessions(context);
    periodTime(bars[0].time, "1D", context);
  } catch {
    return null;
  }
  return context;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const daySeconds = timeframe.in_seconds("D");
  const weekSeconds = timeframe.in_seconds("W");
  let chartFg = "";
  let chartBg = "";
  let unit = 1;
  let tfSeconds = NaN;
  let canPlotD = false;
  let canPlotW = false;
  let cal = null;
  let calSessions = null;
  let calUnit = 1;
  let ms = false;
  const addLine = (s, line) => {
    s.lines.push(line);
    s.vars.lineCount = kept(s.vars.lineCount);
    return s.lines.length - 1;
  };
  const addLabel = (s, label) => {
    s.labels.push(label);
    s.vars.labelCount = kept(s.vars.labelCount);
  };
  const periodChange = (s, bars, i, tf) => {
    if (cal) {
      const starts = tf === "D" ? s.dayStarts : s.weekStarts;
      const b = bars[i];
      const t = periodTime(b.time, tf, cal);
      starts[i] = !Number.isNaN(t) ? t / calUnit : i > 0 && calSessions.stray(b.time * calUnit) ? starts[i - 1] : b.time;
      return i > 0 && starts[i] !== starts[i - 1];
    }
    if (i === 0)
      return false;
    const key = (time) => {
      const t = ms ? time : time * 1e3;
      const day = Math.floor(t / 864e5) * 864e5;
      if (tf === "D")
        return day;
      return day - (new Date(day).getUTCDay() + 6) % 7 * 864e5;
    };
    return key(bars[i].time) !== key(bars[i - 1].time);
  };
  const alertCall = (s, bars, i, message) => {
    s.alertCalls.push({ time: bars[i].time, message, freq: "once_per_bar" });
  };
  const handleBias = (s, bars, info, tf, i) => {
    const canPlot = tf === "D" ? canPlotD : canPlotW;
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    let txt;
    if (gt(prevClose, info.ph)) {
      if (info.bias === 1)
        info.closePh += 1;
      info.bias = 1;
      txt = `Close Above P${tf}H
Bias P${tf}H`;
    } else if (gt(info.pl, prevClose)) {
      if (info.bias === -1)
        info.closePl += 1;
      info.bias = -1;
      txt = `Close Below P${tf}L
Bias P${tf}L`;
    } else if (gt(info.ph, prevClose) && gt(prevClose, info.pl) && gt(info.ch, info.ph) && gt(info.cl, info.pl)) {
      info.bias = -1;
      txt = `Failed to Close Above P${tf}H
Bias P${tf}L`;
    } else if (gt(prevClose, info.pl) && gt(info.ph, prevClose) && gt(info.ph, info.ch) && gt(info.pl, info.cl)) {
      info.bias = 1;
      txt = `Failed to Close Below P${tf}L
Bias P${tf}H`;
    } else if (ge(info.ph, info.ch) && ge(info.cl, info.pl)) {
      info.bias = info.pUp ? 1 : -1;
      txt = `Close Inside
Bias P${tf}${info.pUp ? "H" : "L"}`;
    } else {
      info.bias = 0;
      txt = "Outside Bar but Closed Inside\nNo Bias";
    }
    if (cfg.biasReason && canPlot) {
      addLabel(s, {
        time: bars[i].time,
        price: tf === "D" ? info.cl : info.ch,
        text: txt,
        textColor: chartFg,
        color: chartBg,
        style: tf === "D" ? "label_up" : "label_down"
      });
    }
    if (info.bias === 1) {
      info.biasPh += 1;
      alertCall(s, bars, i, `Bias P${tf}H`);
    } else if (info.bias === -1) {
      info.biasPl += 1;
      alertCall(s, bars, i, `Bias P${tf}L`);
    }
  };
  const updateInfo = (s, bars, info, tf, isNew, i) => {
    const bar = bars[i];
    if (isNew && !Number.isNaN(info.ch)) {
      handleBias(s, bars, info, tf, i);
      info.pUp = i > 0 && ge(bars[i - 1].close, info.co);
      info.ph = info.ch;
      info.pl = info.cl;
      info.ch = bar.high;
      info.cl = bar.low;
      info.co = bar.open;
    }
    if (Number.isNaN(info.ch)) {
      info.ch = bar.low;
    } else {
      info.ch = Math.max(bar.high, info.ch);
      info.cl = Number.isNaN(info.cl) ? NaN : Math.min(bar.low, info.cl);
    }
  };
  const withState = (line, time2, lineColor) => line.time2 === time2 && line.color === lineColor ? line : { ...line, time2, color: lineColor };
  const updateLines = (s, bars, levels, info, tf, isNew, i) => {
    const bar = bars[i];
    const canPlot = tf === "D" ? canPlotD : canPlotW;
    let hitHigh = false;
    let hitLow = false;
    if (isNew) {
      if (levels.ph >= 0)
        s.lines[levels.ph] = withState(s.lines[levels.ph], levels.phTime2, levels.phColor);
      if (levels.pl >= 0)
        s.lines[levels.pl] = withState(s.lines[levels.pl], levels.plTime2, levels.plColor);
      const right = bar.time + (tf === "D" ? daySeconds : weekSeconds) * unit;
      const lineColor = canPlot ? cfg.beforeRaidColor : "transparent";
      const make = (y) => addLine(s, {
        time1: bar.time,
        price1: y,
        time2: right,
        price2: y,
        color: lineColor,
        style: tf === "D" ? "solid" : "dashed",
        width: cfg.lineWidth
      });
      levels.ph = make(info.ph);
      levels.pl = make(info.pl);
      levels.hitPh = false;
      levels.hitPl = false;
      levels.phTime2 = right;
      levels.plTime2 = right;
      levels.phColor = lineColor;
      levels.plColor = lineColor;
    }
    if (levels.ph >= 0 && levels.pl >= 0) {
      if (ge(bar.high, s.lines[levels.ph].price1) && !levels.hitPh) {
        if (cfg.stopExt)
          levels.phTime2 = bar.time;
        if (info.bias === 1)
          info.hitPh += 1;
        levels.hitPh = true;
        if (canPlot)
          levels.phColor = cfg.afterRaidColor;
        hitHigh = true;
        alertCall(s, bars, i, `Hit P${tf}H`);
      }
      if (ge(s.lines[levels.pl].price1, bar.low) && !levels.hitPl) {
        if (cfg.stopExt)
          levels.plTime2 = bar.time;
        if (info.bias === -1)
          info.hitPl += 1;
        levels.hitPl = true;
        if (canPlot)
          levels.plColor = cfg.afterRaidColor;
        hitLow = true;
        alertCall(s, bars, i, `Hit P${tf}L`);
      }
    }
    return [hitHigh, hitLow];
  };
  const biasColor = (bias) => bias === 1 ? cfg.bullColor : bias === -1 ? cfg.bearColor : void 0;
  return {
    // the chart timeframe comes from the bar gaps (or the context), the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      chartFg = foregroundColorOf(chart);
      chartBg = backgroundColorOf(chart);
      ms = bars.length > 0 && bars[0].time >= 1e12;
      unit = ms ? 1e3 : 1;
      const chartTf = chartTimeframe(bars, chart);
      tfSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
      canPlotD = tfSeconds < daySeconds;
      canPlotW = tfSeconds < weekSeconds;
      cal = calendarContext(bars, chart);
      calSessions = cal ? chartSessions(cal).bars : null;
      calUnit = ms ? 1 : 1e3;
      const s = {
        dayStarts: [],
        weekStarts: [],
        lines: [],
        labels: [],
        markers: [],
        alertCalls: [],
        // alertcondition flags, in the original's order
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        dBias: [],
        wBias: [],
        steps: [],
        vars: { dInfo: newInfo(), wInfo: newInfo(), dLevels: newLevels(), wLevels: newLevels(), lineCount: 0, labelCount: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.lines, s.labels, s.markers, s.alertCalls, ...s.times];
      s.series = [s.dayStarts, s.weekStarts, s.dBias, s.wBias, ...s.flags];
      return s;
    },
    copyVars: (v) => ({ ...v, dInfo: { ...v.dInfo }, wInfo: { ...v.wInfo }, dLevels: { ...v.dLevels }, wLevels: { ...v.wLevels } }),
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const { dInfo, wInfo } = v;
      const newDay = periodChange(s, bars, i, "D");
      const newWeek = periodChange(s, bars, i, "W");
      if (cfg.useDSep && newDay && canPlotD) {
        addLine(s, { time1: bar.time, price1: bar.high * 1.000001, time2: bar.time, price2: bar.low, color: cfg.dSep, extend: "both", width: cfg.lineWidth });
      }
      if (cfg.useWSep && newWeek && canPlotW) {
        addLine(s, { time1: bar.time, price1: bar.high * 1.000001, time2: bar.time, price2: bar.low, color: cfg.wSep, extend: "both", width: cfg.lineWidth });
      }
      let dHitHigh = false;
      let dHitLow = false;
      let wHitHigh = false;
      let wHitLow = false;
      if (cfg.dStats && tfSeconds <= daySeconds) {
        updateInfo(s, bars, dInfo, "D", newDay, i);
        [dHitHigh, dHitLow] = updateLines(s, bars, v.dLevels, dInfo, "D", newDay, i);
      }
      if (cfg.wStats && tfSeconds <= weekSeconds) {
        updateInfo(s, bars, wInfo, "W", newWeek, i);
        [wHitHigh, wHitLow] = updateLines(s, bars, v.wLevels, wInfo, "W", newWeek, i);
      }
      const f = [
        newDay && dInfo.bias === 1,
        newDay && dInfo.bias === -1,
        newDay && dInfo.bias === 0,
        newWeek && wInfo.bias === 1,
        newWeek && wInfo.bias === -1,
        newWeek && wInfo.bias === 0,
        dHitHigh,
        dHitLow,
        wHitHigh,
        wHitLow
      ];
      for (let k = 0; k < 10; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(bar.time);
      }
      const markers = s.markers;
      if (canPlotD && dHitHigh)
        markers.push({ id: "shape0", time: bar.time, position: "aboveBar", shape: "triangleUp", color: cfg.afterRaidColor, size: "tiny" });
      if (canPlotD && dHitLow)
        markers.push({ id: "shape1", time: bar.time, position: "belowBar", shape: "triangleDown", color: cfg.afterRaidColor, size: "tiny" });
      if (canPlotW && wHitHigh)
        markers.push({ id: "shape2", time: bar.time, position: "aboveBar", shape: "triangleUp", color: cfg.afterRaidColor, size: "tiny" });
      if (canPlotW && wHitLow)
        markers.push({ id: "shape3", time: bar.time, position: "belowBar", shape: "triangleDown", color: cfg.afterRaidColor, size: "tiny" });
      const dCol = biasColor(dInfo.bias);
      if (cfg.dBiasPlot && dCol) {
        markers.push({ id: "shape4", time: bar.time, position: cfg.dBiasLoc === "Top" ? "top" : "bottom", shape: "square", color: dCol, size: "tiny" });
      }
      const wCol = biasColor(wInfo.bias);
      if (cfg.wBiasPlot && wCol) {
        markers.push({ id: "shape5", time: bar.time, position: cfg.wBiasLoc === "Top" ? "top" : "bottom", shape: "square", color: wCol, size: "tiny" });
      }
      s.dBias[i] = { time: bar.time, value: dInfo.bias, color: "transparent" };
      s.wBias[i] = { time: bar.time, value: wInfo.bias, color: "transparent" };
    },
    result(s, bars) {
      const n = bars.length;
      const { dInfo, wInfo, dLevels, wLevels, lineCount, labelCount } = s.vars;
      const position = cfg.tblLoc.toLowerCase().replace(" ", "_");
      const textSize = cfg.tblSize.toLowerCase();
      const cells = [];
      if (n > 0) {
        const cell = (column, row, text, bgColor) => {
          cells.push({ column, row, text, textColor: chartFg, textSize, ...bgColor ? { bgColor } : {} });
        };
        const result = (hit, bias) => `${bias > 0 ? str.tostring(Math.floor(hit / bias * 1e3) / 10) : "0"}%`;
        const cellColor = (bull, info, levels) => {
          if (bull ? info.bias !== 1 : info.bias !== -1)
            return void 0;
          const hit = bull ? levels.hitPh : levels.hitPl;
          return String(color.new(hit ? cfg.afterRaidColor : cfg.beforeRaidColor, 50));
        };
        const rows = (row, tf, info, levels) => {
          cell(0, row, `P${tf}H`, cellColor(true, info, levels));
          cell(0, row + 1, `P${tf}L`, cellColor(false, info, levels));
          if (cfg.tblShowStats) {
            cell(1, row, result(info.hitPh, info.biasPh));
            cell(1, row + 1, result(info.hitPl, info.biasPl));
            cell(2, row, result(info.closePh, info.hitPh));
            cell(2, row + 1, result(info.closePl, info.hitPl));
            cell(3, row, str.tostring(info.biasPh));
            cell(3, row + 1, str.tostring(info.biasPl));
          }
        };
        cell(0, 0, "Bias");
        if (cfg.tblShowStats) {
          cell(1, 0, "Success\nRate");
          cell(2, 0, "Close Thru\nRate");
          cell(3, 0, "Sample\nSize");
        }
        if (cfg.dStats)
          rows(1, "D", dInfo, dLevels);
        if (cfg.wStats)
          rows(3, "W", wInfo, wLevels);
      }
      const first = s.lines.length - lineCount;
      const lines = s.lines.slice(first);
      for (const lv of [dLevels, wLevels]) {
        if (lv.ph >= first)
          lines[lv.ph - first] = withState(lines[lv.ph - first], lv.phTime2, lv.phColor);
        if (lv.pl >= first)
          lines[lv.pl - first] = withState(lines[lv.pl - first], lv.plTime2, lv.plColor);
      }
      const drawnLines = lines.filter((ln) => !Number.isNaN(ln.price1) && !Number.isNaN(ln.price2));
      const drawnLabels = s.labels.slice(s.labels.length - labelCount).filter((lb) => !Number.isNaN(lb.price));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.dBias.slice(), plot1: s.wBias.slice() },
        markers: s.markers.slice(),
        lines: drawnLines,
        labels: drawnLabels,
        tables: [{
          position,
          columns: 20,
          rows: 20,
          bgColor: chartBg,
          frameColor: chartFg,
          frameWidth: 2,
          borderColor: chartFg,
          borderWidth: 1,
          cells
        }],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bias PDH", message: "Bias PDH" },
  { id: "alert1", title: "Bias PDL", message: "Bias PDL" },
  { id: "alert2", title: "No Daily Bias", message: "No Daily Bias" },
  { id: "alert3", title: "Bias PWH", message: "Bias PWH" },
  { id: "alert4", title: "Bias PWL", message: "Bias PWL" },
  { id: "alert5", title: "No Weekly Bias", message: "No Weekly Bias" },
  { id: "alert6", title: "Hit PDH", message: "Hit PDH" },
  { id: "alert7", title: "Hit PDL", message: "Hit PDL" },
  { id: "alert8", title: "Hit PWH", message: "Hit PWH" },
  { id: "alert9", title: "Hit PWL", message: "Hit PWL" }
];
var TtradesDailyBias = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions, hasAlertFunction };
export {
  TtradesDailyBias,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
