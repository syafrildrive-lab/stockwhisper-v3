import {
  hasCalendar,
  securityStarts
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwap-mtf.ts
import { color, timeframe } from "oakscriptjs";
var defaultInputs = {
  timeFrame: "W",
  showBcol: false,
  showPrevVWAP: false
};
var inputConfig = [
  { id: "timeFrame", type: "string", title: "TimeFrame", defval: "W" },
  { id: "showBcol", type: "bool", title: "Show barcolors", defval: false },
  { id: "showPrevVWAP", type: "bool", title: "Show previous VWAP close", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var GREEN = V1("#008000");
var RED = V1("#FF0000");
var plotConfig = [
  { id: "plot0", title: "Plot", color: GREEN, lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Plot", color: GREEN, lineWidth: 1, style: "circles" }
];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var metadata = {
  title: "VWAP MTF",
  shortTitle: "VWAP MTF",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var DAY = 864e5;
var WEEK = 7 * DAY;
function calendarPeriodStart(day, info) {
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
var weekend = (t) => {
  const wd = new Date(t).getUTCDay();
  return wd === 0 || wd === 6;
};
var someWeekend = (bars, ms) => bars.some((b) => weekend(ms ? b.time : b.time * 1e3));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const tf = cfg.timeFrame;
  let mode = "chart";
  let pre = [];
  let info = null;
  let len = 0;
  let inMs = false;
  let everyDay = false;
  return {
    // the UTC periods read the time unit of the first bar and the days of the whole bar set (bars on a weekend)
    key: (bars) => {
      const ms = bars.length > 0 && bars[0].time >= 1e12;
      return `${ms}|${someWeekend(bars, ms)}`;
    },
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = someWeekend(bars, inMs);
      if (hasCalendar(chart)) {
        mode = "pre";
        pre = securityStarts(bars, tf, chart);
      } else if (tf.trim() === "") {
        mode = "chart";
      } else {
        info = timeframe.info(tf);
        if (info.isticks)
          throw new RangeError(`Unsupported timeframe "${tf}"`);
        len = info.isintraday ? timeframe.in_seconds(tf) * 1e3 : 0;
        mode = "utc";
      }
      const s = {
        starts: [],
        prevPlot: [],
        vwapPlot: [],
        barColors: [],
        steps: [],
        vars: {
          vwapsum: NaN,
          volumesum: NaN,
          prevwap: NaN,
          prevVwap: NaN,
          prevDay: NaN,
          sessionStart: NaN,
          prevKey: NaN,
          start: NaN,
          tradingYear: NaN,
          tradingDays: -1,
          prevTradingDay: NaN
        },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.starts, s.prevPlot, s.vwapPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      let start;
      if (mode === "pre")
        start = pre[i];
      else if (mode === "chart")
        start = b.time;
      else {
        const inf = info;
        const t = inMs ? b.time : b.time * 1e3;
        const day = Math.floor(t / DAY) * DAY;
        if (day !== v.prevDay)
          v.sessionStart = everyDay ? day : t;
        v.prevDay = day;
        if (inf.isintraday) {
          v.start = len >= DAY ? v.sessionStart : v.sessionStart + Math.floor((t - v.sessionStart) / len) * len;
        } else if (inf.isdaily && inf.multiplier > 1 && !everyDay) {
          const year = new Date(day).getUTCFullYear();
          if (year !== v.tradingYear) {
            v.tradingYear = year;
            v.tradingDays = -1;
          }
          if (day !== v.prevTradingDay) {
            v.tradingDays++;
            v.prevTradingDay = day;
            if (v.tradingDays % inf.multiplier === 0)
              v.start = t;
          }
        } else {
          const key = calendarPeriodStart(day, inf);
          if (key !== v.prevKey)
            v.start = everyDay ? key : t;
          v.prevKey = key;
        }
        start = inMs ? v.start : Math.floor(v.start / 1e3);
      }
      s.starts[i] = start;
      const newSession = i > 0 && start !== s.starts[i - 1];
      const hl2 = (b.high + b.low) / 2;
      const vol = b.volume ?? NaN;
      v.vwapsum = newSession ? hl2 * vol : v.vwapsum + hl2 * vol;
      v.volumesum = newSession ? vol : v.volumesum + vol;
      const myvwap = v.vwapsum / v.volumesum;
      const coloring = gt(b.close, myvwap) ? GREEN : RED;
      if (newSession)
        v.prevwap = v.prevVwap;
      v.prevVwap = myvwap;
      const prevValue = cfg.showPrevVWAP ? v.prevwap : NaN;
      s.prevPlot[i] = { time: b.time, value: Number.isFinite(prevValue) ? prevValue : NaN, color: gt(b.close, v.prevwap) ? GREEN : RED };
      s.vwapPlot[i] = { time: b.time, value: Number.isFinite(myvwap) ? myvwap : NaN, color: coloring };
      if (cfg.showBcol)
        s.barColors.push({ id: "barcolor0", time: b.time, color: coloring });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.prevPlot.slice(), plot1: s.vwapPlot.slice() },
        barColors: s.barColors.slice()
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
var VwapMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, barColorConfig };
export {
  VwapMtf,
  barColorConfig,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
