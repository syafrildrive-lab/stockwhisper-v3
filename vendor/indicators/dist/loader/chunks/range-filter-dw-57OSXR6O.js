import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/range-filter-dw.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  period: 50,
  mult: 3,
  src: "close"
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "period", type: "int", title: "Period", defval: 50, min: 1 },
  { id: "mult", type: "float", title: "Multiplier", defval: 3, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Filter", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Upper Band", color: "#26A69A", lineWidth: 1 },
  { id: "plot2", title: "Lower Band", color: "#EF5350", lineWidth: 1 }
];
var metadata = {
  title: "Range Filter [DW]",
  shortTitle: "RngFilt",
  overlay: true
};
function study(inputs) {
  const { period, mult, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = period;
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(period);
      const s = {
        ema,
        srcArr: [],
        filter: [],
        fdir: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: [ema],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.srcArr, s.filter, s.fdir, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(st, i, bars) {
      const { srcArr, filter, fdir } = st;
      srcArr[i] = value(bars[i]);
      const absRange = i === 0 ? 0 : Math.abs((srcArr[i] ?? 0) - (srcArr[i - 1] ?? 0));
      const v = st.ema.step(absRange);
      const sr = (v != null && !isNaN(v) ? v : 0) * mult;
      const s = srcArr[i] ?? 0;
      if (i === 0) {
        filter[i] = s;
        fdir[i] = 0;
      } else {
        const prevFilter = filter[i - 1];
        if (s > prevFilter) {
          filter[i] = Math.max(prevFilter, s - sr);
        } else if (s < prevFilter) {
          filter[i] = Math.min(prevFilter, s + sr);
        } else {
          filter[i] = prevFilter;
        }
        fdir[i] = filter[i] > filter[i - 1] ? 1 : filter[i] < filter[i - 1] ? -1 : fdir[i - 1];
      }
      const time = bars[i].time;
      if (i >= warmup) {
        const close = bars[i].close;
        const prevClose = i > 0 ? bars[i - 1].close : close;
        let color;
        if (fdir[i] === 1 && close > filter[i]) {
          color = close > prevClose ? "#05ff9b" : "#00b36b";
        } else if (fdir[i] === -1 && close < filter[i]) {
          color = close < prevClose ? "#ff0583" : "#b8005d";
        } else {
          color = "#cccccc";
        }
        st.barColors.push({ time, color });
      }
      const f = filter[i];
      if (i < warmup) {
        st.plot0[i] = { time, value: NaN };
      } else {
        const upward = fdir[i] === 1;
        const downward = fdir[i] === -1;
        const color = upward ? "#26A69A" : downward ? "#EF5350" : "#787B86";
        st.plot0[i] = { time, value: f, color };
      }
      st.plot1[i] = { time, value: i < warmup ? NaN : f + sr };
      st.plot2[i] = { time, value: i < warmup ? NaN : f - sr };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { color: "rgba(0,179,107,0.15)" } },
          { plot1: "plot2", plot2: "plot0", options: { color: "rgba(184,0,93,0.15)" } }
        ],
        barColors: s.barColors.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var RangeFilterDW = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  RangeFilterDW,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
