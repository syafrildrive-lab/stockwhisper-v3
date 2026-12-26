import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityStarts
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/opening-range-breakout-with-2-profit-targets.ts
import {
  color,
  time,
  timeframe,
  resample,
  periodTime
} from "oakscriptjs";
var defaultInputs = {
  sessNum: 4,
  desc: false,
  forexUsBankingOpen: "0800-1700",
  goldUsOpen: "0820-1700",
  oilUsOpen: "0900-1700",
  usStocksOpen: "0930-1600",
  nyForexOpen: "1700-1600",
  europeOpen: "0200-1700",
  pt1: 5,
  pt2: 10,
  res: "60",
  snp: true
};
var inputConfig = [
  { id: "sessNum", type: "int", title: "Session to use (0 = 24 Hours, Other Numbers Listed Below)", defval: 4, min: 0, max: 6 },
  { id: "desc", type: "bool", title: "Below---Line Plot Start Times and End Times---Change Input Above To Select", defval: false },
  { id: "forexUsBankingOpen", type: "session", title: "1 - Forex U.S. Banks Open -- ALL START TIMES = START OF OPENING RANGE!!!", defval: "0800-1700" },
  { id: "goldUsOpen", type: "session", title: "2 - Gold U.S. Open -- All End Times are when Lines Stop Plotting", defval: "0820-1700" },
  { id: "oilUsOpen", type: "session", title: "3 - Oil U.S. Open", defval: "0900-1700" },
  { id: "usStocksOpen", type: "session", title: "4 - U.S. Cash Cash Session - Stocks Session", defval: "0930-1600" },
  { id: "nyForexOpen", type: "session", title: "5 - NY Forex Open", defval: "1700-1600" },
  { id: "europeOpen", type: "session", title: "6 - Europe", defval: "0200-1700" },
  { id: "pt1", type: "int", title: "Profit Target 1 - Multiple of Opening Range *.1, 5 = .5, 7 = .7, 10 = 1, 15 = 1.5 etc.", defval: 5, min: 1, max: 15 },
  { id: "pt2", type: "int", title: "Profit Target 2 - Multiple of Opening Range *.1, 10 = 1, 15 = 1.5, 18 = 1.8, etc.", defval: 10, min: 1, max: 30 },
  { id: "res", type: "timeframe", title: "Length Of Opening Range?", defval: "60" },
  { id: "snp", type: "bool", title: "Plot 1 and 2 When 1st and 2nd Profit Target are Achieved?", defval: true }
];
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1("#00FF00");
var YELLOW = V1("#FFFF00");
var RED = V1("#FF0000");
var FUCHSIA = V1("#FF00FF");
var AQUA = V1("#00FFFF");
var WHITE = String(color.new("#FFFFFF", 0));
var BG = String(color.new("#C0C0C0", 85));
var FILL = String(color.new("#C0C0C0", 70));
var plotConfig = [
  { id: "plot0", title: "Opening Range High", color: YELLOW, lineWidth: 4, style: "circles" },
  { id: "plot1", title: "Opening Range Low", color: YELLOW, lineWidth: 4, style: "circles" },
  { id: "plot2", title: "Profit Target 1 High", color: FUCHSIA, lineWidth: 4, style: "circles" },
  { id: "plot3", title: "Profit Target 1 Low", color: FUCHSIA, lineWidth: 4, style: "circles" },
  { id: "plot4", title: "Profit Target 2 High", color: AQUA, lineWidth: 4, style: "circles" },
  { id: "plot5", title: "Profit Target 2 Low", color: AQUA, lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "_CM_Opening-Range-Final",
  shortTitle: "_CM_OpenRange_PlusTargets",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function timeframeBars(bars, tf, chartTf, chart) {
  const same = tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
  if (!same && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
  }
  const { bars: htf, group } = resample(bars, same ? bars.map((b) => b.time) : securityStarts(bars, tf, chart));
  const first = group.flatMap((g, i) => i === 0 || g !== group[i - 1] ? [i] : []);
  return { first, start: htf.map((b) => b.time), high: htf.map((b) => b.high), low: htf.map((b) => b.low), group };
}
var DAY = 864e5;
function hasWeekendBars(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
}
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
    first: 0,
    hi: NaN,
    lo: NaN
  };
}
function opensPeriod(st, i, time2, t, everyDay, ms) {
  let out;
  if (st.mode === "chart")
    out = time2;
  else {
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
    out = ms ? st.start : Math.floor(st.start / 1e3);
  }
  const opens = i === 0 || out !== st.out;
  st.out = out;
  return opens;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sessions = [cfg.forexUsBankingOpen, cfg.goldUsOpen, cfg.oilUsOpen, cfg.usStocksOpen, cfg.nyForexOpen, cfg.europeOpen];
  const picked = cfg.sessNum >= 1 && cfg.sessNum <= 6 ? sessions[cfg.sessNum - 1] : "0000-0000";
  const sessToUse = picked.includes(":") ? picked : `${picked}:23456`;
  const allDay = cfg.sessNum === 0;
  const pft1 = cfg.pt1 * 0.1;
  const pft2 = cfg.pt2 * 0.1;
  let ms = false;
  let everyDay = false;
  let tz = "Etc/UTC";
  let chartMs = NaN;
  let resCtx = null;
  function outputs(plots, markers, bars, i, active, highRes, lowRes) {
    const { high, low } = bars[i];
    const t = bars[i].time;
    const range = highRes - lowRes;
    const highRes2 = highRes + range * pft1;
    const lowRes2 = lowRes - range * pft1;
    const highRes3 = highRes + range * pft2;
    const lowRes3 = lowRes - range * pft2;
    const show = (v) => active ? v : NaN;
    plots[0][i] = { time: t, value: show(highRes), color: gt(high, highRes) ? LIME : YELLOW };
    plots[1][i] = { time: t, value: show(lowRes), color: lt(low, lowRes) ? RED : YELLOW };
    plots[2][i] = { time: t, value: show(highRes2), color: gt(high, highRes2) ? LIME : FUCHSIA };
    plots[3][i] = { time: t, value: show(lowRes2), color: lt(low, lowRes2) ? LIME : FUCHSIA };
    plots[4][i] = { time: t, value: show(highRes3), color: gt(high, highRes3) ? LIME : AQUA };
    plots[5][i] = { time: t, value: show(lowRes3), color: lt(low, lowRes3) ? LIME : AQUA };
    const H = (k) => k >= 0 ? bars[k].high : NaN;
    const L = (k) => k >= 0 ? bars[k].low : NaN;
    const upHit = (lvl) => ge(high, lvl) && [1, 2, 3, 4, 5].every((k) => lt(H(i - k), lvl));
    const downHit = (lvl) => le(low, lvl) && [1, 2, 3, 4, 5].every((k) => gt(L(i - k), lvl));
    const mark = (id, position, text) => {
      markers.push({ id, time: t, position, shape: "circle", color: "transparent", text, textColor: WHITE });
    };
    if (cfg.snp && active) {
      if (upHit(highRes2))
        mark("char0", "aboveBar", "1");
      if (downHit(lowRes2) && gt(low, lowRes3))
        mark("char1", "belowBar", "1");
      if (upHit(highRes3))
        mark("char2", "aboveBar", "2");
      if (downHit(lowRes3))
        mark("char3", "belowBar", "2");
    }
  }
  return {
    // the chart timeframe from the bar gaps, the time unit of the first bar and the weekend bars of the set (the
    // start of the UTC days of the periods)
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}`,
    // with the exchange calendar the bars of the range timeframe come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      const n = bars.length;
      tz = timezoneOf(chart);
      const chartTf = chartTimeframe(bars, chart);
      ms = n > 0 && bars[0].time >= 1e12;
      everyDay = hasWeekendBars(bars);
      chartMs = chartTf === "" ? NaN : timeframe.in_seconds(chartTf) * 1e3;
      const resTf = cfg.res.trim() === "" ? chartTf : cfg.res;
      const ctx = { timeframe: resTf || "1D", timezone: tz, session: sessToUse, timeUnit: ms ? "ms" : "s" };
      resCtx = ctx;
      const tf = cfg.res;
      const same = tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf);
      let pre = null;
      let tfSt = null;
      let day = null;
      if (hasCalendar(chart)) {
        const dayStarts = periodStarts(bars, "D", chart);
        const sessionDay = (barTime, firstBar) => {
          if (allDay)
            return dayStarts[firstBar];
          return periodTime(barTime, "D", ctx, sessToUse);
        };
        const { first, start: tfStart, high: tfHigh, low: tfLow, group } = timeframeBars(bars, cfg.res, chartTf, chart);
        const highRange = [];
        const lowRange = [];
        let hr = NaN;
        let lr = NaN;
        for (let j = 0; j < first.length; j++) {
          const cur = sessionDay(tfStart[j], first[j]);
          const prev = j > 0 ? sessionDay(tfStart[j - 1], first[j - 1]) : NaN;
          if (!isNaN(cur) && !isNaN(prev) && cur !== prev) {
            hr = tfHigh[j];
            lr = tfLow[j];
          }
          highRange.push(hr);
          lowRange.push(lr);
        }
        pre = { highRes: group.map((g) => highRange[g]), lowRes: group.map((g) => lowRange[g]) };
      } else {
        if (!same && timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
        }
        if (!same)
          periodStarts([], tf);
        tfSt = tfState(same ? "chart" : "utc", tf);
        day = allDay ? tfState("utc", "D") : null;
      }
      const s = {
        pre,
        active: [],
        plots: [[], [], [], [], [], []],
        markers: [],
        bgColors: [],
        steps: [],
        vars: { tf: tfSt, day, prevSessDay: NaN, curNew: false, hrBefore: NaN, lrBefore: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.active, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      if (!s.pre) {
        const st = v.tf;
        const tMs = ms ? t : t * 1e3;
        let dayOut = NaN;
        if (v.day) {
          opensPeriod(v.day, i, t, tMs, everyDay, ms);
          dayOut = v.day.out;
        }
        const opens = opensPeriod(st, i, t, tMs, everyDay, ms);
        if (opens) {
          if (i > 0) {
            const hr = v.curNew ? st.hi : v.hrBefore;
            const lr = v.curNew ? st.lo : v.lrBefore;
            for (let j = st.first; j < i; j++)
              outputs(s.plots, s.markers, bars, j, s.active[j], hr, lr);
            v.hrBefore = hr;
            v.lrBefore = lr;
          }
          const cur = allDay ? dayOut : periodTime(st.out, "D", resCtx, sessToUse);
          v.curNew = !isNaN(cur) && !isNaN(v.prevSessDay) && cur !== v.prevSessDay;
          v.prevSessDay = cur;
          st.first = i;
          st.hi = b.high;
          st.lo = b.low;
        } else {
          st.hi = Math.max(st.hi, b.high);
          st.lo = Math.min(st.lo, b.low);
        }
      }
      const active = allDay || time.inSession(ms ? t : t * 1e3, sessToUse, tz, Number.isFinite(chartMs) ? chartMs : void 0);
      s.active[i] = active;
      if (s.pre)
        outputs(s.plots, s.markers, bars, i, active, s.pre.highRes[i], s.pre.lowRes[i]);
      if (active)
        s.bgColors.push({ time: t, color: BG });
    },
    copyVars: (v) => ({ ...v, tf: v.tf ? { ...v.tf } : null, day: v.day ? { ...v.day } : null }),
    result(s, bars) {
      const n = bars.length;
      const plots = s.plots.map((p) => p.slice());
      const markers = s.markers.slice();
      const v = s.vars;
      if (v.tf && n > 0) {
        const st = v.tf;
        const hr = v.curNew ? st.hi : v.hrBefore;
        const lr = v.curNew ? st.lo : v.lrBefore;
        for (let j = st.first; j < n; j++)
          outputs(plots, markers, bars, j, s.active[j], hr, lr);
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: plots[0], plot1: plots[1], plot2: plots[2], plot3: plots[3], plot4: plots[4], plot5: plots[5] },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: FILL, title: "Opening Range Fill" } }],
        markers,
        bgColors: s.bgColors.slice()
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
var OpeningRangeBreakoutWith2ProfitTargets = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  OpeningRangeBreakoutWith2ProfitTargets,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
