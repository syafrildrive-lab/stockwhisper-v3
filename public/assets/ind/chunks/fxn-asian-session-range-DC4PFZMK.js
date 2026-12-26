import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  mintickOf,
  nowOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/fxn-asian-session-range.ts
import {
  ta,
  Series,
  color,
  str,
  timeframe,
  time as pineTime,
  label,
  resetDrawings,
  setDrawingBar,
  resample,
  barInterval,
  barsUntil,
  chartSessions,
  periodTime
} from "oakscriptjs";
var EPS = 1e-10;
var gtE = (a, b) => a - b > EPS;
var ltE = (a, b) => b - a > EPS;
var geE = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var leE = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var defaultInputs = {
  userSsth: "20",
  userSstm: "00",
  userEsth: "02",
  userEstm: "00",
  userElth: "11",
  userEltm: "30",
  userBoxLineColor: "blue",
  boxLineWidth: 1,
  userBoxLineStyle: "solid",
  sessionLineWidth: 2,
  userUpperlowerLineStyle: "dotted",
  userMidlineColor: "orange",
  userMiddleLineStyle: "dotted",
  userTextColor: "blue",
  userLabelSize: "normal",
  showLondonSession: true,
  showLondonSessionRng: true,
  londonSsth: "03",
  londonSstm: "00",
  londonEsth: "07",
  londonEstm: "00",
  luserBoxLineColor: "teal",
  lboxLineWidth: 1,
  luserBoxLineStyle: "solid",
  lsessionLineWidth: 2,
  luserUpperlowerLineStyle: "dotted",
  luserMidlineColor: "teal",
  luserMiddleLineStyle: "dotted",
  luserTextColor: "teal",
  luserLabelSize: "normal",
  showNySession: true,
  showNySessionRng: true,
  nySsth: "08",
  nySstm: "00",
  nyEsth: "12",
  nyEstm: "00",
  nuserBoxLineColor: "silver",
  nboxLineWidth: 1,
  nuserBoxLineStyle: "solid",
  nsessionLineWidth: 2,
  nuserUpperlowerLineStyle: "dotted",
  nuserMidlineColor: "silver",
  nuserMiddleLineStyle: "dotted",
  nuserTextColor: "silver",
  nuserLabelSize: "normal",
  showADR: true,
  isForexPips: true,
  dailyAdrUser: 1,
  dailyAdrLength: 21,
  showPreviousDayHiLo: true,
  previousDayHiLoColor: "yellow",
  supportLineWidth: 1,
  previousDayHiLoLineStyle: "dashed",
  showHiLoPriceRange: false,
  showHiLoPriceLabel: false,
  showLastWeeklyHiLo: true,
  lastWeeklyHiLoColor: "orange",
  supportLastWeekLineWidth: 1,
  lastWeeklyHiLoStyle: "dashed",
  lastWeeklyHiLoShowLabel: true,
  showWeeklyHiLo: false,
  weeklyHiLoColor: "olive",
  supportWeekLineWidth: 1,
  weeklyHiLoStyle: "dashed",
  weeklyHiLoShowLabel: false,
  showHiLoTime: false
};
var HOURS = Array.from({ length: 24 }, (_v, h) => String(h).padStart(2, "0"));
var MINUTES = ["00", "15", "30", "45"];
var COLOR_NAMES = [
  "aqua",
  "black",
  "blue",
  "fuchsia",
  "gray",
  "green",
  "lime",
  "maroon",
  "navy",
  "olive",
  "orange",
  "purple",
  "red",
  "silver",
  "teal",
  "white",
  "yellow"
];
var STYLES = ["solid", "dashed", "dotted"];
var SIZES = ["tiny", "small", "normal", "large"];
var sessionInputs = (p, l, name, col, defaults) => [
  { id: `${p}Ssth`, type: "string", title: `${name} Start Hour (EST)`, defval: defaults[0], options: HOURS },
  { id: `${p}Sstm`, type: "string", title: `${name} Start Minute (EST)`, defval: "00", options: MINUTES },
  { id: `${p}Esth`, type: "string", title: `${name} End Hour (EST)`, defval: defaults[1], options: HOURS },
  { id: `${p}Estm`, type: "string", title: `${name} End Minute (EST)`, defval: "00", options: MINUTES },
  { id: `${l}userBoxLineColor`, type: "string", title: `${name} Range Border Color`, defval: col, options: COLOR_NAMES },
  { id: `${l}boxLineWidth`, type: "int", title: `${name} Box Line Width`, defval: 1, min: 0, max: 10 },
  { id: `${l}userBoxLineStyle`, type: "string", title: `${name} Box Line Style`, defval: "solid", options: STYLES },
  { id: `${l}sessionLineWidth`, type: "int", title: "Session High / Low / Mid Line Width", defval: 2, min: 0, max: 20 },
  { id: `${l}userUpperlowerLineStyle`, type: "string", title: "Session High / Low Line Style", defval: "dotted", options: STYLES },
  { id: `${l}userMidlineColor`, type: "string", title: "Middle Range Line Color", defval: col, options: COLOR_NAMES },
  { id: `${l}userMiddleLineStyle`, type: "string", title: "Middle Range Line Style", defval: "dotted", options: STYLES },
  { id: `${l}userTextColor`, type: "string", title: "Text Color", defval: col, options: COLOR_NAMES },
  { id: `${l}userLabelSize`, type: "string", title: "Text Size", defval: "normal", options: SIZES }
];
var inputConfig = [
  { id: "userSsth", type: "string", title: "Start Session Hour (EST)", defval: "20", options: HOURS },
  { id: "userSstm", type: "string", title: "Start Session Minute (EST)", defval: "00", options: MINUTES },
  { id: "userEsth", type: "string", title: "End Session Hour (EST)", defval: "02", options: HOURS },
  { id: "userEstm", type: "string", title: "End Session Minute (EST)", defval: "00", options: MINUTES },
  { id: "userElth", type: "string", title: "Extend Session Lines Until Hour (EST)", defval: "11", options: HOURS },
  { id: "userEltm", type: "string", title: "Extend Session Lines Until Minute (EST)", defval: "30", options: MINUTES },
  { id: "userBoxLineColor", type: "string", title: "Asian Range Border Color", defval: "blue", options: COLOR_NAMES },
  { id: "boxLineWidth", type: "int", title: "Asian Box Line Width", defval: 1, min: 0, max: 10 },
  { id: "userBoxLineStyle", type: "string", title: "Asian Box Line Style", defval: "solid", options: STYLES },
  { id: "sessionLineWidth", type: "int", title: "Session High / Low / Mid Line Width", defval: 2, min: 0, max: 20 },
  { id: "userUpperlowerLineStyle", type: "string", title: "Session High / Low Line Style", defval: "dotted", options: STYLES },
  { id: "userMidlineColor", type: "string", title: "Middle Range Line Color", defval: "orange", options: COLOR_NAMES },
  { id: "userMiddleLineStyle", type: "string", title: "Middle Range Line Style", defval: "dotted", options: STYLES },
  { id: "userTextColor", type: "string", title: "Text Color", defval: "blue", options: COLOR_NAMES },
  { id: "userLabelSize", type: "string", title: "Text Size", defval: "normal", options: SIZES },
  { id: "showLondonSession", type: "bool", title: "Show London Session Box", defval: true },
  { id: "showLondonSessionRng", type: "bool", title: "Show London Session Range Pips", defval: true },
  ...sessionInputs("london", "l", "London", "teal", ["03", "07"]),
  { id: "showNySession", type: "bool", title: "Show New York Session Box", defval: true },
  { id: "showNySessionRng", type: "bool", title: "Show New York Session Range Pips", defval: true },
  ...sessionInputs("ny", "n", "New York", "silver", ["08", "12"]),
  { id: "showADR", type: "bool", title: "Show Average Daily Range", defval: true },
  { id: "isForexPips", type: "bool", title: "Display average range as forex pips?", defval: true },
  { id: "dailyAdrUser", type: "int", title: "Show ADR for x days", defval: 1, min: 0 },
  { id: "dailyAdrLength", type: "int", title: "ADR Length parameter (Days - default 3 weeks, 21 days)", defval: 21, min: 0 },
  { id: "showPreviousDayHiLo", type: "bool", title: "Show Previous Days High / Low", defval: true },
  { id: "previousDayHiLoColor", type: "string", title: "Previous Days Line Color", defval: "yellow", options: COLOR_NAMES },
  { id: "supportLineWidth", type: "int", title: "Previous Days Line Width", defval: 1, min: 0, max: 10 },
  { id: "previousDayHiLoLineStyle", type: "string", title: "Previous Days Line Style", defval: "dashed", options: STYLES },
  { id: "showHiLoPriceRange", type: "bool", title: "Show Previous Days Range", defval: false },
  { id: "showHiLoPriceLabel", type: "bool", title: "Show Line Label (YH / YL)", defval: false },
  { id: "showLastWeeklyHiLo", type: "bool", title: "Show Last Weeks High / Low", defval: true },
  { id: "lastWeeklyHiLoColor", type: "string", title: "Last Week Line Color", defval: "orange", options: COLOR_NAMES },
  { id: "supportLastWeekLineWidth", type: "int", title: "Last Week Line Width", defval: 1, min: 0, max: 10 },
  { id: "lastWeeklyHiLoStyle", type: "string", title: "Last Week Line Style", defval: "dashed", options: STYLES },
  { id: "lastWeeklyHiLoShowLabel", type: "bool", title: "Show Line Label (PWH / PWL)", defval: true },
  { id: "showWeeklyHiLo", type: "bool", title: "Show This Weeks High / Low", defval: false },
  { id: "weeklyHiLoColor", type: "string", title: "This Weeks Line Color", defval: "olive", options: COLOR_NAMES },
  { id: "supportWeekLineWidth", type: "int", title: "This Weeks Line Width", defval: 1, min: 0, max: 10 },
  { id: "weeklyHiLoStyle", type: "string", title: "This Weeks Line Style", defval: "dashed", options: STYLES },
  { id: "weeklyHiLoShowLabel", type: "bool", title: "Show Line Label (WH / WL)", defval: false },
  { id: "showHiLoTime", type: "bool", title: "Show Hi / Low Time of Day (Always Displays Eastern Standard Time)", defval: false }
];
var HIDDEN = "rgba(255, 255, 255, 0)";
var plotConfig = [
  { id: "plot0", title: "Asian Range High", color: HIDDEN, lineWidth: 1 },
  { id: "plot1", title: "Asian Range Low", color: HIDDEN, lineWidth: 1 },
  { id: "plot2", title: "London Range High", color: HIDDEN, lineWidth: 1 },
  { id: "plot3", title: "London Range Low", color: HIDDEN, lineWidth: 1 },
  { id: "plot4", title: "New York Range High", color: HIDDEN, lineWidth: 1 },
  { id: "plot5", title: "New York Range Low", color: HIDDEN, lineWidth: 1 }
];
var metadata = {
  title: "FXN - Asian Session Range",
  shortTitle: "Asian Session Range",
  overlay: true
};
var COLORS = {
  aqua: "#00BCD4",
  black: "#363A45",
  blue: "#2196F3",
  fuchsia: "#E040FB",
  gray: "#787B86",
  green: "#4CAF50",
  lime: "#00E676",
  maroon: "#880E4F",
  navy: "#311B92",
  olive: "#808000",
  orange: "#FF9800",
  purple: "#9C27B0",
  red: "#FF5252",
  silver: "#B2B5BE",
  teal: "#00897B",
  white: "#FFFFFF",
  yellow: "#FFEB3B"
};
var UTC_EXCHANGE_OFFSET = 4;
var WEEKDAYS = ":23456";
var MAX_LABELS = 50;
var ONE_DAY = 1e3 * 60 * 60 * 24;
function exchangeHour(input, offset) {
  const n = HOURS.indexOf(input);
  const hour = (n < 0 ? 0 : n) + offset;
  let text;
  if (hour >= 24)
    text = hour === 24 ? "00" : `0${str.tostring(hour - 24)}`;
  else
    text = hour < 10 ? `0${str.tostring(hour)}` : str.tostring(hour);
  return { hour, text };
}
var minuteOf = (input) => MINUTES.includes(input) ? Number(input) : 0;
function timeframeBars(bars, tf, context) {
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { high: exchange.htf.map((b) => b.high), low: exchange.htf.map((b) => b.low), group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { high: htf.map((b) => b.high), low: htf.map((b) => b.low), group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const MINTICK = mintickOf(chart);
  const TZ = timezoneOf(chart);
  const utcExchange = TZ === "Etc/UTC" || TZ === "UTC";
  const EXCHANGE_OFFSET = utcExchange ? UTC_EXCHANGE_OFFSET : 0;
  const n = bars.length;
  const inMs = n > 0 && bars[0].time >= 1e12;
  const ms = (t) => inMs ? t : t * 1e3;
  const out = (tMs) => inMs ? tMs : tMs / 1e3;
  const period = chartTimeframe(bars, chart);
  const info = period === "" ? null : timeframe.info(period);
  const col = (name) => COLORS[name] ?? COLORS.black;
  const style = (name) => name === "dashed" || name === "dotted" ? name : "solid";
  const size = (name) => SIZES.includes(name) ? name : "normal";
  const dailyAdr = Math.trunc(cfg.dailyAdrUser) + 2;
  const lblTP = 70;
  const wlineTP = 30;
  const supportLineColor = col(cfg.previousDayHiLoColor);
  const supportLineLabelColor = String(color.new(col(cfg.previousDayHiLoColor), lblTP));
  const supportLastWeekLineColor = col(cfg.lastWeeklyHiLoColor);
  const supportLastWeekLineLabelColor = String(color.new(col(cfg.lastWeeklyHiLoColor), lblTP));
  const supportWeekLineColor = String(color.new(col(cfg.weeklyHiLoColor), wlineTP));
  const nlabelsize = size(cfg.nuserLabelSize);
  const chartPeriodInt = ["1", "3", "5", "15", "30", "45"].includes(period) ? Number(period) : 15;
  const smallPeriod = period === "5" || period === "3" || period === "1";
  const validResolution = !(info === null || info.isdwm || ["120", "240", "180", "360"].includes(period));
  const session = (ssth, sstm, esth, estm) => {
    const start = exchangeHour(ssth, EXCHANGE_OFFSET);
    const end = exchangeHour(esth, EXCHANGE_OFFSET);
    const endMinute = minuteOf(estm);
    const offsetMinute = endMinute + chartPeriodInt;
    return {
      startHour: start.hour,
      startMinute: minuteOf(sstm),
      endHour: end.hour,
      endMinute,
      endText: end.text,
      // rth_ses and rth_fill_ses (the end minute moved by one chart period)
      ses: `${start.text}${sstm}-${end.text}${estm}`,
      fillSes: `${start.text}${sstm}-${end.text}${smallPeriod && endMinute === 0 ? "0" : ""}${str.tostring(offsetMinute)}`,
      low: NaN,
      high: NaN,
      prevLow: NaN,
      prevHigh: NaN,
      t: NaN,
      active: false,
      prevActive: false
    };
  };
  const asian = session(cfg.userSsth, cfg.userSstm, cfg.userEsth, cfg.userEstm);
  const london = session(cfg.londonSsth, cfg.londonSstm, cfg.londonEsth, cfg.londonEstm);
  const ny = session(cfg.nySsth, cfg.nySstm, cfg.nyEsth, cfg.nyEstm);
  const trdSes = `${asian.endText}${cfg.userEstm}-${ny.endText}${cfg.nyEstm}`;
  const rangeBreak = [];
  const endLineHour = exchangeHour(cfg.userElth, EXCHANGE_OFFSET).hour;
  const endLineMinute = minuteOf(cfg.userEltm);
  const supportHour = 17 + EXCHANGE_OFFSET;
  const barMs = info?.isintraday ? timeframe.in_seconds(period) * 1e3 : void 0;
  const inSession = (tMs, ses) => pineTime.inSession(tMs, ses + WEEKDAYS, TZ, barMs);
  const sessionContexts = /* @__PURE__ */ new Map();
  const sessionStart = (tMs, ses) => {
    let ctx = sessionContexts.get(ses);
    if (!ctx) {
      ctx = { timeframe: period || "1D", timezone: TZ, session: ses + WEEKDAYS, timeUnit: "ms" };
      sessionContexts.set(ses, ctx);
    }
    return periodTime(tMs, "D", ctx, ses + WEEKDAYS);
  };
  const day = validResolution ? timeframeBars(bars, "D", chart) : null;
  const week = validResolution ? timeframeBars(bars, "W", chart) : null;
  let dayAdr = [];
  if (day) {
    const ranges = day.high.map((_h, k) => k > 0 ? day.high[k - 1] - day.low[k - 1] : NaN);
    const bucket = ranges.map((_v, k) => ({ time: k, open: 0, high: 0, low: 0, close: 0 }));
    dayAdr = ta.sma(Series.fromArray(bucket, ranges), Math.trunc(cfg.dailyAdrLength)).toArray().map((v) => v ?? NaN);
  }
  const toPips = (val) => cfg.isForexPips ? Math.round(val / MINTICK / 10) : Math.round(val / MINTICK);
  const lookbackLength = 95;
  const hb = cfg.showHiLoTime ? ta.highestbars(Series.fromArray(bars, bars.map((b) => b.high)), lookbackLength).toArray() : [];
  const lb = cfg.showHiLoTime ? ta.lowestbars(Series.fromArray(bars, bars.map((b) => b.low)), lookbackLength).toArray() : [];
  resetDrawings({ label: MAX_LABELS });
  const labelData = /* @__PURE__ */ new Map();
  const addLabel = (l) => {
    const obj = { ...l, ref: label.new(l.time, l.price, l.text, "bar_time") };
    labelData.set(obj.ref, obj);
    return obj;
  };
  const last = {};
  const replaceLabel = (site, l) => {
    const old = last[site];
    last[site] = addLabel(l);
    if (old)
      label.delete(old.ref);
  };
  const timeAt = (i) => i >= 0 ? ms(bars[i].time) : NaN;
  const labelOffset = (i) => {
    const back = period === "1" ? 180 : period === "3" ? 60 : period === "5" ? 36 : period === "15" ? 12 : period === "60" ? 3 : 12;
    return timeAt(i - back);
  };
  const rangeLabel = (i, s, text, textColor, labelSize) => {
    addLabel({ time: labelOffset(i), price: s.prevLow, text, style: "label_up", textColor, size: labelSize, noColor: true });
  };
  const now = nowOf(chart);
  const plots = {};
  for (let k = 0; k < 6; k++)
    plots[`plot${k}`] = [];
  const bgColors = [];
  const bgSilver = String(color.new(COLORS.silver, 100));
  const lines = [];
  const stamp = (tMs, dayShift, hour, minute) => pineTime.timestamp(
    TZ,
    pineTime.year(tMs, TZ),
    pineTime.month(tMs, TZ),
    pineTime.dayofmonth(tMs, TZ) + dayShift,
    hour,
    minute
  );
  let calendar = null;
  if (hasCalendar(chart) && period !== "" && n > 0) {
    calendar = { timeframe: period, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession, timeUnit: inMs ? "ms" : "s" };
    try {
      chartSessions(calendar);
    } catch {
      calendar = null;
    }
  }
  const interval = barInterval(bars);
  const lineTime = (tMs) => {
    const t = out(tMs);
    if (!calendar || !(t > bars[n - 1].time))
      return t;
    const slots = barsUntil(bars[n - 1].time, out(Math.round(tMs / 1e3) * 1e3), calendar);
    return Number.isNaN(slots) ? t : bars[n - 1].time + slots * interval;
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const tMs = ms(bar.time);
    const hour = pineTime.hour(tMs, TZ);
    const minute = pineTime.minute(tMs, TZ);
    const lastBar = i === n - 1;
    for (const s of [asian, london, ny]) {
      const t = sessionStart(tMs, s.ses);
      const openBar = Number.isNaN(s.t) && !Number.isNaN(t) || s.t < t;
      s.t = t;
      s.prevActive = s.active;
      s.active = inSession(tMs, s.ses);
      s.prevLow = s.low;
      s.prevHigh = s.high;
      if (s.active) {
        s.low = openBar ? bar.low : Math.min(s.prevLow, bar.low);
        s.high = openBar ? bar.high : Math.max(s.prevHigh, bar.high);
      }
    }
    const pipsRange = (s) => (s.prevHigh - s.prevLow) / MINTICK / 10;
    {
      const inTradable = inSession(tMs, trdSes);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const below = inTradable && geE(prevClose, asian.low) && ltE(bar.close, asian.low);
      const above = inTradable && leE(prevClose, asian.high) && gtE(bar.close, asian.high);
      rangeBreak.push(below || above);
    }
    const startTimeDelta = 24 - asian.startHour + 1;
    const startAlign = hour + startTimeDelta > 24 ? 0 : 1;
    const overnight = asian.startHour >= asian.endHour;
    const endBoxAlign = overnight ? hour + startTimeDelta > 24 ? 1 : 0 : hour + startTimeDelta > 24 ? 0 : -1;
    let endAlign;
    if (overnight)
      endAlign = hour + startTimeDelta > 24 ? 1 : 0;
    else if (endBoxAlign === 0)
      endAlign = 1;
    else
      endAlign = hour + startTimeDelta > 24 ? -1 : 0;
    if (lastBar) {
      const fromDate = stamp(tMs, -startAlign, asian.startHour, asian.startMinute);
      const toDate = stamp(tMs, endBoxAlign, asian.endHour, asian.endMinute) - chartPeriodInt;
      const lineToDate = stamp(tMs, endAlign, endLineHour, endLineMinute);
      const mid = (asian.low + asian.high) / 2;
      const lineColor = col(cfg.userBoxLineColor);
      const midColor = col(cfg.userMidlineColor);
      const boxStyle = style(cfg.userBoxLineStyle);
      const boxWidth = Math.trunc(cfg.boxLineWidth);
      const wide = Math.trunc(cfg.sessionLineWidth);
      const line = (x1, y1, x2, y2, c, st, width) => {
        lines.push({ time1: lineTime(x1), price1: y1, time2: lineTime(x2), price2: y2, color: c, style: st, width });
      };
      line(fromDate, asian.low, toDate, asian.low, lineColor, boxStyle, boxWidth);
      line(fromDate, asian.high, toDate, asian.high, lineColor, boxStyle, boxWidth);
      line(fromDate, mid, toDate, mid, midColor, style(cfg.userMiddleLineStyle), wide);
      line(fromDate, asian.high, fromDate, asian.low, lineColor, boxStyle, boxWidth);
      line(toDate, asian.high, toDate, asian.low, lineColor, boxStyle, boxWidth);
      line(toDate, asian.low, lineToDate, asian.low, lineColor, style(cfg.userUpperlowerLineStyle), wide);
      line(toDate, asian.high, lineToDate, asian.high, lineColor, style(cfg.userUpperlowerLineStyle), wide);
      line(toDate, mid, lineToDate, mid, midColor, style(cfg.userMiddleLineStyle), wide);
      const box = (s, show, c, midC, st, width, midStyle, midWidth) => {
        if (!(show && validResolution))
          return;
        const delta = 24 - s.startHour + 1;
        const sAlign = hour + delta > 24 ? 0 : 1;
        const eAlign = hour >= s.startHour && sAlign === 0 ? 0 : 1;
        const from = stamp(tMs, -sAlign, s.startHour, s.startMinute);
        const to = stamp(tMs, -eAlign, s.endHour, s.endMinute) - chartPeriodInt;
        const m = (s.low + s.high) / 2;
        line(from, s.low, to, s.low, c, st, width);
        line(from, s.high, to, s.high, c, st, width);
        line(from, m, to, m, midC, midStyle, midWidth);
        line(from, s.high, from, s.low, c, st, width);
        line(to, s.high, to, s.low, c, st, width);
      };
      box(
        london,
        cfg.showLondonSession,
        col(cfg.luserBoxLineColor),
        col(cfg.luserMidlineColor),
        style(cfg.luserBoxLineStyle),
        Math.trunc(cfg.lboxLineWidth),
        style(cfg.luserMiddleLineStyle),
        Math.trunc(cfg.lsessionLineWidth)
      );
      box(
        ny,
        cfg.showNySession,
        col(cfg.nuserBoxLineColor),
        col(cfg.nuserMidlineColor),
        style(cfg.nuserBoxLineStyle),
        Math.trunc(cfg.nboxLineWidth),
        style(cfg.nuserMiddleLineStyle),
        Math.trunc(cfg.nsessionLineWidth)
      );
      if (day && week) {
        const d = day.group[i];
        const w = week.group[i];
        const supportAlign = hour + startTimeDelta > 24 ? 0 : 1;
        const supportFrom = stamp(tMs, -supportAlign, supportHour, 0);
        const supportTo = stamp(tMs, 1 - supportAlign, supportHour, 0) - chartPeriodInt;
        const prev = (a, k) => k > 0 ? a[k - 1] : NaN;
        const supportStyle = style(cfg.previousDayHiLoLineStyle);
        const supportWidth = Math.trunc(cfg.supportLineWidth);
        if (cfg.showPreviousDayHiLo) {
          line(supportFrom, prev(day.high, d), supportTo, prev(day.high, d), supportLineColor, supportStyle, supportWidth);
          line(supportFrom, prev(day.low, d), supportTo, prev(day.low, d), supportLineColor, supportStyle, supportWidth);
        }
        if (cfg.showWeeklyHiLo) {
          line(supportFrom, week.high[w], supportTo, week.high[w], supportWeekLineColor, supportStyle, supportWidth);
          line(supportFrom, week.low[w], supportTo, week.low[w], supportWeekLineColor, supportStyle, supportWidth);
        }
        if (cfg.showLastWeeklyHiLo) {
          const lastStyle = style(cfg.lastWeeklyHiLoStyle);
          const lastWidth = Math.trunc(cfg.supportLastWeekLineWidth);
          line(supportFrom, prev(week.high, w), supportTo, prev(week.high, w), supportLastWeekLineColor, lastStyle, lastWidth);
          line(supportFrom, prev(week.low, w), supportTo, prev(week.low, w), supportLastWeekLineColor, lastStyle, lastWidth);
        }
      }
    }
    const inFill = (s) => validResolution && inSession(tMs, s.fillSes);
    const asianFill = inFill(asian);
    plots.plot0.push({ time: bar.time, value: asianFill ? asian.high : NaN });
    plots.plot1.push({ time: bar.time, value: asianFill ? asian.low : NaN });
    if (validResolution && asian.active)
      bgColors.push({ time: bar.time, color: bgSilver, id: "bgcolor0" });
    if (!asian.active && asian.prevActive && validResolution) {
      let text = `A = ${str.tostring(pipsRange(asian))}`;
      if (info !== null && (info.isintraday || info.isdaily) && cfg.showADR && now - tMs < ONE_DAY * dailyAdr && day) {
        text += `
ADR = ${str.tostring(toPips(dayAdr[day.group[i]]))}`;
      }
      rangeLabel(i, asian, text, col(cfg.userTextColor), size(cfg.userLabelSize));
    }
    const londonFill = cfg.showLondonSession && inFill(london);
    plots.plot2.push({ time: bar.time, value: londonFill ? london.high : NaN });
    plots.plot3.push({ time: bar.time, value: londonFill ? london.low : NaN });
    if (londonFill)
      bgColors.push({ time: bar.time, color: bgSilver, id: "bgcolor1" });
    if (cfg.showLondonSessionRng && !london.active && london.prevActive && validResolution) {
      rangeLabel(i, london, `L = ${str.tostring(pipsRange(london))}`, col(cfg.luserTextColor), size(cfg.luserLabelSize));
    }
    const nyFill = cfg.showNySession && inFill(ny);
    plots.plot4.push({ time: bar.time, value: nyFill ? ny.high : NaN });
    plots.plot5.push({ time: bar.time, value: nyFill ? ny.low : NaN });
    if (nyFill)
      bgColors.push({ time: bar.time, color: bgSilver, id: "bgcolor2" });
    if (cfg.showNySessionRng && !ny.active && ny.prevActive && validResolution) {
      rangeLabel(i, ny, `N = ${str.tostring(pipsRange(ny))}`, col(cfg.nuserTextColor), nlabelsize);
    }
    if (day && week && hour === (utcExchange ? 0 : 20) && minute === 0) {
      const d = day.group[i];
      const w = week.group[i];
      const prev = (a, k) => k > 0 ? a[k - 1] : NaN;
      const back = (k) => tMs - (tMs - timeAt(i - 1)) * k;
      const text = (site, time, price, t, textColor) => {
        replaceLabel(site, { time, price, text: t, style: "none", textColor, size: nlabelsize, noColor: true });
      };
      if (cfg.showPreviousDayHiLo) {
        const switchPeriod = hour >= 20 && minute === 0 && hour <= 23 && minute <= 59;
        const pdh = switchPeriod ? prev(day.high, d) : day.high[d];
        const pdl = switchPeriod ? prev(day.low, d) : day.low[d];
        const range = str.tostring((pdh - pdl) / MINTICK / 10);
        if (cfg.showHiLoPriceRange) {
          if (cfg.showHiLoPriceLabel) {
            text("pdHi1", back(15), pdh, `YH (${range})`, supportLineLabelColor);
            text("pdLow1", back(14), pdl, "YL", supportLineLabelColor);
          } else {
            text("pdHi2", back(15), pdh, range, supportLineLabelColor);
          }
        }
        if (cfg.showHiLoPriceLabel && !cfg.showHiLoPriceRange) {
          text("pdHi3", back(14), pdh, "YH", supportLineLabelColor);
          text("pdLow3", back(14), pdl, "YL", supportLineLabelColor);
        }
      }
      if (cfg.showWeeklyHiLo && cfg.weeklyHiLoShowLabel) {
        text("wkHi", back(14), week.high[w], "WH", supportWeekLineColor);
        text("wkLow", back(14), week.low[w], "WL", supportWeekLineColor);
      }
      if (cfg.showLastWeeklyHiLo && cfg.lastWeeklyHiLoShowLabel) {
        text("lwkHi", back(14), prev(week.high, w), "PWH", supportLastWeekLineLabelColor);
        text("lwkLow", back(14), prev(week.low, w), "PWL", supportLastWeekLineLabelColor);
      }
    }
    if (cfg.showHiLoTime && validResolution && hour === 16 && minute === 45) {
      const hi = i - Math.abs(hb[i] ?? NaN);
      const lo = i - Math.abs(lb[i] ?? NaN);
      const clock = (k) => k >= 0 ? `${str.tostring(pineTime.hour(timeAt(k), TZ))}:${str.tostring(pineTime.minute(timeAt(k), TZ))}` : "NaN:NaN";
      addLabel({ time: timeAt(i - 10), price: hi >= 0 ? bars[hi].high : NaN, text: `HOD: ${clock(hi)}`, style: "none", textColor: COLORS.silver, noColor: false });
      addLabel({ time: timeAt(i - 10), price: lo >= 0 ? bars[lo].low : NaN, text: `LOD: ${clock(lo)}`, style: "none", textColor: COLORS.silver, noColor: false });
    }
  }
  setDrawingBar(null);
  const fillColor = (c) => `rgba(${parseInt(c.slice(1, 3), 16)}, ${parseInt(c.slice(3, 5), 16)}, ${parseInt(c.slice(5, 7), 16)}, 0.1)`;
  const fillColors = (c, show) => bars.map(() => show && validResolution ? fillColor(c) : "transparent");
  const fills = [
    { plot1: "plot0", plot2: "plot1", colors: fillColors(COLORS.blue, true) },
    { plot1: "plot2", plot2: "plot3", colors: fillColors(COLORS.teal, cfg.showLondonSession) },
    { plot1: "plot4", plot2: "plot5", colors: fillColors(COLORS.silver, cfg.showNySession) }
  ];
  const ok = (...v) => v.every((x) => Number.isFinite(x));
  const noColor = String(color.new(COLORS.black, 100));
  const outLabels = label.all().map((ref) => labelData.get(ref)).filter((l) => ok(l.time, l.price)).map((l) => ({
    time: out(l.time),
    price: l.price,
    text: l.text,
    style: l.style,
    ...l.noColor ? { color: noColor } : {},
    ...l.textColor !== void 0 ? { textColor: l.textColor } : {},
    ...l.size !== void 0 ? { size: l.size } : {}
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills,
    bgColors,
    lines: lines.filter((l) => ok(l.time1, l.price1, l.time2, l.price2)),
    labels: outLabels,
    // alertcondition(isCloseBelow or isCloseAbove, 'Asian Range Break')
    alerts: alertStates(alertConditions, bars, [rangeBreak])
  };
}
var alertConditions = [
  { id: "alert0", title: "Asian Range Break", message: "Price has closed outside the Asian Session Range." }
];
var FxnAsianSessionRange = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  FxnAsianSessionRange,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
