import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-high-low-open-close-weekly-intraday.ts
import {
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  swt: false,
  swy: false,
  st: true,
  sy: false,
  stf: false,
  syf: false,
  stt: false,
  syt: false,
  sto: false,
  syo: false
};
var inputConfig = [
  { id: "swt", type: "bool", title: "Show This Weeks OHLC?", defval: false },
  { id: "swy", type: "bool", title: "Show Previous Weeks OHLC?", defval: false },
  { id: "st", type: "bool", title: "Show Todays OHLC?", defval: true },
  { id: "sy", type: "bool", title: "Show Yesterdays OHLC?", defval: false },
  { id: "stf", type: "bool", title: "Show 4-Hour OHLC?", defval: false },
  { id: "syf", type: "bool", title: "Show Previous 4-hour OHLC?", defval: false },
  { id: "stt", type: "bool", title: "Show 2-Hour OHLC?", defval: false },
  { id: "syt", type: "bool", title: "Show Previous 2-hour OHLC?", defval: false },
  { id: "sto", type: "bool", title: "Show 1-Hour OHLC?", defval: false },
  { id: "syo", type: "bool", title: "Show Previous 1-hour OHLC?", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var SILVER = V1("#C0C0C0");
var FUCHSIA = V1("#FF00FF");
var GREEN = V1("#008000");
var LIME = V1("#00FF00");
var RED = V1("#FF0000");
var GROUPS = [
  {
    tf: "W",
    current: "swt",
    previous: "swy",
    width: 3,
    highColor: GREEN,
    titles: [
      "Weekly Open",
      "Previous Weeks Open",
      "Weekly Close",
      "Previous Weeks Close",
      "Weekly High",
      "Previous Weeks High",
      "Weekly Low",
      "Previous Weeks Low"
    ]
  },
  {
    tf: "D",
    current: "st",
    previous: "sy",
    width: 2,
    highColor: LIME,
    titles: [
      "Daily Open",
      "Previous Days Open",
      "Daily Close",
      "Previous Days Close",
      "Daily High",
      "Previous Daily High",
      "Daily Low",
      "Previous Daily Low"
    ]
  },
  ...["240", "120", "60"].map((tf, g) => ({
    tf,
    current: ["stf", "stt", "sto"][g],
    previous: ["syf", "syt", "syo"][g],
    width: 2,
    highColor: LIME,
    titles: [
      "4-Hour Open",
      "Previous 4-Hour Open",
      "4-Hour Close",
      "Previous 4-Hour Close",
      "4-Hour High",
      "Previous 4-Hour High",
      "4-Hour Low",
      "Previous 4-Hour Low"
    ]
  }))
];
var colorOf = (k, highColor) => [SILVER, FUCHSIA, highColor, RED][Math.floor(k / 2)];
var plotConfig = GROUPS.flatMap((grp, g) => grp.titles.map((title, k) => ({
  id: `plot${g * 8 + k}`,
  title,
  color: colorOf(k, grp.highColor),
  lineWidth: grp.width,
  style: k % 2 === 0 ? "circles" : "cross"
})));
var metadata = {
  title: "_CM_High_Low_Open_Close_Weekly-Intraday",
  shortTitle: "_CM_H_L_O_C_Weekly-Intraday",
  overlay: true
};
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, [], true, false) };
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
var shown = (v) => !Number.isNaN(v) && v !== 0 ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let inMs = false;
  let everyDay = false;
  const NONE = [NaN, NaN, NaN, NaN];
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar, the start of the days of the
    // intraday periods from the weekend bars of the set
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}`,
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = hasWeekendBars(bars);
      const chartTf = chartTimeframe(bars, chart);
      const groups = GROUPS.map((grp) => {
        const st = { mode: "off", info: null, len: 0, pre: null, key: NaN, start: 0, cur: NONE.slice(), prev: NONE.slice() };
        if (!cfg[grp.current] && !cfg[grp.previous])
          return st;
        if (hasCalendar(chart)) {
          const { htf, toChart } = timeframeBars(bars, grp.tf, chart);
          const fields = ["open", "close", "high", "low"];
          st.mode = "pre";
          st.pre = fields.flatMap((f) => {
            const v = htf.map((b) => b[f]);
            return [toChart(v), toChart(v.map((_x, i) => i > 0 ? v[i - 1] : NaN))];
          });
        } else if (chartTf === "" || timeframe.in_seconds(grp.tf) === timeframe.in_seconds(chartTf)) {
          st.mode = "chart";
        } else {
          if (timeframe.in_seconds(grp.tf) < timeframe.in_seconds(chartTf)) {
            throw new Error(`The timeframe "${grp.tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
          }
          st.mode = "utc";
          st.info = timeframe.info(grp.tf);
          st.len = st.info.isintraday ? timeframe.in_seconds(grp.tf) * 1e3 : 0;
        }
        return st;
      });
      const s = {
        plots: GROUPS.flatMap(() => Array.from({ length: 8 }, () => [])),
        steps: [],
        vars: { groups, prevDay: NaN, sessionStart: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const t = inMs ? time : time * 1e3;
      const day = Math.floor(t / DAY) * DAY;
      if (day !== v.prevDay)
        v.sessionStart = everyDay ? day : t;
      v.prevDay = day;
      const groups = v.groups;
      for (let g = 0; g < GROUPS.length; g++) {
        const st = groups[g];
        const grp = GROUPS[g];
        const showCurrent = cfg[grp.current];
        const showPrevious = cfg[grp.previous];
        const plots = s.plots;
        if (st.mode === "off" || st.mode === "pre") {
          for (let k = 0; k < 8; k++) {
            const show = k % 2 === 0 ? showCurrent : showPrevious;
            plots[g * 8 + k][i] = { time, value: shown(show ? st.pre[k][i] : NaN) };
          }
          continue;
        }
        let key;
        if (st.mode === "chart")
          key = i;
        else if (st.info.isintraday) {
          key = st.len >= DAY ? v.sessionStart : v.sessionStart + Math.floor((t - v.sessionStart) / st.len) * st.len;
        } else
          key = calendarPeriodStart(day, st.info);
        if (i === 0 || key !== st.key) {
          if (i > 0) {
            if (showCurrent) {
              for (let j = st.start; j < i; j++) {
                for (let f = 0; f < 4; f++)
                  plots[g * 8 + f * 2][j] = { time: bars[j].time, value: shown(st.cur[f]) };
              }
            }
            st.prev[0] = st.cur[0];
            st.prev[1] = st.cur[1];
            st.prev[2] = st.cur[2];
            st.prev[3] = st.cur[3];
          }
          st.key = key;
          st.start = i;
          st.cur[0] = b.open;
          st.cur[1] = b.close;
          st.cur[2] = b.high;
          st.cur[3] = b.low;
        } else {
          st.cur[1] = b.close;
          st.cur[2] = Math.max(st.cur[2], b.high);
          st.cur[3] = Math.min(st.cur[3], b.low);
        }
        for (let f = 0; f < 4; f++) {
          if (!showCurrent)
            plots[g * 8 + f * 2][i] = { time, value: NaN };
          plots[g * 8 + f * 2 + 1][i] = { time, value: shown(showPrevious ? st.prev[f] : NaN) };
        }
      }
    },
    copyVars: (v) => ({ ...v, groups: v.groups.map((st) => ({ ...st, cur: st.cur.slice(), prev: st.prev.slice() })) }),
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      GROUPS.forEach((grp, g) => {
        const st = s.vars.groups[g];
        const open = cfg[grp.current] && (st.mode === "chart" || st.mode === "utc") && n > 0;
        for (let k = 0; k < 8; k++) {
          const points = s.plots[g * 8 + k].slice();
          if (open && k % 2 === 0) {
            for (let j = st.start; j < n; j++)
              points[j] = { time: bars[j].time, value: shown(st.cur[k / 2]) };
          }
          plots[`plot${g * 8 + k}`] = points;
        }
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var CmHighLowOpenCloseWeeklyIntraday = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmHighLowOpenCloseWeeklyIntraday,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
