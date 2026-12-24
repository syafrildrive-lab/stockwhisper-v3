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

// src/community/cd-average-daily-range-zones-highs-and-lows.ts
import {
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var RED = String(color.new("#FF0000", 35));
var GREEN = String(color.new("#008000", 35));
var LIME_FILL = String(color.new("#00FF00", 90));
var MAROON_FILL = String(color.new("#800000", 90));
var plotConfig = [
  { id: "plot0", title: "ADR High10", color: RED, lineWidth: 2, style: "circles" },
  { id: "plot1", title: "ADR LOW10", color: GREEN, lineWidth: 2, style: "circles" },
  { id: "plot2", title: "ADR High5", color: RED, lineWidth: 2, style: "circles" },
  { id: "plot3", title: "ADR LOW5", color: GREEN, lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "CD_Average Daily Range Zones",
  shortTitle: "CD_Daily High/Low Zones V01",
  overlay: true
};
function dailyBars(bars, context) {
  const tf = "D";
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
var DAY_MS = 864e5;
function study() {
  return {
    // the daily bars of the exchange calendar come from the library's sessions: computed in full on each update
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar" : null,
    // the chart timeframe (from the bar gaps without chart.timeframe) and the unit of the bar times
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12 ? "ms" : "s"}`,
    init(bars, chart) {
      const s = {
        daily: true,
        ms: bars.length > 0 && bars[0].time >= 1e12,
        calendar: null,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [],
        vars: { open: NaN, high: NaN, low: NaN, day: NaN, past: [] },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      if (hasCalendar(chart)) {
        const { htf, toChart } = dailyBars(bars, chart);
        const v = dailyValues(htf);
        s.calendar = { OPEN: toChart(v.open), A10: toChart(v.adr10), A5: toChart(v.adr5) };
        return s;
      }
      const tf = "D";
      const chartTf = chartTimeframe(bars, chart);
      if (chartTf !== "" && timeframe.in_seconds(tf) !== timeframe.in_seconds(chartTf)) {
        if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
        }
        s.daily = false;
      }
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      let OPEN;
      let A10;
      let A5;
      if (s.calendar) {
        OPEN = s.calendar.OPEN[i];
        A10 = s.calendar.A10[i];
        A5 = s.calendar.A5[i];
      } else {
        const v = s.vars;
        const day = Math.floor((s.ms ? b.time : b.time * 1e3) / DAY_MS);
        const first = i === 0 || s.daily || day !== v.day;
        v.day = day;
        if (first) {
          if (i > 0) {
            v.past.unshift(v.high - v.low);
            if (v.past.length > 10)
              v.past.length = 10;
          }
          v.open = b.open;
          v.high = b.high;
          v.low = b.low;
        } else {
          v.high = Math.max(v.high, b.high);
          v.low = Math.min(v.low, b.low);
        }
        const past = v.past;
        const m = past.length;
        let sum = m >= 1 ? past[0] : NaN;
        for (let k = 2; k <= 5; k++)
          sum += k <= m ? past[k - 1] : NaN;
        A5 = sum / 5;
        for (let k = 6; k <= 10; k++)
          sum += k <= m ? past[k - 1] : NaN;
        A10 = sum / 10;
        OPEN = v.open;
      }
      const time = b.time;
      const h10 = OPEN + A10 / 2;
      const l10 = OPEN - A10 / 2;
      const h5 = OPEN + A5 / 2;
      const l5 = OPEN - A5 / 2;
      s.plot0[i] = { time, value: Number.isFinite(h10) ? h10 : NaN, color: RED };
      s.plot1[i] = { time, value: Number.isFinite(l10) ? l10 : NaN, color: GREEN };
      s.plot2[i] = { time, value: Number.isFinite(h5) ? h5 : NaN, color: RED };
      s.plot3[i] = { time, value: Number.isFinite(l5) ? l5 : NaN, color: GREEN };
    },
    copyVars: (v) => ({ ...v, past: v.past.slice() }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          // fill(adrlow10, adrlow5, color = lime)
          { plot1: "plot1", plot2: "plot3", options: { color: LIME_FILL } },
          // fill(adrhigh10, adrhigh5, color = maroon)
          { plot1: "plot0", plot2: "plot2", options: { color: MAROON_FILL } }
        ]
      };
    }
  };
}
function dailyValues(htf) {
  const m = htf.length;
  const range = htf.map((b) => b.high - b.low);
  const r = (k, j) => j - k >= 0 ? range[j - k] : NaN;
  const open = [];
  const adr10 = [];
  const adr5 = [];
  for (let j = 0; j < m; j++) {
    open.push(htf[j].open);
    let s = r(1, j);
    for (let k = 2; k <= 5; k++)
      s += r(k, j);
    adr5.push(s / 5);
    for (let k = 6; k <= 10; k++)
      s += r(k, j);
    adr10.push(s / 10);
  }
  return { open, adr10, adr5 };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}, chart) {
  return fullResult(createRun(_inputs, chart).update(bars));
}
var CdAverageDailyRangeZones = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CdAverageDailyRangeZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
