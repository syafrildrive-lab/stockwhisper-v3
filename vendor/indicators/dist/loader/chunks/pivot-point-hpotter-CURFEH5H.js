import {
  chartTimeframe,
  hasCalendar,
  securityStarts
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-point-hpotter.ts
import { color, timeframe } from "oakscriptjs";
var defaultInputs = {
  width: 2
};
var inputConfig = [
  { id: "width", type: "int", title: "width", defval: 2, min: 1 }
];
var V1 = (hex) => String(color.new(hex, 35));
var plotConfig = [
  { id: "plot0", title: "S1", color: V1("#ff0000"), lineWidth: 2, style: "circles" },
  { id: "plot1", title: "S2", color: V1("#ff002a"), lineWidth: 2, style: "circles" },
  { id: "plot2", title: "S3", color: V1("#ff014a"), lineWidth: 2, style: "circles" },
  { id: "plot3", title: "R1", color: V1("#009600"), lineWidth: 2, style: "circles" },
  { id: "plot4", title: "R2", color: V1("#006F00"), lineWidth: 2, style: "circles" },
  { id: "plot5", title: "R3", color: V1("#004900"), lineWidth: 2, style: "circles" }
];
var metadata = {
  title: "Pivot Point",
  shortTitle: "Pivot Point",
  overlay: true
};
var DAY = 864e5;
function study(_inputs) {
  return {
    // the chart timeframe from the bar gaps and the unit of the bar times
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    // the exchange calendar: the periods of the whole bar set (securityStarts)
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, context) {
      const chart = chartTimeframe(bars, context);
      if (chart !== "" && timeframe.in_seconds(chart) > timeframe.in_seconds("D")) {
        throw new Error(`Pivot Point: the daily timeframe is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
      }
      const s = {
        starts: hasCalendar(context) ? securityStarts(bars, "D", context) : null,
        ms: bars.length > 0 && bars[0].time >= 1e12,
        plots: [[], [], [], [], [], []],
        steps: [],
        vars: { prevHigh: NaN, prevLow: NaN, prevClose: NaN, dayHigh: NaN, dayLow: NaN, dayClose: NaN },
        lists: [],
        series: []
      };
      s.series = [...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      let newDay;
      if (i === 0)
        newDay = true;
      else if (s.starts)
        newDay = s.starts[i] !== s.starts[i - 1];
      else {
        const unit = s.ms ? 1 : 1e3;
        newDay = Math.floor(b.time * unit / DAY) !== Math.floor(bars[i - 1].time * unit / DAY);
      }
      if (newDay) {
        v.prevHigh = v.dayHigh;
        v.prevLow = v.dayLow;
        v.prevClose = v.dayClose;
        v.dayHigh = b.high;
        v.dayLow = b.low;
        v.dayClose = b.close;
      } else {
        v.dayHigh = Math.max(v.dayHigh, b.high);
        v.dayLow = Math.min(v.dayLow, b.low);
        v.dayClose = b.close;
      }
      const xHigh = v.prevHigh;
      const xLow = v.prevLow;
      const xClose = v.prevClose;
      const vPP = (xHigh + xLow + xClose) / 3;
      const time = b.time;
      const p = s.plots;
      p[0][i] = { time, value: vPP - (xHigh - vPP) };
      p[1][i] = { time, value: vPP - (xHigh - xLow) };
      p[2][i] = { time, value: xLow - 2 * (xHigh - vPP) };
      p[3][i] = { time, value: vPP + (vPP - xLow) };
      p[4][i] = { time, value: vPP + (xHigh - xLow) };
      p[5][i] = { time, value: xHigh + 2 * (vPP - xLow) };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice()
        }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, _inputs = {}, chart) {
  return fullResult(createRun(_inputs, chart).update(bars));
}
var PivotPointHpotter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PivotPointHpotter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
