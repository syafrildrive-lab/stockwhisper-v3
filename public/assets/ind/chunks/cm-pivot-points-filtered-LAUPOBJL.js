import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-pivot-points-filtered.ts
import {
  ta,
  Series,
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  pf: true,
  sa: true,
  sh: false,
  sf: false,
  sd: false,
  sw: false,
  sm: true,
  sy: false,
  sh3: false
};
var inputConfig = [
  { id: "pf", type: "bool", title: "Show Filtered Pivots", defval: true },
  { id: "sa", type: "bool", title: "Show Pivot Average", defval: true },
  { id: "sh", type: "bool", title: "Show 1 Hour Pivots?", defval: false },
  { id: "sf", type: "bool", title: "Show 4 Hour Pivots?", defval: false },
  { id: "sd", type: "bool", title: "Show Daily Pivots?", defval: false },
  { id: "sw", type: "bool", title: "Show Weekly Pivots?", defval: false },
  { id: "sm", type: "bool", title: "Show Monthly Pivots?", defval: true },
  { id: "sy", type: "bool", title: "Show Yearly Pivots?", defval: false },
  { id: "sh3", type: "bool", title: "Show R3 & S3 Only On 1 Hour & 4 Hour?", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var ORANGE = V1("#FF7F00");
var FUCHSIA = V1("#FF00FF");
var CRIMSON = V1("#DC143C");
var LIME = V1("#00FF00");
var MAROON = V1("#800000");
var FOREST = V1("#228B22");
var SALMON = V1("#FA8072");
var INDIAN_RED = V1("#CD5C5C");
function group(name, tf, on, widths, levels, opt = {}) {
  const titles = {
    avg: "Pivot Average",
    pivot: "Pivot",
    r1: "R1",
    s1: "S1",
    r2: "R2",
    s2: "S2",
    r3: "R3",
    s3: "S3"
  };
  const colors = {
    avg: ORANGE,
    pivot: FUCHSIA,
    r1: opt.r1Color ?? CRIMSON,
    s1: LIME,
    r2: MAROON,
    s2: FOREST,
    r3: SALMON,
    s3: INDIAN_RED
  };
  return levels.map((level) => ({
    title: `${name} ${titles[level]}`,
    tf,
    level,
    on: level === "s3" && opt.s3On ? opt.s3On : on,
    color: colors[level],
    width: level === "avg" ? widths[0] : widths[1],
    style: level === "avg" ? "cross" : opt.style ?? "circles"
  }));
}
var SIX = ["avg", "pivot", "r1", "s1", "r2", "s2"];
var EIGHT = [...SIX, "r3", "s3"];
var SPECS = [
  ...group("Hourly", "60", "sh", [2, 2], EIGHT),
  // plot(sw and ftime_S3 ? ftime_S3 : na, title = "4 Hour S3"): the weekly switch, as in the original
  ...group("4 Hour", "240", "sf", [2, 3], EIGHT, { s3On: "sw" }),
  ...group("Daily", "D", "sd", [2, 3], SIX),
  ...group("Weekly", "W", "sw", [3, 4], SIX),
  ...group("Monthly", "M", "sm", [4, 5], SIX, { r1Color: V1("#DC145C") }),
  ...group("Yearly", "12M", "sy", [4, 6], SIX, { style: "cross" })
];
var plotConfig = SPECS.map((s, j) => ({
  id: `plot${j}`,
  title: s.title,
  color: s.color,
  lineWidth: s.width,
  style: s.style
}));
var metadata = {
  title: "CM_Pivot Points_M-W-D_4H_1H_Filtered",
  shortTitle: "CM_Pivots_Filtered",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group: group2 } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group2, [], true, false) };
}
function levelsOf(bars, tf, pf, sh3, context) {
  const { htf, toChart } = timeframeBars(bars, tf, context);
  const m = htf.length;
  const pivot = htf.map((b) => (b.high + b.low + b.close) / 3);
  const smaP = ta.sma(Series.fromArray(htf, pivot), 3).toArray().map((v) => v ?? NaN);
  const out = { avg: smaP, pivot, r1: [], s1: [], r2: [], s2: [], r3: [], s3: [] };
  for (let i = 0; i < m; i++) {
    const { high, low } = htf[i];
    const p = pivot[i];
    const mean = (p + (i > 0 ? pivot[i - 1] : NaN)) / 2;
    const bull = gt(p, mean + 25e-4);
    const bear = lt(p, mean - 25e-4);
    const r1 = pf && bear ? p + (p - low) : pf && bull ? p + (high - low) : p + (p - low);
    const s1 = pf && bull ? p - (high - p) : pf && bear ? p - (high - low) : p - (high - p);
    out.r1.push(r1);
    out.s1.push(s1);
    out.r2.push(pf ? NaN : p + (high - low));
    out.s2.push(pf ? NaN : p - (high - low));
    const r3 = r1 + (high - low);
    const s3 = s1 - (high - low);
    out.r3.push(sh3 && truthy(r3) ? r3 : NaN);
    out.s3.push(sh3 && truthy(s3) ? s3 : NaN);
  }
  const previous = (a) => toChart(a.map((_v, i) => i > 0 ? a[i - 1] : NaN));
  return {
    avg: previous(out.avg),
    pivot: previous(out.pivot),
    r1: previous(out.r1),
    s1: previous(out.s1),
    r2: previous(out.r2),
    s2: previous(out.s2),
    r3: previous(out.r3),
    s3: previous(out.s3)
  };
}
var DAY = 864e5;
var WEEK = 7 * DAY;
var LEVELS = ["avg", "pivot", "r1", "s1", "r2", "s2", "r3", "s3"];
var NO_LEVELS = LEVELS.map(() => NaN);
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
var TFS = [...new Set(SPECS.map((s) => s.tf))];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const SHOWN = SPECS.map((s) => !!cfg[s.on] && (s.level !== "avg" || cfg.sa) && (s.level !== "r3" && s.level !== "s3" || cfg.sh3));
  const SPEC_TF = SPECS.map((s) => TFS.indexOf(s.tf));
  const SPEC_LEVEL = SPECS.map((s) => LEVELS.indexOf(s.level));
  let inMs = false;
  let everyDay = false;
  let infos = [];
  const weekend = (t) => {
    const wd = new Date(t).getUTCDay();
    return wd === 0 || wd === 6;
  };
  const someWeekend = (bars, ms) => bars.some((b) => weekend(ms ? b.time : b.time * 1e3));
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar, the UTC periods from the days
    // of the whole bar set (bars on a weekend)
    key: (bars, chart) => {
      const ms = bars.length > 0 && bars[0].time >= 1e12;
      return `${chartTimeframe(bars, chart)}|${ms}|${someWeekend(bars, ms)}`;
    },
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = someWeekend(bars, inMs);
      const chartTf = chartTimeframe(bars, chart);
      infos = TFS.map((tf) => timeframe.info(tf));
      const tfs = TFS.map((tf, k) => {
        const st = {
          mode: "off",
          pre: null,
          prevDay: NaN,
          sessionStart: NaN,
          prevKey: NaN,
          start: NaN,
          tradingYear: NaN,
          tradingDays: -1,
          prevTradingDay: NaN,
          cur: NaN,
          high: NaN,
          low: NaN,
          close: NaN,
          lastPivot: NaN,
          prev: NO_LEVELS
        };
        if (!SPECS.some((s2, j) => SHOWN[j] && SPEC_TF[j] === k))
          return st;
        if (hasCalendar(chart)) {
          st.mode = "pre";
          st.pre = levelsOf(bars, tf, cfg.pf, cfg.sh3, chart);
          return st;
        }
        if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
          st.mode = "chart";
          return st;
        }
        if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
        }
        if (infos[k].isticks)
          throw new RangeError(`Unsupported timeframe "${tf}"`);
        st.mode = "utc";
        return st;
      });
      const smas = TFS.map(() => new WindowSma(3));
      const s = { smas, plots: SPECS.map(() => []), steps: smas, vars: { tfs }, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    copyVars: (v) => ({ tfs: v.tfs.map((t) => ({ ...t })) }),
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const tfs = s.vars.tfs;
      for (let k = 0; k < tfs.length; k++) {
        const st = tfs[k];
        if (st.mode === "off" || st.mode === "pre")
          continue;
        let start;
        if (st.mode === "chart")
          start = i;
        else {
          const info = infos[k];
          const t = inMs ? time : time * 1e3;
          const day = Math.floor(t / DAY) * DAY;
          if (day !== st.prevDay)
            st.sessionStart = everyDay ? day : t;
          st.prevDay = day;
          if (info.isintraday) {
            const len = timeframe.in_seconds(TFS[k]) * 1e3;
            st.start = len >= DAY ? st.sessionStart : st.sessionStart + Math.floor((t - st.sessionStart) / len) * len;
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
          start = inMs ? st.start : Math.floor(st.start / 1e3);
        }
        if (i === 0 || st.cur !== start) {
          if (i > 0) {
            const { high, low, close } = st;
            const p = (high + low + close) / 3;
            const avg = s.smas[k].step(p);
            const mean = (p + st.lastPivot) / 2;
            const bull = gt(p, mean + 25e-4);
            const bear = lt(p, mean - 25e-4);
            const pf = cfg.pf;
            const r1 = pf && bear ? p + (p - low) : pf && bull ? p + (high - low) : p + (p - low);
            const s1 = pf && bull ? p - (high - p) : pf && bear ? p - (high - low) : p - (high - p);
            const r3 = r1 + (high - low);
            const s3 = s1 - (high - low);
            st.prev = [
              avg,
              p,
              r1,
              s1,
              pf ? NaN : p + (high - low),
              pf ? NaN : p - (high - low),
              cfg.sh3 && truthy(r3) ? r3 : NaN,
              cfg.sh3 && truthy(s3) ? s3 : NaN
            ];
            st.lastPivot = p;
          }
          st.cur = start;
          st.high = b.high;
          st.low = b.low;
          st.close = b.close;
        } else {
          st.high = Math.max(st.high, b.high);
          st.low = Math.min(st.low, b.low);
          st.close = b.close;
        }
      }
      for (let j = 0; j < SPECS.length; j++) {
        let v = NaN;
        if (SHOWN[j]) {
          const st = tfs[SPEC_TF[j]];
          v = st.mode === "pre" ? st.pre[SPECS[j].level][i] : st.prev[SPEC_LEVEL[j]];
        }
        s.plots[j][i] = { time, value: truthy(v) ? v : NaN };
      }
    },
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
var CmPivotPointsFiltered = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmPivotPointsFiltered,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
