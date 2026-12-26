import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/twap.ts
import {
  timeframe,
  periodTime,
  chartSessions
} from "oakscriptjs";
var defaultInputs = {
  anchor: "1D",
  src: "ohlc4",
  offset: 0
};
var inputConfig = [
  { id: "anchor", type: "timeframe", title: "Anchor Period", defval: "1D" },
  { id: "src", type: "source", title: "Source", defval: "ohlc4" },
  { id: "offset", type: "int", title: "Offset", defval: 0, display: "none" }
];
var plotConfig = [
  { id: "plot0", title: "TWAP", color: "#dd7a28", lineWidth: 1 }
];
var metadata = {
  title: "Time Weighted Average Price",
  shortTitle: "TWAP",
  overlay: true
};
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
function hasWeekendBars(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
}
function exchangeCalendar(bars, chart) {
  if (!hasCalendar(chart) || bars.length === 0)
    return null;
  const tf = chartTimeframe(bars, chart);
  if (tf === "")
    return null;
  const ms = bars[0].time >= 1e12;
  const ctx = {
    timeframe: tf,
    timezone: chart.timezone,
    session: chart.session,
    regularSession: chart.regularSession,
    timeUnit: ms ? "ms" : "s"
  };
  try {
    chartSessions(ctx);
    periodTime(bars[0].time, "1D", ctx);
  } catch {
    return null;
  }
  return { ctx, unit: ms ? 1 : 1e3 };
}
function study(inputs) {
  const { anchor, src, offset } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const chartTf = anchor.trim() === "";
  let info = null;
  let calendar = null;
  let ms = false;
  let everyDay = false;
  let len = 0;
  const periodStart = (v, i, bars) => {
    const b = bars[i];
    if (chartTf)
      return b.time;
    const inf = info;
    if (calendar) {
      const t2 = periodTime(b.time, anchor, calendar.ctx);
      if (!Number.isNaN(t2))
        return t2 / calendar.unit;
      return i > 0 && chartSessions(calendar.ctx).bars.stray(b.time * calendar.unit) ? v.prevStart : b.time;
    }
    const t = ms ? b.time : b.time * 1e3;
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
    return ms ? v.start : Math.floor(v.start / 1e3);
  };
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    // periodStarts reads the time unit, the weekend bars of the set and the chart timeframe of the calendar
    key: (bars, chart) => {
      if (chartTf)
        return "";
      const n = bars.length;
      return `${n > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}|${hasCalendar(chart) && n > 0 ? chartTimeframe(bars, chart) : ""}`;
    },
    init(bars, chart) {
      if (!chartTf) {
        info = timeframe.info(anchor);
        if (info.isticks)
          throw new RangeError(`Unsupported timeframe "${anchor}"`);
        calendar = exchangeCalendar(bars, chart);
        ms = bars.length > 0 && bars[0].time >= 1e12;
        everyDay = hasWeekendBars(bars);
        len = info.isintraday ? timeframe.in_seconds(anchor) * 1e3 : 0;
      }
      const s = {
        twapArr: [],
        plotData: [],
        steps: [],
        vars: {
          sum: 0,
          count: 0,
          prevStart: NaN,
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
      s.series = [s.twapArr, s.plotData];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const start = periodStart(v, i, bars);
      if (i > 0 && start !== v.prevStart) {
        v.sum = 0;
        v.count = 0;
      }
      v.prevStart = start;
      const val = value(bars[i]);
      if (val != null && !isNaN(val)) {
        v.sum += val;
        v.count++;
      }
      s.twapArr[i] = v.count > 0 ? v.sum / v.count : NaN;
      if (offset === 0)
        s.plotData[i] = { time: bars[i].time, value: s.twapArr[i] };
    },
    result(s, bars) {
      const plotData = offset === 0 ? s.plotData.slice() : bars.map((bar, i) => {
        const srcIdx = i - offset;
        return { time: bar.time, value: srcIdx >= 0 && srcIdx < bars.length ? s.twapArr[srcIdx] : NaN };
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": plotData }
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
var TWAP = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TWAP,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
