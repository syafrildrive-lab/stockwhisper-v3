import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kdj.ts
var defaultInputs = {
  period: 9,
  signal: 3
};
var inputConfig = [
  { id: "period", type: "int", title: "Period", defval: 9, min: 1 },
  { id: "signal", type: "int", title: "Signal", defval: 3, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "K", color: "#FF9800", lineWidth: 2 },
  { id: "plot1", title: "D", color: "#00E676", lineWidth: 2 },
  { id: "plot2", title: "J", color: "#FF00FF", lineWidth: 1 }
];
var metadata = {
  title: "KDJ",
  shortTitle: "KDJ",
  overlay: false
};
function study(inputs) {
  const { period, signal } = { ...defaultInputs, ...inputs };
  const warmup = period - 1;
  return {
    init() {
      const s = { plot0: [], plot1: [], plot2: [], bgColors: [], steps: [], vars: { pK: 0, pD: 0 }, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const c = bars[i].close;
      let hh = bars[i].high;
      let ll = bars[i].low;
      const lookback = Math.min(i + 1, period);
      for (let j = 0; j < lookback; j++) {
        const b = bars[i - j];
        if (b.high > hh)
          hh = b.high;
        if (b.low < ll)
          ll = b.low;
      }
      const rsv = hh !== ll ? 100 * (c - ll) / (hh - ll) : 0;
      v.pK = (rsv + (signal - 1) * v.pK) / signal;
      v.pD = (v.pK + (signal - 1) * v.pD) / signal;
      const pK = v.pK;
      const pD = v.pD;
      const pJ = 3 * pK - 2 * pD;
      const time = bars[i].time;
      s.plot0[i] = { time, value: i < warmup ? NaN : pK };
      s.plot1[i] = { time, value: i < warmup ? NaN : pD };
      s.plot2[i] = { time, value: i < warmup ? NaN : pJ };
      if (i >= warmup) {
        s.bgColors.push({ time, color: pJ > pD ? "rgba(0,128,0,0.3)" : "rgba(255,0,0,0.3)" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        bgColors: s.bgColors.slice()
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
var KDJ = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  KDJ,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};
