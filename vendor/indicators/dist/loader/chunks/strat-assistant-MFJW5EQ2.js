import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";

// src/community/strat-assistant.ts
import {
  str,
  timeframe,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  actionWickPercentage: 0.75,
  isPrevDayHighLineActive: true,
  prevDayHighColor: "#00E676",
  isPrevDayLowLineActive: true,
  prevDayLowColor: "#880E4F",
  isPrevWeekHighLineActive: false,
  prevWeekHighColor: "#FF9800",
  isPrevWeekLowLineActive: false,
  prevWeekLowColor: "#9C27B0",
  isFtcActive: true,
  isDebugLabelActive: false
};
var inputConfig = [
  { id: "actionWickPercentage", type: "float", title: "Action Wick Percentage", defval: 0.75 },
  { id: "isPrevDayHighLineActive", type: "bool", title: "Prev Day High Line Active?", defval: true },
  { id: "prevDayHighColor", type: "color", title: "Prev Day High Line Color", defval: "#00E676" },
  { id: "isPrevDayLowLineActive", type: "bool", title: "Prev Day Low Line Active?", defval: true },
  { id: "prevDayLowColor", type: "color", title: "Prev Day High Line Color", defval: "#880E4F" },
  { id: "isPrevWeekHighLineActive", type: "bool", title: "Prev Week High Lines Active?", defval: false },
  { id: "prevWeekHighColor", type: "color", title: "Prev Week High Line Color", defval: "#FF9800" },
  { id: "isPrevWeekLowLineActive", type: "bool", title: "Prev Week Low Lines Active?", defval: false },
  { id: "prevWeekLowColor", type: "color", title: "Prev Week Low Line Color", defval: "#9C27B0" },
  { id: "isFtcActive", type: "bool", title: "Full Time Frame Continuity Active?", defval: true },
  { id: "isDebugLabelActive", type: "bool", title: "Debug Label (Beta)", defval: false }
];
var plotConfig = [];
var BULL = "#4CAF50";
var BEAR = "#FF5252";
var OUTSIDE = "#E040FB";
var INSIDE = "#F6BE00";
var BLACK = "#363A45";
var PINE_TEXT = "#2196F3";
var FTC = [
  { name: "15", tf: "15", offset: 2, text: "15" },
  { name: "30", tf: "30", offset: 3, text: "30" },
  { name: "Hour", tf: "60", offset: 4, text: "H" },
  { name: "FourHour", tf: "240", offset: 5, text: "4H" },
  { name: "Day", tf: "D", offset: 6, text: "D" },
  { name: "Week", tf: "W", offset: 7, text: "W" },
  { name: "Month", tf: "M", offset: 8, text: "M" },
  { name: "Quarter", tf: "3M", offset: 9, text: "Q" }
];
var COMBOS = [
  ["222 Bearish \nContinuation", false],
  ["222 Bullish \nContinuation", true],
  ["212 Bearish Continuation \nMeasured Move", false],
  ["212 Bullish Continuation \nMeasured Move", true],
  ["22 Bearish \nReversal", false],
  ["22 Bullish \nReversal", true],
  ["212 Bearish \nReversal", false],
  ["212 Bullish \nReversal", true],
  ["322 Bearish \nReversal", false],
  ["322 Bullish \nReversal", true],
  ["32 Bearish \nReversal", false],
  ["32 Bullish \nReversal", true],
  ["312 Bearish \nReversal", false],
  ["312 Bullish \nReversal", true],
  ["122 Bearish RevStrat \nReversal", false],
  ["122 Bullish RevStrat \nReversal", true],
  ["2222 Bearish \nRandyJackson", false],
  ["2222 Bullish \nRandyJackson", true],
  ["3 Bearish \nRevStrat Reversal", false],
  ["3 Bullish \nRevStrat Reversal", true]
];
var shapeConfig = [
  { id: "char0", kind: "char", title: "One Bar", char: "1", location: "belowbar", color: INSIDE },
  { id: "shape0", kind: "shape", title: "Two Up Bar Shape", style: "arrowup", location: "abovebar", color: BULL },
  { id: "char1", kind: "char", title: "Two Up Bar", char: "2", location: "belowbar", color: BULL },
  { id: "shape1", kind: "shape", title: "Two Bar Shape", style: "arrowdown", location: "abovebar", color: BEAR },
  { id: "char2", kind: "char", title: "Two Down Bar", char: "2", location: "belowbar", color: BEAR },
  { id: "char3", kind: "char", title: "Three Bar", char: "3", location: "belowbar", color: OUTSIDE },
  { id: "shape2", kind: "shape", title: "isShooter Label", style: "flag", location: "bottom", color: BEAR, text: "Shooter", textcolor: BEAR, offset: 2 },
  { id: "shape3", kind: "shape", title: "isHammer Label", style: "flag", location: "bottom", color: BULL, text: "Hammer", textcolor: BULL, offset: 2 },
  { id: "shape4", kind: "shape", title: "isInsideBar Label", style: "flag", location: "bottom", color: INSIDE, text: "Inside Bar", textcolor: INSIDE, offset: 2 },
  ...FTC.flatMap((f, k) => [
    { id: `char${4 + 2 * k}`, kind: "char", title: `isFtc${f.name}Inside`, char: "", text: "IN\n", location: "absolute", color: INSIDE },
    { id: `char${5 + 2 * k}`, kind: "char", title: `isFtc${f.name}Outside`, char: "", text: "O\n", location: "absolute", color: OUTSIDE },
    { id: `shape${5 + 2 * k}`, kind: "shape", title: `isFtc${f.name}Green`, style: "arrowup", text: f.text, location: "absolute", color: BULL },
    { id: `shape${6 + 2 * k}`, kind: "shape", title: `isFtc${f.name}Red`, style: "arrowdown", text: f.text, location: "absolute", color: BEAR }
  ]),
  ...COMBOS.map(([title, bull], k) => ({
    id: `shape${21 + k}`,
    kind: "shape",
    title,
    style: "flag",
    location: "top",
    color: bull ? BULL : BEAR,
    text: title,
    textcolor: bull ? BULL : BEAR,
    offset: 3
  }))
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Strat Assistant",
  shortTitle: "Strat Assistant",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => a - b <= 1e-10;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => ms ? t : t * 1e3;
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings();
  if (n === 0)
    return { ...base, markers: [], barColors: [] };
  const open = bars.map((b) => b.open);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const at = (a, i) => i >= 0 && i < a.length ? a[i] : NaN;
  const oneBar = (i, r, l) => le(at(high, i - r), at(high, i - l)) && ge(at(low, i - r), at(low, i - l));
  const twoUp = (i, r, l) => gt(at(high, i - r), at(high, i - l)) && !lt(at(low, i - r), at(low, i - l));
  const twoDown = (i, r, l) => lt(at(low, i - r), at(low, i - l)) && !gt(at(high, i - r), at(high, i - l));
  const threeBar = (i, r, l) => gt(at(high, i - r), at(high, i - l)) && lt(at(low, i - r), at(low, i - l));
  const idxOne = (i, k) => oneBar(i, k, k + 1);
  const idxUp = (i, k) => twoUp(i, k, k + 1);
  const idxDown = (i, k) => twoDown(i, k, k + 1);
  const idxThree = (i, k) => threeBar(i, k, k + 1);
  const chartTf = chartTimeframe(bars, chart);
  const chartSec = chartTf === "" ? 86400 : timeframe.in_seconds(chartTf);
  const unit = chartTf.replace(/^\d+/, "");
  const isIntraday = chartSec < 86400;
  const isDaily = !isIntraday && unit === "D";
  const isWeekly = unit === "W";
  const isMonthly = unit === "M";
  const period = isIntraday && unit === "" ? String(chartSec / 60) : chartTf === "1D" ? "D" : chartTf === "1W" ? "W" : chartTf === "1M" ? "M" : chartTf;
  const isPeriod = (...ps) => ps.includes(period);
  const is15Valid = isPeriod("1", "3", "5", "10", "15");
  const is30Valid = is15Valid || isPeriod("30");
  const isHourValid = is30Valid || isPeriod("60", "45");
  const isFourHourValid = isHourValid || isIntraday;
  const isDayValid = isFourHourValid || isDaily;
  const isWeekValid = isDayValid || isPeriod("W") || isIntraday;
  const isMonthValid = isWeekValid || isMonthly;
  const isQuarterValid = isWeekValid || isDaily || isWeekly || isMonthly;
  const valid = [is15Valid, is30Valid, isHourValid, isFourHourValid, isDayValid, isWeekValid, isMonthValid, isQuarterValid];
  let ftcTimeFrameOffset = 0;
  if (!isQuarterValid)
    ftcTimeFrameOffset = 8;
  else if (!isMonthValid)
    ftcTimeFrameOffset = 7;
  else if (!isWeekValid)
    ftcTimeFrameOffset = 6;
  else if (!isDayValid)
    ftcTimeFrameOffset = 5;
  else if (!isFourHourValid)
    ftcTimeFrameOffset = 4;
  else if (!isHourValid)
    ftcTimeFrameOffset = 3;
  else if (!is30Valid)
    ftcTimeFrameOffset = 2;
  else if (!is15Valid)
    ftcTimeFrameOffset = 1;
  const lastOpen = !lastBarConfirmedOf(chart);
  const security = (tf) => {
    const sec2 = timeframe.in_seconds(tf);
    if (sec2 === chartSec)
      return { o: open, c: close, h: high, l: low, t: bars.map((b) => toMs(b.time)) };
    if (sec2 < chartSec)
      return null;
    const htf = higherTimeframeBars(bars, tf, chart);
    const out = { o: [], c: [], h: [], l: [], t: [] };
    for (let i = 0; i < n; i++) {
      const g = i === n - 1 && lastOpen ? htf.group[i] : htf.latest[i];
      const b = g >= 0 ? htf.htf[g] : void 0;
      out.o.push(b ? b.open : NaN);
      out.c.push(b ? b.close : NaN);
      out.h.push(b ? b.high : NaN);
      out.l.push(b ? b.low : NaN);
      out.t.push(b ? toMs(b.time) : NaN);
    }
    return out;
  };
  const cache = /* @__PURE__ */ new Map();
  const sec = (tf) => {
    if (!cache.has(tf))
      cache.set(tf, security(tf));
    return cache.get(tf);
  };
  const lowerError = (what) => new Error(
    `Strat Assistant: ${what} needs the bars of a timeframe below the chart timeframe, which the chart bars do not have`
  );
  const markers = [];
  const barColors = [];
  for (let i = 0; i < n; i++) {
    const t = bars[i].time;
    if (oneBar(i, 0, 1))
      markers.push({ id: "char0", time: t, position: "belowBar", shape: "circle", color: "transparent", text: "1", textColor: INSIDE });
    if (twoUp(i, 0, 1)) {
      markers.push({ id: "shape0", time: t, position: "aboveBar", shape: "arrowUp", color: BULL });
      markers.push({ id: "char1", time: t, position: "belowBar", shape: "circle", color: "transparent", text: "2", textColor: BULL });
    }
    if (twoDown(i, 0, 1)) {
      markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "arrowDown", color: BEAR });
      markers.push({ id: "char2", time: t, position: "belowBar", shape: "circle", color: "transparent", text: "2", textColor: BEAR });
    }
    if (threeBar(i, 0, 1))
      markers.push({ id: "char3", time: t, position: "belowBar", shape: "circle", color: "transparent", text: "3", textColor: OUTSIDE });
    const bc = oneBar(i, 0, 1) ? INSIDE : threeBar(i, 0, 1) ? OUTSIDE : twoUp(i, 0, 1) ? BULL : twoDown(i, 0, 1) ? BEAR : null;
    if (bc)
      barColors.push({ id: "barcolor0", time: t, color: bc });
  }
  const L = n - 1;
  const timeAt = (offset) => offset <= 0 ? bars[Math.max(0, L + offset)].time : timeAfterLastBar(bars, offset, chart);
  const wick = (high[L] - low[L]) * cfg.actionWickPercentage;
  const shooterTop = high[L] - wick;
  const hammerBottom = low[L] + wick;
  const isInsideBar = idxOne(L, 0);
  const isShooter = lt(open[L], shooterTop) && lt(close[L], shooterTop) && !idxOne(L, 0);
  const isHammer = gt(open[L], hammerBottom) && gt(close[L], hammerBottom) && !idxOne(L, 0);
  const flag = (id, text, col, position, offset) => markers.push({ id, time: timeAt(offset), position, shape: "flag", color: col, text, textColor: col });
  if (isShooter)
    flag("shape2", "Shooter", BEAR, "bottom", 2);
  if (isHammer)
    flag("shape3", "Hammer", BULL, "bottom", 2);
  if (isInsideBar)
    flag("shape4", "Inside Bar", INSIDE, "bottom", 2);
  FTC.forEach((f, k) => {
    if (!valid[k])
      return;
    const s = sec(f.tf);
    if (!s)
      throw lowerError(`the ${f.tf} timeframe`);
    const green = le(s.o[L], s.c[L]);
    const inside = le(s.h[L], at(s.h, L - 1)) && ge(s.l[L], at(s.l, L - 1));
    const outside = gt(s.h[L], at(s.h, L - 1)) && lt(s.l[L], at(s.l, L - 1));
    const arrows = k === 0 ? cfg.isFtcActive : true;
    const time = timeAt(f.offset - ftcTimeFrameOffset);
    const price = close[L];
    if (cfg.isFtcActive && inside) {
      markers.push({ id: `char${4 + 2 * k}`, time, position: "atPriceMiddle", price, shape: "circle", color: "transparent", text: "IN\n", textColor: PINE_TEXT });
    }
    if (cfg.isFtcActive && outside) {
      markers.push({ id: `char${5 + 2 * k}`, time, position: "atPriceMiddle", price, shape: "circle", color: "transparent", text: "O\n", textColor: PINE_TEXT });
    }
    if (arrows && green) {
      markers.push({ id: `shape${5 + 2 * k}`, time, position: "atPriceMiddle", price, shape: "arrowUp", color: BULL, text: f.text, textColor: PINE_TEXT });
    }
    if (arrows && !green) {
      markers.push({ id: `shape${6 + 2 * k}`, time, position: "atPriceMiddle", price, shape: "arrowDown", color: BEAR, text: f.text, textColor: PINE_TEXT });
    }
  });
  const combos = [
    idxDown(L, 2) && idxDown(L, 1) && idxDown(L, 0),
    idxUp(L, 2) && idxUp(L, 1) && idxUp(L, 0),
    idxDown(L, 2) && idxOne(L, 1) && idxDown(L, 0),
    idxUp(L, 2) && idxOne(L, 1) && idxUp(L, 0),
    idxUp(L, 1) && idxDown(L, 0) && !idxOne(L, 2) && !idxDown(L, 2) && !idxDown(L, 3) && !idxThree(L, 2),
    idxDown(L, 1) && idxUp(L, 0) && !idxOne(L, 2) && !idxUp(L, 2) && !idxUp(L, 3) && !idxThree(L, 2),
    idxUp(L, 2) && idxOne(L, 1) && idxDown(L, 0),
    idxDown(L, 2) && idxOne(L, 1) && idxUp(L, 0),
    idxThree(L, 2) && idxUp(L, 1) && idxDown(L, 0),
    idxThree(L, 2) && idxDown(L, 1) && idxUp(L, 0),
    idxThree(L, 1) && idxDown(L, 0),
    idxThree(L, 1) && idxUp(L, 0),
    idxThree(L, 2) && idxOne(L, 1) && idxDown(L, 0),
    idxThree(L, 2) && idxOne(L, 1) && idxUp(L, 0),
    idxOne(L, 2) && idxUp(L, 1) && idxDown(L, 0),
    idxOne(L, 2) && idxDown(L, 1) && idxUp(L, 0),
    idxDown(L, 3) && idxDown(L, 2) && idxUp(L, 1) && idxDown(L, 0),
    idxUp(L, 3) && idxUp(L, 2) && idxDown(L, 1) && idxUp(L, 0),
    idxThree(L, 0) && lt(close[L], at(low, L - 1)),
    idxThree(L, 0) && gt(close[L], at(low, L - 1))
  ];
  combos.forEach((on, k) => {
    if (on)
      flag(`shape${21 + k}`, COMBOS[k][0], COMBOS[k][1] ? BULL : BEAR, "top", 3);
  });
  setDrawingBar(L, true);
  const intradayOrDaily = isIntraday || isDaily;
  const dayLines = (cfg.isPrevDayHighLineActive || cfg.isPrevDayLowLineActive) && intradayOrDaily;
  const weekLines = (cfg.isPrevWeekHighLineActive || cfg.isPrevWeekLowLineActive) && (intradayOrDaily || isWeekly);
  if (dayLines || weekLines || cfg.isDebugLabelActive) {
    const day = sec("D");
    if (!day)
      throw lowerError(weekLines ? "the previous week lines (start of the previous day)" : "the debug label (daily values)");
    const week = weekLines || cfg.isDebugLabelActive ? sec("W") : null;
    if ((weekLines || cfg.isDebugLabelActive) && !week)
      throw lowerError("the weekly values");
    const x1 = at(day.t, L - 1);
    const x2 = toMs(bars[L].time);
    const dash = (y, col) => line.new(x1, y, x2, y, "bar_time", "right", col, "dashed", 1);
    if (cfg.isPrevDayHighLineActive && intradayOrDaily)
      dash(at(day.h, L - 1), cfg.prevDayHighColor);
    if (cfg.isPrevDayLowLineActive && intradayOrDaily)
      dash(at(day.l, L - 1), cfg.prevDayLowColor);
    if (week && cfg.isPrevWeekHighLineActive && (intradayOrDaily || isWeekly))
      dash(at(week.h, L - 1), cfg.prevWeekHighColor);
    if (week && cfg.isPrevWeekLowLineActive && (intradayOrDaily || isWeekly))
      dash(at(week.l, L - 1), cfg.prevWeekLowColor);
    if (week && cfg.isDebugLabelActive) {
      const f = (v) => str.tostring(v, "#.##");
      const debugText = `PrevDay H|L: ${f(at(day.h, L - 1))}|${f(at(day.l, L - 1))}
 PrevWeek H|L: ${f(at(week.h, L - 1))}|${f(at(week.l, L - 1))}`;
      label.new(
        L,
        close[L] - close[L] * 3e-3,
        debugText,
        "bar_index",
        "price",
        BLACK,
        "label_upper_left",
        "#FFFFFF",
        "normal",
        "left"
      );
    }
  }
  setDrawingBar(null);
  return { ...base, markers, barColors, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var StratAssistant = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  barColorConfig,
  drawingKinds
};
export {
  StratAssistant,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};
