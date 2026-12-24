import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars,
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adr-average-daily-range-by-mikec.ts
import { taCore, barInterval, timeframe, mapToChart } from "oakscriptjs";
var defaultInputs = {
  length: 20
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20 }
];
var plotConfig = [
  { id: "plot0", title: "ADR", color: "#FF9800", lineWidth: 1 }
];
var metadata = {
  title: "ADR% - Average Daily Range %",
  shortTitle: "ADR% - Average Daily Range %",
  overlay: false
};
function dailyHighLow(bars, chart) {
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf === "" || timeframe.in_seconds(chartTf) === timeframe.in_seconds("D")) {
    return { high: bars.map((b) => b.high), low: bars.map((b) => b.low) };
  }
  if (timeframe.in_seconds(chartTf) > timeframe.in_seconds("D")) {
    throw new Error(`The chart timeframe "${chartTf}" is above one day: the daily bars are not in the chart bars.`);
  }
  const { htf, group, latest } = higherTimeframeBars(bars, "D", chart);
  return {
    high: mapToChart(htf.map((b) => b.high), group, latest, false, false),
    low: mapToChart(htf.map((b) => b.low), group, latest, false, false)
  };
}
var DAY_MS = 864e5;
var adrOf = (avg) => {
  const adr = 100 * ((avg ?? NaN) - 1);
  return Number.isFinite(adr) ? adr : NaN;
};
function study(inputs) {
  const { length } = { ...defaultInputs, ...inputs };
  const weekend = (ms) => {
    const wd = new Date(ms).getUTCDay();
    return wd === 0 || wd === 6;
  };
  const tradesEveryDay = (bars, ms, interval) => {
    const unit = ms ? 1 : 1e3;
    return bars.some((b) => weekend(b.time * unit)) && bars.some((b) => weekend((b.time + interval) * unit));
  };
  return {
    // the daily bars of the exchange calendar come from the library's sessions: computed in full on each update
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar" : null,
    // the chart timeframe, the unit of the bar times, the bar interval and the every-day rule read from the whole bar set
    key: (bars, chart) => {
      const ms = bars.length > 0 && bars[0].time >= 1e12;
      const interval = barInterval(bars);
      return `${chartTimeframe(bars, chart)}|${ms ? "ms" : "s"}|${interval}|${tradesEveryDay(bars, ms, interval)}`;
    },
    init(bars, chart) {
      const ms = bars.length > 0 && bars[0].time >= 1e12;
      const interval = barInterval(bars);
      const sma = new WindowSma(length);
      const s = {
        daily: true,
        ms,
        everyDay: false,
        interval,
        calendar: null,
        sma,
        ratio: [],
        avg: [],
        dayHigh: [],
        dayLow: [],
        prevHigh: [],
        prevLow: [],
        plot0: [],
        steps: [sma],
        lists: [],
        series: [],
        vars: { day: NaN, high: NaN, low: NaN, prevHigh: NaN, prevLow: NaN, reaches: false }
      };
      s.series = [s.ratio, s.avg, s.dayHigh, s.dayLow, s.prevHigh, s.prevLow, s.plot0];
      const chartTf = chartTimeframe(bars, chart);
      if (chartTf === "" || timeframe.in_seconds(chartTf) === timeframe.in_seconds("D"))
        return s;
      if (timeframe.in_seconds(chartTf) > timeframe.in_seconds("D")) {
        throw new Error(`The chart timeframe "${chartTf}" is above one day: the daily bars are not in the chart bars.`);
      }
      s.daily = false;
      if (hasCalendar(chart))
        s.calendar = dailyHighLow(bars, chart);
      else
        s.everyDay = tradesEveryDay(bars, ms, interval);
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      let ownHigh;
      let ownLow;
      let prevHigh;
      let prevLow;
      if (s.calendar) {
        ownHigh = s.calendar.high[i];
        ownLow = s.calendar.low[i];
        prevHigh = ownHigh;
        prevLow = ownLow;
        if (i > 0)
          s.ratio[i - 1] = s.calendar.high[i - 1] / s.calendar.low[i - 1];
      } else if (s.daily) {
        ownHigh = b.high;
        ownLow = b.low;
        prevHigh = NaN;
        prevLow = NaN;
        if (i > 0)
          s.ratio[i - 1] = bars[i - 1].high / bars[i - 1].low;
      } else {
        const day = Math.floor((s.ms ? b.time : b.time * 1e3) / DAY_MS);
        const first = i === 0 || day !== v.day;
        if (i > 0) {
          const completes = first && (!s.everyDay || v.reaches);
          s.ratio[i - 1] = completes ? v.high / v.low : v.prevHigh / v.prevLow;
        }
        if (first) {
          if (i > 0) {
            v.prevHigh = v.high;
            v.prevLow = v.low;
          }
          v.high = b.high;
          v.low = b.low;
        } else {
          v.high = Math.max(v.high, b.high);
          v.low = Math.min(v.low, b.low);
        }
        v.day = day;
        if (s.everyDay) {
          const unit = s.ms ? 1 : 1e3;
          v.reaches = Math.floor((b.time + s.interval) * unit / DAY_MS) !== day;
        }
        ownHigh = v.high;
        ownLow = v.low;
        prevHigh = v.prevHigh;
        prevLow = v.prevLow;
      }
      s.dayHigh[i] = ownHigh;
      s.dayLow[i] = ownLow;
      s.prevHigh[i] = prevHigh;
      s.prevLow[i] = prevLow;
      s.ratio[i] = NaN;
      s.avg[i] = NaN;
      s.plot0[i] = { time: b.time, value: NaN };
      if (i > 0) {
        const avg = s.sma.step(s.ratio[i - 1]);
        s.avg[i - 1] = avg;
        s.plot0[i - 1] = { time: bars[i - 1].time, value: adrOf(avg) };
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const plot0 = s.plot0.slice();
      if (n > 0) {
        const last = n - 1;
        let completes = true;
        if (!s.calendar && !s.daily) {
          if (s.everyDay) {
            completes = s.vars.reaches;
          } else {
            const next = timeAfterLastBar(bars, 1);
            const unit = s.ms ? 1 : 1e3;
            completes = Number.isNaN(next) || Math.floor(next * unit / DAY_MS) !== Math.floor(bars[last].time * unit / DAY_MS);
          }
        }
        const ratio = completes ? s.dayHigh[last] / s.dayLow[last] : s.prevHigh[last] / s.prevLow[last];
        let avg;
        if (!Number.isFinite(ratio)) {
          avg = last > 0 ? s.avg[last - 1] : NaN;
        } else {
          const window = [];
          for (let k = last - 1; k >= 0 && window.length < length - 1; k--) {
            if (Number.isFinite(s.ratio[k]))
              window.push(s.ratio[k]);
          }
          window.reverse();
          window.push(ratio);
          const out = taCore.sma(window, length);
          avg = out[out.length - 1] ?? NaN;
        }
        plot0[last] = { time: bars[last].time, value: adrOf(avg) };
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0 }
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
var AdrAverageDailyRangeByMikec = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AdrAverageDailyRangeByMikec,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
