import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-pivot-points-custom.ts
import { color, timeframe } from "oakscriptjs";
var defaultInputs = {
  sd: true,
  sw: false,
  sm: false,
  sq: false,
  sy: false,
  sh3: false
};
var inputConfig = [
  { id: "sd", type: "bool", title: "Show Daily Pivots?", defval: true },
  { id: "sw", type: "bool", title: "Show Weekly Pivots?", defval: false },
  { id: "sm", type: "bool", title: "Show Monthly Pivots?", defval: false },
  { id: "sq", type: "bool", title: "Show Quarterly Pivots?", defval: false },
  { id: "sy", type: "bool", title: "Show Yearly Pivots?", defval: false },
  { id: "sh3", type: "bool", title: "Show R3 & S3?", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var COLORS = [V1("#FF00FF"), V1("#DC143C"), V1("#00FF00"), V1("#800000"), V1("#228B22"), V1("#FA8072"), V1("#CD5C5C")];
var LEVELS = ["pivot", "r1", "s1", "r2", "s2", "r3", "s3"];
var GROUPS = [
  { name: "Daily", tf: "D", on: "sd", style: "circles", width: 3 },
  { name: "Weekly", tf: "W", on: "sw", style: "circles", width: 4 },
  { name: "Monthly", tf: "M", on: "sm", style: "cross", width: 3 },
  { name: "Quarterly", tf: "3M", on: "sq", style: "cross", width: 3 },
  { name: "Yearly", tf: "12M", on: "sy", style: "cross", width: 3 }
];
var TITLES = {
  pivot: "Pivot",
  r1: "R1",
  s1: "S1",
  r2: "R2",
  s2: "S2",
  r3: "R3",
  s3: "S3"
};
var SPECS = GROUPS.flatMap((group) => LEVELS.map((level) => ({ group, level })));
var plotConfig = SPECS.map((s, j) => ({
  id: `plot${j}`,
  title: `${s.group.name} ${TITLES[s.level]}`,
  color: COLORS[LEVELS.indexOf(s.level)],
  lineWidth: s.group.width,
  style: s.group.style
}));
var metadata = {
  title: "CM_Pivot Points",
  shortTitle: "CM_Pivots",
  overlay: true
};
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const { htf, group } = higherTimeframeBars(bars, tf, context);
  return { htf, toChart: (values) => group.map((g) => values[g]) };
}
function levelsOf(bars, tf, sh3, context) {
  const { htf, toChart } = timeframeBars(bars, tf, context);
  const out = { pivot: [], r1: [], s1: [], r2: [], s2: [], r3: [], s3: [] };
  for (const { high, low, close } of htf) {
    const pivot = (high + low + close) / 3;
    const r1 = pivot + (pivot - low);
    const s1 = pivot - (high - pivot);
    out.pivot.push(pivot);
    out.r1.push(r1);
    out.s1.push(s1);
    out.r2.push(pivot + (high - low));
    out.s2.push(pivot - (high - low));
    const r3 = r1 + (high - low);
    const s3 = s1 - (high - low);
    out.r3.push(sh3 && truthy(r3) ? r3 : NaN);
    out.s3.push(sh3 && truthy(s3) ? s3 : NaN);
  }
  const previous = (a) => toChart(a.map((_v, i) => i > 0 ? a[i - 1] : NaN));
  return Object.fromEntries(LEVELS.map((l) => [l, previous(out[l])]));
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
function barLevels(high, low, close, sh3) {
  const pivot = (high + low + close) / 3;
  const r1 = pivot + (pivot - low);
  const s1 = pivot - (high - pivot);
  const r3 = r1 + (high - low);
  const s3 = s1 - (high - low);
  return [pivot, r1, s1, pivot + (high - low), pivot - (high - low), sh3 && truthy(r3) ? r3 : NaN, sh3 && truthy(s3) ? s3 : NaN];
}
var NO_LEVELS = LEVELS.map(() => NaN);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let inMs = false;
  const SPEC_GROUP = SPECS.map((sp) => GROUPS.indexOf(sp.group));
  const SPEC_LEVEL = SPECS.map((sp) => LEVELS.indexOf(sp.level));
  const SPEC_ON = SPECS.map((sp) => cfg[sp.group.on]);
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      const chartTf = chartTimeframe(bars, chart);
      const tfs = GROUPS.map((g) => {
        const st = { mode: "chart", info: null, pre: null, key: NaN, high: NaN, low: NaN, close: NaN, prev: NO_LEVELS };
        if (!cfg[g.on])
          return st;
        if (hasCalendar(chart)) {
          st.mode = "pre";
          st.pre = levelsOf(bars, g.tf, cfg.sh3, chart);
        } else if (chartTf !== "" && timeframe.in_seconds(g.tf) !== timeframe.in_seconds(chartTf)) {
          if (timeframe.in_seconds(g.tf) < timeframe.in_seconds(chartTf)) {
            throw new Error(`The timeframe "${g.tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
          }
          st.mode = "utc";
          st.info = timeframe.info(g.tf);
        }
        return st;
      });
      const s = { plots: SPECS.map(() => []), steps: [], vars: { tfs }, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const tfs = s.vars.tfs;
      for (let k = 0; k < GROUPS.length; k++) {
        const st = tfs[k];
        if (!cfg[GROUPS[k].on] || st.mode === "pre")
          continue;
        let key;
        if (st.mode === "chart")
          key = i;
        else {
          const t = inMs ? time : time * 1e3;
          key = calendarPeriodStart(Math.floor(t / 864e5) * 864e5, st.info);
        }
        if (i === 0 || key !== st.key) {
          if (i > 0)
            st.prev = barLevels(st.high, st.low, st.close, cfg.sh3);
          st.key = key;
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
        const st = tfs[SPEC_GROUP[j]];
        let v = NaN;
        if (SPEC_ON[j])
          v = st.mode === "pre" ? st.pre[SPECS[j].level][i] : st.prev[SPEC_LEVEL[j]];
        s.plots[j][i] = { time, value: truthy(v) ? v : NaN };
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
var CmPivotPointsCustom = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CmPivotPointsCustom,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
