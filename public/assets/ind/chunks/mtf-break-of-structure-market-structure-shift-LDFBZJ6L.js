import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";

// src/community/mtf-break-of-structure-market-structure-shift.ts
import {
  ta,
  Series,
  color,
  str,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  timeframe,
  mapToChart
} from "oakscriptjs";
var hasAlertFunction = true;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var defaultInputs = {
  hideAllMs: true,
  hideAllBreaks: false,
  showOnlyOnLowerTimeframes: true,
  tf1UseBosPlot: true,
  tf1UseMssPlot: true,
  tf1ChartFeature: false,
  tf1UseHighLow: false,
  tf1DisplayPivots: true,
  tf1DisplayTimeframe: true,
  tf1BosAlert: true,
  tf1MssAlert: true,
  tf1Multip: 2,
  tf1Period: "Hour",
  tf1SwingLength: 7,
  tf1LineType: "Solid",
  tf1LineWidth: 2,
  tf1TextSize: "Small",
  tf1BulBosCol: GREEN,
  tf1BearBosCol: RED,
  tf1BulMsCol: WHITE,
  tf1BearMsCol: WHITE,
  tf2UseBosPlot: true,
  tf2UseMssPlot: true,
  tf2ChartFeature: true,
  tf2UseHighLow: false,
  tf2DisplayPivots: true,
  tf2DisplayTimeframe: true,
  tf2BosAlert: true,
  tf2MssAlert: true,
  tf2Multip: 2,
  tf2Period: "Hour",
  tf2SwingLength: 7,
  tf2LineType: "Dashed",
  tf2LineWidth: 1,
  tf2TextSize: "Small",
  tf2BulBosCol: GREEN,
  tf2BearBosCol: RED,
  tf2BulMsCol: WHITE,
  tf2BearMsCol: WHITE,
  tf3UseBosPlot: true,
  tf3UseMssPlot: true,
  tf3ChartFeature: false,
  tf3UseHighLow: false,
  tf3DisplayPivots: false,
  tf3DisplayTimeframe: false,
  tf3BosAlert: true,
  tf3MssAlert: true,
  tf3Multip: 1,
  tf3Period: "Hour",
  tf3SwingLength: 7,
  tf3LineType: "Dotted",
  tf3LineWidth: 1,
  tf3TextSize: "Small",
  tf3BulBosCol: GREEN,
  tf3BearBosCol: RED,
  tf3BulMsCol: WHITE,
  tf3BearMsCol: WHITE
};
var GENERAL = "-------General Settings-------";
var PERIODS = ["Minute", "Hour", "Day", "Week", "Month"];
var LINE_TYPES = ["Solid", "Dashed", "Dotted"];
var TEXT_SIZES = ["Normal", "Tiny", "Small", "Large", "Huge", "Auto"];
function timeframeInputs(k) {
  const d = defaultInputs;
  const group = `-------Timeframe ${k} Settings--------`;
  const id = (name) => `tf${k}${name}`;
  const def = (name) => d[id(name)];
  const msBul = k === 1 ? "Bullish Text MS Color" : "Bullish MS Color";
  const msBear = k === 1 ? "Bearish Text MS Color" : "Bearish MS Color";
  return [
    { id: id("UseBosPlot"), type: "bool", title: `Show TF ${k} BOS Plots`, defval: def("UseBosPlot"), group },
    { id: id("UseMssPlot"), type: "bool", title: `Show TF ${k} MSS Plots`, defval: def("UseMssPlot"), group },
    { id: id("ChartFeature"), type: "bool", title: "Set Timeframe to Chart", defval: def("ChartFeature"), group },
    { id: id("UseHighLow"), type: "bool", title: "Use High/Low for Bos & Mss", defval: def("UseHighLow"), group },
    { id: id("DisplayPivots"), type: "bool", title: "Display Market Structure", defval: def("DisplayPivots"), group },
    { id: id("DisplayTimeframe"), type: "bool", title: "Display Timeframe", defval: def("DisplayTimeframe"), group },
    { id: id("BosAlert"), type: "bool", title: `Use TF ${k} BOS Alert`, defval: def("BosAlert"), group },
    { id: id("MssAlert"), type: "bool", title: `Use TF ${k} MSS Alert`, defval: def("MssAlert"), group },
    { id: id("Multip"), type: "int", title: `Timeframe ${k}`, defval: def("Multip"), min: 1, max: 1440, group, inline: `T${k}` },
    { id: id("Period"), type: "string", title: "", defval: def("Period"), options: PERIODS, group, inline: `T${k}` },
    { id: id("SwingLength"), type: "int", title: "Swing Length", defval: def("SwingLength"), min: 1, group },
    { id: id("LineType"), type: "string", title: "Border Type", defval: def("LineType"), options: LINE_TYPES, group },
    { id: id("LineWidth"), type: "int", title: "Line Width", defval: def("LineWidth"), group },
    { id: id("TextSize"), type: "string", title: "Text Size", defval: def("TextSize"), options: TEXT_SIZES, group },
    { id: id("BulBosCol"), type: "color", title: "Bullish Bos/Mss Color", defval: def("BulBosCol"), group, inline: `TF ${k} Color` },
    { id: id("BearBosCol"), type: "color", title: "Bearish Bos/Mss Color", defval: def("BearBosCol"), group, inline: `TF ${k} Color` },
    { id: id("BulMsCol"), type: "color", title: msBul, defval: def("BulMsCol"), group, inline: `TF ${k} Ms Color` },
    { id: id("BearMsCol"), type: "color", title: msBear, defval: def("BearMsCol"), group, inline: `TF ${k} Ms Color` }
  ];
}
var inputConfig = [
  { id: "hideAllMs", type: "bool", title: "Hide all Market Structure", defval: true, group: GENERAL },
  { id: "hideAllBreaks", type: "bool", title: "Hide all Structure Breaks", defval: false, group: GENERAL },
  { id: "showOnlyOnLowerTimeframes", type: "bool", title: "Show Structure only on a lower Timeframe", defval: true, group: GENERAL },
  ...timeframeInputs(1),
  ...timeframeInputs(2),
  ...timeframeInputs(3)
];
var plotConfig = [];
var metadata = {
  title: "Multi Timeframe Break of Structure(BOS) & Market Structure Shift(MSS)",
  shortTitle: "MTF BOS & MSS",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  const tfi = timeframe.info(chartTf === "" ? "1D" : chartTf);
  const m = tfi.multiplier;
  const transparent = String(color.new(WHITE, 100));
  const settings = [1, 2, 3].map((k) => {
    const c = cfg;
    const get = (name) => c[`tf${k}${name}`];
    return {
      useBosPlot: get("UseBosPlot"),
      useMssPlot: get("UseMssPlot"),
      chartFeature: get("ChartFeature"),
      useHighLow: get("UseHighLow"),
      displayPivots: get("DisplayPivots"),
      displayTimeframe: get("DisplayTimeframe"),
      bosAlert: get("BosAlert"),
      mssAlert: get("MssAlert"),
      multip: get("Multip"),
      period: get("Period"),
      swingLength: get("SwingLength"),
      lineType: get("LineType"),
      lineWidth: get("LineWidth"),
      textSize: get("TextSize"),
      bulBosCol: get("BulBosCol"),
      bearBosCol: get("BearBosCol"),
      bulMsCol: get("BulMsCol"),
      bearMsCol: get("BearMsCol")
    };
  });
  const tfString = (p, tm) => p === "Minute" ? `${tm}` : p === "Hour" ? `${tm * 60}` : p === "Day" ? `${tm}D` : p === "Week" ? `${tm}W` : `${tm}M`;
  const tfDisplay = (s) => {
    if (!s.chartFeature) {
      const suffix = { Minute: "Min", Hour: "H", Day: "D", Week: "W", Month: "M" }[s.period];
      return `${s.multip}${suffix}`;
    }
    if (tfi.isminutes && m % 60 !== 0)
      return `${m}Min`;
    if (tfi.isminutes && m % 60 === 0)
      return `${str.tostring(m / 60)}H`;
    if (tfi.isdaily)
      return `${m}D`;
    if (tfi.isweekly)
      return `${m}W`;
    if (tfi.ismonthly)
      return `${m}M`;
    return "";
  };
  const msDisplay = (s) => {
    const { period: p, multip: tm, swingLength: sl } = s;
    if (s.chartFeature)
      return sl;
    const mins = tfi.isminutes;
    if (p === "Month" && mins && m % 60 === 0 && eq(24 * 5 * 5 / (tm * 1440 * 5 * 5 / m) * 60, m))
      return tm * 1440 * 5 * 5 / m * sl;
    if (p === "Month" && tfi.isweekly && eq(5 / (tm * 1440 * 5 / m) * 1440, m))
      return tm * 1440 * 5 / 1440 * sl;
    if (p === "Month" && tfi.isdaily && eq(5 * 5 / (tm * 1440 * 5 * 5 / m) * 1440, m))
      return tm * 1440 * 5 * 5 / 1440 * sl;
    if (tfi.ismonthly && m === tm && p === "Month")
      return sl;
    if (p === "Week" && mins && m % 60 === 0 && eq(24 * 5 / (tm * 1440 * 5 / m) * 60, m))
      return tm * 1440 * 5 / m * sl;
    if (p === "Week" && tfi.isdaily && eq(5 / (tm * 1440 * 5 / m) * 1440, m))
      return tm * 1440 * 5 / 1440 * sl;
    if (tfi.isweekly && m === tm && p === "Week")
      return sl;
    if (p === "Day" && mins && m % 60 === 0 && eq(24 / (tm * 1440 / m) * 60, m))
      return tm * 1440 / m * sl;
    if (tfi.isdaily && m === tm && p === "Day")
      return sl;
    if (mins && m % 60 !== 0 && p === "Minute" && tm === m)
      return sl;
    if (mins && m % 60 !== 0 && p === "Minute" && tm !== m)
      return tm / 60 * 60 / m * sl;
    if (mins && m % 60 !== 0 && p === "Hour" && tm !== m)
      return tm * 60 / 60 * 60 / m * sl;
    if (mins && m % 60 !== 0 && p === "Hour" && tm === m && m * 60 === 60)
      return tm * 60 / 60 * 60 / m * sl;
    if (mins && m % 60 !== 0 && p === "Day" && tm !== m)
      return tm * 1440 / 60 * 60 / m * sl;
    if (mins && m % 60 === 0 && p === "Hour" && tm * 60 === m)
      return sl;
    if (mins && m % 60 === 0 && p === "Hour" && tm * 60 !== m)
      return tm * 60 / m * sl;
    return NaN;
  };
  const structureControl = (s) => {
    if (s.chartFeature || !cfg.showOnlyOnLowerTimeframes)
      return true;
    const { period: p, multip: tm } = s;
    const { isminutes: mins, isdaily: d, isweekly: w, ismonthly: mo } = tfi;
    if (p === "Minute" && tm < m && mins)
      return false;
    if (p === "Minute" && tm >= m && mins)
      return true;
    if (p === "Minute" && (d || w || mo))
      return false;
    if (p === "Hour" && tm * 60 < m && mins)
      return false;
    if (p === "Hour" && tm * 60 >= m && mins)
      return true;
    if (p === "Hour" && (d || w || mo))
      return false;
    if (p === "Day" && d || mins)
      return true;
    if (p === "Week" && w || d || mins)
      return true;
    if (p === "Month" && mo || w || d || mins)
      return true;
    return false;
  };
  const lineStyle = (t) => t === "Dashed" ? "dashed" : t === "Dotted" ? "dotted" : "solid";
  const textSize = (t) => t.toLowerCase();
  const times = bars.map((b) => b.time);
  const timeAt = (i, k) => {
    if (isNaN(k))
      return times[i];
    const j = i - Math.trunc(k);
    return j >= 0 ? times[j] : NaN;
  };
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const alertCalls = [];
  const marketStructure = (s, k) => {
    const tf = s.chartFeature || chartTf === "" ? chartTf : tfString(s.period, s.multip);
    const control = structureControl(s);
    const display = tfDisplay(s);
    const offset = msDisplay(s);
    const size = textSize(s.textSize);
    const style = lineStyle(s.lineType);
    const showsLabels = s.displayTimeframe && s.displayPivots && !cfg.hideAllMs;
    const showsBreaks = s.displayTimeframe && !cfg.hideAllBreaks && control;
    let sh;
    let sl;
    let highClose;
    let lowClose;
    const len = s.swingLength;
    const pivots = (src) => ({
      ph: ta.pivothigh(Series.fromBars(src, "high"), len, len).toArray().map((v) => v ?? NaN),
      pl: ta.pivotlow(Series.fromBars(src, "low"), len, len).toArray().map((v) => v ?? NaN)
    });
    const sameTf = tf === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
    if (sameTf) {
      const p = pivots(bars);
      sh = p.ph;
      sl = p.pl;
      highClose = bars.map((b) => s.useHighLow ? b.high : b.close);
      lowClose = bars.map((b) => s.useHighLow ? b.low : b.close);
    } else if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
      if (showsLabels || showsBreaks) {
        throw new Error(`MTF BOS & MSS: timeframe ${k} ("${tf}") is lower than the chart timeframe "${chartTf}": its bars inside each chart bar are not in the chart bars (choose a timeframe at or above the chart timeframe, or hide its structure)`);
      }
      return null;
    } else {
      const sec = higherTimeframeBars(bars, tf, chart);
      const p = pivots(sec.htf);
      sh = mapToChart(p.ph, sec.group, sec.latest, false, true);
      sl = mapToChart(p.pl, sec.group, sec.latest, false, true);
      highClose = mapToChart(sec.htf.map((b) => s.useHighLow ? b.high : b.close), sec.group, sec.latest, false, false);
      lowClose = mapToChart(sec.htf.map((b) => s.useHighLow ? b.low : b.close), sec.group, sec.latest, false, false);
    }
    let prevHigh = NaN;
    let prevLow = NaN;
    let prevHighHist = NaN;
    let prevLowHist = NaN;
    let prevHighTimeHist = 0;
    let prevLowTimeHist = 0;
    let highPresent = false;
    let lowPresent = false;
    let prevBreakoutType = 0;
    let sinceHigh = NaN;
    let sinceLow = NaN;
    let highCountVar = 0;
    let lowCountVar = 0;
    return (i) => {
      let hh = false;
      let lh = false;
      let hl = false;
      let ll = false;
      let prevHighTime = 0;
      let prevLowTime = 0;
      let highBroken = false;
      let lowBroken = false;
      let endHighTime = 0;
      let endLowTime = 0;
      if (!isNaN(sh[i])) {
        if (ge(sh[i], prevHigh))
          hh = true;
        else
          lh = true;
        prevHigh = sh[i];
        prevHighTime = ne(prevHigh, prevHighHist) ? timeAt(i, offset) : prevHighTimeHist;
        highPresent = true;
      }
      if (!isNaN(sl[i])) {
        if (ge(sl[i], prevLow))
          hl = true;
        else
          ll = true;
        prevLow = sl[i];
        prevLowTime = ne(prevLow, prevLowHist) ? timeAt(i, offset) : prevLowTimeHist;
        lowPresent = true;
      }
      if (gt(highClose[i], prevHigh) && highPresent) {
        highBroken = true;
        highPresent = false;
        endHighTime = times[i];
      }
      if (lt(lowClose[i], prevLow) && lowPresent) {
        lowBroken = true;
        lowPresent = false;
        endLowTime = times[i];
      }
      if (showsLabels) {
        const swing = (time, price, text, up, css) => {
          label.new(time, price, `${text} 
${display}`, "bar_time", "price", transparent, up ? "label_up" : "label_down", css, size);
        };
        if (hh)
          swing(prevHighTime, prevHigh, "HH", false, s.bulMsCol);
        if (hl)
          swing(prevLowTime, prevLow, "HL", true, s.bulMsCol);
        if (lh)
          swing(prevHighTime, prevHigh, "LH", false, s.bearMsCol);
        if (ll)
          swing(prevLowTime, prevLow, "LL", true, s.bearMsCol);
      }
      sinceHigh = hh || lh ? 0 : sinceHigh + 1;
      sinceLow = hl || ll ? 0 : sinceLow + 1;
      const highCount = sinceHigh + offset;
      const lowCount = sinceLow + offset;
      if (!isNaN(highCount) && highCount >= 0)
        highCountVar = Math.floor(highCount);
      if (!isNaN(lowCount) && lowCount >= 0)
        lowCountVar = Math.floor(lowCount);
      const brk = (price, endTime, bullish) => {
        const count = bullish ? highCountVar : lowCountVar;
        const kind = (bullish ? prevBreakoutType === 1 : prevBreakoutType === -1) ? "BOS" : (bullish ? prevBreakoutType === -1 : prevBreakoutType === 1) ? "MSS" : "";
        if (kind === "BOS" && s.useBosPlot || kind === "MSS" && s.useMssPlot) {
          const css = bullish ? s.bulBosCol : s.bearBosCol;
          line.new(timeAt(i, count), price, endTime, price, "bar_time", "none", css, style, s.lineWidth);
          label.new(
            timeAt(i, count / 2),
            price,
            `${kind} 
${display}`,
            "bar_time",
            "price",
            transparent,
            bullish ? "label_down" : "label_up",
            css,
            size
          );
        }
        const against = bullish ? prevBreakoutType === -1 : prevBreakoutType === 1;
        const along = bullish ? prevBreakoutType === 1 : prevBreakoutType === -1;
        const dir = bullish ? "bullish" : "bearish";
        const alertKind = against && s.mssAlert ? "MSS" : along && s.bosAlert ? "BOS" : "";
        if (alertKind) {
          alertCalls.push({ time: times[i], message: `New ${dir} ${alertKind} formed on ${display}`, freq: "once_per_bar_close" });
        }
        prevBreakoutType = bullish ? 1 : -1;
      };
      if (highBroken && showsBreaks)
        brk(prevHigh, endHighTime, true);
      if (lowBroken && showsBreaks)
        brk(prevLow, endLowTime, false);
      prevHighHist = prevHigh;
      prevLowHist = prevLow;
      prevHighTimeHist = prevHighTime;
      prevLowTimeHist = prevLowTime;
    };
  };
  const steps = settings.map((s, j) => marketStructure(s, j + 1));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    for (const step of steps)
      step?.(i);
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a drawing with an na coordinate is not drawn
    lines: line.all().filter((l) => !isNaN(l.x1) && !isNaN(l.x2) && !isNaN(l.y1)).map((l) => ({
      time1: l.x1,
      price1: l.y1,
      time2: l.x2,
      price2: l.y2,
      color: String(l.color),
      width: l.width ?? 1,
      style: l.style
    })),
    labels: label.all().filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: l.x,
      price: l.y,
      text: l.text ?? "",
      color: "transparent",
      textColor: String(l.textcolor),
      style: l.style,
      size: l.size
    })),
    alertCalls
  };
}
var MtfBreakOfStructureMarketStructureShift = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  MtfBreakOfStructureMarketStructureShift,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};
