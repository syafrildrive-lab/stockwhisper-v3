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

// src/community/cm-oldschool-projected-high-low.ts
import {
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  sd: true,
  sw: false,
  sm: false,
  sq: false,
  sy: false
};
var inputConfig = [
  { id: "sd", type: "bool", title: "Show Daily Projected High Low?", defval: true },
  { id: "sw", type: "bool", title: "Show Weekly Projected High Low?", defval: false },
  { id: "sm", type: "bool", title: "Show Monthly Projected High Low?", defval: false },
  { id: "sq", type: "bool", title: "Show Quarterly Projected High Low?", defval: false },
  { id: "sy", type: "bool", title: "Show Yearly Projected High Low?", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var RED = V1("#FF0000");
var YELLOW = V1("#FFFF00");
var LIME = V1("#00FF00");
var LEVELS = [
  { key: "sd", tf: "D", name: "Daily", style: "circles", width: 3 },
  { key: "sw", tf: "W", name: "Weekly", style: "circles", width: 4 },
  { key: "sm", tf: "M", name: "Monthly", style: "cross", width: 3 },
  { key: "sq", tf: "3M", name: "Quarterly", style: "cross", width: 3 },
  { key: "sy", tf: "12M", name: "Yearly", style: "cross", width: 3 }
];
var plotConfig = LEVELS.flatMap((l, k) => [
  { id: `plot${2 * k}`, title: `${l.name} Projected Low`, color: RED, lineWidth: l.width, style: l.style },
  { id: `plot${2 * k + 1}`, title: `${l.name} Projected High`, color: LIME, lineWidth: l.width, style: l.style }
]);
var metadata = {
  title: "CM_OldSchool_Projected_High_Low",
  shortTitle: "CM_OS_Proj_H_L",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart))
    return null;
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, [], true, false) };
}
function calendarPeriodStart(day, info) {
  const DAY = 864e5;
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
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let inMs = false;
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      const chartTf = chartTimeframe(bars, chart);
      const tfs = LEVELS.map((l) => {
        const show = cfg[l.key];
        const st = {
          mode: "chart",
          info: null,
          pre: null,
          key: NaN,
          high: NaN,
          low: NaN,
          close: NaN,
          prevLow: NaN,
          prevHigh: NaN
        };
        if (chartTf === "" || timeframe.in_seconds(l.tf) === timeframe.in_seconds(chartTf))
          return st;
        if (timeframe.in_seconds(l.tf) < timeframe.in_seconds(chartTf)) {
          if (show)
            throw new Error(`The timeframe "${l.tf}" is lower than the chart timeframe: the bars do not carry that data.`);
          st.mode = "none";
          return st;
        }
        if (hasCalendar(chart)) {
          const security = timeframeBars(bars, l.tf, chart);
          if (security) {
            const { htf, toChart } = security;
            const pf = htf.map((b) => (b.high + b.low + b.close) / 3 * 2);
            const pl = htf.map((b, g) => pf[g] - b.high);
            const ph = htf.map((b, g) => pf[g] - b.low);
            st.mode = "pre";
            st.pre = {
              lows: toChart(pl.map((_v, g) => g > 0 ? pl[g - 1] : NaN)),
              highs: toChart(ph.map((_v, g) => g > 0 ? ph[g - 1] : NaN))
            };
            return st;
          }
        }
        st.mode = "utc";
        st.info = timeframe.info(l.tf);
        return st;
      });
      const s = { plots: LEVELS.flatMap(() => [[], []]), steps: [], vars: { tfs }, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const tfs = s.vars.tfs;
      for (let k = 0; k < LEVELS.length; k++) {
        const st = tfs[k];
        let low = NaN;
        let high = NaN;
        if (st.mode === "pre") {
          low = st.pre.lows[i];
          high = st.pre.highs[i];
        } else if (st.mode !== "none") {
          let key;
          if (st.mode === "chart")
            key = i;
          else {
            const t = inMs ? time : time * 1e3;
            key = calendarPeriodStart(Math.floor(t / 864e5) * 864e5, st.info);
          }
          if (i === 0 || key !== st.key) {
            if (i > 0) {
              const pf = (st.high + st.low + st.close) / 3 * 2;
              st.prevLow = pf - st.high;
              st.prevHigh = pf - st.low;
            }
            st.key = key;
            st.high = b.high;
            st.low = b.low;
            st.close = b.close;
          } else {
            st.high = Math.max(st.high, b.high);
            st.low = Math.min(st.low, b.low);
            st.close = b.close;
          }
          low = st.prevLow;
          high = st.prevHigh;
        }
        const show = cfg[LEVELS[k].key];
        s.plots[2 * k][i] = { time, value: show && truthy(low) ? low : NaN, color: lt(c, low) ? RED : YELLOW };
        s.plots[2 * k + 1][i] = { time, value: show && truthy(high) ? high : NaN, color: gt(c, high) ? LIME : YELLOW };
      }
    },
    copyVars: (v) => ({ tfs: v.tfs.map((t) => ({ ...t })) }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, j) => {
        plots[`plot${j}`] = p.slice();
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
var CmOldschoolProjectedHighLow = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmOldschoolProjectedHighLow,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
