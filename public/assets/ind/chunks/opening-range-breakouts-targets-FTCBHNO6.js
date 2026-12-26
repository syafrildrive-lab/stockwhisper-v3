import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  sessionFlags
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/opening-range-breakouts-targets.ts
import {
  ta,
  Series,
  color,
  str,
  callsite,
  timeframe,
  time as pineTime,
  line,
  label,
  box,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  showHist: true,
  orTF: "30",
  crTog: false,
  crSesh: "0930-0945",
  tz: "UTC-5",
  sigTog: true,
  useBias: "No Bias",
  sigSize: "Small",
  upSigColor: "#089981",
  downSigColor: "#f23645",
  tTog: true,
  tPer: 50,
  tSrc: "Close",
  tDispType: "Adaptive",
  maTog: false,
  maLen: 20,
  maType: "EMA",
  maColor: "#FF9800",
  // input.color(color.new(c, 60)) is stored with an alpha of 2 decimals
  green: "rgba(8, 153, 129, 0.4)",
  red: "rgba(242, 54, 69, 0.4)",
  greenFill: "rgba(8, 153, 129, 0.2)",
  redFill: "rgba(242, 54, 69, 0.2)",
  orColor: "#787b86",
  orFillColor: "rgba(120, 123, 134, 0.4)",
  tStyle: "___",
  txtSize: "Small"
};
var SIZES = ["Tiny", "Small", "Normal", "Large", "Huge"];
var TIMEZONES = [
  "UTC-10",
  "UTC-8",
  "UTC-7",
  "UTC-6",
  "UTC-5",
  "UTC-4",
  "UTC-3",
  "UTC+0",
  "UTC+1",
  "UTC+2",
  "UTC+3",
  "UTC+3:30",
  "UTC+4",
  "UTC+5",
  "UTC+5:30",
  "UTC+5:45",
  "UTC+6",
  "UTC+6:30",
  "UTC+7",
  "UTC+8",
  "UTC+9",
  "UTC+9:30",
  "UTC+10",
  "UTC+11",
  "UTC+12",
  "UTC+12:45",
  "UTC+13"
];
var inputConfig = [
  {
    id: "showHist",
    type: "bool",
    title: "Show Historical Data",
    defval: true,
    group: "Historical Display",
    tooltip: "Displays All Data from Previous Sessions"
  },
  {
    id: "orTF",
    type: "timeframe",
    title: "Time Period",
    defval: "30",
    group: "Opening Range",
    tooltip: "Sets the Length of Time used for determining Opening Range."
  },
  { id: "crTog", type: "bool", title: "", defval: false, group: "Custom Range", inline: "Custom" },
  { id: "crSesh", type: "session", title: "", defval: "0930-0945", group: "Custom Range", inline: "Custom" },
  { id: "tz", type: "string", title: "", defval: "UTC-5", options: TIMEZONES, group: "Custom Range", inline: "Custom" },
  { id: "sigTog", type: "bool", title: "Show Breakout Signals", defval: true, group: "Breakout Signals" },
  {
    id: "useBias",
    type: "string",
    title: "Signal Bias",
    defval: "No Bias",
    options: ["No Bias", "Daily Bias"],
    group: "Breakout Signals",
    tooltip: "OR Fill Color is directional based on if the current Day/Session ORM is Above or Below the Previous ORM.\nExamples\nNo Bias: Signals Occur Regardless of OR Color\nDaily Bias: Signals do not fire until Target 1 when Breakout is in opposite direction of OR Color."
  },
  { id: "sigSize", type: "string", title: "Signal Size", defval: "Small", options: SIZES, group: "Breakout Signals" },
  { id: "upSigColor", type: "color", title: "Up Color", defval: "#089981", group: "Breakout Signals", inline: "Colors" },
  { id: "downSigColor", type: "color", title: "Down Color", defval: "#f23645", group: "Breakout Signals", inline: "Colors" },
  { id: "tTog", type: "bool", title: "Show Targets", defval: true, group: "Targets" },
  {
    id: "tPer",
    type: "float",
    title: "Target % of Range",
    defval: 50,
    min: 1,
    group: "Targets",
    tooltip: "Uses this % of OR Width to use as the distance for targets."
  },
  {
    id: "tSrc",
    type: "string",
    title: "Target Cross Source",
    defval: "Close",
    options: ["Close", "Highs/Lows"],
    group: "Targets",
    tooltip: "Uses this Source to tell the script when a target is hit in order to draw the next target."
  },
  {
    id: "tDispType",
    type: "string",
    title: "Target Display",
    defval: "Adaptive",
    options: ["Adaptive", "Extended"],
    group: "Targets",
    tooltip: "Adaptive: Displays and hides targets Adaptivly based on the current price.\nExtended: Extends all targets to the current bar and does not hide any targets after generation."
  },
  { id: "maTog", type: "bool", title: "", defval: false, group: "Session Moving Average", inline: "MA" },
  { id: "maLen", type: "int", title: "", defval: 20, group: "Session Moving Average", inline: "MA" },
  {
    id: "maType",
    type: "string",
    title: "",
    defval: "EMA",
    options: ["SMA", "EMA", "RMA", "WMA", "VWMA"],
    group: "Session Moving Average",
    inline: "MA"
  },
  {
    id: "maColor",
    type: "color",
    title: "",
    defval: "#FF9800",
    group: "Session Moving Average",
    inline: "MA",
    tooltip: "Moving average resets on the start of each session (at Opening Range Start)."
  },
  { id: "green", type: "color", title: "\xA0Bull Target Color", defval: "rgba(8, 153, 129, 0.4)", group: "Style", inline: "Bull" },
  { id: "red", type: "color", title: "Bear Target Color", defval: "rgba(242, 54, 69, 0.4)", group: "Style", inline: "Bear" },
  { id: "greenFill", type: "color", title: "\xA0Bull Fill Color", defval: "rgba(8, 153, 129, 0.2)", group: "Style", inline: "Bull" },
  { id: "redFill", type: "color", title: "Bear Fill Color", defval: "rgba(242, 54, 69, 0.2)", group: "Style", inline: "Bear" },
  { id: "orColor", type: "color", title: "\xA0\xA0\u2006OR Levels Color", defval: "#787b86", group: "Style", inline: "Range" },
  {
    id: "orFillColor",
    type: "color",
    title: "OR Highlight Color",
    defval: "rgba(120, 123, 134, 0.4)",
    group: "Style",
    inline: "Range"
  },
  { id: "tStyle", type: "string", title: "Target Style", defval: "___", options: ["___", "- - -", ". . ."], group: "Style" },
  { id: "txtSize", type: "string", title: "Text Size", defval: "Small", options: SIZES, group: "Style" }
];
var plotConfig = [
  // display = maTog ? display.all : display.none: hidden with the default inputs
  { id: "plot0", title: "Moving Average", color: "#FF9800", lineWidth: 1, style: "linebr", display: "none" }
];
var metadata = {
  title: "Opening Range with Breakouts & Targets [LuxAlgo]",
  shortTitle: "LuxAlgo - ORB & Targets",
  overlay: true
};
var MAX_OBJECTS = 500;
var INVIS = "rgba(0, 0, 0, 0)";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf !== "" && timeframe.in_seconds(chartTf) >= timeframe.in_seconds("D")) {
    throw new Error("Timeframe is too High! Please Reduce Timeframe to be Less-Than 1 Day.");
  }
  const useBias = cfg.useBias !== "No Bias";
  const sigSize = cfg.sigSize.toLowerCase();
  const txtSize = cfg.txtSize.toLowerCase();
  const tPer = cfg.tPer * 0.01;
  const maLen = Math.trunc(cfg.maLen);
  const targetStyle = cfg.tStyle === "___" ? "solid" : cfg.tStyle === "- - -" ? "dashed" : "dotted";
  const greenText = String(color.new(cfg.green, 0));
  const redText = String(color.new(cfg.red, 0));
  const orText = String(color.new(cfg.orColor, 0));
  const interval = barInterval(bars);
  const inMs = n > 0 && bars[0].time >= 1e12;
  const MINTICK = mintickOf(chart);
  const tick = (v) => str.tostring(v, "mintick", MINTICK);
  const orSesh = new Array(n).fill(false);
  if (cfg.crTog) {
    const barMs = chartTf !== "" ? timeframe.in_seconds(chartTf) * 1e3 : void 0;
    for (let i = 0; i < n; i++) {
      orSesh[i] = pineTime.inSession(inMs ? bars[i].time : bars[i].time * 1e3, cfg.crSesh, cfg.tz, barMs);
    }
  } else {
    const exchangeFirst = sessionFlags(bars, chart)?.isfirstbar ?? null;
    const day = periodStarts(bars, "D", chart);
    const period = periodStarts(bars, cfg.orTF, chart);
    const daySec = inMs ? 864e5 : 86400;
    const nextDay = day.findIndex((d) => d !== day[0]);
    const firstIsStart = n > 0 && (nextDay < 0 || bars[0].time % daySec <= bars[nextDay].time % daySec);
    let state = false;
    for (let i = 0; i < n; i++) {
      const firstBar = exchangeFirst !== null ? exchangeFirst[i] : i === 0 ? firstIsStart : day[i] !== day[i - 1];
      const newTf = i === 0 || period[i] !== period[i - 1];
      if (firstBar)
        state = true;
      else if (newTf)
        state = false;
      orSesh[i] = state;
    }
  }
  const orStart = orSesh.map((s, i) => s && !(i > 0 && orSesh[i - 1]));
  const sinceStart = callsite.barssince();
  const vLen = orStart.map((s) => {
    const since = sinceStart(s);
    const bsNd = since === 0 ? 1 : since;
    return bsNd < maLen ? bsNd : maLen;
  });
  const closes = bars.map((b) => b.close);
  const toArray = (s) => s.toArray().map((v) => v ?? NaN);
  const vLenSeries = Series.fromArray(bars, vLen);
  let maSeries = null;
  if (cfg.maType === "SMA") {
    maSeries = toArray(ta.sma(Series.fromArray(bars, closes), vLenSeries));
  } else if (cfg.maType === "WMA") {
    maSeries = toArray(ta.wma(Series.fromArray(bars, closes), vLenSeries));
  } else if (cfg.maType === "VWMA") {
    const pv = toArray(ta.sma(Series.fromArray(bars, bars.map((b) => b.close * (b.volume ?? NaN))), vLenSeries));
    const v = toArray(ta.sma(Series.fromArray(bars, bars.map((b) => b.volume ?? NaN)), vLenSeries));
    maSeries = pv.map((x, i) => x / v[i]);
  }
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  let upTargs = [];
  let downTargs = [];
  const signals = [];
  let orToken = false;
  let orh = NaN, orl = NaN, hst = NaN, lst = NaN, prevOrm = NaN;
  let upCount = NaN, downCount = NaN;
  const orBx = varDrawing();
  let dayDir = 0;
  let downCheck = false, upCheck = false;
  let hLn = { ln: null, lab: null };
  let lLn = { ln: null, lab: null };
  const mLn = varDrawing();
  let prevOrmSeries = NaN;
  let ma = NaN;
  const xdownSite = callsite.crossunder();
  const xdown2Site = callsite.crossunder();
  const xdown3Site = callsite.crossunder();
  const xupSite = callsite.crossover();
  const xup2Site = callsite.crossover();
  const xup3Site = callsite.crossover();
  const get1up = (v) => gt(v - Math.floor(v), 0) ? Math.trunc(Math.floor(v) + 1) : Math.trunc(v);
  const targetLabel = (i, y, text, textColor) => label.new(i, y, text, "bar_index", "price", INVIS, "label_left", textColor, txtSize, void 0, tick(y));
  const deleteLine = (o) => {
    if (o)
      line.delete(o);
  };
  const deleteLabel = (o) => {
    if (o)
      label.delete(o);
  };
  const plot0 = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const t = bar.time;
    const { close, high, low } = bar;
    let downSignal = false;
    let upSignal = false;
    const orm = (orh + orl) / 2;
    const orw = Math.abs(orh - orl);
    const hSrc = cfg.tSrc === "Close" ? close : high;
    const lSrc = cfg.tSrc === "Close" ? close : low;
    const sesh = orSesh[i];
    const orEnd = i > 0 && orSesh[i - 1] && !sesh;
    if (orStart[i]) {
      for (const targ of upTargs) {
        if (!cfg.showHist)
          deleteLine(targ.ln);
        deleteLabel(targ.lab);
      }
      for (const targ of downTargs) {
        if (!cfg.showHist)
          deleteLine(targ.ln);
        deleteLabel(targ.lab);
      }
      if (!cfg.showHist) {
        for (const lab of signals)
          deleteLabel(lab);
        if (orBx.value)
          box.delete(orBx.value);
        deleteLine(hLn.ln);
        deleteLine(lLn.ln);
        deleteLine(mLn.value);
      }
      deleteLabel(hLn.lab);
      deleteLabel(lLn.lab);
      upTargs = [];
      downTargs = [];
      orh = high;
      orl = low;
      prevOrm = prevOrmSeries;
      upCount = 0;
      downCount = 0;
      upCheck = true;
      downCheck = true;
      orBx.value = box.new(i, high, i, low, void 0, 0, void 0, void 0, "bar_index", cfg.orFillColor);
      orToken = false;
    }
    if (sesh) {
      if (gt(high, orh))
        orh = high;
      if (lt(low, orl))
        orl = low;
      if (orBx.value) {
        box.set_top(orBx.value, orh);
        box.set_bottom(orBx.value, orl);
        box.set_right(orBx.value, i);
      }
      if (Math.abs(orh - orl) > EPS)
        orToken = true;
    }
    if (orEnd && orToken) {
      const hLine = line.new(i, orh, i, orh, "bar_index", "none", cfg.orColor);
      hLn = { ln: hLine, lab: targetLabel(i, orh, "ORH", orText) };
      const lLine = line.new(i, orl, i, orl, "bar_index", "none", cfg.orColor);
      lLn = { ln: lLine, lab: targetLabel(i, orl, "ORL", orText) };
      mLn.value = line.new(i, orm, i, orm, "bar_index", "none", cfg.orColor, "dashed");
      hst = orh + orw * tPer;
      lst = orl - orw * tPer;
      dayDir = gt(orm, prevOrm) ? 1 : lt(orm, prevOrm) ? -1 : 0;
      linefill.new(hLine, lLine, dayDir === 1 ? cfg.greenFill : dayDir === -1 ? cfg.redFill : INVIS);
    }
    if (!sesh && orToken) {
      if (hLn.ln)
        line.set_x2(hLn.ln, i);
      if (lLn.ln)
        line.set_x2(lLn.ln, i);
      if (hLn.lab)
        label.set_x(hLn.lab, i);
      if (lLn.lab)
        label.set_x(lLn.lab, i);
      if (mLn.value)
        line.set_x2(mLn.value, i);
    }
    if (gt(hSrc, hst))
      hst = hSrc;
    if (lt(lSrc, lst))
      lst = lSrc;
    const step = orw * tPer;
    const upMax = get1up((hst - orh) / step);
    const downMax = get1up((orl - lst) / step);
    const upCurRaw = get1up((hSrc - orh) / step);
    const downCurRaw = get1up((orl - lSrc) / step);
    const upCur = Number.isNaN(upCurRaw) ? NaN : Math.max(0, upCurRaw);
    const downCur = Number.isNaN(downCurRaw) ? NaN : Math.max(0, downCurRaw);
    if (gt(close, orm) && !downCheck)
      downCheck = true;
    const xdown = xdownSite(close, orl);
    const xdown2 = xdown2Site(close, orl - orw * tPer);
    const downCross = useBias ? dayDir !== 1 && xdown || dayDir === 1 && xdown2 : xdown3Site(close, orl);
    if (downCross && downCheck) {
      downSignal = true;
      downCheck = false;
    }
    if (lt(close, orm) && !upCheck)
      upCheck = true;
    const xup = xupSite(close, orh);
    const xup2 = xup2Site(close, orh + orw * tPer);
    const upCross = useBias ? dayDir !== -1 && xup || dayDir === -1 && xup2 : xup3Site(close, orh);
    if (upCross && upCheck) {
      upSignal = true;
      upCheck = false;
    }
    if (!sesh && orToken) {
      if (upCount < upMax && cfg.tTog) {
        if (!Number.isFinite(upMax))
          throw new Error("Opening Range with Breakouts & Targets: the target count is not finite.");
        for (let k = upCount + 1; k <= upMax; k++) {
          const y = orh + orw * tPer * k;
          upTargs.push({
            ln: line.new(i - 1, y, i, y, "bar_index", "none", cfg.green, targetStyle),
            lab: targetLabel(i, y, str.tostring(k), greenText)
          });
          if (k === upMax)
            upCount = upMax;
        }
      }
      if (downCount < downMax && cfg.tTog) {
        if (!Number.isFinite(downMax))
          throw new Error("Opening Range with Breakouts & Targets: the target count is not finite.");
        for (let k = downCount + 1; k <= downMax; k++) {
          const y = orl - orw * tPer * k;
          downTargs.push({
            ln: line.new(i - 1, y, i, y, "bar_index", "none", cfg.red, targetStyle),
            lab: targetLabel(i, y, str.tostring(k), redText)
          });
          if (k === downMax)
            downCount = downMax;
        }
      }
    }
    if (cfg.tDispType === "Extended" && cfg.tTog) {
      for (const targ of [...upTargs, ...downTargs]) {
        if (targ.ln)
          line.set_x2(targ.ln, i);
        if (targ.lab)
          label.set_x(targ.lab, i);
      }
    }
    if (cfg.tDispType === "Adaptive" && cfg.tTog) {
      for (const targ of upTargs) {
        const y1 = line.get_y1(targ.ln);
        if (le(y1, orh + orw * tPer * upCur) && ge(y1, orh + orw * tPer * (upCur - 2))) {
          line.set_x2(targ.ln, i + 1);
          label.set_x(targ.lab, i + 1);
        }
      }
      for (const targ of downTargs) {
        const y1 = line.get_y1(targ.ln);
        if (le(y1, orl - orw * tPer * (downCur - 2)) && ge(y1, orl - orw * tPer * downCur)) {
          line.set_x2(targ.ln, i + 1);
          label.set_x(targ.lab, i + 1);
        }
      }
    }
    if (cfg.maType === "EMA") {
      const k = 2 / (vLen[i] + 1);
      ma = close * k + (Number.isNaN(ma) ? 0 : ma) * (1 - k);
    } else if (cfg.maType === "RMA") {
      const a = 1 / vLen[i];
      ma = a * close + (1 - a) * (Number.isNaN(ma) ? 0 : ma);
    } else if (maSeries) {
      ma = maSeries[i];
    }
    plot0.push({ time: t, value: orStart[i] || !Number.isFinite(ma) ? NaN : ma, color: cfg.maColor });
    if (upSignal && cfg.sigTog) {
      signals.push(label.new(i, orl, "\n\u25B2", "bar_index", "price", INVIS, "label_center", cfg.upSigColor, sigSize));
    }
    if (downSignal && cfg.sigTog) {
      signals.push(label.new(i, orh, "\u25BC\n", "bar_index", "price", INVIS, "label_center", cfg.downSigColor, sigSize));
    }
    prevOrmSeries = orm;
  }
  setDrawingBar(null);
  const T = (x) => barTime(bars, x, interval);
  const outLines = /* @__PURE__ */ new Map();
  for (const l of line.all()) {
    outLines.set(l, {
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      ...l.style !== void 0 && l.style !== "solid" ? { style: l.style } : {}
    });
  }
  const boxes = box.all().map((b) => ({
    time1: T(b.left),
    price1: b.top,
    time2: T(b.right),
    price2: b.bottom,
    bgColor: String(b.bgcolor),
    borderWidth: b.border_width ?? 1
  }));
  const labels = label.all().map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    ...l.tooltip !== void 0 ? { tooltip: l.tooltip } : {},
    style: l.style,
    color: String(l.color),
    textColor: String(l.textcolor),
    size: l.size
  }));
  const linefills = [];
  for (const f of linefill.all()) {
    const line1 = outLines.get(f.line1);
    const line2 = outLines.get(f.line2);
    if (line1 && line2)
      linefills.push({ line1, line2, color: String(f.color) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    lines: [...outLines.values()],
    boxes,
    labels,
    linefills
  };
}
var OpeningRangeBreakoutsTargets = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OpeningRangeBreakoutsTargets,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
