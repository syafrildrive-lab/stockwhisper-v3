import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-auto-trend-scouter.ts
import {
  ta,
  taCore,
  taStep,
  getSourceSeries,
  color,
  timeframe,
  str,
  array,
  resample,
  mapToChart
} from "oakscriptjs";
var PAIRS = ["Front", "Mid", "Back"];
var DASHES = ["Solid", "Dashed", "Dotted"];
var GROUPS = ["Long", "Short"];
var LEVELS = [1, 2, 3];
var RATIOS = ["0", "236", "382", "50", "618", "786", "1"];
var sp = (from, to) => Array.from({ length: to - from + 1 }, (_v, k) => String.fromCharCode(from + k)).join("");
var EM = "\u2001";
function trendInputs(t, group, tag, up, down) {
  const n = t === "s1" ? "1" : "2";
  return [
    { id: `${t}TopFrom`, type: "string", title: "Top", defval: "Back", options: PAIRS, group, inline: `${t}topsel` },
    { id: `${t}TopTo`, type: "string", title: "--->", defval: "Mid", options: PAIRS, group, inline: `${t}topsel` },
    { id: `${t}BottomFrom`, type: "string", title: "Bottom", defval: "Back", options: PAIRS, group, inline: `${t}btmsel` },
    { id: `${t}BottomTo`, type: "string", title: "--->", defval: "Mid", options: PAIRS, group, inline: `${t}btmsel` },
    { id: `${t}LineStyle`, type: "string", title: "Lines", defval: "Solid", options: DASHES, group, inline: `t${t}line` },
    { id: `${t}LineWidth`, type: "int", title: "", defval: 4, min: 1, group, inline: `t${t}line` },
    { id: `${t}LineExtend`, type: "bool", title: "Extend", defval: true, group, inline: `extend${n}` },
    { id: `${t}XlineStyle`, type: "string", title: "", defval: "Dashed", options: DASHES, group, inline: `extend${n}` },
    { id: `${t}XlineWidth`, type: "int", title: "", defval: 1, min: 1, group, inline: `extend${n}` },
    { id: `${t}ShowSight`, type: "bool", title: "Sight", defval: false, group, inline: `sight${n}` },
    { id: `${t}SightStyle`, type: "string", title: "", defval: "Solid", options: DASHES, group, inline: `sight${n}` },
    { id: `${t}SightWidth`, type: "int", title: "", defval: 2, min: 1, group, inline: `sight${n}` },
    { id: `${t}UseColors`, type: "bool", title: "Colors: ", defval: true, group, inline: tag },
    { id: `${t}ColorUp`, type: "color", title: "Up", defval: up, group, inline: tag },
    { id: `${t}ColorDn`, type: "color", title: "Down", defval: down, group, inline: tag },
    { id: `${t}ColorDefault`, type: "color", title: "Default", defval: "#FFFFFF", group, inline: tag }
  ];
}
function customInputs() {
  const group = "Custom Trend";
  const side = (show, name, tag) => [
    { id: show, type: "bool", title: name, defval: false, group, inline: `${tag}1` },
    { id: `s3${name}FromGroup`, type: "string", title: "", defval: "Long", options: GROUPS, group, inline: `${tag}1` },
    { id: `s3${name}FromPair`, type: "string", title: "", defval: "Mid", options: PAIRS, group, inline: `${tag}1` },
    { id: `s3${name}ToGroup`, type: "string", title: "--->", defval: "Short", options: GROUPS, group, inline: `${tag}2` },
    { id: `s3${name}ToPair`, type: "string", title: "", defval: "Mid", options: PAIRS, group, inline: `${tag}2` }
  ];
  return [
    ...side("s3ShowTop", "Top", "s3topsel"),
    ...side("s3ShowBtm", "Bottom", "s3btmsel"),
    { id: "s3LineStyle", type: "string", title: "Lines", defval: "Solid", options: DASHES, group, inline: "ts3line" },
    { id: "s3LineWidth", type: "int", title: "", defval: 2, min: 1, group, inline: "ts3line" },
    { id: "s3LineExtend", type: "bool", title: "Extend", defval: false, group, inline: "extend2" },
    { id: "s3XlineStyle", type: "string", title: "", defval: "Dashed", options: DASHES, group, inline: "extend2" },
    { id: "s3XlineWidth", type: "int", title: "", defval: 1, min: 1, group, inline: "extend2" },
    { id: "s3UseColors", type: "bool", title: "Colors: ", defval: false, group, inline: "T2Color" },
    { id: "s3ColorUp", type: "color", title: "Up", defval: "rgba(103, 58, 183, 0.9)", group, inline: "T2Color" },
    { id: "s3ColorDn", type: "color", title: "Down", defval: "rgba(156, 39, 176, 0.9)", group, inline: "T2Color" },
    { id: "s3ColorDefault", type: "color", title: "Default", defval: "#FFFFFF", group, inline: "T2Color" }
  ];
}
function levelInputs(k, tf, colour) {
  const group = `Higher TF Level ${k}`;
  const tag = (m) => `htf${k}_${m}`;
  return [
    { id: `htf${k}Show`, type: "bool", title: "Show Plot", defval: true, group, inline: tag(0) },
    { id: `htf${k}Label`, type: "bool", title: "Show Label", defval: true, group, inline: tag(0) },
    { id: `htf${k}Source`, type: "source", title: "", defval: "close", group, inline: tag(1) },
    { id: `htf${k}Timeframe`, type: "timeframe", title: "", defval: tf, group, inline: tag(1) },
    { id: `htf${k}Length`, type: "int", title: "Length", defval: 13, group, inline: tag(3) },
    { id: `htf${k}Size`, type: "int", title: "Size", defval: 200, min: 1, group, inline: tag(3) },
    { id: `htf${k}Style`, type: "string", title: "Style: ", defval: "Line", options: ["Line", "Cross", "Circle"], group, inline: tag(2) },
    { id: `htf${k}Width`, type: "int", title: "", defval: 4, min: 0, group, inline: tag(2) },
    { id: `htf${k}Color`, type: "color", title: "", defval: colour, group, inline: tag(2) }
  ];
}
function fibColourInputs() {
  const group = "Fibonacci";
  const rows = [
    ["0", "#d1d4dc", `Short 0${EM}`, `${EM.repeat(6)}Long 0${EM}`],
    ["236", "#81c784", "Short .236", `${EM.repeat(4)} Long .236`],
    ["382", "#4caf50", "Short .382", `${EM.repeat(4)} Long .382`],
    ["50", "#f44336", "Short .50", `${EM.repeat(5)} Long .50`],
    ["618", "#fbc02d", "Short .618", `${EM.repeat(4)} Long .618`],
    ["786", "#64b5f6", "Short .786", `${EM.repeat(4)} Long .786`],
    ["1", "#d1d4dc", `Short 1${EM}`, `${EM.repeat(6)} Long 1${EM}`]
  ];
  return rows.flatMap(([r, c, first, second]) => [
    { id: `fibColor${r}`, type: "color", title: first, defval: c, group, inline: `fibcol${r}` },
    { id: `smFibColor${r}`, type: "color", title: second, defval: c, group, inline: `fibcol${r}` }
  ]);
}
function fibLineInputs(side, group, far, left, right, row) {
  return [
    { id: `${side}Far`, type: "int", title: far, defval: 1, min: 0, max: 6, group },
    { id: `${side}ActiveStyle`, type: "string", title: "Active Line", defval: "Solid", options: DASHES, group, inline: "fibactive" },
    { id: `${side}ActiveWidth`, type: "int", title: "", defval: 2, min: 1, group, inline: "fibactive" },
    { id: `${side}InactiveStyle`, type: "string", title: "Inactive Line", defval: "Dotted", options: DASHES, group, inline: "fibinactive" },
    { id: `${side}InactiveWidth`, type: "int", title: "", defval: 1, min: 1, group, inline: "fibinactive" },
    { id: `${side}Left`, type: "int", title: "Size: Left", defval: left, min: 0, group, inline: row },
    { id: `${side}Right`, type: "int", title: "Right", defval: right, min: 0, group, inline: row }
  ];
}
var DEFS = [
  { id: "src", type: "source", title: "Source data:", defval: "hlc3", group: "Trend", inline: "period" },
  { id: "trendData", type: "string", title: "Trend Coords:", defval: "High/Low", options: ["Source", "High/Low"], group: "Trend", inline: "period2" },
  { id: "mediumPeriod", type: "int", title: "Length: \u200D\u200DLong", defval: 21, group: "Trend", inline: "period1" },
  { id: "smallPeriod", type: "int", title: "Short", defval: 8, group: "Trend", inline: "period1" },
  { id: "showSmCoordLabels", type: "bool", title: "Short HH/LL Labels", defval: false, group: "Trend" },
  { id: "showMdCoordLabels", type: "bool", title: "Long HH/LL Labels", defval: false, group: "Trend" },
  ...trendInputs("s1", "Short Trend", "TColor", "rgba(33, 150, 243, 0.9)", "rgba(255, 152, 0, 0.9)"),
  ...trendInputs("s2", "Long Trend", "T2Color", "rgba(76, 175, 80, 0.9)", "rgba(255, 82, 82, 0.9)"),
  ...customInputs(),
  ...levelInputs(1, "360", "rgba(255, 235, 59, 0.5)"),
  ...levelInputs(2, "720", "rgba(0, 188, 212, 0.5)"),
  ...levelInputs(3, "1D", "rgba(178, 181, 190, 0.5)"),
  { id: "showFibSrcLine", type: "bool", title: `Show source line${sp(8192, 8205)}`, defval: false, group: "Fibonacci", inline: "fiblvlconf1" },
  { id: "showFibLabelsGroup", type: "bool", title: "Show TF on labels", defval: false, group: "Fibonacci", inline: "fiblvlconf1" },
  { id: "showFibSrcLabel", type: "bool", title: `Show source labels${sp(8193, 8201)}`, defval: false, group: "Fibonacci", inline: "fiblvlconf2" },
  { id: "showFibFarLabels", type: "bool", title: "Show far labels", defval: false, group: "Fibonacci", inline: "fiblvlconf2" },
  { id: "showFibSrcLabelInfo", type: "string", title: "Show Info", defval: "Order", options: ["Ratio", "Order", "None"], group: "Fibonacci", inline: "fiblvlconf3" },
  { id: "fibColorStyle", type: "string", title: "Coloring", defval: "Multi", options: ["Multi", "Kind", "Default"], group: "Fibonacci", inline: "fiblvlconf3" },
  { id: "fibColorResistance", type: "color", title: "Resistance", defval: "#e91e63", group: "Fibonacci", inline: "fibrescol" },
  { id: "fibColorSupport", type: "color", title: `${sp(8192, 8205)}Support`, defval: "#2196f3", group: "Fibonacci", inline: "fibrescol" },
  ...fibColourInputs(),
  { id: "fibColorDefaultS", type: "color", title: "Default Short", defval: "#FFFFFF", group: "Fibonacci", inline: "fibdefcol" },
  { id: "fibColorDefault", type: "color", title: `${sp(8192, 8196)}Default Long`, defval: "#B2B5BE", group: "Fibonacci", inline: "fibdefcol" },
  ...fibLineInputs("fibLong", "Fib Long TF", "Long TF far levels shown", 20, 10, "fibsizerow1"),
  ...fibLineInputs("fibShort", "Fib Short TF", "Short TF far levels shown", 10, 20, "fibsizerow2")
];
var inputConfig = DEFS;
var defaultInputs = Object.fromEntries(DEFS.map((d) => [d.id, d.defval]));
var plotConfig = LEVELS.map((k) => ({
  id: `plot${k - 1}`,
  title: "HTF 1",
  color: String(defaultInputs[`htf${k}Color`]),
  lineWidth: 4
}));
var metadata = {
  title: "Fibonacci Auto Trend Scouter",
  shortTitle: "FATS",
  overlay: true
};
var CLEAR_BLACK = String(color.new("#363A45", 100));
var CLEAR_WHITE = String(color.new("#FFFFFF", 100));
var WHITE = "#FFFFFF";
var YELLOW = "#FFEB3B";
var BLUE = "#2196F3";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var truthy = (v) => !isNaN(v) && v !== 0;
var dash = (d) => d === "Solid" ? "solid" : d === "Dashed" ? "dashed" : "dotted";
var NO_BALLS = Array.from({ length: 7 }, () => ({ v: NaN, x: NaN, y: NaN }));
var MAX_BAG = 21;
function fibSource(balls) {
  const values = balls.map((b) => b.y);
  const maxY = array.max(values);
  const maxIdx = array.indexof(values, maxY);
  const maxX = maxIdx >= 0 ? balls[maxIdx].x : NaN;
  const minY = array.min(values);
  const minIdx = array.indexof(values, minY);
  const minX = minIdx >= 0 ? balls[minIdx].x : NaN;
  return { minX, minY, maxX, maxY, dir: lt(minX, maxX) ? 1 : gt(minX, maxX) ? -1 : 0 };
}
var addPoint = (bag, value, time, price) => {
  bag.unshift(value, time, price);
  if (bag.length > MAX_BAG)
    bag.length -= 3;
};
function stepTrack(t, i, highZero, lowZero, hic, loc, ms, src) {
  const highCoord = highZero ? hic : NaN;
  const lowCoord = lowZero ? loc : NaN;
  const newHigh = (t.asCondition ? truthy(highCoord) : !isNaN(highCoord)) && isNaN(lowCoord);
  const newLow = (t.asCondition ? truthy(lowCoord) : !isNaN(lowCoord)) && isNaN(highCoord);
  const before = t.direction;
  t.direction = newHigh ? 1 : newLow ? -1 : t.direction;
  const value = t.direction === 1 ? highCoord : lowCoord;
  if (i > 0 && t.direction !== before) {
    addPoint(t.bag, value, ms, src);
  } else if (t.bag.length === 0) {
    addPoint(t.bag, value, ms, src);
  } else if (t.direction === 1 && gt(value, t.bag[0]) || t.direction === -1 && lt(value, t.bag[0])) {
    t.bag[0] = value;
    t.bag[1] = ms;
    t.bag[2] = src;
  }
  const previous = t.balls[0];
  t.ready = t.bag.length > 18;
  t.balls = t.ready ? Array.from({ length: 7 }, (_v, k) => ({ v: t.bag[3 * k], x: Math.round(t.bag[3 * k + 1]), y: t.bag[3 * k + 2] })) : NO_BALLS;
  const first = t.balls[0];
  t.changed = truthy(first.y - previous.y) || truthy(first.x - previous.x) || truthy(first.v - previous.v);
  if (t.ready && t.changed) {
    const { minY, maxY, dir } = fibSource(t.balls);
    const L = dir === 1 ? minY : maxY;
    const H = dir === 1 ? maxY : minY;
    t.fibs = [H, ...[23.6, 38.2, 50, 61.8, 78.6].map((p) => H - (H - L) * (p / 100)), L];
  }
}
var newTrack = (asCondition) => ({
  asCondition,
  direction: 0,
  bag: [],
  ready: false,
  balls: NO_BALLS,
  changed: false,
  fibs: []
});
function selection(t, top, pair, useSrc) {
  const k = pair === "Front" ? 0 : pair === "Mid" ? 2 : 4;
  const a = t.balls[k];
  const b = t.balls[k + 1];
  const y1 = useSrc ? a.y : a.v;
  const y2 = useSrc ? b.y : b.v;
  const y = top ? Math.max(y1, y2) : Math.min(y1, y2);
  return [eq(y, y1) ? a.x : b.x, y];
}
function channel(t, id, cfg) {
  const useSrc = cfg.trendData === "Source";
  const topFrom = selection(t, true, cfg[`${id}TopFrom`], useSrc);
  const topTo = selection(t, true, cfg[`${id}TopTo`], useSrc);
  const bottomFrom = selection(t, false, cfg[`${id}BottomFrom`], useSrc);
  const bottomTo = selection(t, false, cfg[`${id}BottomTo`], useSrc);
  return { topFrom, topTo, bottomFrom, bottomTo, up: gt((topTo[1] + bottomTo[1]) / 2, (topFrom[1] + bottomFrom[1]) / 2) };
}
function fibState(dir, prev, level, next, bar) {
  const c = bar.close;
  if (dir === 1 && prev === -1)
    return eq(level, bar.high) ? 0 : gt(c, level) ? 3 : lt(c, next) ? 1 : 2;
  if (dir === 1 && next === -1)
    return lt(c, level) ? 2 : gt(c, next) ? 4 : 3;
  if (dir === 1) {
    return ge(c, level) && le(c, prev) ? 3 : ge(c, level) && ge(c, prev) ? 4 : le(c, level) && ge(c, next) ? 2 : le(c, level) && le(c, next) ? 1 : -1;
  }
  if (dir === -1 && next === -1)
    return gt(c, level) ? 3 : lt(c, prev) ? 1 : 2;
  if (dir === -1 && prev === -1)
    return eq(level, bar.low) ? 5 : lt(c, level) ? 2 : gt(c, next) ? 4 : 3;
  if (dir === -1) {
    return ge(c, level) && le(c, next) ? 3 : ge(c, level) && ge(c, next) ? 4 : le(c, level) && ge(c, prev) ? 2 : le(c, level) && le(c, prev) ? 1 : -1;
  }
  return -1;
}
function fibStates(fibs, dir, bar) {
  return RATIOS.map((_r, k) => fibs.length >= k + 1 ? fibState(dir, k === 0 ? -1 : fibs[k - 1], fibs[k], k === 6 ? -1 : fibs[k + 1], bar) : 0);
}
function timeToString(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds - d * 86400) / 3600);
  const m = Math.floor((seconds - d * 86400 - h * 3600) / 60);
  const s = Math.floor(seconds - d * 86400 - h * 3600 - m * 60);
  let ret = d > 0 ? `${str.tostring(d)} D ` : "";
  ret += h > 0 ? `${str.tostring(h)} H ` : "";
  ret += m > 0 ? `${str.tostring(m)} m ` : "";
  if (d === 0)
    ret += s > 0 ? `${str.tostring(s)} s ` : "";
  return ret;
}
function timeframeToString(tf) {
  const chars = str.split(tf, "");
  const last = str.tonumber(chars[chars.length - 1]);
  return last === null || Number.isNaN(last) ? tf : timeToString((str.tonumber(tf) ?? NaN) * 60);
}
function timeframeBars(bars, tf, name, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`Fibonacci Auto Trend Scouter: the timeframe "${tf}" of ${name} is lower than the chart timeframe "${chart}": the chart bars do not have that data (choose another timeframe or switch "Show Plot" and "Show Label" of that level off)`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, toChart: (values) => mapToChart(values, exchange.group, exchange.latest, true, false) };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf, context));
  return { htf, toChart: (values) => mapToChart(values, group, group, true, false) };
}
var DAY = 864e5;
function calendarPeriodStart(day, info) {
  const WEEK = 7 * DAY;
  const n = info.multiplier;
  const d = new Date(day);
  const year = d.getUTCFullYear();
  if (info.isdaily) {
    if (n === 1)
      return day;
    const jan1 = Date.UTC(year, 0, 1);
    return jan1 + Math.floor((day - jan1) / DAY / n) * n * DAY;
  }
  if (info.isweekly) {
    const monday = day - (d.getUTCDay() + 6) % 7 * DAY;
    if (n === 1)
      return monday;
    const jan1 = Date.UTC(new Date(monday).getUTCFullYear(), 0, 1);
    const firstMonday = jan1 + (8 - new Date(jan1).getUTCDay()) % 7 * DAY;
    return firstMonday + Math.floor((monday - firstMonday) / WEEK / n) * n * WEEK;
  }
  return Date.UTC(year, Math.floor(d.getUTCMonth() / n) * n, 1);
}
function hasWeekendBars(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
}
function tfState(mode, tf) {
  const info = mode === "utc" ? timeframe.info(tf) : null;
  return {
    mode,
    info,
    len: info?.isintraday ? timeframe.in_seconds(tf) * 1e3 : 0,
    prevDay: NaN,
    sessionStart: NaN,
    prevKey: NaN,
    start: NaN,
    tradingYear: NaN,
    tradingDays: -1,
    prevTradingDay: NaN,
    out: NaN,
    first: 0
  };
}
function opensPeriod(st, i, t, everyDay, ms) {
  if (st.mode === "chart")
    return true;
  const info = st.info;
  const day = Math.floor(t / DAY) * DAY;
  if (day !== st.prevDay)
    st.sessionStart = everyDay ? day : t;
  st.prevDay = day;
  if (info.isintraday) {
    st.start = st.len >= DAY ? st.sessionStart : st.sessionStart + Math.floor((t - st.sessionStart) / st.len) * st.len;
  } else if (info.isdaily && info.multiplier > 1 && !everyDay) {
    const year = new Date(day).getUTCFullYear();
    if (year !== st.tradingYear) {
      st.tradingYear = year;
      st.tradingDays = -1;
    }
    if (day !== st.prevTradingDay) {
      st.tradingDays++;
      st.prevTradingDay = day;
      if (st.tradingDays % info.multiplier === 0)
        st.start = t;
    }
  } else {
    const key = calendarPeriodStart(day, info);
    if (key !== st.prevKey)
      st.start = everyDay ? key : t;
    st.prevKey = key;
  }
  const out = ms ? st.start : Math.floor(st.start / 1e3);
  const opens = i === 0 || out !== st.out;
  st.out = out;
  return opens;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const src = barSource(cfg.src);
  const useSrc = cfg.trendData === "Source";
  const active = LEVELS.map((k) => cfg[`htf${k}Show`] || cfg[`htf${k}Label`]);
  const levelSrc = LEVELS.map((k) => barSource(cfg[`htf${k}Source`]));
  let inMs = false;
  let everyDay = false;
  const point = (k, time, value) => Number.isFinite(value) ? { time, value, color: cfg[`htf${k}Color`] } : { time, value: NaN };
  return {
    // with the exchange calendar the bars of the level timeframes come from the calendar of the whole bar set
    fullRunReason: (chart) => ![cfg.src, ...LEVELS.map((k) => cfg[`htf${k}Source`])].every(isBarSource) ? "source of another study" : hasCalendar(chart) ? "exchange calendar periods" : null,
    // the chart timeframe from the bar gaps, the time unit of the first bar and the weekend bars of the set (the
    // start of the UTC days of the periods)
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}`,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = hasWeekendBars(bars);
      const chartTf = chartTimeframe(bars, chart);
      const calendar = hasCalendar(chart);
      const levels = [];
      const emas = [];
      const pre = [];
      for (const k of LEVELS) {
        if (!active[k - 1]) {
          levels.push(null);
          emas.push(null);
          pre.push(null);
          continue;
        }
        const tf = cfg[`htf${k}Timeframe`];
        if (calendar) {
          const { htf, toChart } = timeframeBars(bars, tf, `Higher TF Level ${k}`, chart);
          pre.push(toChart(ta.ema(getSourceSeries(htf, cfg[`htf${k}Source`]), cfg[`htf${k}Length`]).toArray().map((v) => v ?? NaN)));
          levels.push(null);
          emas.push(null);
          continue;
        }
        let mode = "chart";
        if (!(tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))) {
          if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
            throw new Error(`Fibonacci Auto Trend Scouter: the timeframe "${tf}" of Higher TF Level ${k} is lower than the chart timeframe "${chartTf}": the chart bars do not have that data (choose another timeframe or switch "Show Plot" and "Show Label" of that level off)`);
          }
          periodStarts([], tf);
          mode = "utc";
        }
        emas.push({ m: taStep.ema(cfg[`htf${k}Length`]), committed: 0 });
        levels.push({ tf: tfState(mode, tf), bar: { time: 0, open: NaN, high: NaN, low: NaN, close: NaN, volume: NaN }, cur: NaN });
        pre.push(null);
      }
      const s = {
        extremes: [],
        emas,
        finals: LEVELS.map(() => []),
        pre: calendar ? pre : null,
        shown: LEVELS.map(() => []),
        hidden: LEVELS.map(() => []),
        steps: [],
        vars: { md: newTrack(false), sm: newTrack(true), levels },
        lists: [],
        series: []
      };
      s.steps = [{ commit: () => {
        for (const m of s.extremes)
          m.commit();
      } }];
      s.lists = s.finals;
      s.series = [...s.shown, ...s.hidden];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const t = inMs ? time : time * 1e3;
      for (const k of LEVELS) {
        s.hidden[k - 1][i] = { time, value: NaN };
        if (s.pre) {
          const values = s.pre[k - 1];
          if (values) {
            s.shown[k - 1][i] = point(k, time, values[i]);
          }
          continue;
        }
        const lv = v.levels[k - 1];
        if (!lv)
          continue;
        const st = lv.tf;
        const hb = lv.bar;
        const opens = opensPeriod(st, i, t, everyDay, inMs);
        if (opens && i > 0) {
          for (let j = st.first; j < i; j++) {
            s.shown[k - 1][j] = point(k, bars[j].time, lv.cur);
          }
          s.finals[k - 1].push(levelSrc[k - 1](hb));
        }
        if (opens) {
          st.first = i;
          hb.time = st.out;
          hb.open = b.open;
          hb.high = b.high;
          hb.low = b.low;
          hb.close = b.close;
          hb.volume = b.volume ?? NaN;
        } else {
          hb.high = Math.max(hb.high, b.high);
          hb.low = Math.min(hb.low, b.low);
          hb.close = b.close;
          hb.volume = (hb.volume ?? 0) + (b.volume ?? NaN);
        }
        const e = s.emas[k - 1];
        const finals = s.finals[k - 1];
        if (e.committed > finals.length) {
          e.m = taStep.ema(cfg[`htf${k}Length`]);
          e.committed = 0;
        }
        while (e.committed < finals.length) {
          e.m.step(finals[e.committed]);
          e.m.commit();
          e.committed++;
        }
        lv.cur = e.m.step(levelSrc[k - 1](st.mode === "chart" ? b : hb));
      }
      if (i === 0) {
        taCore.highestbars([], cfg.mediumPeriod);
        const mdHigh2 = new WindowExtreme(false, cfg.mediumPeriod);
        taCore.lowestbars([], cfg.mediumPeriod);
        const mdLow2 = new WindowExtreme(true, cfg.mediumPeriod);
        taCore.highestbars([], cfg.smallPeriod);
        const smHigh2 = new WindowExtreme(false, cfg.smallPeriod);
        taCore.lowestbars([], cfg.smallPeriod);
        const smLow2 = new WindowExtreme(true, cfg.smallPeriod);
        s.extremes = [mdHigh2, mdLow2, smHigh2, smLow2];
      }
      const price = src(b);
      const hic = useSrc ? price : b.high;
      const loc = useSrc ? price : b.low;
      const own = Number.isFinite(hic);
      const ownLow = Number.isFinite(loc);
      const [mdHigh, mdLow, smHigh, smLow] = s.extremes;
      const zero = (m, x, kept) => {
        const e = m.step(x);
        return kept && e === x;
      };
      const mdH = zero(mdHigh, hic, own);
      const mdL = zero(mdLow, loc, ownLow);
      const smH = zero(smHigh, hic, own);
      const smL = zero(smLow, loc, ownLow);
      const ms = time * (inMs ? 1 : 1e3);
      stepTrack(v.md, i, mdH, mdL, hic, loc, ms, price);
      stepTrack(v.sm, i, smH, smL, hic, loc, ms, price);
    },
    copyVars: (v) => ({
      md: { ...v.md, bag: v.md.bag.slice() },
      sm: { ...v.sm, bag: v.sm.bag.slice() },
      levels: v.levels.map((lv) => lv ? { tf: { ...lv.tf }, bar: { ...lv.bar }, cur: lv.cur } : null)
    }),
    result(s, bars) {
      const n = bars.length;
      const last = n - 1;
      const v = s.vars;
      const levelLast = LEVELS.map((k) => {
        if (s.pre)
          return s.pre[k - 1] ? s.pre[k - 1][last] : null;
        return v.levels[k - 1] ? v.levels[k - 1].cur : null;
      });
      const plots = {};
      LEVELS.forEach((k) => {
        const hidden = s.hidden[k - 1];
        const from = n - cfg[`htf${k}Size`];
        const drawn = active[k - 1] && cfg[`htf${k}Show`];
        const cut = Math.min(n, Math.max(0, from));
        const points = drawn ? hidden.slice(0, cut).concat(s.shown[k - 1].slice(cut)) : hidden.slice();
        const lv = v.levels[k - 1];
        if (drawn && lv && n > 0) {
          for (let j = Math.max(lv.tf.first, cut); j < n; j++)
            points[j] = point(k, bars[j].time, lv.cur);
        }
        plots[`plot${k - 1}`] = points;
      });
      const lines = [];
      const labels = [];
      if (n > 0)
        lastBarDrawings(bars, cfg, v.md, v.sm, levelLast, lines, labels);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        lines,
        labels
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
function lastBarDrawings(bars, cfg, md, sm, levelLast, lines, labels) {
  const n = bars.length;
  const last = n - 1;
  const unit = bars[0].time >= 1e12 ? 1 : 1e3;
  const ms = (i) => bars[i].time * unit;
  const bar = bars[last];
  const now = ms(last);
  const candle = last > 0 ? now - ms(last - 1) : NaN;
  const addLine = (x1, y1, x2, y2, options) => {
    if ([x1, y1, x2, y2].every(Number.isFinite))
      lines.push({ time1: x1 / unit, price1: y1, time2: x2 / unit, price2: y2, ...options });
  };
  const addLabel = (x, y, options) => {
    if (Number.isFinite(x) && Number.isFinite(y))
      labels.push({ time: x / unit, price: y, ...options });
  };
  const coordLabels = (t, show, group, type) => {
    let pos = gt(t.balls[0].y, t.balls[1].y) ? 1 : 2;
    t.balls.forEach((b, k) => {
      const id = k + 1;
      const above = pos === 1;
      pos = above ? 2 : 1;
      if (!show)
        return;
      const prev = k < 6 ? t.balls[k + 1] : { x: -1, y: -1 };
      const barsAfterPrev = (b.x - prev.x) / candle;
      const sign = gt(b.y, prev.y) ? "+ " : "- ";
      const tooltip = ` ${group} ${str.tostring(id)} | $${str.tostring(b.y, "#.##")}
 x: ${str.tostring(b.x)}
 y: ${str.tostring(b.y)}
 v: ${str.tostring(b.v)}
----------------------
 Time since last coord:
 ${timeToString((b.x - prev.x) / 1e3)}
 ${str.tostring(barsAfterPrev)} bars
----------------------
 Value diff to last coord:
 ${sign}${str.tostring(Math.abs(b.y - prev.y), "#.##")}
 ${sign}${str.tostring(Math.abs((b.y - prev.y) / prev.y) * 100, "#.###")} %
----------------------
 Change per bar: 
 ${sign}${str.tostring(Math.abs((b.y - prev.y) / barsAfterPrev), "#.##")}
 ${sign}${str.tostring(Math.abs((b.y - prev.y) / barsAfterPrev / prev.y) * 100, "#.###")} %
-------------------------`;
      addLabel(b.x, b.y, {
        yloc: above ? "abovebar" : "belowbar",
        color: CLEAR_BLACK,
        textColor: type > 1 ? type === 2 ? BLUE : YELLOW : WHITE,
        style: type === 1 ? "label_down" : "label_up",
        size: "small",
        text: above ? `${str.tostring(id)}
\u25BC` : `\u25B2
${str.tostring(id)}`,
        tooltip
      });
    });
  };
  coordLabels(sm, cfg.showSmCoordLabels, "Short", 1);
  coordLabels(md, cfg.showMdCoordLabels, "Long", 3);
  const useSrc = cfg.trendData === "Source";
  const NA = [NaN, NaN];
  const trendLine = (id, from, to, lineColor) => {
    addLine(from[0], from[1], to[0], to[1], {
      extend: "none",
      color: lineColor,
      style: dash(cfg[`${id}LineStyle`]),
      width: cfg[`${id}LineWidth`]
    });
  };
  const extension = (id, from, to, lineColor) => {
    if (!cfg[`${id}LineExtend`])
      return;
    addLine(from[0], from[1], to[0], to[1], {
      extend: "right",
      color: lineColor,
      style: dash(cfg[`${id}XlineStyle`]),
      width: cfg[`${id}XlineWidth`]
    });
  };
  const trend = (id, t, eye) => {
    const { topFrom, topTo, bottomFrom, bottomTo, up } = channel(t, id, cfg);
    const colourOf = (isUp) => !cfg[`${id}UseColors`] ? cfg[`${id}ColorDefault`] : isUp ? cfg[`${id}ColorUp`] : cfg[`${id}ColorDn`];
    const lineColor = colourOf(up);
    const own = t.ready;
    trendLine(id, own ? topFrom : NA, own ? topTo : NA, lineColor);
    extension(id, own ? topFrom : NA, own ? topTo : NA, lineColor);
    trendLine(id, own ? bottomFrom : NA, own ? bottomTo : NA, lineColor);
    extension(id, md.ready ? bottomFrom : NA, own ? bottomTo : NA, lineColor);
    const show = cfg[`${id}ShowSight`];
    const eyeY = (eye[0].y + eye[1].y) / 2;
    addLine(show ? (eye[0].x + eye[1].x) / 2 : NaN, show ? eyeY : NaN, now, bar.close, {
      extend: "right",
      color: colourOf(lt(eyeY, bar.close)),
      style: dash(cfg[`${id}SightStyle`]),
      width: cfg[`${id}SightWidth`]
    });
  };
  trend("s1", sm, [sm.balls[2], sm.balls[3]]);
  trend("s2", md, [md.balls[5], md.balls[4]]);
  const custom = (show, top, fromGroup, fromPair, toGroup, toPair) => {
    const from = selection(fromGroup === "Long" ? md : sm, top, fromPair, useSrc);
    const to = selection(toGroup === "Long" ? md : sm, top, toPair, useSrc);
    const lineColor = !cfg.s3UseColors ? cfg.s3ColorDefault : gt(to[1], from[1]) ? cfg.s3ColorUp : cfg.s3ColorDn;
    const on = show && md.ready;
    trendLine("s3", on ? from : NA, on ? to : NA, lineColor);
    extension("s3", on ? from : NA, on ? to : NA, lineColor);
  };
  custom(cfg.s3ShowTop, true, cfg.s3TopFromGroup, cfg.s3TopFromPair, cfg.s3TopToGroup, cfg.s3TopToPair);
  custom(cfg.s3ShowBtm, false, cfg.s3BottomFromGroup, cfg.s3BottomFromPair, cfg.s3BottomToGroup, cfg.s3BottomToPair);
  const kind = cfg.fibColorStyle === "Kind";
  const source = (t, name) => {
    const s = fibSource(t.balls);
    if (cfg.showFibSrcLine) {
      const highIsFirst = eq(Math.max(s.minY, s.maxY), s.minY);
      const lowIsFirst = eq(Math.min(s.minY, s.maxY), s.minY);
      const xH = highIsFirst ? s.minX : s.maxX;
      const yH = highIsFirst ? s.minY : s.maxY;
      const xL = lowIsFirst ? s.minX : s.maxX;
      const yL = lowIsFirst ? s.minY : s.maxY;
      const up = s.dir === 1;
      addLine(up ? xL : xH, up ? yL : yH, up ? xH : xL, up ? yH : yL, {
        extend: "none",
        color: kind ? up ? cfg.fibColorSupport : cfg.fibColorResistance : cfg.fibColorDefault,
        style: "dotted",
        width: 3
      });
    }
    if (cfg.showFibSrcLabel) {
      const end = (high, x, y) => addLabel(x, y, {
        yloc: high ? "abovebar" : "belowbar",
        color: CLEAR_BLACK,
        textColor: kind ? high ? cfg.fibColorResistance : cfg.fibColorSupport : cfg.fibColorDefault,
        style: high ? "label_down" : "label_up",
        size: "small",
        text: high ? "H\n\u25BC" : "\u25B2\nL",
        tooltip: `${name} Fib ${high ? "High" : "Low"} 
$( ${str.tostring(y)} )`
      });
      end(false, s.minX, s.minY);
      end(true, s.maxX, s.maxY);
    }
    return s.dir;
  };
  const mdDir = source(md, "MD");
  const smDir = source(sm, "SM");
  const RATIO_TEXT = ["0", ".236", ".382", ".5", ".618", ".768", "1"];
  const fibLevels = (t, dir, long) => {
    const side = long ? "fibLong" : "fibShort";
    const states = fibStates(t.fibs, dir, bar);
    const first = long ? 1 : 8;
    const nextUp = array.indexof(states, 2) + first;
    const nextDown = array.indexof(states, 3) + first;
    const far = cfg[`${side}Far`];
    const levelColour = (k, state) => {
      if (cfg.fibColorStyle === "Multi")
        return cfg[`${long ? "fibColor" : "smFibColor"}${RATIOS[k]}`];
      if (cfg.fibColorStyle === "Default")
        return long ? cfg.fibColorDefault : cfg.fibColorDefaultS;
      if (kind && (state === 1 || state === 2))
        return cfg.fibColorResistance;
      if (kind && (state === 3 || state === 4))
        return cfg.fibColorSupport;
      return cfg.fibColorDefault;
    };
    const isFar = (id) => id >= nextUp && id <= nextUp + far || id >= nextDown - far && id <= nextDown;
    const left = now - candle * cfg.fibLongLeft;
    t.fibs.forEach((v, k) => {
      const state = states[k];
      const next = state === 2 || state === 3;
      const draw = isFar(first + k) || next;
      const from = long ? left : now - candle * cfg.fibShortLeft;
      const to = now + candle * cfg[`${side}Right`];
      addLine(draw ? from : NaN, v, draw ? to : NaN, v, {
        style: dash(next || state === 0 ? cfg[`${side}ActiveStyle`] : cfg[`${side}InactiveStyle`]),
        color: levelColour(k, state),
        width: next ? cfg[`${side}ActiveWidth`] : cfg[`${side}InactiveWidth`],
        extend: "none"
      });
    });
    t.fibs.forEach((v, k) => {
      const state = states[k];
      const draw = cfg.showFibFarLabels && isFar(first + k) || state === 2 || state === 3;
      const order = str.tostring(k + 1);
      const details = cfg.showFibSrcLabelInfo === "Ratio" ? RATIO_TEXT[k] : cfg.showFibSrcLabelInfo === "Order" ? order : "";
      addLabel(draw ? long ? left : now + candle * cfg.fibShortRight : NaN, v, {
        text: `${dir === -1 ? "\u25B2 " : "\u25BC "}${details}${cfg.showFibLabelsGroup ? long ? " L" : " S" : ""}`,
        color: CLEAR_WHITE,
        style: long ? "label_right" : "label_left",
        textColor: levelColour(k, state),
        size: "normal",
        textAlign: long ? "right" : "left",
        tooltip: `${long ? "Long" : "Short"} TF [ ${order} ]
Ratio: ${RATIO_TEXT[k]}
Price: $${str.tostring(Math.trunc(v))}`
      });
    });
  };
  fibLevels(md, mdDir, true);
  fibLevels(sm, smDir, false);
  LEVELS.forEach((k) => {
    const value = levelLast[k - 1];
    if (!cfg[`htf${k}Label`] || value === null)
      return;
    const txt = timeframeToString(cfg[`htf${k}Timeframe`]);
    addLabel(now + candle * 2, value, {
      color: CLEAR_BLACK,
      textColor: cfg[`htf${k}Color`],
      style: "label_left",
      size: "normal",
      text: `\u140A ${txt}`,
      tooltip: `HTF  [ ${txt} ] ${str.tostring(value, "#.##")}`
    });
  });
}
var FibonacciAutoTrendScouter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FibonacciAutoTrendScouter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
